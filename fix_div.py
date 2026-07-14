with open(r'C:\Users\Admin\Downloads\Presentation Website\slides\slide_09_demand.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re

# We will just search for the specific structure and remove the extra </div>
# The structure is:
#               <span class="bar-lbl-under" style="font-size: 9px; color: var(--text-secondary); margin-top: 10px; font-weight: 700;">TAY</span>
#               </div>
#             </div>
#   </div>
#           
#           <div style="font-size: 9.5px;

old_str = '''              <span class="bar-lbl-under" style="font-size: 9px; color: var(--text-secondary); margin-top: 10px; font-weight: 700;">TAY</span>
              </div>
            </div>
  </div>
          
          <div style="font-size: 9.5px;'''

new_str = '''              <span class="bar-lbl-under" style="font-size: 9px; color: var(--text-secondary); margin-top: 10px; font-weight: 700;">TAY</span>
              </div>
            </div>
          
          <div style="font-size: 9.5px;'''

if old_str in text:
    text = text.replace(old_str, new_str)
    with open(r'C:\Users\Admin\Downloads\Presentation Website\slides\slide_09_demand.html', 'w', encoding='utf-8') as f:
        f.write(text)
    print("Fixed successfully!")
else:
    print("String not found! Let me use regex.")
    match = re.search(r'(TAY</span>\s*</div>\s*</div>)\s*</div>(\s*<div style="font-size: 9\.5px;)', text)
    if match:
        text = text[:match.start()] + match.group(1) + match.group(2) + text[match.end():]
        with open(r'C:\Users\Admin\Downloads\Presentation Website\slides\slide_09_demand.html', 'w', encoding='utf-8') as f:
            f.write(text)
        print("Fixed via regex!")
    else:
        print("Still not found.")
