import os
import zipfile

papers_dir = r"C:\Users\Admin\Downloads\Presentation Website\Presentation_Assets\Company Papers"

zip_files = [
    "MEN2-20260630T014659Z-3-001.zip",
    "ROOCH-20260630T014659Z-3-001.zip"
]

print("Extracting ZIP files...")
for zf in zip_files:
    zip_path = os.path.join(papers_dir, zf)
    if os.path.exists(zip_path):
        # We will extract to a directory of the same name (minus the timestamp portion or simply extract in place if it already contains folders)
        # Let's extract in place in the papers_dir
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(papers_dir)
        print(f"  Extracted {zf} successfully.")
    else:
        print(f"  Warning: {zf} not found!")
