"""Generate the gallery index from immediate subfolders of photogallery."""
import json
import os
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parent
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg", ".bmp", ".ico"}

def scan(root=ROOT):
    directory = root / "photogallery"
    if not directory.is_dir():
        return []
    albums = []
    for folder in sorted(directory.iterdir(), key=lambda p: (p.name.casefold(), p.name)):
        if folder.name.startswith(".") or not folder.is_dir() or folder.is_symlink():
            continue
        images = [p.name for p in sorted(folder.iterdir(), key=lambda p: (p.name.casefold(), p.name))
                  if p.is_file() and not p.is_symlink() and not p.name.startswith(".") and p.suffix.lower() in EXTENSIONS]
        albums.append({"name": folder.name, "images": images})
    return albums

def refresh(root=ROOT, albums=None):
    albums = scan(root) if albums is None else albums
    content = "// Generated from photogallery; do not edit.\nwindow.GALLERY_ALBUMS = " + json.dumps(albums, ensure_ascii=True) + ";\n"
    target = root / "gallery-offline.js"
    if target.exists() and target.read_text(encoding="utf-8") == content:
        return False
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=root, delete=False) as handle:
        handle.write(content)
        temporary = Path(handle.name)
    os.replace(temporary, target)
    print(f"Gallery updated: {len(albums)} albums, {sum(len(a['images']) for a in albums)} images.", flush=True)
    return True

if __name__ == "__main__":
    refresh()
