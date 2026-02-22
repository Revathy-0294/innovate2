from fastapi import APIRouter, HTTPException
from pathlib import Path

router = APIRouter()

BASE_DIR = Path(__file__).parent / "generated_projects"


@router.get("/api/projects/{project_id}/file")
def read_file(project_id: str, path: str):
    project_root = BASE_DIR / project_id
    file_path = (project_root / path).resolve()

    # 🔐 Security: block ../ attacks using is_relative_to
    try:
        file_path.relative_to(project_root.resolve())
    except ValueError:
        raise HTTPException(status_code=403, detail="Access denied")

    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")

    return file_path.read_text(encoding="utf-8")