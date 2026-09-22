import os
import shutil
import kagglehub

def fetch_onet_data():
    print("Downloading O*NET 27.2 dataset from Kaggle...")
    # 1. Download dataset via kagglehub
    download_path = kagglehub.dataset_download("khaliladimassi/onet-272-database")
    print("Downloaded to temporary path:", download_path)

    # 2. Target path: ml_engine/data/raw/
    script_dir = os.path.dirname(os.path.abspath(__file__))
    target_dir = os.path.abspath(os.path.join(script_dir, "..", "data", "raw"))
    os.makedirs(target_dir, exist_ok=True)

    # 3. Search and copy Technology Skills file
    found = False
    for root, dirs, files in os.walk(download_path):
        for file in files:
            if "Technology Skills" in file:
                source_file = os.path.join(root, file)
                destination_file = os.path.join(target_dir, "Technology Skills.csv")

                shutil.copy(source_file, destination_file)
                print(f"✓ Success! Copied '{file}' to '{destination_file}'")
                found = True
                break

    if not found:
        print("⚠️ Technology Skills file not found in downloaded dataset. Check folder contents manually.")

if __name__ == "__main__":
    fetch_onet_data()