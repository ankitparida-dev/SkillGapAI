import pandas as pd
import re

def clean_and_fix_roles(input_path="data/processed/roles.csv", output_path="data/processed/roles.csv"):
    print("Reading dataset...")
    df = pd.read_csv(input_path)

    # 1. Clean whitespace from all string columns
    for col in df.columns:
        if df[col].dtype == "object":
            df[col] = df[col].astype(str).str.strip()

    # 2. Unify duplicate and synonym role titles
    role_mappings = {
        "Developer, AI": "AI / Machine Learning Engineer",
        "Data scientist or machine learning specialist": "AI / Machine Learning Engineer",
        "Other (please specify):": "Other / Specialized Roles"
    }
    df["base_devtype"] = df["base_devtype"].replace(role_mappings)

    # 3. Standardize experience levels across rows
    exp_mappings = {
        "Entry-Level / Fresher (0-2 YOE)": "Entry-Level (0-2 YOE)",
        "Mid-Level (3-5 YOE)": "Mid-Level (3-5 YOE)",
        "Senior (6+ YOE)": "Senior (6+ YOE)"
    }
    df["experience_level"] = df["experience_level"].replace(exp_mappings)

    # 4. Standardize skill name variations
    skill_replacements = {
        r"\bTorch/PyTorch\b": "PyTorch",
        r"\bBash/Shell \(all shells\)\b": "Bash",
        r"\b.NET \(5\+\)\b": ".NET",
        r"\bJupyter Notebook/JupyterLab\b": "Jupyter Notebook"
    }
    for pattern, replacement in skill_replacements.items():
        df["top_required_skills"] = df["top_required_skills"].str.replace(pattern, replacement, regex=True)

    # 5. Helper function to combine and deduplicate skill lists
    def merge_skills(skills_series):
        combined = []
        for item in skills_series:
            parts = [s.strip() for s in str(item).split(",") if s.strip()]
            combined.extend(parts)
        # Preserve order while eliminating duplicate skill names
        return ", ".join(list(dict.fromkeys(combined)))

    # 6. Group by Role + Experience to aggregate duplicates
    grouped_df = df.groupby(["base_devtype", "experience_level"], as_index=False).agg({
        "respondent_sample_size": "sum",
        "top_required_skills": merge_skills
    })

    # 7. Sort cleanly and assign brand new sequential role IDs
    grouped_df = grouped_df.sort_values(by=["base_devtype", "experience_level"]).reset_index(drop=True)
    grouped_df["role_id"] = [f"ROLE_{i+1:03d}" for i in range(len(grouped_df))]

    # Reorder columns
    final_cols = ["role_id", "base_devtype", "experience_level", "respondent_sample_size", "top_required_skills"]
    grouped_df = grouped_df[final_cols]

    # Save output
    grouped_df.to_csv(output_path, index=False)
    print(f"✅ Deduplication complete! Saved {len(grouped_df)} clean rows to '{output_path}'.")

if __name__ == "__main__":
    clean_and_fix_roles()