with open(r'C:\Users\Admin\Downloads\Presentation Website\app.js', 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace('if (slideIndex === 4)', 'if (window.PresentationConfig.slides[slideIndex].file.includes("slide_05_savings"))')
text = text.replace('if (slideIndex === 5)', 'if (window.PresentationConfig.slides[slideIndex].file.includes("slide_06_capital"))')
text = text.replace('if (slideIndex === 9)', 'if (window.PresentationConfig.slides[slideIndex].file.includes("slide_09_demand"))')

with open(r'C:\Users\Admin\Downloads\Presentation Website\app.js', 'w', encoding='utf-8') as f:
    f.write(text)
print("app.js fixed!")
