import re
with open("dashboard_app/assets/index-DwU0qr9N.js", "r", encoding="utf-8") as f:
    code = f.read()
strings = re.findall(r'"([A-Z][A-Za-z0-9\s]{4,})"', code)
print("\n".join(list(set(strings))))
