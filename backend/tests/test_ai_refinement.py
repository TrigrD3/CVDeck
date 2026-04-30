import pytest
import os
import sys
import json
from unittest.mock import patch, MagicMock

# Add backend to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from tasks import refine_with_ai

def test_refine_with_ai_success():
    mock_output = json.dumps([
        {"title": "Profile", "points": ["Expert engineer", "AI specialist"]},
        {"title": "Skills", "points": ["Python", "Docker"]}
    ])
    
    with patch('subprocess.run') as mock_run:
        mock_result = MagicMock()
        mock_result.stdout = mock_output
        mock_run.return_value = mock_result
        
        result = refine_with_ai("Some raw CV text")
        
        assert len(result) == 2
        assert result[0]["title"] == "Profile"
        assert "Python" in result[1]["points"]
        mock_run.assert_called_once()

def test_refine_with_ai_markdown_wrapped():
    # Test that it handles ```json ... ``` wrapper
    mock_output = "```json\n[{\"title\": \"Wrapped\", \"points\": [\"test\"]}]\n```"
    
    with patch('subprocess.run') as mock_run:
        mock_result = MagicMock()
        mock_result.stdout = mock_output
        mock_run.return_value = mock_result
        
        result = refine_with_ai("Some raw CV text")
        
        assert result[0]["title"] == "Wrapped"

def test_refine_with_ai_fallback():
    with patch('subprocess.run', side_effect=Exception("CLI Error")):
        result = refine_with_ai("Line 1\nLine 2")
        assert result[0]["title"] == "CV Profile"
        assert result[0]["points"][0] == "Line 1"
