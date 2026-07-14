import re
with open(r'C:\Users\Admin\Downloads\Presentation Website\dashboard_app\assets\index-fixed.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = r'q2=\[\{label:"Purchase Order",days:1,color:Ee,pct:1.8\},\{label:"Weekly Shipment",days:7,color:kr,pct:12.7\},\{label:"Warehouse",days:2,color:"#2375A8",pct:3.6\},\{label:"Daily Production",days:1,color:R2,pct:1.8\},\{label:"Daily Delivery \+'' O!save",days:1,color:\$e,pct:1.8\},\{label:"Collection \(Fixed 45-Day DSO\)",days:45,color:"#1B5E40",pct:81.8\}\]'

match = re.search(r'q2=\[\{label:"Purchase Order",.*?(?=\])\]', text)
if match:
    print('Found via regex:')
    print(match.group(0))
    
    # We will just replace the exact match!
    # Let's construct the replacement string properly.
    new_q2 = 'q2=[{label:"Purchase Order",days:5,color:Ee,pct:7.2},{label:"Weekly Shipment",days:7,color:kr,pct:10.1},{label:"Warehouse",days:8,color:"#2375A8",pct:11.6},{label:"Daily Production",days:1,color:R2,pct:1.4},{label:"Daily Delivery \\u2013+ O!save",days:3,color:$e,pct:4.3},{label:"Collection (Fixed 45-Day DSO)",days:45,color:"#1B5E40",pct:65.2}]'
    # Wait, the funny character in "Daily Delivery \xef\xbf\xbd+' O!save" can be tricky. Let's just preserve it.
    original_str = match.group(0)
    
    # Let's use regex substitutions on the matched string
    s = original_str
    s = re.sub(r'(label:"Purchase Order",days:)\d+', r'\g<1>5', s)
    s = re.sub(r'(label:"Purchase Order".*?pct:)[0-9.]+', r'\g<1>7.2', s)
    
    # Weekly shipment is already 7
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
