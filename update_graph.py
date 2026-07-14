import re

with open(r'C:\Users\Admin\Downloads\Presentation Website\slides\slide_09_demand.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Add hover CSS
css_to_add = """
        <style>
          .demand-bar-col { cursor: pointer; }
          .demand-bar-col:hover .d-bar { filter: brightness(1.2); transform: scaleX(1.1); }
          .demand-bar-col:hover .bar-val-popup { transform: scale(1.3) translateY(-4px); text-shadow: 0 0 10px currentColor; }
          .bar-val-popup { transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
          .d-bar { transition: height 1.2s cubic-bezier(0.25, 1, 0.5, 1), transform 0.3s ease, filter 0.3s ease !important; }
        </style>
"""

# Insert CSS before the chart container
text = text.replace('<div class="demand-chart-container"', css_to_add + '<div class="demand-chart-container"')

# Replacement data for the 7 bars
bars = [
    ("6.8K", "100%", "#0ea5e9", "14, 165, 233", "PLR"),
    ("4.9K", "72%", "#6366f1", "99, 102, 241", "PMP"),
    ("4.3K", "62.7%", "#a855f7", "168, 85, 247", "NAG"),
    ("3.8K", "55.7%", "#d946ef", "217, 70, 239", "VIL"),
    ("3.4K", "49.5%", "#f43f5e", "244, 63, 94", "MEY"),
    ("3.3K", "48.7%", "#f97316", "249, 115, 22", "NVE"),
    ("840", "12.2%", "#10b981", "16, 185, 129", "TAY")
]

new_bars_html = ""
for val, height, hex_col, rgb_col, lbl in bars:
    new_bars_html += f"""
            <div class="demand-bar-col" style="display: flex; flex-direction: column; align-items: center; width: 12%; height: 100%; justify-content: flex-end; position: relative; z-index: 2; color: {hex_col};">
              <span class="bar-val-popup" style="font-size: 9px; font-weight: 800; margin-bottom: 8px;">{val}</span>
              <div class="d-bar" data-height="{height}" style="width: 100%; height: 0%; background: linear-gradient(180deg, rgba({rgb_col}, 0.85) 0%, rgba({rgb_col}, 0.1) 100%); border-top: 3px solid {hex_col}; border-radius: 6px 6px 0 0; box-shadow: 0 0 15px rgba({rgb_col}, 0.35);"></div>
              <span class="bar-lbl-under" style="font-size: 9px; color: var(--text-secondary); margin-top: 10px; font-weight: 700;">{lbl}</span>
            </div>
"""

# Replace the entire <div class="demand-bars">...</div> contents
match = re.search(r'(<div class="demand-bars"[^>]*>)(.*?)(</div>\s*</div>)', text, re.DOTALL)
if match:
    # Preserve grid lines
    grid_lines = """
            <div style="position: absolute; width: 100%; border-top: 1px dashed rgba(var(--rgb-glass),0.05); top: 0;"></div>
            <div style="position: absolute; width: 100%; border-top: 1px dashed rgba(var(--rgb-glass),0.05); top: 25%;"></div>
            <div style="position: absolute; width: 100%; border-top: 1px dashed rgba(var(--rgb-glass),0.05); top: 50%;"></div>
            <div style="position: absolute; width: 100%; border-top: 1px dashed rgba(var(--rgb-glass),0.05); top: 75%;"></div>
    """
    
    new_content = match.group(1) + grid_lines + new_bars_html + "          </div>\n"
    text = text[:match.start()] + new_content + text[match.end()-6:]

with open(r'C:\Users\Admin\Downloads\Presentation Website\slides\slide_09_demand.html', 'w', encoding='utf-8') as f:
    f.write(text)
print("Updated slide_09_demand.html graph")
