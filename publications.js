'use strict';

// Reads standard BibTeX entries, including nested braces, quoted values,
// numeric fields, @string macros and concatenated values.
function parseBibTeX(text) {
  let i = 0;
  const entries = [];
  const macros = Object.assign(Object.create(null), {
    jan:'January',feb:'February',mar:'March',apr:'April',may:'May',jun:'June',
    jul:'July',aug:'August',sep:'September',oct:'October',nov:'November',dec:'December'
  });

  function skip() {
    while (i < text.length) {
      if (/\s/.test(text[i])) i++;
      else if (text[i] === '%') {
        while (i < text.length && text[i] !== '\n') i++;
      } else break;
    }
  }

  function word() {
    skip();
    const m = /^[\w:./+\-]+/.exec(text.slice(i));
    if (!m) throw Error('Expected identifier at character ' + i);
    i += m[0].length;
    return m[0];
  }

  function expect(c) {
    skip();
    if (text[i++] !== c) throw Error('Expected ' + c + ' at character ' + (i - 1));
  }

  function atom() {
    skip();
    const start = text[i];
    if (start !== '{' && start !== '"') {
      const w = word();
      return macros[w.toLowerCase()] ?? w;
    }
    i++;
    let depth = 0, out = '';
    while (i < text.length) {
      const c = text[i++];
      if (c === '\\' && i < text.length) {
        out += c + text[i++];
        continue;
      }
      if (c === '}' && depth === 0 && start === '{') return out;
      if (c === '"' && depth === 0 && start === '"') return out;
      if (c === '{') depth++;
      if (c === '}') depth--;
      out += c;
    }
    throw Error('Unclosed BibTeX value');
  }

  function value() {
    let v = atom();
    skip();
    while (text[i] === '#') {
      i++;
      v += atom();
      skip();
    }
    return v;
  }

  while (i < text.length) {
    skip();
    if (i >= text.length) break;
    if (text[i] !== '@') { i++; continue; }
    i++;
    const type = word().toLowerCase();
    skip();
    const open = text[i++];
    if (open !== '{' && open !== '(') throw Error('Expected entry delimiter');
    const close = open === '{' ? '}' : ')';

    if (type === 'comment' || type === 'preamble') {
      let depth = 1;
      while (i < text.length && depth) {
        const c = text[i++];
        if (c === open) depth++;
        if (c === close) depth--;
      }
      continue;
    }

    if (type === 'string') {
      const k = word().toLowerCase();
      expect('=');
      macros[k] = value();
      skip();
      if (text[i] === ',') i++;
      expect(close);
      continue;
    }

    const keyStart = i;
    while (i < text.length && text[i] !== ',' && text[i] !== close) i++;
    const key = text.slice(keyStart, i).trim();
    const fields = Object.create(null);
    if (text[i] === ',') i++;
    let closed = false;

    while (i < text.length) {
      skip();
      if (text[i] === close) { i++; closed = true; break; }
      if (text[i] === ',') { i++; continue; }
      const k = word().toLowerCase();
      expect('=');
      fields[k] = value();
      skip();
      if (text[i] === ',') i++;
      else if (text[i] !== close) throw Error('Missing comma or closing delimiter in ' + key);
    }

    if (!closed) throw Error('Unclosed entry: ' + key);
    entries.push({...fields, type, key});
  }
  return entries;
}

function clean(s = '') {
  const accents = {'"':'\u0308',"'":'\u0301','`':'\u0300','^':'\u0302','~':'\u0303',
    '=':'\u0304','c':'\u0327','v':'\u030c','u':'\u0306','H':'\u030b','.':'\u0307'};
  return s
    .replace(/\\(["'`^~=cvuH.])\s*\{?([a-zA-Z])\}?/g,
      (m,a,b)=>(b+accents[a]).normalize('NFC'))
    .replace(/\\(LaTeX|TeX)\b/g,'$1')
    .replace(/\\([&%_$#])/g,'$1')
    .replace(/[{}]/g,'')
    .replace(/~/g,' ')
    .replace(/\s+/g,' ')
    .trim();
}

function authorName(s) {
  if (clean(s) === 'others') return 'et al.';
  const p = clean(s).split(',').map(x => x.trim());
  return p.length === 2 ? p[1] + ' ' + p[0]
    : p.length === 3 ? p[2] + ' ' + p[0] + ', ' + p[1] : p.join(', ');
}

function category(type) {
  if (type === 'article') return 'Journal';
  if (['inproceedings','conference','proceedings'].includes(type)) return 'Conference';
  if (['phdthesis','mastersthesis','thesis'].includes(type)) return 'Thesis';
  return 'Other';
}

function element(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}

async function init() {
  const result = document.getElementById('publication-results');
  const select = document.getElementById('publication-type');
  let papers = [];
  select.disabled = true;

  function updatePapers(bibtexData) {
    // Keep distinct publications even when their BibTeX keys are repeated.
    const next = parseBibTeX(bibtexData).sort(
      (a,b)=>(Number(b.year)||0)-(Number(a.year)||0)
    );
    if (!next.length && bibtexData.trim()) throw Error('No BibTeX entries found');
    papers = next;
    const keys = new Set();
    for (const p of papers) {
      if (keys.has(p.key)) console.warn('Duplicate BibTeX key:', p.key);
      keys.add(p.key);
    }

    const other = Array.from(select.options).find(o => o.value === 'Other');
    if (papers.some(p => category(p.type) === 'Other')) {
      if (!other) select.add(new Option('Other publications', 'Other'));
    } else if (other) {
      if (select.value === 'Other') select.value = 'all';
      other.remove();
    }
    render();
  }

    function render() {
      result.replaceChildren();
      const groups = new Map();
      let n = 0;
      for (const p of papers) {
        if (select.value !== 'all' && category(p.type) !== select.value) continue;
        const year = clean(p.year) || 'Undated';
        if (!groups.has(year)) {
          const g = element('div','year-group');
          g.append(element('h2','year-heading',year));
          groups.set(year,g);
          result.append(g);
        }
        const card = element('article','paper-card');
        card.append(element('h3','',clean(p.title)||'Untitled'));
        const authors = element('p','authors');
        (p.author||'').split(/\s+and\s+/i).filter(Boolean).map(authorName)
          .forEach((name,i)=>{
            if(i) authors.append(document.createTextNode(', '));
            authors.append(/^vikas\s+chauhan$/i.test(name)
              ? element('span','me',name) : document.createTextNode(name));
          });
        card.append(authors);
        card.append(element('p','paper-venue',clean(p.journal||p.booktitle||p.school||p.institution||'')));
        const details = [
          ['Year',year],['Volume',p.volume],['Issue',p.number],
          ['Pages / article number',p.pages],['Publisher',p.publisher],
          ['Organization',p.organization],['DOI',p.doi]
        ].filter(([label,v])=>v)
         .map(([label,v])=>label+': '+clean(v).replace(/--/g,'–')).join(' · ');
        card.append(element('p','paper-details',details));
        groups.get(year).append(card);
        n++;
      }
      if (!n) result.textContent = 'No publications in this category.';
    }

  select.addEventListener('change',render);

  function showMessage(message) {
    result.replaceChildren();
    result.append(element('p', 'publication-message', message));
    select.disabled = true;
  }

  function loadBibTex(text) {
    updatePapers(text);
    select.disabled = false;
  }

  // Direct browser access: a generated companion script contains the exact
  // contents of publications.bib. No chooser, fetch, or server is needed.
  if (location.protocol === 'file:') {
    try {
      if (typeof window.PUBLICATIONS_BIBTEX !== 'string') {
        throw new Error('Missing offline publication data');
      }
      loadBibTex(window.PUBLICATIONS_BIBTEX);
    } catch (error) {
      console.error(error);
      showMessage('Offline publications could not be loaded. Run refresh_publications.py and reopen this page.');
    }
    return;
  }

  // Localhost and GitHub Pages always use the live BibTeX file.
  try {
    const response = await fetch('./publications.bib', {cache:'no-store'});
    if (!response.ok) throw new Error('publications.bib returned HTTP ' + response.status);
    loadBibTex(await response.text());
  } catch (error) {
    console.error(error);
    showMessage('Publications could not be loaded. Please check that publications.bib is available and correctly formatted.');
  }
}

init();

