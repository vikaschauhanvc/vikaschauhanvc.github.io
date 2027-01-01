'use strict';
(() => {
  const body = document.querySelector('[data-profile-source]');
  if (!body) return;
  const source = body.dataset.profileSource;
  const kind = body.dataset.profileKind;
  const fields = kind === 'experience'
    ? ['Designation', 'Institute / Organization', 'Duration']
    : ['Award / Honour / Achievement', 'Year'];
  const local = location.protocol === 'file:';
  let lastText = null;
  let pending = false;

  // Accept both individual and combined institute/organization labels.
  // Normalize whitespace, punctuation, and British spelling in field names.
  function normalizeField(label) {
    return label.toLowerCase().replace(/organisation/g, 'organization')
      .replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
  }

  function getField(label) {
    const key = normalizeField(label);
    if (kind === 'experience' && [
      'institute', 'institution', 'organization', 'instituteorganization',
      'institutionorganization', 'instituteororganization', 'institutionororganization',
      'organizationinstitute', 'organizationinstitution'
    ].includes(key)) return 'Institute / Organization';
    return fields.find(field => normalizeField(field) === key);
  }

  // The first field begins a new record. Blank lines and field order after
  // the first field are flexible. Colons inside field values are retained.
  function parse(text) {
    const records = [];
    let record = null;
    for (const line of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
      const colon = line.indexOf(':');
      if (colon === -1) continue;
      const field = getField(line.slice(0, colon));
      if (!field) continue;
      const value = line.slice(colon + 1).trim();
      if (field === fields[0]) {
        if (record && record[fields[0]]) records.push(record);
        record = {};
      }
      if (record) record[field] = value;
    }
    if (record && record[fields[0]]) records.push(record);
    if (text.trim() && !records.length) {
      throw new Error('No valid records in ' + source);
    }
    return records;
  }

  function message(text) {
    const row = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = fields.length + 1;
    cell.textContent = text;
    row.append(cell);
    body.replaceChildren(row);
  }

  function render(text) {
    if (text === lastText) return;
    const entries = parse(text);
    if (!entries.length) {
      message(kind === 'experience' ? 'No experience entries listed.' : 'No awards or honours listed.');
    } else {
      const fragment = document.createDocumentFragment();
      entries.forEach((entry, index) => {
        const row = document.createElement('tr');
        const number = document.createElement('td');
        number.className = 'experience-number';
        number.textContent = String(index + 1);
        row.append(number);
        fields.forEach((field, i) => {
          const cell = document.createElement(i === 0 ? 'th' : 'td');
          if (i === 0) cell.scope = 'row';
          cell.textContent = entry[field] || '—';
          row.append(cell);
        });
        fragment.append(row);
      });
      body.replaceChildren(fragment);
    }
    lastText = text;
  }

  // Local file:// pages cannot fetch sibling text files in standard Chrome.
  // The generated companion is refreshed by watch_profile.py.
  function loadOfflineSnapshot() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = './profile-offline.js?v=' + Date.now();
      script.onload = () => {
        script.remove();
        const text = window.PROFILE_TEXT?.[source];
        if (typeof text === 'string') resolve(text);
        else reject(new Error('Missing offline snapshot'));
      };
      script.onerror = () => { script.remove(); reject(new Error('Missing offline script')); };
      document.head.append(script);
    });
  }

  async function refresh() {
    if (pending) return;
    pending = true;
    try {
      let text;
      if (local) {
        text = await loadOfflineSnapshot();
      } else {
        const response = await fetch('./' + source, {cache:'no-store'});
        if (!response.ok) throw new Error('HTTP ' + response.status);
        text = await response.text();
      }
      render(text);
    } catch (error) {
      if (lastText === null) message('Information unavailable. Check ' + source + '.');
      console.warn('Unable to refresh ' + source, error);
    } finally {
      pending = false;
    }
  }

  if (local && typeof window.PROFILE_TEXT?.[source] === 'string') {
    try { render(window.PROFILE_TEXT[source]); } catch (error) { console.warn(error); }
  }
  refresh();
  window.setInterval(refresh, 5000);
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
})();
