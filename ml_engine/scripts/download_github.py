import os
import urllib.request

def fetch_github_data():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    target_dir = os.path.abspath(os.path.join(script_dir, "..", "data", "raw"))
    os.makedirs(target_dir, exist_ok=True)

    base_url = "https://raw.githubusercontent.com/github/innovationgraph/main/data/"
    files = ["languages.csv", "topics.csv"]

    print("Downloading GitHub Innovation Graph datasets...")
    for file in files:
        url = base_url + file
        dest_path = os.path.join(target_dir, file)
        try:
            urllib.request.urlretrieve(url, dest_path)
            print(f"✓ Downloaded {file} to {dest_path}")
        except Exception as e:
            print(f"❌ Failed to download {file}: {e}")

if __name__ == "__main__":
    fetch_github_data()