# test_parser.py
from modules.parser import extract_skills

# Replace with the path to a sample PDF resume on your machine
sample_pdf = "Resume.pdf" 

try:
    detected_skills = extract_skills(sample_pdf)
    print("✅ Extracted Skills:", detected_skills)
except Exception as e:
    print("❌ Error:", e)