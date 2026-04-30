import pytest
import os
import sys

# Add backend to path so we can import tasks
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from tasks import extract_text

def test_extract_text_pdf():
    file_path = "tests/samples/sample.pdf"
    # Ensure relative path works from backend dir
    text = extract_text(file_path)
    assert "John Doe" in text
    assert "Software Engineer" in text

def test_extract_text_docx():
    file_path = "tests/samples/sample.docx"
    text = extract_text(file_path)
    assert "John Doe" in text
    assert "Software Engineer" in text
