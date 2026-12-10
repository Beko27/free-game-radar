// Static site builder: 3 API calls per run, writes ./dist. Zero dependencies (Node 18+).
import { mkdir, writeFile, rm, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const SITE_URL = (process.env.SITE_URL ?? 'http://localhost:8080').replace(/\/$/, '');
const SITE_NAME = process.env.SITE_NAME ?? 'Free Game Radar';
const BASE = new URL(SITE_URL).pathname.replace(/\/$/, ''); // '' on a root domain, '/repo' on github.io project pages
const UA = `FreeGameRadar/0.1 (${process.env.CONTACT ?? 'no-contact-set'})`;
const AD_SNIPPET = process.env.AD_SNIPPET ?? ''; // paste AdSense/ad-network script here once approved

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function getJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`${url} -> HTTP ${r.status}`);
  return r.json();
}

// GamerPower returns {status:0} object (not array) when nothing is active.
export function groupByPlatform(giveaways) {
  const out = new Map();
  for (const g of giveaways) {
    for (const p of g.platforms.split(',').map((x) => x.trim()).filter(Boolean)) {
      if (!out.has(p)) out.set(p, []);
      out.get(p).push(g);
    }
  }
  return out;
}

const layout = (title, desc, path, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE_URL}${path}">
<style>
body{font:16px/1.5 system-ui,sans-serif;max-width:960px;margin:0 auto;padding:16px;background:#0f1115;color:#e6e6e6}
a{color:#7cc4ff}nav a{margin-right:12px}h1,h2{line-height:1.2}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.card{background:#181b22;border-radius:8px;overflow:hidden}.card img{width:100%;display:block}
.card div{padding:10px}.tag{font-size:12px;opacity:.7}.price s{opacity:.6}footer{margin:32px 0;font-size:13px;opacity:.8}
</style>${AD_SNIPPET}</head><body>
<header><h1><a href="${BASE}/" style="color:inherit;text-decoration:none">${esc(SITE_NAME)}</a></h1>
<nav><a href="${BASE}/">Free now</a><a href="${BASE}/deals/">Top deals</a><a href="${BASE}/games/">Free-to-play</a></nav></header>
<main>${body}</main>
<footer>Free-game data by <a href="https://www.gamerpower.com">GamerPower.com</a>. Deal data by
<a href="https://www.cheapshark.com">CheapShark</a>. Free-to-play data by <a href="https://www.freetogame.com">FreeToGame</a>. Prices change fast; check the store before buying.
Some links may earn us a commission.</footer></body></html>`;

const giveawayCard = (g) => `<div class="card"><img loading="lazy" src="${esc(g.thumbnail)}" alt="${esc(g.title)}">
<div><strong>${esc(g.title)}</strong><br><span class="tag">${esc(g.platforms)} · ${esc(g.type)} ${g.worth && g.worth !== 'N/A' ? ` · worth ${esc(g.worth)}` : ''}${
  g.end_date && g.end_date !== 'N/A' ? ` · ends ${esc(g.end_date.slice(0, 10))}` : ''}</span>
<p><a rel="nofollow noopener" href="${esc(g.open_giveaway_url)}">Claim free</a></p></div></div>`;

const dealCard = (d, stores) => `<div class="card"><img loading="lazy" src="${esc(d.thumb)}" alt="${esc(d.title)}">
<div><strong>${esc(d.title)}</strong><br><span class="tag">${esc(stores.get(d.storeID) ?? 'Store')} · ${Math.round(d.savings)}% off${
  d.steamRatingText ? ` · ${esc(d.steamRatingText)}` : ''}</span>
<p class="price"><s>$${esc(d.normalPrice)}</s> <strong>$${esc(d.salePrice)}</strong></p>
<p><a rel="nofollow sponsored noopener" href="https://www.cheapshark.com/redirect?dealID=${esc(d.dealID)}">Get deal</a></p></div></div>`;

export function render({ giveaways, deals, stores, f2p = [] }) {
  const pages = [];
  const nav = [...groupByPlatform(giveaways)].sort((a, b) => b[1].length - a[1].length);
  const platLinks = nav.map(([p, l]) => `<a href="${BASE}/free/${slug(p)}/">${esc(p)} (${l.length})</a>`).join(' · ');
  const dealsHtml = (n) => `<div class="grid">${deals.slice(0, n).map((d) => dealCard(d, stores)).join('')}</div>`;

  pages.push({ path: '/', html: layout(`${SITE_NAME}: free games and top PC deals today`,
    `${giveaways.length} free games and giveaways live right now, plus the best PC game deals.`, '/',
    `<h2>Free right now (${giveaways.length})</h2><p>${platLinks}</p><div class="grid">${giveaways.slice(0, 24).map(giveawayCard).join('')}</div>
     <h2>Top PC deals</h2>${dealsHtml(12)}<p><a href="${BASE}/deals/">See all deals</a></p>`) });

  pages.push({ path: '/deals/', html: layout(`Best PC game deals today | ${SITE_NAME}`,
    'Top-rated discounted PC games across Steam, GOG, Epic and more.', '/deals/', `<h2>Top PC deals</h2>${dealsHtml(60)}`) });

  for (const [p, list] of nav) {
    const path = `/free/${slug(p)}/`;
    pages.push({ path, html: layout(`Free ${p} games and giveaways | ${SITE_NAME}`,
      `${list.length} free ${p} games, DLC and loot you can claim right now.`, path,
      `<h2>Free on ${esc(p)} (${list.length})</h2><div class="grid">${list.map(giveawayCard).join('')}</div>`) });
  }

  if (f2p.length) {
    const gp = (g) => `/games/${g.id}-${slug(g.title)}/`;
    const f2pCard = (g) => `<div class="card"><img loading="lazy" src="${esc(g.thumbnail)}" alt="${esc(g.title)}">
<div><strong><a href="${BASE}${gp(g)}">${esc(g.title)}</a></strong><br><span class="tag">${esc(g.genre)} · ${esc(g.platform)}</span>
<p>${esc(g.short_description)}</p></div></div>`;
    const genres = new Map();
    for (const g of f2p) genres.set(g.genre, [...(genres.get(g.genre) ?? []), g]);
    const genreLinks = [...genres].sort((a, b) => b[1].length - a[1].length)
      .map(([n, l]) => `<a href="${BASE}/genre/${slug(n)}/">${esc(n)} (${l.length})</a>`).join(' · ');
    pages.push({ path: '/games/', html: layout(`Best free-to-play games | ${SITE_NAME}`,
      `${f2p.length} free-to-play games by genre and platform.`, '/games/',
      `<h2>Free-to-play games (${f2p.length})</h2><p>${genreLinks}</p><div class="grid">${f2p.slice(0, 48).map(f2pCard).join('')}</div>`) });
    for (const [n, list] of genres) {
      const path = `/genre/${slug(n)}/`;
      pages.push({ path, html: layout(`Free ${n} games | ${SITE_NAME}`, `${list.length} free-to-play ${n} games.`, path,
        `<h2>Free ${esc(n)} games (${list.length})</h2><div class="grid">${list.map(f2pCard).join('')}</div>`) });
    }
    for (const g of f2p) {
      const path = gp(g);
      pages.push({ path, html: layout(`${g.title}: free-to-play ${g.genre} game | ${SITE_NAME}`, g.short_description, path,
        `<h2>${esc(g.title)}</h2><img src="${esc(g.thumbnail)}" alt="${esc(g.title)}" style="max-width:100%;border-radius:8px">
<p>${esc(g.short_description)}</p><p class="tag">Genre: ${esc(g.genre)} · Platform: ${esc(g.platform)} · Publisher: ${esc(g.publisher)} · Developer: ${esc(g.developer)} · Released: ${esc(g.release_date)}</p>
<p><a rel="nofollow noopener" href="${esc(g.game_url)}">Play ${esc(g.title)} free</a></p>`) });
    }
  }
  return pages;
}

export const sitemap = (pages, now = new Date()) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `<url><loc>${SITE_URL}${p.path}</loc><lastmod>${now.toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`;

export const newIds = (prev, cur) => (prev ? cur.filter((id) => !prev.includes(id)) : []); // no history = post nothing, avoids first-run spam

async function previousIds() {
  if (/localhost/.test(SITE_URL)) return null;
  try { return (await getJson(`${SITE_URL}/posted.json`)).ids; } catch { return null; }
}

async function notify(items) {
  const { DISCORD_WEBHOOK, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;
  for (const g of items.slice(0, 5)) {
    const text = `FREE: ${g.title} (${g.platforms})${g.worth && g.worth !== 'N/A' ? ` worth ${g.worth}` : ''}\n${g.open_giveaway_url}\nVia ${SITE_URL}`;
    const calls = [];
    if (DISCORD_WEBHOOK) calls.push(fetch(DISCORD_WEBHOOK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: text, username: SITE_NAME, avatar_url: `${SITE_URL}/avatar.png` }) }));
    if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) calls.push(fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }) }));
    for (const r of await Promise.allSettled(calls)) if (r.status === 'rejected' || !r.value.ok) console.warn('notify failed', r.reason ?? r.value.status);
    await new Promise((r) => setTimeout(r, 1500)); // stay under webhook rate limits
  }
}

async function main() {
  const [gp, deals, storeList, f2p] = await Promise.all([
    getJson('https://www.gamerpower.com/api/giveaways?sort-by=popularity'),
    getJson('https://www.cheapshark.com/api/1.0/deals?onSale=1&upperPrice=40&pageSize=60&sortBy=DealRating'),
    getJson('https://www.cheapshark.com/api/1.0/stores'),
    getJson('https://www.freetogame.com/api/games?sort-by=popularity').catch((e) => (console.warn('freetogame skipped:', e.message), [])),
  ]);
  const giveaways = Array.isArray(gp) ? gp.filter((g) => g.status === 'Active') : [];
  if (!giveaways.length || !deals.length) throw new Error('empty API data; keeping previous deploy');
  const stores = new Map(storeList.map((s) => [s.storeID, s.storeName]));

  const out = fileURLToPath(new URL('../dist/', import.meta.url));
  await rm(out, { recursive: true, force: true });
  const pages = render({ giveaways, deals, stores, f2p });
  for (const p of pages) {
    await mkdir(out + p.path, { recursive: true });
    await writeFile(out + p.path + 'index.html', p.html);
  }
  await writeFile(out + 'sitemap.xml', sitemap(pages));
  await copyFile(fileURLToPath(new URL('../brand/avatar.png', import.meta.url)), out + 'avatar.png');
  await writeFile(out + 'robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  const ids = giveaways.map((g) => g.id);
  await writeFile(out + 'posted.json', JSON.stringify({ ids }));
  const newest = [...giveaways].sort((a, b) => b.published_date.localeCompare(a.published_date))[0];
  const fresh = process.env.TEST_POST === '1' ? [newest.id] : newIds(await previousIds(), ids); // TEST_POST: send newest giveaway once
  if (fresh.length) await notify(giveaways.filter((g) => fresh.includes(g.id)));
  console.log(`built ${pages.length} pages, ${giveaways.length} giveaways, ${deals.length} deals, ${f2p.length} f2p, ${fresh.length} new to post`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });
