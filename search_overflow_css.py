with open(r"C:\Users\Admin\Downloads\Presentation Website\style.css", 'r', encoding='utf-8') as f:
    css = f.read()

import re
matches = []
for idx, line in enumerate(css.splitlines()):
    if 'overflow' in line.lower():
        clean_line = line.encode('ascii', errors='replace').decode('ascii')
        matches.append(f"Line {idx+1}: {clean_line.strip()}")
print("Occurrences of 'overflow' in style.css:")
print("\n".join(matches))
