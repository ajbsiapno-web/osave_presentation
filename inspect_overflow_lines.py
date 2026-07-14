with open(r"C:\Users\Admin\Downloads\Presentation Website\style.css", 'r', encoding='utf-8') as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if 'overflow' in line.lower():
        print(f"\n--- Line {idx+1} ---")
        start = max(0, idx - 3)
        end = min(len(lines), idx + 4)
        for i in range(start, end):
            clean_line = lines[i].encode('ascii', errors='replace').decode('ascii')
            print(f"{i+1}: {clean_line.strip()}")
