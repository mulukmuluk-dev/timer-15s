import os
import re
import zipfile

# Read source files
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

with open('style.css', 'r', encoding='utf-8') as f:
    css = f.read()

with open('app.js', 'r', encoding='utf-8') as f:
    js = f.read()

# Inline CSS and JS into single standalone file using regex
html_bundled = re.sub(
    r'<link\s+rel=["\']stylesheet["\']\s+href=["\']style\.css(?:\?[^"\']*)?["\']\s*\/?>',
    lambda m: f'<style>\n{css}\n</style>',
    html
)
html_bundled = re.sub(
    r'<script\s+src=["\']app\.js(?:\?[^"\']*)?["\']\s*><\/script>',
    lambda m: f'<script>\n{js}\n</script>',
    html_bundled
)

target_file = 'Timer-Kraepelin-15s.html'
with open(target_file, 'w', encoding='utf-8') as f:
    f.write(html_bundled)

print(f"Bundled {target_file} ({os.path.getsize(target_file)} bytes)")

# Create zip package
zip_name = 'Timer-Kraepelin.zip'
files_to_zip = [
    'Timer-Kraepelin-15s.html',
    'index.html',
    'style.css',
    'app.js',
    'wood_hit.wav',
    'wood_hit.mp3',
    'start.bat',
    'README.md'
]
with zipfile.ZipFile(zip_name, 'w', zipfile.ZIP_DEFLATED) as z:
    for file in files_to_zip:
        if os.path.exists(file):
            z.write(file)

print(f"Created {zip_name} ({os.path.getsize(zip_name)} bytes)")
