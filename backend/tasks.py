from celery import Celery
import os
import subprocess
import json
import pdfplumber
from docx import Document
from pptx import Presentation
from pptx.util import Inches, Pt

redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")
celery_app = Celery("tasks", broker=redis_url, backend=redis_url)

def extract_text(file_path: str):
    ext = os.path.splitext(file_path)[1].lower()
    text = ""
    try:
        if ext == ".pdf":
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    content = page.extract_text()
                    if content:
                        text += content + "\n"
        elif ext == ".docx":
            doc = Document(file_path)
            for para in doc.paragraphs:
                text += para.text + "\n"
        
        print(f"Extracted {len(text)} characters from {file_path}")
        return text.strip()
    except Exception as e:
        print(f"Extraction failed for {file_path}: {e}")
        return ""

import re

def refine_with_ai(raw_text: str):
    if not raw_text:
        return [{"title": "Error", "points": ["No text could be extracted from the uploaded file."]}]

    prompt = f"""
TASK: Transform the following CV text into a JSON array for a presentation.
Each object in the array MUST have a "title" and "points" (array of strings).
Include ALL sections: Profile, Work Experience, Education, Skills, and Projects.
Break long sections into multiple slides.

CV TEXT:
{raw_text}

JSON OUTPUT ONLY:
"""
    try:
        print("Sending request to Gemini CLI...")
        result = subprocess.run(
            ["gemini", "-p", prompt, "--output-format", "json"],
            capture_output=True, text=True, check=True
        )
        output = result.stdout.strip()
        print(f"Raw AI Output length: {len(output)}")
        
        # Greedy search for the JSON array [ ... ]
        match = re.search(r'\[.*\]', output, re.DOTALL)
        if match:
            output = match.group(0)
        
        data = json.loads(output)
        
        # Validation and normalization
        if not isinstance(data, list):
            data = [data]
            
        validated_data = []
        for item in data:
            if isinstance(item, dict):
                title = item.get("title", "Section")
                points = item.get("points", [])
                if isinstance(points, str):
                    points = [points]
                validated_data.append({"title": title, "points": points})
            elif isinstance(item, str):
                validated_data.append({"title": "Section", "points": [item]})
                
        return validated_data if validated_data else [{"title": "CV Content", "points": [raw_text]}]
    except Exception as e:
        print(f"AI Refinement failed: {e}")
        if hasattr(e, 'stderr'):
            print(f"CLI Error: {e.stderr}")
        # Fallback to a more generous but simple structure if AI fails
        lines = [l.strip() for l in raw_text.split("\n") if l.strip()]
        return [{"title": "CV Content", "points": lines}]

def create_pptx(slides_data, output_path: str):
    prs = Presentation()
    for slide_info in slides_data:
        slide_layout = prs.slide_layouts[1] # Title and Content
        slide = prs.slides.add_slide(slide_layout)
        title_shape = slide.shapes.title
        body_shape = slide.placeholders[1]
        
        title_shape.text = slide_info.get("title", "Section")
        
        tf = body_shape.text_frame
        for point in slide_info.get("points", []):
            p = tf.add_paragraph()
            p.text = point
            p.level = 0
            
    prs.save(output_path)

def generate_thumbnails(pptx_path: str, output_dir: str):
    try:
        # 1. Convert PPTX to PDF using LibreOffice
        subprocess.run([
            "soffice", "--headless", "--convert-to", "pdf", 
            "--outdir", os.path.dirname(pptx_path), pptx_path
        ], check=True)
        
        pdf_path = pptx_path.replace(".pptx", ".pdf")
        
        # 2. Convert PDF to JPEGs using pdftoppm
        # This creates file_id-1.jpg, file_id-2.jpg etc.
        file_id = os.path.basename(pptx_path).replace(".pptx", "")
        thumb_prefix = os.path.join(output_dir, file_id)
        
        subprocess.run([
            "pdftoppm", "-jpeg", "-scale-to", "800", 
            pdf_path, thumb_prefix
        ], check=True)
        
        # Cleanup PDF
        if os.path.exists(pdf_path):
            os.remove(pdf_path)
            
        # Return list of generated thumbnail filenames
        thumbs = [f for f in os.listdir(output_dir) if f.startswith(file_id) and f.endswith(".jpg")]
        return sorted(thumbs)
    except Exception as e:
        print(f"Thumbnail generation failed: {e}")
        return []

@celery_app.task(name="process_cv")
def process_cv(file_path: str):
    try:
        # 1. Extraction
        raw_text = extract_text(file_path)
        
        # 2. AI Refinement
        slides_data = refine_with_ai(raw_text)
        
        # 3. PPTX Generation
        file_id = os.path.basename(file_path).split(".")[0]
        upload_dir = os.path.dirname(file_path)
        pptx_path = os.path.join(upload_dir, f"{file_id}.pptx")
        md_path = os.path.join(upload_dir, f"{file_id}.md")
        
        create_pptx(slides_data, pptx_path)
        
        # 4. Thumbnail Generation for Preview
        thumbnails = generate_thumbnails(pptx_path, upload_dir)
        
        # Also save as Markdown for the user
        with open(md_path, "w") as f:
            for slide in slides_data:
                f.write(f"# {slide['title']}\n")
                for point in slide['points']:
                    f.write(f"- {point}\n")
                f.write("\n")
                
        return {"status": "completed", "file_id": file_id, "thumbnails": thumbnails}
    except Exception as e:
        return {"status": "failed", "error": str(e)}
