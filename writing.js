// Marginalia: the latest published pieces from space (space.conceptbyaryan.com),
// read straight from its Supabase database. The publishable key only reads what
// row-level security already makes public (published pieces).
const SPACE_URL = 'https://space.conceptbyaryan.com';
const API_URL = 'https://yqunkfgleevnwwqyaegl.supabase.co/rest/v1/pieces'
  + '?select=slug,kind,number,title,abstract,date&status=eq.published&order=date.desc&limit=9';
const API_KEY = 'sb_publishable_tGYkccfl2w_fjvNRkZ5hCA_lbqtNYOs';

const stateEl = document.getElementById('writingState');
const listEl = document.getElementById('writingList');

function formatDate(pubDate){
  if (!pubDate) return '';
  const d = new Date(pubDate + 'T00:00:00');
  if (isNaN(d)) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function excerptFrom(description){
  const text = (description || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  if (text.length <= 160) return text;
  return text.slice(0, 160).trim() + '…';
}

function renderPosts(items){
  listEl.textContent = '';
  items.forEach((item, i) => {
    const title = (item.title || 'Untitled').trim();
    const link = SPACE_URL + '/#/p/' + encodeURIComponent(item.slug);
    const date = formatDate(item.date);
    const kind = item.kind === 'paper'
      ? 'Working paper' + (item.number ? ' ' + String(item.number).padStart(3, '0') : '')
      : 'Essay';

    const a = document.createElement('a');
    a.className = 'writing-item';
    a.href = link;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';

    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = String(i + 1).padStart(2, '0');

    const body = document.createElement('div');
    const h3 = document.createElement('h3');
    h3.textContent = title;
    const p = document.createElement('p');
    p.textContent = excerptFrom(item.abstract);
    body.append(h3, p);

    const go = document.createElement('span');
    go.className = 'go';
    go.textContent = kind + (date ? ' · ' + date : '') + ' — Read on space →';

    a.append(num, body, go);
    listEl.appendChild(a);
  });

  stateEl.hidden = true;
  listEl.hidden = false;
}

function showError(){
  stateEl.textContent = '';
  const msg = document.createElement('span');
  msg.textContent = "Couldn't load live posts right now — read them directly on ";
  const link = document.createElement('a');
  link.href = SPACE_URL;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.borderBottom = '1px solid var(--clay)';
  link.textContent = 'space';
  stateEl.append(msg, link, document.createTextNode('.'));
}

async function loadPosts(){
  try {
    const res = await fetch(API_URL, { headers: { apikey: API_KEY } });
    if (!res.ok) throw new Error('Request failed: ' + res.status);
    const items = await res.json();
    if (!Array.isArray(items) || !items.length) throw new Error('Nothing published');
    renderPosts(items);
  } catch (err) {
    showError();
  }
}

loadPosts();
