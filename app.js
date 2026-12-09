const get = id => document.getElementById(id);
const storageKey = 'ayeyarwady-demo-v2';
const initial = {records: [], staged: [], release: null};
let state;
try { state = {...initial, ...JSON.parse(localStorage.getItem(storageKey) || '{}')}; }
catch { state = structuredClone(initial); }
let language = 'en';
const save = () => localStorage.setItem(storageKey, JSON.stringify(state));
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
};
const download = (name, data) => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
function show(view) {
  document.querySelectorAll('main > section').forEach(node => node.hidden = node.id !== view);
  document.querySelectorAll('[data-view]').forEach(node => node.classList.toggle('active', node.dataset.view === view));
}
document.querySelectorAll('[data-view]').forEach(node => node.addEventListener('click', () => show(node.dataset.view)));
get('language').addEventListener('click', () => {
  language = language === 'en' ? 'my' : 'en';
  get('language').textContent = language === 'en' ? 'မြန်မာ' : 'English';
  get('findings').replaceChildren();
  renderAtlas();
});
get('consent').addEventListener('change', () => get('answers').hidden = get('consent').value === 'no');
get('type').addEventListener('change', () => get('photo').disabled = get('type').value !== 'observation');
get('pair').addEventListener('change', renderAtlas);
get('form').addEventListener('submit', async event => {
  event.preventDefault();
  const status = get('saveStatus');
  const consent = get('consent').value;
  const photo = get('photo').files[0];
  if (consent === 'yes' && photo && get('photoConsent').value !== 'yes') {
    status.textContent = 'Record photo permission before saving an attached photo.';
    status.className = 'error';
    return;
  }
  if (photo && photo.size > 1024 * 1024) {
    status.textContent = 'For this local demo, select a photo smaller than 1 MB.';
    status.className = 'error';
    return;
  }
  const image = photo && consent === 'yes' ? await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(photo);
  }) : null;
  const record = {
    id: crypto.randomUUID(), type: get('type').value, consent,
    feature: consent === 'yes' ? get('feature').value : null,
    note: consent === 'yes' ? get('note').value.trim() : '',
    pilot: consent === 'yes' && get('pilot').checked,
    photo: image, time: new Date().toISOString(), status: 'pending'
  };
  try {
    state.records.push(record);
    save();
    status.textContent = 'Saved on this device';
    status.className = 'good';
    get('form').reset();
    get('answers').hidden = false;
    renderRecords();
  } catch {
    state.records.pop();
    status.textContent = 'Device storage is full. Export a backup and free space.';
    status.className = 'error';
  }
});
get('backup').addEventListener('click', () => download('private-field-backup.json', state.records));
function renderRecords() {
  const drafts = get('drafts');
  const review = get('reviewRows');
  drafts.replaceChildren();
  review.replaceChildren();
  for (const record of state.records) {
    const info = [record.type, record.consent === 'no' ? 'refusal' : record.feature, record.status, record.pilot ? 'pilot' : '', new Date(record.time).toLocaleString()].filter(Boolean).join(' · ');
    drafts.append(element('p', info, 'row'));
    const row = element('div', '', 'row');
    row.append(element('strong', info));
    if (record.note) row.append(element('p', record.note));
    if (record.photo) {
      const img = document.createElement('img');
      img.src = record.photo;
      img.alt = 'Private coastal observation';
      img.style.maxWidth = '180px';
      row.append(img);
    }
    if (record.status === 'pending') {
      for (const decision of ['accepted', 'returned']) {
        const button = element('button', decision === 'accepted' ? 'Accept' : 'Return');
        button.addEventListener('click', () => {
          record.status = decision;
          save();
          renderRecords();
          renderRelease();
        });
        row.append(button);
      }
    }
    review.append(row);
  }
  if (!state.records.length) {
    drafts.append(element('p', 'No drafts yet.'));
    review.append(element('p', 'No records yet.'));
  }
}
function parseCsv(input) {
  const lines = input.trim().split(/\r?\n/).map(line => line.split(',').map(value => value.trim()));
  const required = ['transect_id','from_period','to_period','displacement_m','endpoint_rate_m_per_year','uncertainty_m'];
  if (!lines.length || required.some(value => !lines[0].includes(value))) throw new Error('Missing required CSV column.');
  return lines.slice(1).filter(row => row.some(Boolean)).map((row, index) => {
    const value = Object.fromEntries(lines[0].map((name, position) => [name, row[position] ?? '']));
    if (value.transect_id !== 'T-01' || !value.from_period || !value.to_period || value.from_period === value.to_period) throw new Error('Row ' + (index + 2) + ': invalid transect or periods.');
    if (!Number.isFinite(Number(value.displacement_m)) || !Number.isFinite(Number(value.endpoint_rate_m_per_year))) throw new Error('Row ' + (index + 2) + ': invalid measurement.');
    if (value.uncertainty_m && (!Number.isFinite(Number(value.uncertainty_m)) || Number(value.uncertainty_m) < 0)) throw new Error('Row ' + (index + 2) + ': invalid uncertainty.');
    return value;
  });
}
get('import').addEventListener('click', async () => {
  const file = get('csv').files[0];
  const status = get('importStatus');
  if (!file) { status.textContent = 'Choose a CSV file.'; return; }
  try {
    const rows = parseCsv(await file.text());
    if (!rows.length) throw new Error('No measurement rows.');
    state.staged = rows;
    save();
    status.textContent = rows.length + ' valid row(s) staged for review.';
    status.className = 'good';
    renderGis();
  } catch (error) { status.textContent = error.message; status.className = 'error'; }
});
function renderGis() {
  get('gisRows').replaceChildren(...state.staged.map(row => element('p', Object.values(row).join(' · '), 'row')));
  if (!state.staged.length) get('gisRows').append(element('p', 'No import staged.'));
}
function renderRelease() {
  const accepted = state.records.filter(row => row.status === 'accepted' && row.consent === 'yes' && !row.pilot);
  const surveys = accepted.filter(row => row.type === 'survey');
  get('releasePreview').replaceChildren(
    element('p', 'Accepted surveys with valid responses: ' + surveys.length),
    element('p', 'Staged measurements: ' + state.staged.length),
    element('p', 'Current release: ' + (state.release?.date || 'none'))
  );
}
get('publishButton').addEventListener('click', () => {
  const english = get('summaryEn').value.trim();
  const burmese = get('summaryMy').value.trim();
  if (!english || !burmese) { get('publishStatus').textContent = 'Write both summaries before publishing.'; return; }
  const surveys = state.records.filter(row => row.status === 'accepted' && row.consent === 'yes' && !row.pilot && row.type === 'survey');
  state.release = {id: crypto.randomUUID(), date: new Date().toISOString(), summaries: {en:english,my:burmese}, surveyCount:surveys.length, measurements:structuredClone(state.staged)};
  save();
  get('publishStatus').textContent = 'Release published locally.';
  renderRelease();
  renderAtlas();
});
function renderAtlas() {
  const release = state.release;
  const index = get('pair').value === 'ab' ? 0 : 1;
  const row = release?.measurements[index];
  const movement = row ? Number(row.displacement_m) : index === 0 ? -8 : 3;
  const rate = row ? Number(row.endpoint_rate_m_per_year) : index === 0 ? -1.6 : 0.6;
  const uncertainty = row?.uncertainty_m === '' ? null : row ? Number(row.uncertainty_m) : 12;
  const label = uncertainty === null ? 'Uncertainty not assessed' : Math.abs(movement) <= uncertainty ? 'Direction unclear' : movement < 0 ? 'Retreat' : 'Advance';
  get('measurement').replaceChildren(
    element('p', row ? row.from_period + ' → ' + row.to_period : 'Illustrative period'),
    element('p', movement + ' m · ' + rate + ' m/year'),
    element('p', 'Uncertainty: ' + (uncertainty === null ? 'unknown' : '±' + uncertainty + ' m') + ' · ' + label, 'notice')
  );
  get('findings').textContent = release ? release.summaries[language] + ' Survey responses included: ' + release.surveyCount + '.' : 'No community findings have been published.';
}
show('atlas');
renderRecords();
renderGis();
renderRelease();
renderAtlas();
