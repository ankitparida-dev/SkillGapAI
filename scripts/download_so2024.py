import os
import shutil
import kagglehub
import pandas as pd

# 1. Download dataset via kagglehub
print("Downloading Stack Overflow 2024 Survey...")
tmp_path = kagglehub.dataset_download("berkayalan/stack-overflow-annual-developer-survey-2024")
print("Downloaded to temp cache:", tmp_path)

# 2. Setup p roject data directory
DATA_DIR = os.path.join(os.path.dirname(__file__), 'data')
os.makedirs(DATA_DIR, exist_ok=True)

# 3. Locate and move CSV files to project ./data folder
for root, _, files in os.walk(tmp_path):
    for file in files:
        if file.endswith('.csv'):
            src_file = os.path.join(root, file)
            dest_file = os.path.join(DATA_DIR, file)
            shutil.copy(src_file, dest_file)
            print(f"✅ Copied {file} -> {dest_file}")

# 4. Load and preview key columns
survey_csv = os.path.join(DATA_DIR, 'survey_results_public.csv')
if os.path.exists(survey_csv):
    df = pd.read_csv(survey_csv, low_memory=False)
    print("\nDataset Summary:")
    print(f"Total Developers Surveyed: {len(df)}")
    print("Available Technology Columns:")
    tech_cols = [col for col in df.columns if 'HaveWorkedWith' in col or 'DevType' in col]
    print(tech_cols)