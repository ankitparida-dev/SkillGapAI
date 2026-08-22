import os
import pandas as pd
from collections import Counter

def build_skills_from_survey(survey_csv_path="data/survey_results_public.csv"):
    """Reads the raw survey CSV and returns the top full-stack skills."""
    if not os.path.exists(survey_csv_path):
        raise FileNotFoundError(f"Missing {survey_csv_path}")
        
    # Read relevant columns
    cols = ['DevType', 'LanguageHaveWorkedWith', 'DatabaseHaveWorkedWith', 'WebframeHaveWorkedWith']
    df = pd.read_csv(survey_csv_path, usecols=cols, low_memory=True)
    
    # Filter Full-Stack developers
    fs_df = df[df['DevType'].str.contains('Full-stack', na=False, case=False)]
    
    # Aggregate technology frequencies
    langs = fs_df['LanguageHaveWorkedWith'].dropna().str.split(';').explode()
    db = fs_df['DatabaseHaveWorkedWith'].dropna().str.split(';').explode()
    web = fs_df['WebframeHaveWorkedWith'].dropna().str.split(';').explode()
    
    top_techs = Counter(langs) + Counter(db) + Counter(web)
    return top_techs