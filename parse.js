// Extracts a searchable title from Goodreads share text, e.g.
// "Check out this book on Goodreads: Dungeon Crawler Carl https://www.goodreads.com/book/show/..."
export function parseShare(text) {
  let t = (text || '').replace(/https?:\/\/\S+/g, '');
  t = t.replace(/^.*?Goodreads:\s*/i, '');
  t = t.replace(/\([^)]*#\d[^)]*\)/g, ''); // series suffix like "(Dungeon Crawler Carl, #1)"
  return t.replace(/\s+/g, ' ').trim();
}

const SECTIONS = ['k', 'b', 'f', 'w', 'd', 's', 'i', 'g', 'n', 'e', 'm']; // site returns 0 hits without these

// Each source turns { title } or { author } + library into a results URL. Add new services here.
export const sources = {
  szukamksiazki: ({ title = '', author = '' }, lib) => {
    const p = new URLSearchParams({ tytul: title, autor: author, id_biblioteka: lib.id, id_authorize: lib.auth });
    SECTIONS.forEach((s) => p.append('sekcja', s));
    return `https://xn--szukamksiki-4kb16m.pl/SkNewWeb/search?${p}`;
  },
};

// Catalogs store "Surname, Name", so the surname alone matches best.
export const surname = (name) => (name || '').trim().split(/\s+/).pop() || '';

// Open Library has the original-language author for English Goodreads titles.
export async function findAuthor(title) {
  const r = await fetch(`https://openlibrary.org/search.json?limit=1&fields=author_name&q=${encodeURIComponent(title)}`);
  if (!r.ok) return '';
  return (await r.json()).docs?.[0]?.author_name?.[0] || '';
}

// Config line format: "<source> <id_biblioteka> <id_authorize> <name...>"
export function parseLibraries(text) {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [source, id, auth, ...name] = l.split(/\s+/);
    return { source, id, auth, name: name.join(' ') || id };
  }).filter((l) => sources[l.source]);
}
