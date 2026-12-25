from io import BytesIO

from starlette.datastructures import Headers
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

MAX_REQUEST_BYTES = 6 * 1024 * 1024


class MedicalRecordUploadLimit:
  def __init__(self, app: ASGIApp, path: str) -> None:
    self.app = app

    base_path = path.rstrip("/")

    self.paths = {
      base_path,
      f"{base_path}/extract",
    }

  async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
    if (
      scope["type"] != "http"
      or scope["method"] != "POST"
      or scope["path"].rstrip("/") not in self.paths
    ):
      await self.app(scope, receive, send)
      return

    too_large = JSONResponse({"detail": "Request body exceeds 6 MiB."}, status_code=413)
    length = Headers(scope=scope).get("content-length")
    if length is not None:
      if not length.isascii() or not length.isdecimal():
        invalid = JSONResponse({"detail": "Invalid Content-Length."}, status_code=400)
        await invalid(scope, receive, send)
        return
      digits = length.lstrip("0")
      if len(digits) > len(str(MAX_REQUEST_BYTES)) or int(digits or "0") > MAX_REQUEST_BYTES:
        await too_large(scope, receive, send)
        return

    # FastAPI parses multipart data before dependencies run. Verify the entire
    # body first, including when Content-Length is absent or understated.
    with BytesIO() as body:
      while True:
        message = await receive()
        if message["type"] == "http.disconnect":
          return
        chunk = message.get("body", b"")
        if body.tell() + len(chunk) > MAX_REQUEST_BYTES:
          await too_large(scope, receive, send)
          return
        body.write(chunk)
        if not message.get("more_body", False):
          break

      size = body.tell()
      body.seek(0)
      complete = False

      async def replay() -> Message:
        nonlocal complete
        if complete:
          return await receive()
        data = body.read(64 * 1024)
        complete = body.tell() == size
        return {"type": "http.request", "body": data, "more_body": not complete}

      await self.app(scope, replay, send)
