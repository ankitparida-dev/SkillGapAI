import os
import pandas as pd
import kagglehub

def build_skills_and_roadmaps_2025():
    print(" Downloading 2025 Stack Overflow Dataset...")
    path = kagglehub.dataset_download("danieladif/stackoverflow-developer-survey-2025")
    
    csv_file = None
    for root, dirs, files in os.walk(path):
        for f in files:
            if f.endswith('.csv') and 'survey' in f.lower():
                csv_file = os.path.join(root, f)
                break
    if not csv_file:
        for root, dirs, files in os.walk(path):
            for f in files:
                if f.endswith('.csv'):
                    csv_file = os.path.join(root, f)
                    break

    print(f" Reading survey data from: {csv_file}")
    df = pd.read_csv(csv_file, low_memory=False)

    role_col = next((c for c in ['DevType', 'base_devtype', 'Role'] if c in df.columns), None)
    tech_cols = [c for c in df.columns if any(k in c for k in ['Language', 'Tech', 'Database', 'Platform', 'Tools'])]

    if not role_col or not tech_cols:
        print("❌ Could not locate DevType or tech stack columns.")
        return

    df_clean = df.dropna(subset=[role_col]).copy()
    df_clean['combined_tech'] = df_clean[tech_cols].fillna('').astype(str).agg(';'.join, axis=1)

    ignore_words = {'yes', 'no', 'stack overflow', 'github (public projects, not private repos)', 
                    'reddit', 'youtube', 'discord', 'linkedin', 'work', 'stack exchange', 'na', 'none'}

    skills_rows = []
    roadmap_rows = []

    print("⚡ Generating skills.csv and roadmaps.csv mapping...")
    
    for role, group in df_clean.groupby(role_col):
        clean_role = str(role).strip()
        tech_counter = []

        for tech_str in group['combined_tech']:
            items = [t.strip() for t in tech_str.replace(';', ',').split(',') if t.strip()]
            for item in items:
                if item.lower() not in ignore_words and not item.replace('.', '', 1).isdigit():
                    tech_counter.append(item)

        # Get top skills ordered by frequency
        tech_counts = pd.Series(tech_counter).value_counts()
        top_skills = list(tech_counts.index[:12])

        if not top_skills:
            continue

        # 1. Build skills.csv entry
        skills_rows.append({
            "role": clean_role,
            "skills": ", ".join(top_skills),
            "suggested_project": f"Build a full-stack {clean_role} portfolio app using {', '.join(top_skills[:3])}"
        })

        # 2. Build roadmaps.csv entries (Progressive 4-Week Milestone mapping)
        chunk_size = max(1, len(top_skills) // 4)
        weeks = [top_skills[i:i + chunk_size] for i in range(0, len(top_skills), chunk_size)]

        for week_idx, week_skills in enumerate(weeks[:4], start=1):
            for skill in week_skills:
                roadmap_rows.append({
                    "skill": skill.title(),
                    "week": week_idx,
                    "topic": f"Master fundamentals and build hands-on modules with {skill.title()} for {clean_role} roles."
                })

    # Save to data/processed directory
    os.makedirs("data/processed", exist_ok=True)
    
    df_skills = pd.DataFrame(skills_rows)
    df_skills.to_csv("data/processed/skills.csv", index=False)
    print(f" Saved data/processed/skills.csv ({len(df_skills)} roles mapping)")

    df_roadmaps = pd.DataFrame(roadmap_rows).drop_duplicates()
    df_roadmaps.to_csv("data/processed/roadmaps.csv", index=False)
    print(f" Saved data/processed/roadmaps.csv ({len(df_roadmaps)} dynamic learning milestones)")

if __name__ == "__main__":
    build_skills_and_roadmaps_2025()