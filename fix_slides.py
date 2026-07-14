import os
import re

replacements = {
    '#0c2340': 'var(--slide-grad-1)',
    '#030a16': 'var(--slide-grad-2)',
    'rgba(10, 14, 26,': 'rgba(var(--rgb-dark-bg),',
    'rgba(10,14,26,': 'rgba(var(--rgb-dark-bg),',
    'rgba(8, 10, 20,': 'rgba(var(--rgb-dark-bg),',
    'rgba(8, 12, 24,': 'rgba(var(--rgb-dark-bg),',
    'rgba(3, 6, 12,': 'rgba(var(--rgb-dark-bg),',
    'rgba(12, 10, 8,': 'rgba(var(--rgb-dark-bg),',
    '#0f172a': 'var(--bg-dark)',
    '#1e293b': 'var(--bg-card)',
    '#070e1e': 'var(--slide-grad-2)',
    '#08213b': 'var(--slide-grad-1)',
    '#030814': 'var(--slide-grad-2)',
    '#151d3b': 'var(--slide-grad-1)',
    '#070a13': 'var(--slide-grad-2)',
    '#090d16': 'var(--slide-grad-2)',
    'rgba(255,255,255,': 'rgba(var(--rgb-glass),',
    'rgba(255, 255, 255,': 'rgba(var(--rgb-glass),',
    'color: white': 'color: var(--text-primary)',
    'color: #fff': 'color: var(--text-primary)',
    'color: #f8fafc': 'color: var(--text-primary)',
    'color: #94a3b8': 'color: var(--text-secondary)',
    'color: #cbd5e1': 'color: var(--text-secondary)',
    'color: #38bdf8': 'color: var(--color-sky)',
    'color: #7dd3fc': 'color: var(--color-sky-light)',
    'color: #0ea5e9': 'color: var(--color-sky-dark)',
}

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    for old, new in replacements.items():
        content = content.replace(old, new)
        
    content = re.sub(r'text-shadow:\s*([^;]+);', r'text-shadow: var(--ts-override, \1);', content)
        
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

for f in os.listdir('slides'):
    if f.endswith('.html'):
        process_file(os.path.join('slides', f))
