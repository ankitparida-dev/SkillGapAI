from pathlib import Path
import pandas as pd


def fix_skills_csv(
    input_file="data/processed/skills.csv", output_file="data/processed/skills.csv"
):
  input_path = Path(input_file)

  if not input_path.exists():
    print(f"❌ Error: File not found at '{input_file}'")
    return

  df = pd.read_csv(input_path)

  # 1. Clean whitespace
  df["skill_name"] = df["skill_name"].astype(str).str.strip()

  # 2. Fix known typos & standardize aliases
  name_replacements = {
      "Symphony": "Symfony",
      "Torch/PyTorch": "PyTorch",
      "Bash/Shell (all shells)": "Bash",
      "Jupyter Notebook/JupyterLab": "Jupyter Notebook",
  }
  df["skill_name"] = df["skill_name"].replace(name_replacements)

  # 3. Recalculate market_adoption_pct based on actual year sample sizes
  # 2024 Total: 65,437 | 2025 Total: 49,123
  def calculate_correct_pct(row):
    total_respondents = 65437 if "2024" in str(row["source"]) else 49123
    return round((row["survey_mention_count"] / total_respondents) * 100, 2)

  df["market_adoption_pct"] = df.apply(calculate_correct_pct, axis=1)

  # 4. Group duplicates (combining counts if same source and name exist)
  df_cleaned = df.groupby(["skill_name", "source"], as_index=False).agg(
      {"survey_mention_count": "sum", "market_adoption_pct": "max"}
  )

  # 5. Sort and re-assign clean IDs
  df_cleaned = df_cleaned.sort_values(
      by="survey_mention_count", ascending=False
  ).reset_index(drop=True)
  df_cleaned["skill_id"] = [
      f"SKILL_{i+1:03d}" for i in range(len(df_cleaned))
  ]

  # Reorder columns
  df_cleaned = df_cleaned[[
      "skill_id",
      "skill_name",
      "survey_mention_count",
      "market_adoption_pct",
      "source",
  ]]

  # Ensure destination folder exists and save
  output_path = Path(output_file)
  output_path.parent.mkdir(parents=True, exist_ok=True)
  df_cleaned.to_csv(output_path, index=False)

  print(f"✅ Skills dataset successfully cleaned and saved to '{output_file}'")


if __name__ == "__main__":
  fix_skills_csv()