
import re

with open('slides/slide_04_achievements.html', 'r', encoding='utf-8') as f:
    html = f.read()

# We need to find every occurrence of the sequence:
# <!-- Bullet 1 --> ... Kopiko ...
# <!-- Bullet 2 --> ... Foodsphere ...
# <!-- Bullet 3 --> ... Dealerover ...
# And turn it into:
# <!-- Bullet 1 --> ... Foodsphere ...
# <!-- Bullet 2 --> ... Dealerover ...
# <!-- Bullet 3 --> ... Kopiko ...

# Wait, the first one was already replaced by my previous script! So the first one in the file is now:
# Foodsphere -> Dealerover -> Kopiko
# But the other ones might still be Kopiko -> Foodsphere -> Dealerover.
# Actually, the safest way is to find each Kopiko, Foodsphere, Dealerover block, extract them, and re-insert them in the correct order.
# Or just restore the original from git or something? No git.

# Let's just find the text blocks manually.
b_kopiko = r'(<!-- Bullet [1-3] -->\s*<div class=\"achievement-bullet\".*?title=\"Click to view Ecoessentials \(Kopiko\) contract\">.*?</div>)'
b_foodsphere = r'(<!-- Bullet [1-3] -->\s*<div class=\"achievement-bullet\".*?title=\"Click to view Foodsphere contract\">.*?</div>)'
b_dealerover = r'(<!-- Bullet [1-3] -->\s*<div class=\"achievement-bullet\".*?title=\"Click to view San Carlos launch details\">.*?</div>)'

def reorder_match(match):
    # This match contains all three in SOME order. We want to sort them:
    # 1. Foodsphere
    # 2. Dealerover
    # 3. Kopiko
    content = match.group(0)
    kopiko_m = re.search(b_kopiko, content, re.DOTALL)
    food_m = re.search(b_foodsphere, content, re.DOTALL)
    dealer_m = re.search(b_dealerover, content, re.DOTALL)
    
    if not (kopiko_m and food_m and dealer_m):
        return content
        
    k_text = kopiko_m.group(1)
    f_text = food_m.group(1)
    d_text = dealer_m.group(1)
    
    # Rename comments
    f_text = re.sub(r'<!-- Bullet [1-3] -->', '<!-- Bullet 1 -->', f_text)
    d_text = re.sub(r'<!-- Bullet [1-3] -->', '<!-- Bullet 2 -->', d_text)
    k_text = re.sub(r'<!-- Bullet [1-3] -->', '<!-- Bullet 3 -->', k_text)
    
    return f_text + '\n\n          ' + d_text + '\n\n          ' + k_text

# We match the entire block spanning these three items.
# They are always separated by '\n\n          '
pattern = re.compile(b_kopiko + r'\s*' + b_foodsphere + r'\s*' + b_dealerover, re.DOTALL)
html = pattern.sub(reorder_match, html)

# Wait, what if they are already reordered? Then the pattern Kopiko -> Foodsphere -> Dealerover won't match.
# The pattern will only match the ones that haven't been reordered yet!
with open('slides/slide_04_achievements.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Done')

