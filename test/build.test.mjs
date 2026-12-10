import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esc, slug, groupByPlatform, render, sitemap, newIds } from '../scripts/build.mjs';

const g = (title, platforms) => ({ title, platforms, type: 'Game', worth: '$5', thumbnail: 'x.jpg', open_giveaway_url: 'https://e.x/<a>', end_date: 'N/A', status: 'Active' });
const d = { title: 'T<script>', storeID: '1', savings: '50.5', normalPrice: '10', salePrice: '5', dealID: 'a%2Fb', thumb: 't.jpg' };

test('esc and slug', () => {
  assert.equal(esc('<a href="x">&\''), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  assert.equal(slug('Epic Games Store'), 'epic-games-store');
});

test('groupByPlatform splits comma lists', () => {
  const m = groupByPlatform([g('A', 'PC, Steam'), g('B', 'Steam')]);
  assert.equal(m.get('Steam').length, 2);
  assert.equal(m.get('PC').length, 1);
});

test('render builds index, deals, platform pages with escaped output', () => {
  const pages = render({ giveaways: [g('A', 'PC, Steam')], deals: [d], stores: new Map([['1', 'Steam']]) });
  assert.deepEqual(pages.map((p) => p.path).sort(), ['/', '/deals/', '/free/pc/', '/free/steam/']);
  assert.ok(pages.every((p) => !p.html.includes('<script>') ));
  assert.match(sitemap(pages), /<loc>.*\/deals\/<\/loc>/);
});

test('newIds: no history posts nothing, else only unseen', () => {
  assert.deepEqual(newIds(null, [1, 2]), []);
  assert.deepEqual(newIds([1], [1, 2, 3]), [2, 3]);
});

test('render adds f2p game and genre pages', () => {
  const f = { id: 7, title: 'Foo <b>', genre: 'MMORPG', platform: 'PC', short_description: 'd', thumbnail: 't', game_url: 'u', publisher: 'p', developer: 'v', release_date: '2020' };
  const paths = render({ giveaways: [g('A', 'PC')], deals: [d], stores: new Map(), f2p: [f] }).map((p) => p.path);
  assert.ok(paths.includes('/games/7-foo-b/') && paths.includes('/genre/mmorpg/') && paths.includes('/games/'));
});

test('BASE prefixes internal links', () => {
  const html = render({ giveaways: [g('A', 'PC')], deals: [d], stores: new Map() })[0].html;
  assert.match(html, /href="\/deals\/"/); // default SITE_URL is a root domain
});
