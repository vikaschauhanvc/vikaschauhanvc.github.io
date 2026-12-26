"""Keep the offline gallery synchronized while this program runs."""
import sys
import time
import webbrowser
from refresh_gallery import ROOT, refresh

def main():
    refresh()
    if "--no-open" not in sys.argv:
        webbrowser.open((ROOT / "gallery.html").as_uri())
    print("Watching photogallery. Add folders or photos, then refresh the browser. Ctrl+C stops watching.", flush=True)
    try:
        while True:
            try:
                refresh()
            except OSError as exc:
                print(f"Gallery update delayed: {exc}", flush=True)
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nGallery watcher stopped.")

if __name__ == "__main__":
    main()
