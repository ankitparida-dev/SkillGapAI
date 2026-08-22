import os
import requests
import pandas as pd

BASE_DIR = os.path.dirname(__file__) if '__file__' in locals() else '.'
DATA_DIR = os.path.join(BASE_DIR, 'data')
ROADMAPS_CSV = os.path.join(DATA_DIR, 'roadmaps.csv')

# Official roadmap keys matching roadmap.sh JSON graph paths
ROADMAP_SLUGS = {
    "Backend": "backend",
    "Frontend": "frontend",
    "Full-Stack": "full-stack",
    "AI / Data Science": "ai-data-scientist",
    "Cybersecurity": "cyber-security",
    "iOS": "ios"
}

# Default static JSON endpoint on roadmap.sh repository
BASE_JSON_URL = "https://raw.githubusercontent.com/kamranahmedse/developer-roadmap/master/public/jsons/roadmaps"

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
}

def parse_roadmap_json():
    parsed_records = []
    
    for display_name, slug in ROADMAP_SLUGS.items():
        url = f"{BASE_JSON_URL}/{slug}.json"
        print(f"Fetching official data for {display_name}...")
        
        try:
            res = requests.get(url, headers=headers, timeout=10)
            if res.status_code == 200:
                data = res.json()
                
                # Extract nodes/topics from roadmap.sh JSON structure
                nodes = data.get("nodes", []) or data.get("topics", [])
                week_idx = 1
                
                for node in nodes:
                    # Filter for core topic labels
                    title = node.get("title") or node.get("label") or node.get("text")
                    
                    if title and len(title) > 2 and not title.lower().startswith("http"):
                        parsed_records.append({
                            "roadmap_id": f"RM_{slug[:3].upper()}_W{week_idx}",
                            "target_skill": display_name,
                            "week_number": week_idx,
                            "milestone_title": title.strip(),
                            "learning_action": f"Master {title.strip()} concepts as structured in official roadmap.sh guidelines.",
                            "project_deliverable": f"Complete hands-on module or project task for {title.strip()}."
                        })
                        week_idx += 1
                        
                print(f"✅ Extracted {week_idx - 1} official nodes for {display_name}")
            else:
                print(f"⚠️ Could not retrieve URL (Status Code: {res.status_code})")
        except Exception as e:
            print(f"❌ Error fetching {slug}: {e}")

    if parsed_records:
        os.makedirs(DATA_DIR, exist_ok=True)
        df = pd.DataFrame(parsed_records)
        df.to_csv(ROADMAPS_CSV, index=False)
        print(f"\n🎉 Successfully saved {len(df)} official nodes to {ROADMAPS_CSV}")

if __name__ == "__main__":
    parse_roadmap_json()