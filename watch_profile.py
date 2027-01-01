"""Refresh offline profile data automatically when either text file is saved."""
from time import sleep
from refresh_profile import refresh

if __name__ == '__main__':
    print('Watching exp.txt and honour.txt. Press Ctrl+C to stop.', flush=True)
    try:
        while True:
            try:
                refresh()
            except (OSError, UnicodeError) as exc:
                print(f'Waiting for profile text files: {exc}', flush=True)
            sleep(1)
    except KeyboardInterrupt:
        pass
