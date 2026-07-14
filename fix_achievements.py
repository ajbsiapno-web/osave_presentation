
import re

with open('slides/slide_04_achievements.html', 'r', encoding='utf-8') as f:
    html = f.read()

# 1. Change Denver to Dever
html = html.replace('Denver Energy', 'Dever Energy')

# 2. Change Men2 Warehouse Manila and Men2 Offices Manila
html = html.replace('MEN2 Warehouse Manila', 'Men2 Dagupan Warehouse')
html = html.replace('MEN2 Offices Manila', 'Men2 Dagupan Offices')

# 3. Reorder Kopiko Engagement
# The structure is:
# <!-- Bullet 1 --> ... </div>
# <!-- Bullet 2 --> ... </div>
# <!-- Bullet 3 --> ... </div>

bullet1_pattern = re.compile(r'(<!-- Bullet 1 -->\s*<div class=\"achievement-bullet\".*?title=\"Click to view Ecoessentials \(Kopiko\) contract\">.*?</div>)', re.DOTALL)
bullet2_pattern = re.compile(r'(<!-- Bullet 2 -->\s*<div class=\"achievement-bullet\".*?title=\"Click to view Foodsphere contract\">.*?</div>)', re.DOTALL)
bullet3_pattern = re.compile(r'(<!-- Bullet 3 -->\s*<div class=\"achievement-bullet\".*?title=\"Click to view San Carlos launch details\">.*?</div>)', re.DOTALL)

b1 = bullet1_pattern.search(html)
b2 = bullet2_pattern.search(html)
b3 = bullet3_pattern.search(html)

if b1 and b2 and b3:
    # Replace the text of bullet 1 with bullet 2, bullet 2 with bullet 3, and bullet 3 with bullet 1
    # Wait, it's safer to extract the entire block from <!-- Bullet 1 --> to the end of <!-- Bullet 3 -->
    
    start_idx = b1.start()
    end_idx = b3.end()
    
    original_block = html[start_idx:end_idx]
    
    # Construct new block
    # We want: Foodsphere (was 2) -> Dealerover (was 3) -> Kopiko (was 1)
    
    # We should also rename the HTML comments to match the new order, to keep it clean.
    new_b1 = b2.group(1).replace('<!-- Bullet 2 -->', '<!-- Bullet 1 -->')
    new_b2 = b3.group(1).replace('<!-- Bullet 3 -->', '<!-- Bullet 2 -->')
    new_b3 = b1.group(1).replace('<!-- Bullet 1 -->', '<!-- Bullet 3 -->')
    
    new_block = new_b1 + '\n\n          ' + new_b2 + '\n\n          ' + new_b3
    
    html = html[:start_idx] + new_block + html[end_idx:]
    print('Reordered successfully')
else:
    print('Failed to find bullets')

with open('slides/slide_04_achievements.html', 'w', encoding='utf-8') as f:
    f.write(html)

