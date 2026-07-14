import re

with open(r'C:\Users\Admin\Downloads\Presentation Website\slides\slide_01_title.html', 'r', encoding='utf-8') as f:
    text = f.read()

substance_html = """
      <p class="subtitle" style="font-size: 16px; margin-top: 20px; margin-bottom: 30px; line-height: 1.6; color: var(--text-secondary); max-width: 480px; text-shadow: var(--ts-override, 0 2px 4px rgba(0,0,0,0.4));">
        A Comprehensive Review of Operational Efficiencies, Asset Capital Requests, and Expanded Digital Platform Sync.
      </p>
      
      <!-- Added Substance -->
      <div style="margin-top: 20px; display: flex; flex-direction: column; gap: 16px; padding: 20px; background: rgba(var(--rgb-glass), 0.03); border: 1px solid rgba(var(--rgb-glass), 0.1); border-radius: 12px; max-width: 460px; backdrop-filter: blur(8px);">
        
        <div style="display: flex; align-items: flex-start; gap: 12px;">
          <div style="width: 28px; height: 28px; border-radius: 8px; background: rgba(14, 165, 233, 0.15); border: 1px solid rgba(14, 165, 233, 0.3); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; color: #0ea5e9;">&#x2699;</div>
          <div>
            <strong style="display: block; font-size: 12px; color: var(--text-primary); letter-spacing: 0.5px; margin-bottom: 3px;">Synergized Ecosystem</strong>
            <span style="font-size: 11px; color: var(--text-secondary); line-height: 1.4; display: block;">End-to-end integration across FMCG distribution, enterprise software, and scalable infrastructure.</span>
          </div>
        </div>
        
        <div style="display: flex; align-items: flex-start; gap: 12px;">
          <div style="width: 28px; height: 28px; border-radius: 8px; background: rgba(168, 85, 247, 0.15); border: 1px solid rgba(168, 85, 247, 0.3); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; color: #c084fc;">&#x1F4CA;</div>
          <div>
            <strong style="display: block; font-size: 12px; color: var(--text-primary); letter-spacing: 0.5px; margin-bottom: 3px;">Data-Driven Logistics</strong>
            <span style="font-size: 11px; color: var(--text-secondary); line-height: 1.4; display: block;">Optimized supply chains and multi-region operations powered by Vertex ERP systems.</span>
          </div>
        </div>
        
        <div style="display: flex; align-items: flex-start; gap: 12px;">
          <div style="width: 28px; height: 28px; border-radius: 8px; background: rgba(52, 211, 153, 0.15); border: 1px solid rgba(52, 211, 153, 0.3); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; color: #34d399;">&#x26A1;</div>
          <div>
            <strong style="display: block; font-size: 12px; color: var(--text-primary); letter-spacing: 0.5px; margin-bottom: 3px;">Sustainable Expansion</strong>
            <span style="font-size: 11px; color: var(--text-secondary); line-height: 1.4; display: block;">Future-ready physical structures powered by high-capacity solar and energy-efficient facilities.</span>
          </div>
        </div>
        
      </div>
"""

# Replace the existing subtitle with the subtitle + the new substance
text = re.sub(r'<p class="subtitle".*?</p>', substance_html, text, flags=re.DOTALL)

with open(r'C:\Users\Admin\Downloads\Presentation Website\slides\slide_01_title.html', 'w', encoding='utf-8') as f:
    f.write(text)
print("Updated slide_01_title.html")
