"""Generate the direct-browser data companion from teach.txt."""
import json
import os
from pathlib import Path
import tempfile

def refresh(data=None):
    root = Path(__file__).resolve().parent
    if data is None:
        data = (root / 'teach.txt').read_text(encoding='utf-8-sig')
    content = '// Auto-generated from teach.txt. Do not edit manually.\n'
    content += 'window.TEACHING_TEXT = ' + json.dumps(data, ensure_ascii=True) + ';\n'
    # Write atomically so browser refreshes do not see a half-written script.
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=root, delete=False) as f:
        f.write(content)
        temporary = Path(f.name)
    os.replace(temporary, root / 'teaching-offline.js')
    print('Updated teaching-offline.js from teach.txt.', flush=True)

if __name__ == '__main__':
    refresh()
