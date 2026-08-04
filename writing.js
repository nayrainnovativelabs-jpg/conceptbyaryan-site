const SUBSTACK_URL = 'https://helloitsaryan.substack.com';
const FEED_URL = SUBSTACK_URL + '/feed';
const API_URL = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(FEED_URL);

const stateEl = document.getElementById('writingState');
const listEl = document.getElementById('writingList');

function formatDate(pubDate){
  if (!pubDate) return '';
  const d = new Date(pubDate.replace(' ', 'T'));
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
    const link = item.link || SUBSTACK_URL;
    const date = formatDate(item.pubDate);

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
    p.textContent = excerptFrom(item.description);
    body.append(h3, p);

    const go = document.createElement('span');
    go.className = 'go';
    go.textContent = (date ? date + ' — ' : '') + 'Read on Substack →';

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
  link.href = SUBSTACK_URL;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.borderBottom = '1px solid var(--clay)';
  link.textContent = 'Substack';
  stateEl.append(msg, link, document.createTextNode('.'));
}

async function loadPosts(){
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Feed request failed: ' + res.status);
    const data = await res.json();
    if (data.status !== 'ok' || !Array.isArray(data.items) || !data.items.length) {
      throw new Error('No posts in feed');
    }
    renderPosts(data.items.slice(0, 9));
  } catch (err) {
    showError();
  }
}

loadPosts();
