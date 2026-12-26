'use strict';

// Recognise the course field labels, whether each appears on a new line or
// in a comma-separated record. A new Course Name begins another course.
const teachingFields = ['Course Name', 'Course Code', 'Course Level', 'Institute'];
function parseTeaching(text) {
  const marker = /(?:^|[\r\n]+|,\s*)[ \t]*(Course Name|Course Code|Course Level|Session|Institute)\s*:\s*/gi;
  const matches = [...text.replace(/^\uFEFF/, '').matchAll(marker)];
  const normalized = text.replace(/^\uFEFF/, '');
  const courses = [];
  let current = null;
  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const key = teachingFields.find(f => f.toLowerCase() === m[1].toLowerCase());
    if (!key) continue; // Ignore any legacy Session field.
    const value = normalized.slice(m.index + m[0].length, matches[i+1]?.index ?? normalized.length).trim().replace(/,\s*$/, '').trim();
    if (key === 'Course Name') {
      if (current) courses.push(current);
      current = {};
    }
    if (current) current[key] = value;
  }
  if (current) courses.push(current);
  if (normalized.trim() && (courses.length === 0 || courses.some(c => !c['Course Name']))) {
    throw new Error('Each course must begin with a Course Name.');
  }
  return courses;
}

function teachingElement(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}

function renderTeaching(data) {
  const result = document.getElementById('teaching-results');
    const courses = parseTeaching(data);
    result.replaceChildren();
    if (!courses.length) {
      result.textContent = 'No courses listed.';
      return;
    }
    // Preserve the exact order of the course records in teach.txt.
    const wrapper = teachingElement('div','teaching-table-wrap');
    const table = teachingElement('table','teaching-table');
    table.setAttribute('aria-label','Courses taught');
    const head = teachingElement('thead');
    const headerRow = teachingElement('tr');
    for (const label of ['S. No.', ...teachingFields]) {
      const th = teachingElement('th','',label);
      th.setAttribute('scope','col');
      headerRow.append(th);
    }
    head.append(headerRow);
    const body = teachingElement('tbody');
    for (const [index,course] of courses.entries()) {
      const row = teachingElement('tr');
      row.append(teachingElement('td','course-number',String(index + 1)));
      for (const [i,label] of teachingFields.entries()) {
        const cell = teachingElement(i === 0 ? 'th' : 'td','',course[label] || '—');
        if (i === 0) cell.setAttribute('scope','row');
        row.append(cell);
      }
      body.append(row);
    }
    table.append(head,body);
    wrapper.append(table);
    result.append(wrapper);
}

async function loadTeaching() {
  const result = document.getElementById('teaching-results');
  const local = location.protocol === 'file:';

  try {
    if (local) {
      if (typeof window.TEACHING_TEXT !== 'string') throw new Error('Missing offline teaching data');
      renderTeaching(window.TEACHING_TEXT);
    } else {
      const response = await fetch('./teach.txt', {cache:'no-store'});
      if (!response.ok) throw new Error('teach.txt returned HTTP ' + response.status);
      renderTeaching(await response.text());
    }
  } catch (error) {
    console.error(error);
    result.textContent = local
      ? 'Course information unavailable. Run watch_teaching.py to synchronize the offline teaching data.'
      : 'Course information unavailable. Check teach.txt and its field labels.';
  }
}
loadTeaching();
