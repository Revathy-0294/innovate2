from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path
from api import router as file_router
from treeapi import router as tree_router
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # lock later
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(tree_router)
app.include_router(file_router)

# Serve static files from generated_projects
static_path = Path(__file__).parent / "generated_projects"
if static_path.exists():
    app.mount("/projects", StaticFiles(directory=str(static_path)), name="projects")

# Serve root index.html
@app.get("/")
async def root():
    index_path = static_path / "netflix_clone" / "index.html"
    if index_path.exists():
        return FileResponse(index_path)
    return {"message": "Welcome to the API"}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)