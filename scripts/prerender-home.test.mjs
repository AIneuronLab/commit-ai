import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { heroTitle, prerenderHome, readContent } from './prerender-home.mjs';

const read = (p) => readFileSync(new URL(`../redesign/${p}`, import.meta.url), 'utf8');
const content = readContent(read('assets/content.js'));
const out = prerenderHome(read('index.html'), content);
const markup = out.slice(out.indexOf('<body'), out.indexOf('<script src='));

test('the hero and its buttons are readable without JavaScript', () => {
  const h = content.COPY.fr.hero;
  assert.ok(markup.includes(`<h1 id="heroH1">${heroTitle(h)}</h1>`));
  assert.ok(markup.includes(`data-t="hero.primary">${h.primary}</a>`));
  assert.ok(markup.includes(`data-t="hero.secondary">${h.secondary}</a>`));
});

test('no text element is left empty', () => {
  assert.deepEqual(markup.match(/<(\w+)\b[^>]*\sdata-th?="[^"]+"[^>]*><\/\1>/g), null);
});

test('English visitors get the hero before content.js', () => {
  assert.ok(out.indexOf(content.COPY.en.hero.primary) < out.indexOf('assets/vendor/lenis.min.js"'));
});

test('a missing text stops the build instead of publishing an empty element', () => {
  assert.throws(() => prerenderHome('<p data-t="no.such"></p><!-- prerender:early-lang --><script></script>', content), /no\.such/);
});
