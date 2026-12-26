"""Generate the direct-browser publication companion from publications.bib."""
import json
from pathlib import Path

def refresh():
    root = Path(__file__).resolve().parent
    bibtex = (root / 'publications.bib').read_text(encoding='utf-8')
    result = '// Auto-generated from publications.bib. Do not edit manually.\n'
    result += 'window.PUBLICATIONS_BIBTEX = ' + json.dumps(bibtex, ensure_ascii=True) + ';\n'
    (root / 'publications-offline.js').write_text(result, encoding='utf-8')
    print('Updated publications-offline.js from publications.bib.')

if __name__ == '__main__':
    refresh()
