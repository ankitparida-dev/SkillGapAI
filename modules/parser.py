import os
import re
import io
from collections import Counter
import pandas as pd
import pdfplumber

def extract_skills(pdf_input) -> list[str]:
    """
    Extracts text from a PDF resume and matches skills against a predefined dictionary.
    Supports both file path strings and Streamlit UploadedFile buffer objects.
    """
    if pdf_input is None:
        return []

    text = ""
    try:
        # Handle string path input
        if isinstance(pdf_input, (str, bytes, os.PathLike)):
            if not os.path.exists(pdf_input):
                return []
            pdf_source = pdf_input
        # Handle Streamlit UploadedFile / BytesIO object
        elif hasattr(pdf_input, "getvalue"):
            pdf_source = io.BytesIO(pdf_input.getvalue())
        elif hasattr(pdf_input, "read"):
            pdf_source = pdf_input
        else:
            return []

        with pdfplumber.open(pdf_source) as pdf:
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + " "
    except Exception as e:
        print(f"Error reading PDF: {e}")
        return []

    # Dictionary of technical skills to match against
    KNOWN_SKILLS = [
        "python", "javascript", "typescript", "react", "node.js", "express", 
        "mongodb", "html", "css", "sql", "git", "tailwind", "docker", "aws",
        "c++", "c#", "java", "postgresql", "rest api"
    ]

    text_lower = text.lower()
    found_skills = [
        skill for skill in KNOWN_SKILLS 
        if re.search(rf"\b{re.escape(skill)}\b", text_lower)
    ]

    return sorted(list(set(found_skills)))


def build_skills_from_survey(survey_csv_path="data/survey_results_public.csv"):
    """
    Reads the raw Stack Overflow survey CSV and returns technology frequency 
    counts for Full-Stack developers.
    """
    if not os.path.exists(survey_csv_path):
        raise FileNotFoundError(f"Missing survey dataset at: {survey_csv_path}")

    cols = ['DevType', 'LanguageHaveWorkedWith', 'DatabaseHaveWorkedWith', 'WebframeHaveWorkedWith']

    df = pd.read_csv(survey_csv_path, usecols=cols, low_memory=False)

    fs_df = df[df['DevType'].astype(str).str.contains('Full-stack', na=False, case=False)]

    langs = fs_df['LanguageHaveWorkedWith'].dropna().str.split(';').explode().str.strip()
    db = fs_df['DatabaseHaveWorkedWith'].dropna().str.split(';').explode().str.strip()
    web = fs_df['WebframeHaveWorkedWith'].dropna().str.split(';').explode().str.strip()

    top_techs = Counter(langs) + Counter(db) + Counter(web)
    top_techs.pop('', None)

    return top_techs