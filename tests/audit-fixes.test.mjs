import test from 'node:test';
import assert from 'node:assert/strict';
import { getPrimaryCategory } from '../src/lib/categories.ts';
import { pageMetadata } from '../src/lib/seo.ts';
import { ADDITIONAL_PRODUCT_COPY } from '../src/lib/additional-product-copy.ts';
import { CONSENT_KEY, affiliateClickParameters, applyAnalyticsConsent, trackEvent } from '../src/lib/analytics.ts';
import { parseImageUrl } from '../src/lib/feed-parser.ts';
import nextConfig from '../next.config.ts';

test('affiliate events identify CTA positions without leaking partner IDs or arbitrary data attributes', () => {
  const href = 'https://ehub.cz/system/scripts/click.php?a_aid=private-partner&desturl=https%3A%2F%2Fwww.zazitky.cz%2Ftest';
  for (const placement of ['product_main', 'product_variants', 'product_end']) {
    assert.deepEqual(affiliateClickParameters(href, placement), { destination_host: 'zazitky.cz', link_position: placement });
  }
  assert.equal(affiliateClickParameters(href, 'visitor@example.com').link_position, 'content');
  for (const invalid of ['invalid', 'http://ehub.cz/system/scripts/click.php', 'https://ehub.cz.example.com/system/scripts/click.php', 'https://ehub.cz/other']) {
    assert.equal(affiliateClickParameters(invalid), null);
  }
});

test('primary category prefers balloons/helicopters and keeps fighter simulators on the ground', () => {
  const product = (name, categories) => ({ name, categories });
  assert.equal(getPrimaryCategory(product('Let balónem', ['Letecké zážitky | Vyhlídkové lety']))?.slug, 'let-balonem');
  assert.equal(getPrimaryCategory(product('Vyhlídkový let vrtulníkem', ['Letecké zážitky | Vyhlídkové lety']))?.slug, 'let-vrtulnikem');
  assert.equal(getPrimaryCategory(product('Staňte se pilotem stíhačky F35', ['Letecké simulátory', 'Lety stíhačkou', 'Pilotování']))?.slug, 'letecke-simulatory');
});

test('pages without a dedicated photo share a real default OG image', () => {
  const metadata = pageMetadata('Test', 'Popis', '/blog');
  assert.equal(metadata.openGraph.images[0].url, 'https://www.flylady.cz/opengraph-image');
  assert.equal(metadata.twitter.images[0], metadata.openGraph.images[0].url);
  assert.equal(pageMetadata('Test', 'Popis', '/x', '/fotky/test.webp').openGraph.images[0].url, '/fotky/test.webp');
});

test('all five previously missing guides have their own checked primary source', () => {
  for (const id of ['966', '854', '979', '853', '7110']) {
    const copy = ADDITIONAL_PRODUCT_COPY[id];
    assert.equal(copy.checked, '2026-10-29');
    assert.ok(copy.included.length && copy.forWhom.length && copy.watchOut.length);
    assert.ok(copy.sources.every(source => new URL(source.url).hostname === 'www.zazitky.cz'));
  }
});

test('analytics stays silent without consent, starts after grant and stops immediately on revoke', () => {
  const calls = [];
  let choice = null;
  globalThis.window = { localStorage: { getItem: key => key === CONSENT_KEY ? choice : null }, location: { pathname: '/zazitek/test-1' }, gtag: (...args) => calls.push(args) };
  try {
    trackEvent('affiliate_click', { destination_host: 'zazitky.cz' });
    assert.equal(calls.length, 0);
    choice = 'granted';
    applyAnalyticsConsent(choice);
    trackEvent('affiliate_click', { destination_host: 'zazitky.cz' });
    assert.equal(calls.at(-1)[0], 'event');
    assert.deepEqual(calls.at(-1)[2], { destination_host: 'zazitky.cz', page_path: '/zazitek/test-1' });
    choice = 'denied';
    applyAnalyticsConsent(choice);
    const afterRevoke = calls.length;
    trackEvent('affiliate_click', { destination_host: 'zazitky.cz' });
    assert.equal(calls.length, afterRevoke);
    assert.equal(window['ga-disable-G-ZT9JHLEMYR'], true);
    window.localStorage.getItem = () => { throw new Error('Storage blocked'); };
    trackEvent('catalog_filter', { filter_type: 'search' });
    assert.equal(calls.length, afterRevoke);
  } finally { delete globalThis.window; }
});

test('feed image URLs allow trusted HTTPS hosts and local paths while rejecting unsafe or unknown hosts', () => {
  assert.equal(parseImageUrl('https://alis.zazitky.cz/img/1.jpg'), 'https://alis.zazitky.cz/img/1.jpg');
  assert.equal(parseImageUrl('https://img.zazitky.cz/img/2.webp'), 'https://img.zazitky.cz/img/2.webp');
  assert.equal(parseImageUrl('/fotky/test.webp'), '/fotky/test.webp');
  assert.equal(parseImageUrl('http://alis.zazitky.cz/img/1.jpg'), null);
  assert.equal(parseImageUrl('https://evil.example/img.jpg'), null);
  assert.equal(parseImageUrl('//evil.example/img.jpg'), null);
  assert.equal(parseImageUrl('javascript:alert(1)'), null);
  assert.equal(parseImageUrl(''), null);
});

test('production security headers omit unsafe-eval and deprecated directives on public routes', async () => {
  const rules = await nextConfig.headers();
  const publicRule = rules.find(rule => rule.source === '/:path*');
  const adminRule = rules.find(rule => rule.source === '/admin/:path*');
  assert.ok(publicRule && adminRule);
  const byKey = Object.fromEntries(publicRule.headers.map(h => [h.key, h.value]));
  assert.doesNotMatch(byKey['Content-Security-Policy'], /unsafe-eval/);
  assert.match(byKey['Content-Security-Policy'], /base-uri 'self'/);
  assert.match(byKey['Content-Security-Policy'], /object-src 'none'/);
  assert.match(byKey['Content-Security-Policy'], /form-action 'self'/);
  assert.doesNotMatch(byKey['Permissions-Policy'], /interest-cohort/);
  assert.equal(byKey['X-XSS-Protection'], '0');
  const adminByKey = Object.fromEntries(adminRule.headers.map(h => [h.key, h.value]));
  assert.equal(adminByKey['X-Robots-Tag'], 'noindex, nofollow');
});
