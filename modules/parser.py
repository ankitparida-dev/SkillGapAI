import re
import pandas as pd
import pdfplumber

def extract_text_from_pdf(pdf_file):
    """Extracts raw text from an uploaded PDF file stream."""
    text = ""
    with pdfplumber.open(pdf_file) as pdf:
        for page in pdf.pages:
            extracted = page.extract_text()
            if extracted:
                text += extracted + " "
    return text.lower()

def extract_skills(pdf_file, skills_csv_path="data/skills.csv"):
    """Parses PDF text and extracts matching skills from skills.csv."""
    raw_text = extract_text_from_pdf(pdf_file)
    
    # Load canonical skills dataset
    df_skills = pd.read_csv(skills_csv_path)
    skills_list = df_skills['skill'].str.lower().tolist()
    
    extracted_skills = []
    for skill in skills_list:
        # Regex word-boundary pattern matching (\b<skill>\b)
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, raw_text):
            extracted_skills.append(skill)
            
    return sorted(list(set(extracted_skills)))