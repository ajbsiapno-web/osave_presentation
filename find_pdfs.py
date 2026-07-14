import os

search_dir = r"C:\Users\Admin\Downloads\Presentation Website"
pdf_files = []
for root, dirs, files in os.walk(search_dir):
    for f in files:
        if f.endswith('.pdf'):
            pdf_files.append(os.path.join(root, f))

print("Found PDF files:")
for p in pdf_files:
    print(f"  {os.path.relpath(p, search_dir)} ({os.path.getsize(p)} bytes)")
