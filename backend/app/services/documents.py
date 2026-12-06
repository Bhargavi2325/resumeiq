import io
from pathlib import Path

import fitz
from docx import Document

from ..core.config import settings


def extract_text(filename: str, content: bytes) -> str:
    suffix = Path(filename).suffix.lower()
    if suffix == ".pdf":
        text = []
        with fitz.open(stream=content, filetype="pdf") as pdf:
            for page in pdf:
                text.append(page.get_text("text"))
        result = "\n".join(text).strip()
        if not result:
            raise ValueError("This PDF appears to be scanned. OCR is not configured; upload a text-based PDF or paste resume text.")
        return result
    if suffix == ".docx":
        document = Document(io.BytesIO(content))
        parts = [paragraph.text for paragraph in document.paragraphs]
        for table in document.tables:
            for row in table.rows:
                parts.append(" | ".join(cell.text for cell in row.cells))
        result = "\n".join(part for part in parts if part.strip()).strip()
        if not result:
            raise ValueError("The DOCX file contains no readable text.")
        return result
    if suffix == ".txt":
        return content.decode("utf-8", errors="replace").strip()
    raise ValueError("Unsupported file type. Upload a PDF, DOCX, or TXT file.")


def save_upload(filename: str, content: bytes) -> str:
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    safe_name = Path(filename).name
    target = upload_dir / safe_name
    counter = 1
    while target.exists():
        target = upload_dir / f"{target.stem}_{counter}{target.suffix}"
        counter += 1
    target.write_bytes(content)
    return str(target)
