import pytest
import os
import sys
from pptx import Presentation

# Add backend to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from tasks import create_pptx

def test_create_pptx():
    slides_data = [
        {"title": "Slide 1", "points": ["Point A", "Point B"]},
        {"title": "Slide 2", "points": ["Point C"]}
    ]
    output_path = "tests/samples/test_output.pptx"
    
    # Remove if exists
    if os.path.exists(output_path):
        os.remove(output_path)
        
    create_pptx(slides_data, output_path)
    
    assert os.path.exists(output_path)
    
    # Verify content
    prs = Presentation(output_path)
    assert len(prs.slides) == 2
    assert prs.slides[0].shapes.title.text == "Slide 1"
    
    # Verify points in first slide
    tf = prs.slides[0].placeholders[1].text_frame
    points = [p.text for p in tf.paragraphs]
    assert "Point A" in points
    assert "Point B" in points
