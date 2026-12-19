import asyncio
import logging
from contextlib import suppress
from io import BytesIO
from pathlib import PureWindowsPath
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Form, HTTPException, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from PIL import Image
from pypdf import PdfReader
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from app.api.dependencies import CurrentUser, DBSession
from app.models.medical_record import MedicalRecord
from app.schemas.medical_record import MedicalRecordResponse, RecordCategory

router = APIRouter(prefix="/medical-records", tags=["Medical Records"])
logger = logging.getLogger(__name__)
MAX_BYTES = 5 * 1024 * 1024
MAX_IMAGE_PIXELS = 25_000_000
MIME_TYPES = {"pdf": "application/pdf", "jpg": "image/jpeg", "png": "image/png"}


def validate_content(data: bytes, extension: str) -> None:
  try:
    if extension == "pdf":
      if data.startswith(b"%PDF-") and data.rstrip().endswith(b"%%EOF"):
        reader = PdfReader(BytesIO(data), strict=True)
        if "/Root" in reader.trailer:
          return
        if len(reader.pages) > 0:
          for page in reader.pages:
            _ = page.mediabox
          return
    else:
      image_format = "JPEG" if extension == "jpg" else "PNG"
      with Image.open(BytesIO(data), formats=[image_format]) as image:
        width, height = image.size

        if width * height > MAX_IMAGE_PIXELS:
          raise HTTPException(413, "Image resolution exceeds 20 megapixels.")

        image.verify()
      with Image.open(BytesIO(data), formats=[image_format]) as image:
        width, height = image.size

        if width * height > MAX_IMAGE_PIXELS:
          raise HTTPException(413, "Image resolution exceeds 20 megapixels.")

        image.load()
      return
  except HTTPException:
    raise
  except Exception as exc:
    raise HTTPException(415, "Invalid or damaged document.") from exc
  raise HTTPException(415, "Invalid PDF document.")


@router.post("", status_code=201)
async def upload_record(
  request: Request,
  current_user: CurrentUser,
  db: DBSession,
  file: UploadFile,
  category: Annotated[RecordCategory, Form()],
) -> MedicalRecordResponse:
  name = PureWindowsPath(file.filename or "").name.strip()
  if not name or len(name) > 255 or not name.isprintable():
    raise HTTPException(422, "Invalid file name.")
  extension = PureWindowsPath(name).suffix.lower().removeprefix(".")
  if extension == "jpeg":
    extension = "jpg"
  mime = MIME_TYPES.get(extension)
  if not mime or file.content_type not in (mime, None, "application/octet-stream"):
    raise HTTPException(415, "Select a PDF, JPEG or PNG file.")
  data = await file.read(MAX_BYTES + 1)
  if not data:
    raise HTTPException(422, "The file is empty.")
  if len(data) > MAX_BYTES:
    raise HTTPException(413, "File exceeds 5 MB.")
  await run_in_threadpool(validate_content, data, extension)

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
