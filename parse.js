// Extracts a searchable title from Goodreads share text, e.g.
// "Check out this book on Goodreads: Dungeon Crawler Carl https://www.goodreads.com/book/show/..."
export function parseShare(text) {
  let t = (text || '').replace(/https?:\/\/\S+/g, '');
  t = t.replace(/^.*?Goodreads:\s*/i, '');
  t = t.replace(/\([^)]*#\d[^)]*\)/g, ''); // series suffix like "(Dungeon Crawler Carl, #1)"
  return t.replace(/\s+/g, ' ').trim();
}

const SECTIONS = ['k', 'b', 'f', 'w', 'd', 's', 'i', 'g', 'n', 'e', 'm']; // site returns 0 hits without these

// Each source turns a title + library into a results URL. Add new services here.
export const sources = {
  szukamksiazki: (title, lib) => {
    const p = new URLSearchParams({ tytul: title, id_biblioteka: lib.id, id_authorize: lib.auth });
    SECTIONS.forEach((s) => p.append('sekcja', s));
    return `https://xn--szukamksiki-4kb16m.pl/SkNewWeb/search?${p}`;
  },
};

// Config line format: "<source> <id_biblioteka> <id_authorize> <name...>"
export function parseLibraries(text) {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [source, id, auth, ...name] = l.split(/\s+/);
    return { source, id, auth, name: name.join(' ') || id };
  }).filter((l) => sources[l.source]);
}
