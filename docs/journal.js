const $ = id => document.getElementById(id);
let entries = [];
const labels = { summary: 'Overview', affected: 'Affected systems and data', entryVector: 'Entry point / suspected cause', impact: 'Business impact and risk analysis', controls: 'Controls and gaps', lessons: 'GRC lessons learned', recommendations: 'Risk treatment recommendations' };
function el(tag, text, className) { const node = document.createElement(tag); node.textContent = text || ''; if (className) node.className = className; return node; }
function showCase(entry) {
  $('view-title').textContent = entry.title;
  $('view-meta').textContent = [entry.organization, entry.sector, entry.environment, entry.incidentDate].filter(Boolean).join(' · ');
  const body = $('view-body'); body.replaceChildren();
  for (const [key, label] of Object.entries(labels)) if (entry[key]) body.append(el('h3', label), el('p', entry[key]));
  const sources = (entry.sources || '').split('\n').flatMap(source => { try { const u = new URL(source); return ['https:', 'http:'].includes(u.protocol) ? [u.href] : []; } catch { return []; } });
  if (sources.length) { body.append(el('h3', 'Sources')); for (const url of sources) { const a = el('a', url); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; body.append(a); } }
  $('case-view').showModal();
}
function render() {
  const query = $('case-search').value.trim().toLowerCase();
  const shown = entries.filter(entry => Object.values(entry).some(value => String(value).toLowerCase().includes(query)));
  $('case-list').replaceChildren();
  $('journal-message').textContent = shown.length ? `${shown.length} case${shown.length === 1 ? '' : 's'}` : query ? 'No cases match your search.' : 'No breach analyses have been published yet.';
  for (const entry of shown) {
    const card = el('article', '', 'case-card');
    card.append(el('p', [entry.organization, entry.environment].filter(Boolean).join(' · '), 'card-meta'), el('h2', entry.title), el('p', entry.summary || 'Research notes in progress.'));
    const read = el('button', 'Read case', 'text-link'); read.onclick = () => showCase(entry); card.append(read); $('case-list').append(card);
  }
}
async function load() {
  $('journal-message').textContent = 'Loading cases…'; $('retry-load').hidden = true;
  try { const response = await fetch('./doomsday.json', { cache: 'no-store' }); if (!response.ok) throw new Error(); const data = await response.json(); entries = data.entries.filter(entry => entry.status === 'published'); render(); }
  catch { $('journal-message').textContent = 'Unable to load the journal. Please try again.'; $('retry-load').hidden = false; }
}
$('case-search').oninput = render;
$('close-view').onclick = () => $('case-view').close();
$('retry-load').onclick = load;
load();
