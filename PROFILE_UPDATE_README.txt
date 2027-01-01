QUALIFICATIONS AND EXPERIENCE

aboutme.html — Education plus Awards & Honours, loaded from honour.txt.
experience.html — Professional experience, loaded from exp.txt.

Edit exp.txt or honour.txt with a text editor. Keep the field labels shown in
each file. Add a new record beginning with Designation: or Award / Honour /
Achievement:, respectively, and remove an entire record to delete it. The
table order mirrors the file and serial numbers are generated automatically.

HOSTED WEBSITE / LOCAL SERVER:
Upload the entire website, preserving file names. GitHub Pages loads the text
files after publishing. A visible page checks for changes every five seconds
(plus when it gains focus); GitHub deployment and caching may introduce delay.
For local testing, run python3 start_website.py from the website directory.

DIRECT BROWSER MODE (double-clicking an HTML file):
A pre-generated profile-offline.js displays the initial data without showing
a file-selection button. Standard browsers block direct reads of local TXT
files, so run python3 watch_profile.py while editing exp.txt or honour.txt.
The watcher regenerates profile-offline.js and the page checks for it every
five seconds. Alternatively run python3 refresh_profile.py once after edits.
No Python packages are required.
