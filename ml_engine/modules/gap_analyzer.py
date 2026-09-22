import os
import re
import pandas as pd

def analyze_skill_gap(user_skills, target_role_required_skills):
    # Ensure user_skills is a list
    if isinstance(user_skills, str):
        user_skills = [s.strip() for s in user_skills.split(",") if s.strip()]

    # Ensure target_role_required_skills is a list (handles raw CSV strings)
    if isinstance(target_role_required_skills, str):
        # Split on commas, slashes, or newlines
        target_role_required_skills = [
            s.strip() for s in re.split(r"[,/\n]", target_role_required_skills) if s.strip()
        ]

    # Clean set conversion ignoring empty/single-char non-alphanumeric junk
    user_set = {s.lower().strip() for s in user_skills if len(s.strip()) > 0}
    required_set = {
        s.lower().strip() for s in target_role_required_skills 
        if len(s.strip()) > 0 and any(c.isalnum() for c in s)
    }

    matched_skills = sorted(list(required_set.intersection(user_set)))
    missing_skills = sorted(list(required_set.difference(user_set)))

    return {
        "matched_skills": [s.title() for s in matched_skills],
        "missing_skills": [s.title() for s in missing_skills]
    }

def generate_roadmap(missing_skills, roadmaps_csv_path="data/processed/roadmaps.csv"):
    if not missing_skills or not os.path.exists(roadmaps_csv_path):
        return []

    try:
        df_roadmaps = pd.read_csv(roadmaps_csv_path)
    except Exception:
        return []

    if df_roadmaps.empty:
        return []

    skill_col = next((col for col in ['skill', 'skill_name', 'technology', 'tech'] if col in df_roadmaps.columns), df_roadmaps.columns[0])
    week_col = next((col for col in ['week', 'week_number', 'milestone', 'step'] if col in df_roadmaps.columns), None)
    topic_col = next((col for col in ['topic', 'description', 'content', 'learning_objective'] if col in df_roadmaps.columns), None)

    df_roadmaps['skill_clean'] = df_roadmaps[skill_col].astype(str).str.lower().str.strip()
    missing_skills_set = {s.lower().strip() for s in missing_skills}

    matched_rows = df_roadmaps[df_roadmaps['skill_clean'].isin(missing_skills_set)]

    if week_col and week_col in matched_rows.columns:
        matched_rows = matched_rows.sort_values(by=week_col)

    roadmap_steps = []
    for _, row in matched_rows.iterrows():
        roadmap_steps.append({
            "skill": str(row[skill_col]).title(),
            "week": row[week_col] if week_col else 1,
            "topic": str(row[topic_col]) if topic_col else "General milestone"
        })

    return roadmap_steps

def get_100_percent_suggestions(target_role, missing_skills, projects_csv_path="data/processed/skills.csv"):
    suggestions = []

    if missing_skills:
        for skill in missing_skills:
            suggestions.append(f"Learn and build a mini-module using {skill.title()}")

    if os.path.exists(projects_csv_path):
        try:
            df_projects = pd.read_csv(projects_csv_path)
            role_col = 'role' if 'role' in df_projects.columns else df_projects.columns[0]
            proj_col = 'suggested_project' if 'suggested_project' in df_projects.columns else df_projects.columns[-1]

            matching_project = df_projects[df_projects[role_col].astype(str).str.lower() == target_role.lower()]
            if not matching_project.empty:
                suggested_proj = matching_project.iloc[0][proj_col]
                suggestions.append(f"Practical Project: {suggested_proj}")
                return suggestions
        except Exception:
            pass

    suggestions.append(f"Practical Project: Build an end-to-end project applying {', '.join(missing_skills[:3]) if missing_skills else 'target skills'}.")
    return suggestions