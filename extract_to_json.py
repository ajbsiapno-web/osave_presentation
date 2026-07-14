import os, json, re

SLIDES_DIR = "slides"
DATA_FILE = "project_data.json"

project_data = {}
if os.path.exists(DATA_FILE):
    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        project_data = json.load(f)

for filename in os.listdir(SLIDES_DIR):
    if not filename.endswith(".html"): continue
    slide_id = filename.replace(".html", "")
    
    filepath = os.path.join(SLIDES_DIR, filename)
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    def replace_items(m):
        raw_json = m.group(1)
        if raw_json.startswith("{{"): return m.group(0)
        try:
            val = json.loads(raw_json)
        except:
            return m.group(0)
        key = f"{slide_id}_items_{len(project_data)}"
        project_data[key] = val
        return f"data-items='{{{{{key}}}}}'"
        
    content = re.sub(r"data-items='(.*?)'", replace_items, content)
    
    def replace_total(m):
        val = m.group(1)
        if val.startswith("{{"): return m.group(0)
        key = f"{slide_id}_total_{len(project_data)}"
        project_data[key] = val
        return f'data-total="{{{{{key}}}}}"'
        
    content = re.sub(r'data-total="(.*?)"', replace_total, content)
    
    def replace_caption(m):
        val = m.group(1)
        if val.startswith("{{"): return m.group(0)
        key = f"{slide_id}_caption_{len(project_data)}"
        project_data[key] = val
        return f'data-caption="{{{{{key}}}}}"'
        
    content = re.sub(r'data-caption="(.*?)"', replace_caption, content)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

with open(DATA_FILE, 'w', encoding='utf-8') as f:
    json.dump(project_data, f, indent=2, ensure_ascii=False)

print("Done extracting to project_data.json")
