import asyncio
import logging
from contextlib import suppress
from io import BytesIO
from pathlib import PureWindowsPath
from typing import Annotated
from uuid import UUID, uuid4

from fastapi import APIRouter, Form, HTTPException, Query, Request, Response, UploadFile
from fastapi.concurrency import run_in_threadpool
from PIL import Image
from pydantic import ValidationError
from pypdf import PdfReader
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from storage3.exceptions import StorageApiError

from app.api.dependencies import CurrentUser, DBSession
from app.models.medical_record import MedicalRecord
from app.models.medical_record_page import MedicalRecordPage
from app.schemas.medical_record import (
  MedicalRecordApprovedContent,
  MedicalRecordExtractionResponse,
  MedicalRecordFileResponse,
  MedicalRecordPageContent,
  MedicalRecordPageResponse,
  MedicalRecordResponse,
  RecordCategory,
)
from app.services.document_extraction import (
  DocumentExtractionError,
  extract_document,
)

router = APIRouter(prefix="/medical-records", tags=["Medical Records"])
logger = logging.getLogger(__name__)
MAX_BYTES = 5 * 1024 * 1024
MAX_IMAGE_PIXELS = 25_000_000
MIME_TYPES = {"pdf": "application/pdf", "jpg": "image/jpeg", "png": "image/png"}


@router.get("/{id}/file", response_model=MedicalRecordFileResponse)
async def get_medical_record_file(
  id: UUID,
  request: Request,
  response: Response,
  current_user: CurrentUser,
  db: DBSession,
  download: bool = False,
) -> MedicalRecordFileResponse:
  try:
    record = await db.scalar(
      select(MedicalRecord).where(
        MedicalRecord.id == id,
        MedicalRecord.user_id == current_user.id,
        MedicalRecord.deleted_at.is_(None),
      )
    )
  except SQLAlchemyError as exc:
    raise HTTPException(status_code=503, detail="Database is unavailable.") from exc
  if record is None:
    raise HTTPException(status_code=404, detail="Medical record not found.")
  try:
    async with asyncio.timeout(30):
      await request.app.state.storage.info(record.storage_path)
      url = await request.app.state.storage.create_signed_url(
        record.storage_path, 300, download=record.file_name if download else None
      )
  except StorageApiError as exc:
    if str(exc.status) == "404" or exc.code in ("NoSuchKey", "ObjectNotFound"):
      raise HTTPException(status_code=404, detail="Medical record file not found.") from exc
    raise HTTPException(status_code=503, detail="Document storage unavailable.") from exc
  except Exception as exc:
    raise HTTPException(status_code=503, detail="Document storage unavailable.") from exc
  response.headers["Cache-Control"] = "no-store"
  return MedicalRecordFileResponse(url=url)


@router.get("", response_model=MedicalRecordPageResponse)
async def get_medical_records(
  current_user: CurrentUser, db: DBSession, page: Annotated[int, Query(ge=1)] = 1
) -> MedicalRecordPageResponse:
  page_size = 10
  filters = (MedicalRecord.user_id == current_user.id, MedicalRecord.deleted_at.is_(None))
  try:
    total_items = (
      await db.scalar(select(func.count()).select_from(MedicalRecord).where(*filters)) or 0
    )
    offset = (page - 1) * page_size
    items = []
    if offset < total_items:
      result = await db.scalars(
        select(MedicalRecord)
        .where(*filters)
        .order_by(MedicalRecord.created_at.desc(), MedicalRecord.id.desc())
        .offset(offset)
        .limit(page_size)
      )
      items = [MedicalRecordResponse.model_validate(item) for item in result.all()]
  except SQLAlchemyError as exc:
    raise HTTPException(status_code=503, detail="Database is unavailable.") from exc
  return MedicalRecordPageResponse(
    items=items,
    page=page,
    total_items=total_items,
    total_pages=(total_items + page_size - 1) // page_size,
  )


def validate_content(data: bytes, extension: str) -> None:
  try:
    if extension == "pdf":
      if not data.startswith(b"%PDF-") or not data.rstrip().endswith(b"%%EOF"):
        raise HTTPException(415, "Invalid PDF document.")

      reader = PdfReader(BytesIO(data), strict=True)

      if reader.is_encrypted:
        raise HTTPException(422, "Encrypted PDFs are not supported.")

      if "/Root" not in reader.trailer or len(reader.pages) == 0:
        raise HTTPException(415, "Invalid PDF document.")

      for page in reader.pages:
        _ = page.mediabox

    elif extension in ("jpg", "png"):
      image_format = "JPEG" if extension == "jpg" else "PNG"

      with Image.open(BytesIO(data), formats=[image_format]) as image:
        width, height = image.size

        if width * height > MAX_IMAGE_PIXELS:
          raise HTTPException(413, "Image resolution exceeds 25 megapixels.")

        image.verify()

      with Image.open(BytesIO(data), formats=[image_format]) as image:
        image.load()

    else:
      raise HTTPException(415, "Unsupported file type.")

  except HTTPException:
    raise
  except Exception as exc:
    raise HTTPException(415, "Invalid or damaged document.") from exc


async def validate_uploaded_file(
  file: UploadFile,
) -> tuple[str, str, str, bytes]:
  name = PureWindowsPath(file.filename or "").name.strip()

  if not name or len(name) > 255 or not name.isprintable():
    raise HTTPException(422, "Invalid file name.")

  extension = PureWindowsPath(name).suffix.lower().removeprefix(".")

  if extension == "jpeg":
    extension = "jpg"

  mime = MIME_TYPES.get(extension)

  if not mime or file.content_type not in (
    mime,
    None,
    "application/octet-stream",
  ):
    raise HTTPException(415, "Select a PDF, JPEG or PNG file.")

  data = await file.read(MAX_BYTES + 1)

  if not data:
    raise HTTPException(422, "The file is empty.")

  if len(data) > MAX_BYTES:
    raise HTTPException(413, "File exceeds 5 MB.")

  await run_in_threadpool(validate_content, data, extension)

  return name, extension, mime, data


@router.post("", status_code=201)
async def upload_record(
  request: Request,
  current_user: CurrentUser,
  db: DBSession,
  file: UploadFile,
  category: Annotated[RecordCategory, Form()],
  approved_content: Annotated[str, Form()],
) -> MedicalRecordResponse:
  name, extension, mime, data = await validate_uploaded_file(file)

  try:
    approved = MedicalRecordApprovedContent.model_validate_json(approved_content)
  except ValidationError as exc:
    raise HTTPException(422, "Invalid approved document content.") from exc

  if any(not page.content.strip() for page in approved.pages):
    raise HTTPException(422, "Page content cannot be empty.")

  expected_page_count = 1

  if extension == "pdf":
    expected_page_count = await run_in_threadpool(lambda: len(PdfReader(BytesIO(data)).pages))

  page_numbers = [page.page_number for page in approved.pages]

  if page_numbers != list(range(1, expected_page_count + 1)):
    raise HTTPException(422, "Invalid document page numbers.")

  record_id = uuid4()
  path = f"{current_user.id}/{record_id}.{extension}"
  bucket = request.app.state.storage
  try:
    async with asyncio.timeout(30):
      await bucket.upload(path, data, content_type=mime, upsert="false", cache_control="0")
  except Exception as exc:
    raise HTTPException(503, "Document storage unavailable.") from exc

  record = MedicalRecord(
    id=record_id,
    user_id=current_user.id,
    file_name=name,
    storage_path=path,
    mime_type=mime,
    category=category,
    file_size=len(data),
  )
  committing = False
  try:
    db.add(record)
    await db.flush()
    db.add_all(
      [
        MedicalRecordPage(
          medical_record_id=record_id,
          page_number=page.page_number,
          content=page.content,
        )
        for page in approved.pages
      ]
    )
    await db.flush()

    response = MedicalRecordResponse.model_validate(record)
    committing = True
    await db.commit()
  except Exception as exc:
    with suppress(SQLAlchemyError):
      await db.rollback()
    # A lost commit acknowledgement may mean the row exists. Keep its object.
    if not committing or isinstance(exc, IntegrityError):
      try:
        async with asyncio.timeout(10):
          await bucket.remove([path])
      except Exception:
        logger.error("Medical record upload cleanup failed.")
    raise HTTPException(503, "Could not confirm document registration.") from exc
  return response


@router.post("/extract", response_model=MedicalRecordExtractionResponse)
async def extract_record(
  current_user: CurrentUser,
  file: UploadFile,
  response: Response,
) -> MedicalRecordExtractionResponse:
  _, _, mime, data = await validate_uploaded_file(file)

  try:
    async with asyncio.timeout(120):
      pages = await extract_document(data, mime)

  except DocumentExtractionError as exc:
    raise HTTPException(
      status_code=422,
      detail="Unable to extract document content.",
    ) from exc

  except TimeoutError as exc:
    raise HTTPException(
      status_code=504,
      detail="Document extraction timed out.",
    ) from exc

  response.headers["Cache-Control"] = "no-store"

  return MedicalRecordExtractionResponse(
    pages=[MedicalRecordPageContent(**page) for page in pages],
  )
