"""Run the local academic website. Requires Python 3; no packages needed."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser
from refresh_publications import refresh as refresh_publications
from refresh_teaching import refresh as refresh_teaching
from refresh_profile import refresh as refresh_profile
refresh_publications()
refresh_teaching()
refresh_profile()
directory = Path(__file__).resolve().parent
handler = partial(SimpleHTTPRequestHandler, directory=str(directory))
with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
    url = f"http://127.0.0.1:{server.server_port}/index.html"
    print(f"Website: {url}\nPress Ctrl+C to stop the server.")
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
