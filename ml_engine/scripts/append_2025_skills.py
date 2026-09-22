import io
import zipfile
import urllib.request
import pandas as pd

# 1. Parse your existing 2024 skills dataset
csv_data = """skill_id,skill_name,survey_mention_count,market_adoption_pct,source
SKILL_001,Visual Studio Code,42751,65.33,StackOverflow 2024 Survey
SKILL_002,JavaScript,37492,57.29,StackOverflow 2024 Survey
SKILL_003,HTML/CSS,31816,48.62,StackOverflow 2024 Survey
SKILL_004,Python,30719,46.94,StackOverflow 2024 Survey
SKILL_005,SQL,30682,46.89,StackOverflow 2024 Survey
SKILL_006,Docker,29219,44.65,StackOverflow 2024 Survey
SKILL_007,npm,26866,41.06,StackOverflow 2024 Survey
SKILL_008,PostgreSQL,25536,39.02,StackOverflow 2024 Survey
SKILL_009,TypeScript,23150,35.38,StackOverflow 2024 Survey
SKILL_010,Amazon Web Services (AWS),22191,33.91,StackOverflow 2024 Survey
SKILL_011,MySQL,21099,32.24,StackOverflow 2024 Survey
SKILL_012,Bash/Shell (all shells),20412,31.19,StackOverflow 2024 Survey
SKILL_013,Node.js,19772,30.22,StackOverflow 2024 Survey
SKILL_014,React,19167,29.29,StackOverflow 2024 Survey
SKILL_015,Java,18239,27.87,StackOverflow 2024 Survey
SKILL_016,Pip,17561,26.84,StackOverflow 2024 Survey
SKILL_017,SQLite,17365,26.54,StackOverflow 2024 Survey
SKILL_018,Visual Studio,17021,26.01,StackOverflow 2024 Survey
SKILL_019,C#,16318,24.94,StackOverflow 2024 Survey
SKILL_020,IntelliJ IDEA,15555,23.77,StackOverflow 2024 Survey
SKILL_021,Notepad++,13874,21.2,StackOverflow 2024 Survey
SKILL_022,C++,13827,21.13,StackOverflow 2024 Survey
SKILL_023,Microsoft SQL Server,13275,20.29,StackOverflow 2024 Survey
SKILL_024,MongoDB,13007,19.88,StackOverflow 2024 Survey
SKILL_025,Microsoft Azure,12850,19.64,StackOverflow 2024 Survey
SKILL_026,Vim,12523,19.14,StackOverflow 2024 Survey
SKILL_027,C,12184,18.62,StackOverflow 2024 Survey
SKILL_028,Homebrew,12081,18.46,StackOverflow 2024 Survey
SKILL_029,Google Cloud,11605,17.73,StackOverflow 2024 Survey
SKILL_030,.NET (5+),11542,17.64,StackOverflow 2024 Survey
SKILL_031,Make,11259,17.21,StackOverflow 2024 Survey
SKILL_032,PHP,10951,16.74,StackOverflow 2024 Survey
SKILL_033,Vite,10804,16.51,StackOverflow 2024 Survey
SKILL_034,Kubernetes,10503,16.05,StackOverflow 2024 Survey
SKILL_035,Redis,10463,15.99,StackOverflow 2024 Survey
SKILL_036,jQuery,10381,15.86,StackOverflow 2024 Survey
SKILL_037,Yarn,10209,15.6,StackOverflow 2024 Survey
SKILL_038,Webpack,9970,15.24,StackOverflow 2024 Survey
SKILL_039,NumPy,9718,14.85,StackOverflow 2024 Survey
SKILL_040,Pandas,9501,14.52,StackOverflow 2024 Survey
SKILL_041,Android Studio,9379,14.33,StackOverflow 2024 Survey
SKILL_042,MariaDB,8991,13.74,StackOverflow 2024 Survey
SKILL_043,PyCharm,8781,13.42,StackOverflow 2024 Survey
SKILL_044,NuGet,8703,13.3,StackOverflow 2024 Survey
SKILL_045,Next.js,8681,13.27,StackOverflow 2024 Survey
SKILL_046,Express,8614,13.16,StackOverflow 2024 Survey
SKILL_047,Maven (build tool),8435,12.89,StackOverflow 2024 Survey
SKILL_048,PowerShell,8328,12.73,StackOverflow 2024 Survey
SKILL_049,Visual Studio Solution,8315,12.71,StackOverflow 2024 Survey
SKILL_050,Gradle,8310,12.7,StackOverflow 2024 Survey
SKILL_051,Angular,8306,12.69,StackOverflow 2024 Survey
SKILL_052,ASP.NET CORE,8187,12.51,StackOverflow 2024 Survey
SKILL_053,Go,8103,12.38,StackOverflow 2024 Survey
SKILL_054,Rust,7559,11.55,StackOverflow 2024 Survey
SKILL_055,.NET Framework (1.0 - 4.8),7525,11.5,StackOverflow 2024 Survey
SKILL_056,Vue.js,7483,11.44,StackOverflow 2024 Survey
SKILL_057,Jupyter Notebook/JupyterLab,7432,11.36,StackOverflow 2024 Survey
SKILL_058,Neovim,7239,11.06,StackOverflow 2024 Survey
SKILL_059,Cloudflare,6974,10.66,StackOverflow 2024 Survey
SKILL_060,Elasticsearch,6533,9.98,StackOverflow 2024 Survey
SKILL_061,Firebase,6443,9.85,StackOverflow 2024 Survey
SKILL_062,Sublime Text,6332,9.68,StackOverflow 2024 Survey
SKILL_063,ASP.NET,6265,9.57,StackOverflow 2024 Survey
SKILL_064,Flask,6245,9.54,StackOverflow 2024 Survey
SKILL_065,Spring Boot,6165,9.42,StackOverflow 2024 Survey
SKILL_066,MSBuild,5973,9.13,StackOverflow 2024 Survey
SKILL_067,Django,5835,8.92,StackOverflow 2024 Survey
SKILL_068,Terraform,5754,8.79,StackOverflow 2024 Survey
SKILL_069,WordPress,5711,8.73,StackOverflow 2024 Survey
SKILL_070,APT,5669,8.66,StackOverflow 2024 Survey
SKILL_071,Kotlin,5665,8.66,StackOverflow 2024 Survey
SKILL_072,Vercel,5491,8.39,StackOverflow 2024 Survey
SKILL_073,Eclipse,5447,8.32,StackOverflow 2024 Survey
SKILL_074,Xcode,5411,8.27,StackOverflow 2024 Survey
SKILL_075,Digital Ocean,5409,8.27,StackOverflow 2024 Survey
SKILL_076,Nano,5364,8.2,StackOverflow 2024 Survey
SKILL_077,Oracle,5273,8.06,StackOverflow 2024 Survey
SKILL_078,Spring Framework,5091,7.78,StackOverflow 2024 Survey
SKILL_079,RabbitMQ,5010,7.66,StackOverflow 2024 Survey
SKILL_080,Scikit-Learn,4849,7.41,StackOverflow 2024 Survey
SKILL_081,Torch/PyTorch,4846,7.41,StackOverflow 2024 Survey
SKILL_082,pnpm,4836,7.39,StackOverflow 2024 Survey
SKILL_083,FastAPI,4800,7.34,StackOverflow 2024 Survey
SKILL_084,Composer,4767,7.28,StackOverflow 2024 Survey
SKILL_085,Chocolatey,4746,7.25,StackOverflow 2024 Survey
SKILL_086,TensorFlow,4638,7.09,StackOverflow 2024 Survey
SKILL_087,WebStorm,4360,6.66,StackOverflow 2024 Survey
SKILL_088,Apache Kafka,4308,6.58,StackOverflow 2024 Survey
SKILL_089,Flutter,4293,6.56,StackOverflow 2024 Survey
SKILL_090,Ansible,4272,6.53,StackOverflow 2024 Survey
SKILL_091,Dynamodb,4138,6.32,StackOverflow 2024 Survey
SKILL_092,Opencv,3961,6.05,StackOverflow 2024 Survey
SKILL_093,Supabase,3845,5.88,StackOverflow 2024 Survey
SKILL_094,Laravel,3834,5.86,StackOverflow 2024 Survey
SKILL_095,React Native,3832,5.86,StackOverflow 2024 Survey
SKILL_096,Heroku,3798,5.8,StackOverflow 2024 Survey
SKILL_097,Lua,3728,5.7,StackOverflow 2024 Survey
SKILL_098,Pacman,3702,5.66,StackOverflow 2024 Survey
SKILL_099,Dart,3594,5.49,StackOverflow 2024 Survey
SKILL_100,PhpStorm,3428,5.24,StackOverflow 2024 Survey
SKILL_101,Qt,3360,5.13,StackOverflow 2024 Survey
SKILL_102,Rider,3317,5.07,StackOverflow 2024 Survey
SKILL_103,AngularJS,3292,5.03,StackOverflow 2024 Survey
SKILL_104,Netlify,3238,4.95,StackOverflow 2024 Survey
SKILL_105,Assembly,3233,4.94,StackOverflow 2024 Survey
SKILL_106,Unity 3D,3179,4.86,StackOverflow 2024 Survey
SKILL_107,Ruby,3147,4.81,StackOverflow 2024 Survey
SKILL_108,Svelte,3146,4.81,StackOverflow 2024 Survey
SKILL_109,OpenGL,3122,4.77,StackOverflow 2024 Survey
SKILL_110,VMware,3043,4.65,StackOverflow 2024 Survey
SKILL_111,Firebase Realtime Database,3018,4.61,StackOverflow 2024 Survey
SKILL_112,Electron,2961,4.52,StackOverflow 2024 Survey
SKILL_113,DataGrip,2948,4.51,StackOverflow 2024 Survey
SKILL_114,Cloud Firestore,2842,4.34,StackOverflow 2024 Survey
SKILL_115,NestJS,2832,4.33,StackOverflow 2024 Survey
SKILL_116,Swift,2829,4.32,StackOverflow 2024 Survey
SKILL_117,VSCodium,2807,4.29,StackOverflow 2024 Survey
SKILL_118,IPython,2732,4.18,StackOverflow 2024 Survey
SKILL_119,CLion,2695,4.12,StackOverflow 2024 Survey
SKILL_120,Podman,2682,4.1,StackOverflow 2024 Survey"""

df_existing = pd.read_csv(io.StringIO(csv_data))
existing_skills = set(df_existing["skill_name"].str.strip().str.lower())

# 2. Download and extract official 2025 survey raw data archive
SURVEY_2025_ZIP_URL = "https://insights.stackoverflow.com/survey/2025/stack-overflow-developer-survey-2025.zip"

print("Downloading official 2025 dataset from Stack Overflow...")
req = urllib.request.Request(SURVEY_2025_ZIP_URL, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as response:
    zip_buffer = io.BytesIO(response.read())

print("Parsing survey responses...")
with zipfile.ZipFile(zip_buffer) as z:
    with z.open("survey_results_public.csv") as f:
        df_2025 = pd.read_csv(f, low_memory=False)

total_respondents = len(df_2025)

# Columns containing technology responses in the 2025 survey schema
tech_columns = [col for col in df_2025.columns if 'HaveWorkedWith' in col or 'TechHaveWorkedWith' in col]

# 3. Aggregate all technology occurrences across survey responses
tech_counts = {}
for col in tech_columns:
    series = df_2025[col].dropna()
    for row in series:
        for tech in str(row).split(';'):
            tech_clean = tech.strip()
            if tech_clean:
                tech_counts[tech_clean] = tech_counts.get(tech_clean, 0) + 1

# 4. Filter for UNIQUE skills not already present in the existing dataset
new_skills = []
for tech, count in tech_counts.items():
    if tech.lower() not in existing_skills:
        pct = round((count / total_respondents) * 100, 2)
        new_skills.append({
            "skill_name": tech,
            "survey_mention_count": count,
            "market_adoption_pct": pct
        })

# Sort by mention count descending
new_skills.sort(key=lambda x: x["survey_mention_count"], reverse=True)

# 5. Format incremental SKILL_IDs starting from SKILL_121
last_id = max([int(sid.replace("SKILL_", "")) for sid in df_existing["skill_id"]])

appended_rows = []
for skill in new_skills:
    last_id += 1
    appended_rows.append({
        "skill_id": f"SKILL_{last_id:03d}",
        "skill_name": skill["skill_name"],
        "survey_mention_count": skill["survey_mention_count"],
        "market_adoption_pct": skill["market_adoption_pct"],
        "source": "StackOverflow 2025 Survey"
    })

df_new = pd.DataFrame(appended_rows)
df_final = pd.concat([df_existing, df_new], ignore_index=True)

# Save appended results
df_final.to_csv("updated_skills_2025.csv", index=False)
print(f"Done! Appended {len(df_new)} unique skills. Saved to 'updated_skills_2025.csv'.")