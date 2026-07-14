import re

with open('slides/slide_04_achievements.html', 'r', encoding='utf-8') as f:
    html = f.read()

parts = html.split('FMCG & Logistics')

p_k = re.compile(r'<!-- Bullet [0-9] -->\s*<div class="achievement-bullet".*?Kopiko Engagement.*?</div>', re.DOTALL)
p_f = re.compile(r'<!-- Bullet [0-9] -->\s*<div class="achievement-bullet".*?Foodsphere Frozen.*?</div>', re.DOTALL)
p_d = re.compile(r'<!-- Bullet [0-9] -->\s*<div class="achievement-bullet".*?Dealerover Opening.*?</div>', re.DOTALL)

for i in range(1, len(parts)):
    part = parts[i]
    m_k = p_k.search(part)
    m_f = p_f.search(part)
    m_d = p_d.search(part)
    
    if m_k and m_f and m_d:
        start = min(m_k.start(), m_f.start(), m_d.start())
        end = max(m_k.end(), m_f.end(), m_d.end())
        
        k_str = m_k.group(0)
        f_str = m_f.group(0)
        d_str = m_d.group(0)
        
        f_str = re.sub(r'<!-- Bullet [0-9] -->', '<!-- Bullet 1 -->', f_str)
        d_str = re.sub(r'<!-- Bullet [0-9] -->', '<!-- Bullet 2 -->', d_str)
        k_str = re.sub(r'<!-- Bullet [0-9] -->', '<!-- Bullet 3 -->', k_str)
        
        new_block = f_str + '\n\n          ' + d_str + '\n\n          ' + k_str
        
        parts[i] = part[:start] + new_block + part[end:]

new_html = 'FMCG & Logistics'.join(parts)
with open('slides/slide_04_achievements.html', 'w', encoding='utf-8') as f:
    f.write(new_html)
print('Done!')
