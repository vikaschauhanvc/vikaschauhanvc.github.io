(() => {
  "use strict";
  const gallery = document.getElementById("gallery-albums");
  const status = document.getElementById("gallery-status");
  const viewer = document.getElementById("viewer");
  const full = document.getElementById("full");
  const caption = document.getElementById("caption");
  const imagePattern = /\.(jpe?g|png|webp|gif|avif|svg|bmp|ico)$/i;
  const sort = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
  const validName = n => typeof n === "string" && n.length > 0 && !n.startsWith(".") && !/[\/\\]/.test(n);
  const isImage = n => validName(n) && imagePattern.test(n);
  const root = new URL("photogallery/", location.href);
  const offline = Array.isArray(window.GALLERY_ALBUMS) ? window.GALLERY_ALBUMS : [];
  const prev = document.getElementById("prev");
  const next = document.getElementById("next");
  let items = [], index = 0, albumName = "";

  function photoUrl(folder, file) {
    return new URL(encodeURIComponent(folder) + "/" + encodeURIComponent(file), root).href;
  }

  // One button/cover per album; remaining photos are loaded only in the viewer.
  function render(albums, warning = "") {
    gallery.replaceChildren();
    albums = albums.filter(a => a && validName(a.name) && Array.isArray(a.images)).sort((a,b) => sort(a.name,b.name));
    for (const album of albums) {
      const photos = [...new Set(album.images)].filter(isImage).sort(sort);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "album-tile";
      const cover = document.createElement("span");
      cover.className = "album-cover";
      const title = document.createElement("span");
      title.className = "album-title";
      title.textContent = album.name;
      card.append(cover, title);
      if (photos.length) {
        let coverIndex = 0;
        const img = document.createElement("img");
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", () => {
          // Use the next image if the first file is broken or unavailable.
          if (++coverIndex < photos.length) img.src = photoUrl(album.name, photos[coverIndex]);
          else { cover.replaceChildren(); cover.textContent = "Photos unavailable"; card.disabled = true; }
        });
        cover.append(img);
        img.src = photoUrl(album.name, photos[coverIndex]);
        card.addEventListener("click", () => {
          albumName = album.name;
          items = photos.map(file => ({ href: photoUrl(album.name, file), file }));
          index = coverIndex;
          show();
          if (typeof viewer.showModal === "function") viewer.showModal();
          else location.href = items[index].href;
        });
      } else {
        cover.textContent = "No photos yet";
        card.disabled = true;
      }
      gallery.append(card);
    }
    status.textContent = warning || (albums.length ? "" : "No photo albums found.");
    status.hidden = !status.textContent;
  }

  // Works with Python's SimpleHTTPServer and other hosts exposing directory indexes.
  async function directoryEntries(url) {
    const response = await fetch(url.href, { cache: "no-store" });
    if (!response.ok) throw Error("Directory listing unavailable");
    const doc = new DOMParser().parseFromString(await response.text(), "text/html");
    // Avoid mistaking a website's custom index page for a directory listing.
    if (!doc.querySelector("h1") || !/directory listing|index of/i.test(doc.querySelector("h1").textContent))
      throw Error("Directory indexing is disabled");
    const result = [];
    for (const a of doc.querySelectorAll("a[href]")) {
      let link;
      try { link = new URL(a.getAttribute("href"), url); } catch { continue; }
      if (link.origin !== url.origin || !link.pathname.startsWith(url.pathname)) continue;
      const suffix = link.pathname.slice(url.pathname.length);
      const folder = suffix.endsWith("/");
      const encoded = folder ? suffix.slice(0,-1) : suffix;
      if (!encoded || encoded.includes("/")) continue;
      let name;
      try { name = decodeURIComponent(encoded); } catch { continue; }
      if (validName(name)) result.push({ name, folder });
    }
    return result;
  }

  async function fromDirectory() {
    const folders = (await directoryEntries(root)).filter(e => e.folder);
    return Promise.all(folders.map(async f => ({
      name: f.name,
      images: (await directoryEntries(new URL(encodeURIComponent(f.name)+"/", root)))
        .filter(e => !e.folder && isImage(e.name)).map(e => e.name)
    })));
  }

  // Public GitHub Pages: infer repository from username.github.io[/repository/].
  // Optional config for a non-default branch or a site served from /docs:
  // window.GALLERY_GITHUB = { owner:"...", repo:"...", branch:"...", path:"docs/photogallery" };
  async function fromGitHub() {
    const host = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
    const parts = location.pathname.split("/").filter(Boolean);
    const config = window.GALLERY_GITHUB || (host && {
      owner: host[1],
      repo: parts.length > 1 ? decodeURIComponent(parts[0]) : location.hostname,
      path: "photogallery"
    });
    if (!config) throw Error("Not a configured GitHub Pages site");
    const base = "https://api.github.com/repos/" + encodeURIComponent(config.owner) +
      "/" + encodeURIComponent(config.repo) + "/contents/";
    const path = (config.path || "photogallery").split("/").map(encodeURIComponent).join("/");
    const query = config.branch ? "?ref=" + encodeURIComponent(config.branch) : "";
    async function entries(suffix) {
      const response = await fetch(base + suffix + query, { cache: "no-store", headers: { Accept:"application/vnd.github+json" } });
      if (!response.ok) throw Error("GitHub directory data unavailable");
      const data = await response.json();
      if (!Array.isArray(data)) throw Error("Invalid directory data");
      return data;
    }
    const folders = (await entries(path)).filter(e => e.type === "dir" && validName(e.name));
    return Promise.all(folders.map(async f => ({
      name: f.name,
      images: (await entries(path + "/" + encodeURIComponent(f.name))).filter(e => e.type === "file" && isImage(e.name)).map(e => e.name)
    })));
  }

  async function load() {
    if (location.protocol === "file:") {
      render(offline);
      return;
    }
    // Display bundled data immediately, then update from the live directory.
    render(offline);
    try {
      const github = /\.github\.io$/i.test(location.hostname) || window.GALLERY_GITHUB;
      render(await (github ? fromGitHub() : fromDirectory()));
    } catch {
      // On a static host with indexing disabled, the generated index still works.
      render(offline, "Showing the last generated gallery. Live folder listing is unavailable.");
    }
  }

  function show() {
    if (!items.length) return;
    const a = items[index];
    full.alt = albumName + " — " + a.file;
    full.src = a.href;
    caption.textContent = albumName + " — " + (index + 1) + " / " + items.length;
    prev.disabled = next.disabled = items.length < 2;
  }
  function move(n) {
    if (items.length < 2) return;
    index = (index + n + items.length) % items.length;
    show();
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  document.getElementById("close").onclick = () => viewer.close();
  viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
  });
  viewer.addEventListener("close", () => { full.removeAttribute("src"); items = []; });
  load();
})();
