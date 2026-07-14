import os

def build_presentation():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    template_path = os.path.join(base_dir, "index_template.html")
    output_path = os.path.join(base_dir, "index.html")
    slides_dir = os.path.join(base_dir, "slides")

    slide_names = [
        "slide_01_title.html",
        "slide_02_structure.html",
        "slide_04_achievements.html",
        "slide_04_revenue.html",
        "slide_05_savings.html",
        "slide_06_capital.html",
        "slide_09_demand.html",
        "slide_10_logistics.html",
        "slide_11_technology.html",
        "slide_12_hanvin.html",
        "slide_13_qa.html"
    ]

    slides_content = []
    for file_name in slide_names:
        file_path = os.path.join(slides_dir, file_name)
        if os.path.exists(file_path):
            with open(file_path, 'r', encoding='utf-8') as sf:
                slides_content.append(sf.read())
        else:
            print(f"Warning: {file_name} not found.")

    merged_slides = ""

    with open(template_path, 'r', encoding='utf-8') as tf:
        template = tf.read()

    final_html = template.replace("<!-- {{SLIDES_CONTENT}} -->", merged_slides)

    with open(output_path, 'w', encoding='utf-8') as of:
        of.write(final_html)
    print(f"Successfully compiled index.html without inlined slides")

if __name__ == '__main__':
    build_presentation()
