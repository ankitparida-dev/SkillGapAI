from ml_engine.modules.parser import extract_skills

# Replace with the path to your test resume PDF
resume_path = "Resume.pdf"

try:
    skills = extract_skills(resume_path)
    print("Extracted Skills from Resume:")
    print(skills)
except Exception as e:
    print(f"Error testing parser: {e}")