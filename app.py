import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt

from modules.parser import extract_skills
from modules.recommender import calculate_recommendations
from modules.gap_analyzer import analyze_skill_gap, generate_roadmap, get_100_percent_suggestions

# Page Configuration
st.set_page_config(page_title="Career Recommendation System", page_icon="🚀", layout="wide")

st.title("🚀 Resume-Based Career Recommendation System")

# Sidebar Configuration
st.sidebar.header("User Profile Settings")
experience_type = st.sidebar.selectbox("Experience Level", ["Fresher", "Experienced"])

# Load Specializations
df_specs = pd.read_csv("data/specializations.csv")
selected_spec = st.sidebar.selectbox("Preferred Specialization", df_specs['Specialization'].tolist())

if experience_type == "Experienced":
    current_role = st.sidebar.text_input("Current Role", "Software Engineer")
    years_exp = st.sidebar.number_input("Years of Experience", min_value=1, max_value=30, value=2)

st.divider()

# File Upload
uploaded_file = st.file_uploader("Upload your Resume (PDF)", type=["pdf"])

if uploaded_file is not None:
    st.success("Resume uploaded successfully!")
    
    with st.spinner("Parsing resume and analyzing skills..."):
        user_skills = extract_skills(uploaded_file)
        
    if not user_skills:
        st.warning("No skills detected matching canonical dataset.")
    else:
        
        # Section 1: Detected Skills (GitHub-style badges)
        st.subheader("1. Detected Skills")

        skill_badges = {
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

        badge_html = ""

        for skill in user_skills:
            key = skill.lower().strip()

            if key in skill_badges:
                badge_html += f'<img src="{skill_badges[key]}" style="margin:6px;">'
            else:
                # Fallback badge for unknown skills
                safe_name = skill.title().replace(" ", "%20")
                badge_html += (
                    f'<img src="https://img.shields.io/badge/{safe_name}-444444?style=for-the-badge" '
                    f'style="margin:6px;">'
                )

        st.markdown(
            f'<div style="display:flex;flex-wrap:wrap;align-items:center;">{badge_html}</div>',
            unsafe_allow_html=True
        )
        
        # Section 2: Career Recommendations & Bar Chart
        st.subheader("2. Recommended Roles & Match Percentage")
        recommendations = calculate_recommendations(user_skills)
        top_recs = recommendations[:5]  # Top 5 recommended roles
        
        # Create Bar Chart using Matplotlib
        roles = [r["role"] for r in top_recs]
        scores = [r["match_percentage"] for r in top_recs]
        
        fig_bar, ax_bar = plt.subplots(figsize=(8, 3.5))
        bars = ax_bar.barh(roles, scores, color="#3182bd")
        ax_bar.set_xlabel("Match Percentage (%)")
        ax_bar.set_xlim(0, 100)
        ax_bar.invert_yaxis()  # Highest score on top
        
        # Annotate percentages on bars
        for bar in bars:
            width = bar.get_width()
            ax_bar.text(width + 1, bar.get_y() + bar.get_height()/2, f"{width}%", 
                        va='center', ha='left', fontsize=9, fontweight='bold')
            
        plt.tight_layout()
        st.pyplot(fig_bar)  # Display graph in Streamlit
        
        st.divider()
        
        # Section 3: Skill Gap Analysis & Pie Chart
        st.subheader("3. Skill Gap Analysis")

        role_options = [r["role"] for r in recommendations]
        selected_role_name = st.selectbox(
            "Choose Target Role for Analysis:",
            role_options
        )

        target_role = next(
            r for r in recommendations
            if r["role"] == selected_role_name
        )

        gap = analyze_skill_gap(
            user_skills,
            target_role["required_skills"]
        )

        col_matched, col_missing, col_chart = st.columns([1, 1, 1.2])

        # ---------- Matched Skills ----------
        with col_matched:
            st.success("✅ Matched Skills")

            if gap["matched_skills"]:
                matched_html = ""

                for skill in gap["matched_skills"]:
                    key = skill.lower().strip()

                    if key in skill_badges:
                        matched_html += (
                            f'<img src="{skill_badges[key]}" '
                            f'style="margin:4px;">'
                        )
                    else:
                        safe_name = skill.title().replace(" ", "%20")
                        matched_html += (
                            f'<img src="https://img.shields.io/badge/{safe_name}-16A34A?style=for-the-badge" '
                            f'style="margin:4px;">'
                        )

                st.markdown(
                    f'<div style="display:flex;flex-wrap:wrap;">{matched_html}</div>',
                    unsafe_allow_html=True
                )
            else:
                st.write("None")


        # ---------- Missing Skills ----------
        with col_missing:
            st.error("⚠️ Missing Skills")

            if gap["missing_skills"]:
                missing_html = ""

                for skill in gap["missing_skills"]:
                    key = skill.lower().strip()

                    if key in skill_badges:
                        missing_html += (
                            f'<img src="{skill_badges[key]}" '
                            f'style="margin:4px;filter:grayscale(25%);opacity:0.9;">'
                        )
                    else:
                        safe_name = skill.title().replace(" ", "%20")
                        missing_html += (
                            f'<img src="https://img.shields.io/badge/{safe_name}-DC2626?style=for-the-badge" '
                            f'style="margin:4px;">'
                        )

                st.markdown(
                    f'<div style="display:flex;flex-wrap:wrap;">{missing_html}</div>',
                    unsafe_allow_html=True
                )
            else:
                st.write("None")


        # ---------- Pie Chart ----------
        with col_chart:
            matched_count = len(gap["matched_skills"])
            missing_count = len(gap["missing_skills"])

            if matched_count + missing_count > 0:
                fig_pie, ax_pie = plt.subplots(figsize=(3.5, 3.5))

                labels = ["Matched", "Missing"]
                sizes = [matched_count, missing_count]
                colors = ["#22C55E", "#EF4444"]

                ax_pie.pie(
                    sizes,
                    labels=labels,
                    autopct='%1.1f%%',
                    startangle=90,
                    colors=colors,
                    wedgeprops=dict(width=0.38, edgecolor='white')
                )

                ax_pie.set_title(
                    "Skill Match Breakdown",
                    fontsize=11,
                    fontweight='bold'
                )

                plt.tight_layout()
                st.pyplot(fig_pie)

        st.divider()


        # Section 4: Dynamic Interactive Roadmap
    st.subheader("4. Personalized Career Roadmap")

    missing = gap["missing_skills"]

    # Create roadmap dynamically from missing skills
    roadmap_steps = []

    if missing:
        # Split missing skills into chunks for roadmap stages
        chunk_size = max(1, len(missing) // 4)

        chunks = [
            missing[i:i + chunk_size]
            for i in range(0, len(missing), chunk_size)
        ]

        stage_titles = [
            "Foundation Skills",
            "Core Development",
            "Advanced Learning",
            "Portfolio & Interview"
        ]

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

    # Display roadmap cards
    cols = st.columns(len(roadmap_steps))

    for i, step in enumerate(roadmap_steps):
        with cols[i]:
            st.markdown(f"""
            <div style="
                background: rgba(255,255,255,0.06);
                border: 1px solid rgba(255,255,255,0.12);
                border-radius: 22px;
                padding: 20px;
                min-height: 320px;
                text-align: center;
                backdrop-filter: blur(10px);
            ">
                <div style="font-size: 2.5rem;">{step['icon']}</div>
                <h4 style="margin-top: 10px;">{step['title']}</h4>
                <p style="color:#cbd5e1;font-size:0.9rem;">
                    Stage {i+1}
                </p>
            </div>
            """, unsafe_allow_html=True)

            # Dynamic skill chips
            for skill in step["skills"]:
                st.markdown(f"""
                <div style="
                    background: rgba(56,189,248,0.12);
                    border: 1px solid rgba(56,189,248,0.25);
                    border-radius: 999px;
                    padding: 8px 12px;
                    margin: 8px 0;
                    font-size: 0.88rem;
                    text-align: center;
                    color: #e0f2fe;
                ">
                    ✨ {skill.title()}
                </div>
                """, unsafe_allow_html=True)

    st.markdown("<br>", unsafe_allow_html=True)

    # Dynamic progress based on resume
    progress_value = int(
        len(gap["matched_skills"]) /
        max(1, len(target_role["required_skills"])) * 100
    )

    st.markdown("### 🎯 Readiness for Target Role")
    st.progress(progress_value)
    st.caption(f"You are **{progress_value}% ready** for **{target_role['role']}**")

    # Dynamic next step
    if gap["missing_skills"]:
        st.warning(
            f"Focus first on: **{gap['missing_skills'][0].title()}** "
            "to improve your match score quickly."
        )
    else:
        st.success("Excellent! Your resume already covers all required skills.")

    st.markdown("<br>", unsafe_allow_html=True)

    # Dynamic action cards
    st.markdown("### 🚀 Action Plan to Reach 100% Match")

    suggestions = get_100_percent_suggestions(
        target_role["role"],
        gap["missing_skills"]
    )

    action_cols = st.columns(3)
    icons = ["📚", "🧪", "🛠️", "💼", "🏆", "🌐"]

    for i, sug in enumerate(suggestions[:6]):
        with action_cols[i % 3]:
            st.markdown(f"""
            <div style="
                background: rgba(255,255,255,0.06);
                border: 1px solid rgba(255,255,255,0.10);
                border-radius: 20px;
                padding: 18px;
                min-height: 150px;
                margin-bottom: 14px;
                backdrop-filter: blur(8px);
            ">
                <div style="font-size: 1.8rem;">{icons[i % len(icons)]}</div>
                <div style="font-weight: 700; margin-top: 8px;">Step {i+1}</div>
                <div style="color:#e5e7eb; margin-top: 8px;">{sug}</div>
            </div>
            """, unsafe_allow_html=True)