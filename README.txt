COMPLETE ACADEMIC WEBSITE — DR. VIKAS CHAUHAN

Navigation: Home (index.html), Qualifications (aboutme.html), Teaching
(teaching.html), Research (research.html), Publications (publications.html),
Gallery (gallery.html), and Blogs (external Medium link).
All six internal pages use relative paths and the correct active-page tab.
Extract the entire ZIP together so the HTML, CSS, JS and assets stay in
the same relative locations.

The source for all publication records is publications.bib.

Direct browser use (no server):
  Double-click index.html and navigate to Publications.
  The browser automatically displays all records from publications-offline.js,
  which is generated from publications.bib. No manual file selection is needed.

After updating publications.bib:
  For automatic display in direct-browser mode, run:
      python3 refresh_publications.py
  Then refresh the browser. The companion script is generated for you;
  never edit publications-offline.js by hand.

Localhost:
  Run:
      python3 start_website.py
  This updates the offline companion and opens the local website.
  The hosted publication page reads the current publications.bib directly.

GitHub Pages:
  Upload all extracted files to the repository root. The page reads
  publications.bib directly over HTTPS. After changing the .bib file,
  reload the page. No generator is necessary for the hosted page.

Modern browsers restrict automatic file:// fetches. The generated companion
is therefore necessary for automatic double-click browser display. It is a
copy of the BibTeX file at the time of generation, not a manually maintained
second publication list. All visuals, images and navigation are retained.

Teaching:
  Add courses by editing teach.txt. Each course begins with Course Name,
  followed by Course Code, Course Level and Institute. Leave a blank line
  between courses. The table retains the file order and serial numbering.

  Localhost/GitHub Pages: save teach.txt and refresh the browser. The current
  text file is fetched directly.

  Direct browser (double-click HTML, no HTTP server):
      python3 watch_teaching.py
  Run once in the extracted website directory. It opens teaching.html and
  monitors teach.txt every half second. Leave it running. After editing and
  saving teach.txt, wait for the update message and refresh the browser.
  No file-selection button or repeated Python command is necessary.
  Without the watcher, the local HTML displays the last generated data.
  To regenerate once instead, run python3 refresh_teaching.py.
  Browsers cannot automatically fetch arbitrary sibling local files via file://.

  The start_website.py launcher starts localhost instead of direct-browser mode.
