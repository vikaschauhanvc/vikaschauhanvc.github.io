AUTOMATIC PHOTO GALLERY — Dr. Vikas Chauhan
==========================================

INSTALLATION
Extract this update ZIP into the existing website folder (the folder
containing index.html, gallery.html, style.css and photogallery).
Replace the existing gallery.html. Keep your current photogallery directory.
No changes to other pages or style.css are required.

ADDING A NEW ALBUM
Example:
  photogallery/
    CVIP 2026/
      01.jpg
      02.png
    Faculty Workshop/
      group photo.jpeg
      session.webp

Each immediate subfolder is an album, with its exact name as the heading.
Each album displays one cover photo (the first image in natural filename order).
Four album cards appear per desktop row, with the folder name below the cover.
Additional albums automatically create new rows. Click a cover to open its
photo viewer; use the on-screen arrows or keyboard arrows to navigate only
the images inside that folder. The viewer displays one photo at a time.
Hidden files and non-images are ignored. Empty folders show "No photos in
this folder yet." Folders and pictures are sorted by name.

LOCALHOST
Run python3 start_website.py (the existing launcher), or run
python3 -m http.server 8000 from the website folder and open:
  http://localhost:8000/gallery.html
Add any folder/photos and refresh. The gallery reads the live directory.
No need to run the gallery generator on localhost.

DIRECT BROWSER (double-click gallery.html)
Run this command once from the website folder:
  python3 watch_gallery.py
It opens gallery.html and watches photogallery every second. Keep the
watcher running; after adding or removing folders/photos, refresh the page.
No extra button or repeated command is needed. To update the saved gallery
once without watching, run:
  python3 refresh_gallery.py
The included gallery-offline.js contains the initial gallery index.
Without the watcher, file:// displays the last generated index, because
ordinary browsers cannot enumerate local folders automatically.

GITHUB PAGES
Upload the update files and the complete photogallery folder to your public
repository. The page detects the repository from username.github.io or
username.github.io/repository and uses the public GitHub directory API.
After committing new folders and the Pages deployment finishes, refresh.
This assumes the site's root is the repository's root and the default
branch contains its files. API availability and rate limits apply.
For a custom domain, non-default branch or a /docs folder, add a script
before gallery.js in gallery.html (set the values to match your repository):
  <script>
  window.GALLERY_GITHUB = {
    owner: "YOUR_GITHUB_USERNAME",
    repo: "YOUR_REPOSITORY",
    branch: "main",
    path: "photogallery"
  };
  </script>
For a docs-based site, set path to "docs/photogallery".
Do not put a private access token in the website.
If live listing is unavailable, the gallery shows the last generated index.
Refresh that index before uploading to any static host that does not
provide directory listing or public GitHub API access.

Supported extensions: JPG, JPEG, PNG, WEBP, GIF, AVIF, SVG, BMP, ICO.
All paths support spaces, punctuation and non-ASCII folder names.
No third-party packages required for Python scripts.
