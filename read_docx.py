import zipfile
import xml.etree.ElementTree as ET
import os

def extract_docx_text(docx_path):
    if not os.path.exists(docx_path):
        return f"Error: File not found at {docx_path}"
    
    try:
        with zipfile.ZipFile(docx_path) as z:
            xml_content = z.read("word/document.xml")
            root = ET.fromstring(xml_content)
            
            # Extract text elements
            paragraphs = []
            for p in root.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p'):
                texts = [t.text for t in p.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t') if t.text]
                p_text = "".join(texts)
                if p_text.strip():
                    paragraphs.append(p_text.strip())
            
            return "\n".join(paragraphs)
    except Exception as e:
        return f"Error reading docx: {str(e)}"

if __name__ == "__main__":
    docx_path = r"d:\Mari\Fitness Studio\Excerise List.docx"
    txt_path = r"d:\Mari\Fitness Studio\exercise_data.txt"
    
    print(f"Extracting from: {docx_path}")
    text = extract_docx_text(docx_path)
    
    with open(txt_path, "w", encoding="utf-8") as f:
        f.write(text)
        
    print(f"Extraction complete! Saved to {txt_path}")
