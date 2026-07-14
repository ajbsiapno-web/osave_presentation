import re

for file in ['index.html', 'index_template.html']:
    with open(file, 'r', encoding='utf-8') as f:
        html = f.read()
    
    html = re.sub(r'<html lang="en">', '<html lang="en" data-theme="light">', html)
    with open(file, 'w', encoding='utf-8') as f:
        f.write(html)

with open('app.js', 'r', encoding='utf-8') as f:
    js = f.read()

# Change let isLightMode = localStorage.getItem('theme') === 'light';
# To let isLightMode = localStorage.getItem('theme') !== 'dark';
js = js.replace("let isLightMode = localStorage.getItem('theme') === 'light';", "let isLightMode = localStorage.getItem('theme') !== 'dark';")

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(js)
print('Theme fix applied')
