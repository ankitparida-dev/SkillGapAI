import os
import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import plotly.express as px

# Import custom backend modules
from modules.parser import extract_skills
from modules.recommender import calculate_recommendations
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap, get_100_percent_suggestions

# -------------------------------------------------------------
# PAGE CONFIGURATION & DARK THEME CSS
# -------------------------------------------------------------
st.set_page_config(page_title="SkillGapAI & Career System", page_icon="🚀", layout="wide")

if "user_skills" not in st.session_state:
    st.session_state.user_skills = None
if "uploaded_resume_name" not in st.session_state:
    st.session_state.uploaded_resume_name = None

st.markdown("""
    <style>
    /* Dark Theme Base */
    .stAppViewContainer {
        background-color: #0d1117;
        color: #e6edf3;
    }

    /* Shields Badge Wrapper */
    .badge-container {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        margin-top: 10px;
        margin-bottom: 20px;
    }
    .badge-container img {
        border-radius: 4px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.4);
    }

    /* Roadmap Card */
    .roadmap-card {
        background: #161b22;
        border: 1px solid #30363d;
        border-radius: 16px;
        padding: 20px;
        text-align: center;
        min-height: 180px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.25);
    }
    .roadmap-card h4 {
        color: #58a6ff;
        margin-top: 10px;
        margin-bottom: 4px;
        font-size: 1.1rem;
    }

    /* Skill Badge Chips */
    .skill-pill {
        background: #21262d;
        border: 1px solid #30363d;
        border-radius: 20px;
        padding: 6px 12px;
        margin: 8px 0;
        font-size: 0.85rem;
        color: #7ee787;
        text-align: center;
        font-weight: 500;
    }

    /* Action Plan Cards */
    .action-card {
        background: #161b22;
        border: 1px solid #30363d;
        border-radius: 14px;
        padding: 18px;
        min-height: 140px;
        margin-bottom: 14px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    }
    .action-card-step {
        font-weight: 700;
        color: #58a6ff;
        margin-top: 6px;
    }
    .action-card-text {
        color: #c9d1d9;
        margin-top: 6px;
        font-size: 0.9rem;
    }
    </style>
""", unsafe_allow_html=True)

# -------------------------------------------------------------
# DATA LOADERS & HELPERS
# -------------------------------------------------------------
@st.cache_data
def load_datasets():
    roles_path = "data/processed/roles.csv" if os.path.exists("data/processed/roles.csv") else "data/roles.csv"
    roadmaps_path = "data/processed/roadmaps.csv" if os.path.exists("data/processed/roadmaps.csv") else "data/roadmaps.csv"
    skills_path = "data/processed/skills.csv" if os.path.exists("data/processed/skills.csv") else "data/skills.csv"

    roles_df = pd.read_csv(roles_path) if os.path.exists(roles_path) else pd.DataFrame()
    roadmaps_df = pd.read_csv(roadmaps_path) if os.path.exists(roadmaps_path) else pd.DataFrame()
    skills_df = pd.read_csv(skills_path) if os.path.exists(skills_path) else pd.DataFrame()

    return roles_df, roadmaps_df, skills_df

roles_df, roadmaps_df, skills_df = load_datasets()

# Helper badge dictionary for GitHub style tags
SKILL_BADGES = {
    "java": "https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white",
    "python": "https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white",
    "react": "https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB",
    "node.js": "https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white",
    "express.js": "https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white",
    "mongodb": "https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white",
    "jwt": "https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white",
    "git": "https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white",
    "sql": "https://img.shields.io/badge/SQL-336791?style=for-the-badge&logo=postgresql&logoColor=white",
    "spring boot": "https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white"
}

def render_badges(skills, missing_mode=False):
    badge_html = ""
    for skill in skills:
        key = skill.lower().strip()
        if key in SKILL_BADGES:
            style_attr = ' style="filter:grayscale(30%);opacity:0.85;"' if missing_mode else ''
            badge_html += f'<img src="{SKILL_BADGES[key]}"{style_attr}>'
        else:
            safe_name = skill.title().replace(" ", "%20")
            color = "DC2626" if missing_mode else "16A34A"
            badge_html += f'<img src="https://img.shields.io/badge/{safe_name}-{color}?style=for-the-badge">'
    return f'<div class="badge-container">{badge_html}</div>'

# -------------------------------------------------------------
# SIDEBAR NAVIGATION & PROFILE SETTINGS
# -------------------------------------------------------------
st.sidebar.title("⚡ SkillGapAI Portal")
page = st.sidebar.radio("Navigation", [
    "📄 Resume Matcher & Recommendations",
    "📊 Market Dashboard", 
    "🎯 Dataset Role Explorer", 
    "🗺️ Standard Roadmaps", 
    "📂 Dataset Inspector"
])

st.sidebar.markdown("---")
st.sidebar.subheader("User Profile Settings")

experience_type = st.sidebar.selectbox(
    "Experience Level", ["Fresher", "Experienced"], key="experience_type"
)

# Load Specializations safely
if os.path.exists("data/specializations.csv"):
    try:
        df_specs = pd.read_csv("data/specializations.csv")
        spec_options = df_specs['Specialization'].tolist()
    except Exception:
        spec_options = ["DevOps", "Full-Stack", "Back-end", "Front-end", "Cloud infrastructure", "Blockchain"]
else:
    spec_options = ["DevOps", "Full-Stack", "Back-end", "Front-end", "Cloud infrastructure", "Blockchain"]

selected_spec = st.sidebar.selectbox(
    "Preferred Specialization", spec_options, key="selected_spec"
)

if experience_type == "Experienced":
    current_role = st.sidebar.text_input("Current Role", "Software Engineer")
    years_exp = st.sidebar.number_input("Years of Experience", min_value=1, max_value=30, value=2)

# -------------------------------------------------------------
# PAGE 1: RESUME MATCHING & RECOMMENDATIONS
# -------------------------------------------------------------
if page == "📄 Resume Matcher & Recommendations":
    st.title("🚀 Resume-Based Career Recommendation System")
    st.write("Upload your PDF resume to analyze skill coverage, role matches, and customized action plans.")

    uploaded_file = st.file_uploader("Upload your Resume (PDF)", type=["pdf"], key="resume_uploader")

    if uploaded_file is not None:
        with st.spinner("Parsing resume and analyzing skills..."):
            st.session_state.user_skills = extract_skills(uploaded_file)
            st.session_state.uploaded_resume_name = uploaded_file.name
        st.success(f"Resume '{uploaded_file.name}' uploaded and analyzed successfully!")

    elif st.session_state.user_skills:
        st.info(
            f"Showing results for previously uploaded resume: "
            f"**{st.session_state.uploaded_resume_name}**. "
            f"Upload a new PDF above to replace it."
        )

    user_skills = st.session_state.user_skills

    if not user_skills:
        st.warning("No skills detected matching canonical dataset. Try uploading a text-searchable PDF resume.")
    else:
            # 1. Detected Skills
            st.subheader("1. Detected Skills")
            st.markdown(render_badges(user_skills), unsafe_allow_html=True)
            
            # 2. Recommendations & Horizontal Chart
            st.subheader("2. Recommended Roles & Match Percentage")
            recommendations = calculate_recommendations(
                user_skills, 
                experience_filter=experience_type, 
                selected_spec=selected_spec
            )
            top_recs = recommendations[:5]
            
            roles = [r["role"] for r in top_recs]
            scores = [r.get("match_percentage", r.get("match", 0)) for r in top_recs]
            
            fig_bar, ax_bar = plt.subplots(figsize=(8, 3.5))
            fig_bar.patch.set_facecolor("#0d1117")
            ax_bar.set_facecolor("#0d1117")
            
            bars = ax_bar.barh(roles, scores, color="#38bdf8")
            ax_bar.set_xlabel("Match Percentage (%)", color="#e6edf3")
            ax_bar.set_xlim(0, 100)
            ax_bar.tick_params(colors="#e6edf3")
            ax_bar.spines['bottom'].set_color('#30363d')
            ax_bar.spines['top'].set_color('#0d1117')
            ax_bar.spines['right'].set_color('#0d1117')
            ax_bar.spines['left'].set_color('#30363d')
            ax_bar.invert_yaxis()
            
            for bar in bars:
                width = bar.get_width()
                ax_bar.text(width + 1, bar.get_y() + bar.get_height()/2, f"{width}%", 
                            va='center', ha='left', fontsize=9, fontweight='bold', color="#e6edf3")
                
            plt.tight_layout()
            st.pyplot(fig_bar)
            st.divider()
            
            # 3. Skill Gap Analysis
            st.subheader("3. Skill Gap Analysis")
            role_options = [r["role"] for r in recommendations]
            selected_role_name = st.selectbox("Choose Target Role for Analysis:", role_options)

            target_role = next(r for r in recommendations if r["role"] == selected_role_name)
            gap = analyze_skill_gap(user_skills, target_role["required_skills"])

            col_matched, col_missing, col_chart = st.columns([1, 1, 1.2])

            with col_matched:
                st.success("✅ Matched Skills")
                if gap["matched_skills"]:
                    st.markdown(render_badges(gap["matched_skills"]), unsafe_allow_html=True)
                else:
                    st.write("None")

            with col_missing:
                st.error("⚠️ Missing Skills")
                if gap["missing_skills"]:
                    st.markdown(render_badges(gap["missing_skills"], missing_mode=True), unsafe_allow_html=True)
                else:
                    st.write("None")

            with col_chart:
                matched_count = len(gap["matched_skills"])
                missing_count = len(gap["missing_skills"])

                if matched_count + missing_count > 0:
                    fig_pie, ax_pie = plt.subplots(figsize=(3.5, 3.5))
                    fig_pie.patch.set_facecolor("#0d1117")
                    
                    ax_pie.pie(
                        [matched_count, missing_count],
                        labels=["Matched", "Missing"],
                        autopct='%1.1f%%',
                        startangle=90,
                        colors=["#22C55E", "#EF4444"],
                        textprops={'color': "#e6edf3"},
                        wedgeprops=dict(width=0.38, edgecolor='#0d1117')
                    )
                    ax_pie.set_title("Skill Match Breakdown", fontsize=11, fontweight='bold', color="#e6edf3")
                    plt.tight_layout()
                    st.pyplot(fig_pie)

            st.divider()

            # 4. Roadmap & Dynamic Steps
            st.subheader("4. Personalized Career Roadmap")

            missing = gap["missing_skills"]
            roadmap_steps = []

            if missing:
                chunk_size = max(1, len(missing) // 4)
                chunks = [missing[i:i + chunk_size] for i in range(0, len(missing), chunk_size)]
                stage_titles = ["Foundation Skills", "Core Development", "Advanced Learning", "Portfolio & Interview"]
                stage_icons = ["📘", "🛠️", "🚀", "🏆"]

                for i, chunk in enumerate(chunks[:4]):
                    roadmap_steps.append({
                        "title": stage_titles[i],
                        "icon": stage_icons[i],
                        "skills": chunk
                    })
            else:
                roadmap_steps.append({
                    "title": "Ready for the Role!",
                    "icon": "🎉",
                    "skills": ["All required skills detected in your resume"]
                })

            cols = st.columns(len(roadmap_steps))
            for i, step in enumerate(roadmap_steps):
                with cols[i]:
                    st.markdown(f"""
                    <div class="roadmap-card">
                        <div style="font-size: 2.2rem;">{step['icon']}</div>
                        <h4>{step['title']}</h4>
                        <span style="color:#8b949e; font-size: 0.8rem;">Stage {i+1}</span>
                    </div>
                    """, unsafe_allow_html=True)

                    for skill in step["skills"]:
                        st.markdown(f'<div class="skill-pill">✨ {skill.title()}</div>', unsafe_allow_html=True)

            st.markdown("<br>", unsafe_allow_html=True)

            # Readiness gauge & suggestions
            required_skills = target_role["required_skills"]
            if isinstance(required_skills, str):
                required_skills = [s.strip() for s in required_skills.split(",")]

            progress_value = min(100, int(len(gap["matched_skills"]) / max(1, len(required_skills)) * 100))

            st.markdown("### 🎯 Readiness for Target Role")
            st.progress(progress_value)
            st.caption(f"You are **{progress_value}% ready** for **{target_role['role']}**")

            if gap["missing_skills"]:
                st.warning(f"Focus first on: **{gap['missing_skills'][0].title()}** to improve your match score quickly.")
            else:
                st.success("Excellent! Your resume already covers all required skills.")

            st.markdown("<br>", unsafe_allow_html=True)

            # 5. Action Plan Cards
            st.markdown("### 🚀 Action Plan to Reach 100% Match")
            suggestions = get_100_percent_suggestions(target_role["role"], gap["missing_skills"])

            action_cols = st.columns(3)
            icons = ["📚", "🧪", "🛠️", "💼", "🏆", "🌐"]

            for i, sug in enumerate(suggestions[:6]):
                with action_cols[i % 3]:
                    st.markdown(f"""
                    <div class="action-card">
                        <div style="font-size: 1.8rem;">{icons[i % len(icons)]}</div>
                        <div class="action-card-step">Step {i+1}</div>
                        <div class="action-card-text">{sug}</div>
                    </div>
                    """, unsafe_allow_html=True)

# -------------------------------------------------------------
# PAGE 2: DASHBOARD ANALYTICS
# -------------------------------------------------------------
elif page == "📊 Market Dashboard":
    st.title("📊 Tech Industry Role & Market Dashboard")
    st.write("Aggregated insights across software engineering roles and market datasets.")

    if not roles_df.empty:
        col1, col2, col3 = st.columns(3)
        col1.metric("Total Roles Indexed", len(roles_df["base_devtype"].unique()))
        col2.metric("Total Roadmaps Generated", len(roadmaps_df["roadmap_id"].unique()) if not roadmaps_df.empty else 0)
        col3.metric("Sample Respondent Count", f"{int(roles_df['respondent_sample_size'].sum()):,}")

        st.markdown("---")
        col_left, col_right = st.columns(2)
        
        with col_left:
            st.subheader("Top Roles by Respondent Volume")
            top_roles_chart = roles_df.groupby("base_devtype")["respondent_sample_size"].sum().reset_index().sort_values(by="respondent_sample_size", ascending=False).head(10)
            fig_roles = px.bar(top_roles_chart, x="respondent_sample_size", y="base_devtype", orientation='h', color="respondent_sample_size", color_continuous_scale="Viridis")
            st.plotly_chart(fig_roles, use_container_width=True)

        with col_right:
            st.subheader("Experience Level Breakdown")
            exp_chart = roles_df.groupby("experience_level")["respondent_sample_size"].sum().reset_index()
            fig_exp = px.pie(exp_chart, values="respondent_sample_size", names="experience_level", hole=0.4)
            st.plotly_chart(fig_exp, use_container_width=True)
    else:
        st.info("No market dataset found in `roles.csv`.")

# -------------------------------------------------------------
# PAGE 3: DATASET ROLE EXPLORER
# -------------------------------------------------------------
elif page == "🎯 Dataset Role Explorer":
    st.title("🎯 Role & Skill Explorer")
    
    if not roles_df.empty:
        selected_role = st.selectbox("Select Role", sorted(roles_df["base_devtype"].unique()))
        exp_options = roles_df[roles_df["base_devtype"] == selected_role]["experience_level"].unique()
        selected_exp = st.selectbox("Select Experience", exp_options)

        matched = roles_df[(roles_df["base_devtype"] == selected_role) & (roles_df["experience_level"] == selected_exp)]
        
        if not matched.empty:
            role_data = matched.iloc[0]
            st.subheader(f"Role Profile: **{role_data['base_devtype']}**")
            
            c1, c2 = st.columns(2)
            c1.info(f"**Experience Level:** {role_data['experience_level']}")
            c2.success(f"**Market Sample Size:** {int(role_data['respondent_sample_size']):,} responses")

            st.markdown("### Top Required Skills")
            skills_list = [s.strip() for s in str(role_data['top_required_skills']).split(',')]
            st.markdown(render_badges(skills_list), unsafe_allow_html=True)
    else:
        st.info("No dataset available.")

# -------------------------------------------------------------
# PAGE 4: STANDARD ROADMAPS
# -------------------------------------------------------------
elif page == "🗺️ Standard Roadmaps":
    st.title("🗺️ Execution Tracks")
    
    if not roles_df.empty and not roadmaps_df.empty:
        selected_role = st.selectbox("Select Target Role Track", sorted(roles_df["base_devtype"].unique()))
        matched = roles_df[roles_df["base_devtype"] == selected_role]
        
        if not matched.empty:
            role_id = str(matched.iloc[0]["role_id"])
            role_roadmap = roadmaps_df[roadmaps_df["role_id"].astype(str) == role_id].sort_values("week_number")
            
            if not role_roadmap.empty:
                for _, step in role_roadmap.iterrows():
                    with st.expander(f"📌 Week {step['week_number']}: {step['milestone_title']}", expanded=True):
                        st.write(f"**Learning Action:** {step['learning_action']}")
                        st.info(f"**Practical Deliverable:** {step['practical_deliverable']}")
            else:
                st.warning("No roadmaps found for this role ID.")
    else:
        st.info("Roadmap datasets are not loaded.")

# -------------------------------------------------------------
# PAGE 5: DATASET INSPECTOR (WITH SKILLS.CSV)
# -------------------------------------------------------------
elif page == "📂 Dataset Inspector":
    st.title("📂 Dataset Inspector")
    st.caption("Inspect live input tables powering SkillGapAI.")

    tab1, tab2, tab3 = st.tabs([
        "Roles Dataset (`roles.csv`)", 
        "Roadmaps Dataset (`roadmaps.csv`)", 
        "Skills Dataset (`skills.csv`)"
    ])

    with tab1:
        if not roles_df.empty:
            st.dataframe(roles_df, use_container_width=True)
        else:
            st.warning("`roles.csv` not found or empty.")

    with tab2:
        if not roadmaps_df.empty:
            st.dataframe(roadmaps_df, use_container_width=True)
        else:
            st.warning("`roadmaps.csv` not found or empty.")

    with tab3:
        if not skills_df.empty:
            st.dataframe(skills_df, use_container_width=True)
        else:
            st.warning("`skills.csv` not found or empty in `data/processed/` or `data/`.")