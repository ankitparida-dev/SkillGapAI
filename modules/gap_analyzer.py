import pandas as pd

def analyze_skill_gap(user_skills, target_role_required_skills):
    """
    Compares user skills against target role required skills.
    Returns matched and missing skills.
    """
    user_set = set([s.lower().strip() for s in user_skills])
    required_set = set([s.lower().strip() for s in target_role_required_skills])
    
    matched_skills = sorted(list(required_set.intersection(user_set)))
    missing_skills = sorted(list(required_set.difference(user_set)))
    
    return {
        "matched_skills": matched_skills,
        "missing_skills": missing_skills
    }

def generate_roadmap(missing_skills, roadmaps_csv_path="data/roadmaps.csv"):
    """
    Fetches week-by-week learning milestones for missing skills.
    """
    if not missing_skills:
        return []
        
    df_roadmaps = pd.read_csv(roadmaps_csv_path)
    df_roadmaps['skill'] = df_roadmaps['skill'].str.lower().str.strip()
    
    roadmap_steps = []
    for skill in missing_skills:
        matched_rows = df_roadmaps[df_roadmaps['skill'] == skill]
        for _, row in matched_rows.iterrows():
            roadmap_steps.append({
                "skill": row['skill'],
                "week": row['week'],
                "topic": row['topic']
            })
            
    return roadmap_steps

def get_100_percent_suggestions(target_role, missing_skills, projects_csv_path="data/projects.csv"):
    """
    Generates actionable steps and project recommendations to reach 100% match.
    """
    suggestions = []
    
    if missing_skills:
        for skill in missing_skills:
            suggestions.append(f"Learn and build a mini-module using {skill.title()}")
            
    # Fetch project recommendation
    df_projects = pd.read_csv(projects_csv_path)
    matching_project = df_projects[df_projects['role'].str.lower() == target_role.lower()]
    
    if not matching_project.empty:
        suggested_proj = matching_project.iloc[0]['suggested_project']
        suggestions.append(f"Practical Project: {suggested_proj}")
    else:
        suggestions.append("Practical Project: Build a end-to-end full stack application showcasing target skills.")
        
    return suggestions