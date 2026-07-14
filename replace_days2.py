import re

with open(r'C:\Users\Admin\Downloads\Presentation Website\dashboard_app\assets\index-fixed.js', 'r', encoding='utf-8') as f:
    text = f.read()

match = re.search(r'q2=\[\{label:"Purchase Order",.*?(?=\])\]', text)
if match:
    original_str = match.group(0)
    s = original_str
    s = re.sub(r'(label:"Purchase Order",days:)\d+', r'\g<1>5', s)
    s = re.sub(r'(label:"Purchase Order".*?pct:)[0-9.]+', r'\g<1>7.2', s)
    s = re.sub(r'(label:"Weekly Shipment".*?pct:)[0-9.]+', r'\g<1>10.1', s)
    s = re.sub(r'(label:"Warehouse",days:)\d+', r'\g<1>8', s)
    s = re.sub(r'(label:"Warehouse".*?pct:)[0-9.]+', r'\g<1>11.6', s)
    s = re.sub(r'(label:"Daily Production".*?pct:)[0-9.]+', r'\g<1>1.4', s)
    s = re.sub(r'(label:"Daily Delivery[^"]*",days:)\d+', r'\g<1>3', s)
    s = re.sub(r'(label:"Daily Delivery[^"]*".*?pct:)[0-9.]+', r'\g<1>4.3', s)
    s = re.sub(r'(label:"Collection \(Fixed 45-Day DSO\)".*?pct:)[0-9.]+', r'\g<1>65.2', s)
    
    text = text.replace(original_str, s)
    
    with open(r'C:\Users\Admin\Downloads\Presentation Website\dashboard_app\assets\index-fixed.js', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Replaced successfully!")
else:
    print("Not found!")
