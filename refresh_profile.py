"""Synchronize the browser-only data snapshot from exp.txt and honour.txt."""
import json
import os
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parent
SOURCES = ('exp.txt', 'honour.txt')

def refresh():
    data = {name: (ROOT / name).read_text(encoding='utf-8-sig') for name in SOURCES}
    content = '// Generated from exp.txt and honour.txt. Edit the text files instead.\n'
    content += 'window.PROFILE_TEXT = ' + json.dumps(data, ensure_ascii=True) + ';\n'
    target = ROOT / 'profile-offline.js'
    if target.exists() and target.read_text(encoding='utf-8') == content:
        return False
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=ROOT, delete=False) as f:
        f.write(content)
        temp = Path(f.name)
    os.replace(temp, target)
    print('Updated profile-offline.js from exp.txt and honour.txt.', flush=True)
    return True

if __name__ == '__main__':
    refresh()
