from fastapi import APIRouter, HTTPException
from pathlib import Path

router = APIRouter()

BASE_DIR = Path(__file__).parent / "generated_projects"

IGNORE_DIRS = {".git", "__pycache__", "venv"}
IGNORE_FILES = {".DS_Store"}

def build_tree(directory: Path, base: Path):
    tree = []

    for item in directory.iterdir():
        if item.name in IGNORE_DIRS or item.name in IGNORE_FILES:
            continue

        node = {
            "name": item.name,
            "path": str(item.relative_to(base)),
            "type": "folder" if item.is_dir() else "file",
            "children": build_tree(item, base) if item.is_dir() else []
        }

        tree.append(node)

    return tree

@router.get("/api/projects/{project_id}/tree")
def get_project_tree(project_id: str):
    project_path = BASE_DIR / project_id
    if not project_path.exists():
        raise HTTPException(status_code=404, detail="Project not found")
    return build_tree(project_path, project_path)