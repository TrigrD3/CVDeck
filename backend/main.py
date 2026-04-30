from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os
import uuid
from tasks import celery_app, process_cv
from celery.result import AsyncResult

app = FastAPI(title="CVDeck API", version="0.1.0")

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "CVDeck API is running"}

@app.post("/api/upload")
async def upload_cv(file: UploadFile = File(...)):
    file_extension = os.path.splitext(file.filename)[1]
    if file_extension.lower() not in [".pdf", ".docx"]:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are allowed")
    
    file_id = str(uuid.uuid4())
    file_path = os.path.join(UPLOAD_DIR, f"{file_id}{file_extension}")
    
    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())
    
    # Dispatch task
    task = process_cv.delay(file_path)
    
    return {
        "task_id": task.id,
        "file_id": file_id,
        "filename": file.filename
    }

@app.get("/api/status/{task_id}")
async def get_status(task_id: str):
    res = AsyncResult(task_id, app=celery_app)
    return {
        "task_id": task_id,
        "status": res.status,
        "result": res.result if res.ready() else None
    }

@app.get("/api/preview/{file_id}")
async def get_preview(file_id: str):
    md_path = os.path.join(UPLOAD_DIR, f"{file_id}.md")
    if not os.path.exists(md_path):
        raise HTTPException(status_code=404, detail="Preview not available")
    
    with open(md_path, "r") as f:
        content = f.read()
    
    # Check for thumbnails
    thumbnails = [f for f in os.listdir(UPLOAD_DIR) if f.startswith(file_id) and f.endswith(".jpg")]
    thumbnails.sort()
    
    return {
        "content": content,
        "thumbnails": thumbnails
    }

@app.get("/api/thumbnail/{filename}")
async def get_thumbnail(filename: str):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Thumbnail not found")
    return FileResponse(file_path)

@app.get("/api/download/{file_id}")
async def download_file(file_id: str, format: str = "pptx"):
    # This assumes the generated file has the same file_id but different extension
    filename = f"{file_id}.{format}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found or still processing")
    
    return FileResponse(file_path, filename=f"cv_presentation.{format}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
