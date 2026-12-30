import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pixelTitle } from './type.mjs';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const layout = read('tools/page.html');
const rooms = JSON.parse(read('content/room.json'));
const stories = ['cups', 'tape', 'tram'];
const check = process.argv.includes('--check');
const languages = {
  en: ['English', 'EN', 'en_US'],
  ru: ['Русский', 'RU', 'ru_RU'],
  kk: ['Қазақша', 'ҚАЗ', 'kk_KZ'],
};

function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function note(text, target, n) {
  if (text.match(/\[[^\]]+\]/g)?.length !== 1) throw new Error('Mark one footnote with [brackets] in ' + text);
  return text.replace(/\[([^\]]+)\]/, `<a class="ref" href="#${target}">$1<sup>[${n}]</sup></a>`);
}

function render(lang, entry = false) {
  const base = entry ? './' : '../';
  const copy = JSON.parse(read(`content/${lang}.json`));
  const room = rooms[lang];
  if (room.books.length !== stories.length) throw new Error('Expected three stories in ' + lang);
  room.books.forEach(book => note(book.first, 'footnote', 1));
  for (const [key, text] of Object.entries(copy)) {
    if (!text.trim()) throw new Error(`Empty ${lang} value for ${key}`);
  }
  const data = {
    ...Object.fromEntries(Object.entries(copy).map(([key, text]) => [key, escape(text)])),
    entry, lang, base,
    enter: escape(room.enter),
    exit: escape(room.exit),
    room: escape(room.room),
    roomData: JSON.stringify({ ...room, copyStory: copy.copyStory, copied: copy.copied }).replaceAll('<', '\\u003c'),
    storyLinks: room.books.map(({ title }, i) => {
      const id = stories[i];
      return `<a href="#1998/${id}" aria-haspopup="dialog" aria-controls="room">
              <img src="${base}assets/${id}.svg" width="64" height="48" alt="">
              <b>${escape(title)}</b>
              <span>${escape(copy.read)} <span aria-hidden="true">→</span></span>
            </a>`;
    }).join('\n            '),
    site: 'https://mak-alex.github.io',
    locale: languages[lang][2],
    projectPath: lang === 'en' ? '' : lang + '/',
    pixelTitle: pixelTitle(copy.hello),
    arrow: '<svg class="arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 11L11 1M2 1h9v9"/></svg>',
    languages: Object.entries(languages).map(([id, [name, short]]) => {
      const active = id === lang ? ' aria-current="page"' : '';
      return `<a lang="${id}" hreflang="${id}" href="${base}${id}/" aria-label="${name}" title="${name}"${active}>${short}</a>`;
    }).join('\n        '),
  };
  data.intro = note(data.intro, 'signal', 1);
  data.story = note(data.story, 'viy', 2).replace('ZX Spectrum', '<b>ZX Spectrum</b>');
  const html = layout.replace(/{{(\w+)}}/g, (_, key) => {
    if (!(key in data)) throw new Error(`Missing ${lang} value for ${key}`);
    return data[key];
  });
  const file = entry ? 'index.html' : `${lang}/index.html`;
  if (check) {
    if (read(file) !== html) throw new Error(`Stale ${file}. Run node tools/build.mjs`);
  } else {
    if (!entry) mkdirSync(new URL(lang, root), { recursive: true });
    writeFileSync(new URL(file, root), html);
  }
  console.log(check ? 'OK' : 'Built', file);
}

render('en', true);
for (const lang of Object.keys(languages)) render(lang);
