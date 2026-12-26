"""Keep the direct-browser teaching data synchronized while this script runs."""
from pathlib import Path
from time import sleep
import sys
import webbrowser
from refresh_teaching import refresh

def main():
    root = Path(__file__).resolve().parent
    source = root / 'teach.txt'
    previous = None
    opened = False
    print('Watching teach.txt. Save your changes, wait for the update message, then refresh the browser. Press Ctrl+C to stop.', flush=True)
    try:
        while True:
            try:
                data = source.read_text(encoding='utf-8-sig')
                if data != previous:
                    refresh(data)
                    previous = data
                    if not opened and '--no-open' not in sys.argv:
                        webbrowser.open((root / 'teaching.html').as_uri())
                        opened = True
            except (OSError, UnicodeError) as exc:
                print(f'Waiting for teach.txt: {exc}', flush=True)
            sleep(0.5)
    except KeyboardInterrupt:
        print('\nTeaching synchronization stopped.', flush=True)

if __name__ == '__main__':
    main()
