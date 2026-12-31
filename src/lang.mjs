/* Turning an English page into its Tamil twin.
 *
 * The Tamil tree mirrors the English one exactly, one level deeper:
 *   /index.html              -> /ta/index.html
 *   /products/rotavator.html -> /ta/products/rotavator.html
 *
 * Mirroring is what makes the links work without re-rendering anything. A
 * page link like ../index.html still means "the home page of the tree I am
 * in", which inside /ta/ is the Tamil home page — exactly right, and it keeps
 * a reader who is reading Tamil in Tamil as they move around.
 *
 * What does NOT survive the move is everything that is not a page: the
 * stylesheet, the script, the images, the brochure. Those live at the root
 * and there is only one copy of them, so each needs one more ../ to climb out
 * of /ta/. That is the whole of the rewriting below, and the rule is simply
 * "a relative link to something that is not a .html page".
 */

export const TA = 'ta';

/* Left alone: absolute URLs, anything rooted at /, and the schemes that are
   not paths at all. A bare #anchor is a link into the page it is already on. */
const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#|data:)/i;

/** One more ../ for a relative link to a file that is not a page. */
export function climb(url) {
  if (!url || EXTERNAL.test(url)) return url;
  // a page link stays as it is: it should resolve inside the Tamil tree
  if (/\.html(?:[?#]|$)/i.test(url)) return url;
  return `../${url}`;
}

/* The attributes that actually carry one, checked against the built pages
   rather than guessed.

   `content` is deliberately absent. It looks like a URL attribute and is not:
   on this site every content= holds the viewport string, a theme colour or a
   page description, and the one that does hold an image is already absolute.
   Climbing it turned the viewport meta into "../width=device-width".

   `data-base` is absent for a different reason. The search panel uses it both
   to fetch its index and to build the links in its results, and those two want
   opposite things here — the index lives at the root, the links should stay in
   Tamil. Rather than make one attribute mean two things, the Tamil tree gets
   its own search.json, and this is left exactly as it is. */
const URL_ATTRS = ['href', 'src', 'data-src', 'data-video-file'];

/** Rewrite a whole document's relative asset URLs for life one level deeper. */
export function climbUrls(html) {
  let out = html;
  for (const attr of URL_ATTRS) {
    out = out.replace(
      new RegExp(`(\\s${attr}=")([^"]*)(")`, 'gi'),
      (all, pre, val, post) => pre + climb(val) + post,
    );
  }
  // srcset and data-srcset: "file 480w, file 720w"
  out = out.replace(/(\sdata-srcset="|\ssrcset=")([^"]*)(")/gi, (all, pre, val, post) =>
    pre + val.split(',').map((part) => {
      const t = part.trim();
      const sp = t.indexOf(' ');
      return sp === -1 ? climb(t) : `${climb(t.slice(0, sp))}${t.slice(sp)}`;
    }).join(', ') + post);
  return out;
}

/** Where a given English page's Tamil twin lives, and the other way round. */
export const taPath = (path) => `${TA}/${path}`;

/* The pair of links that tell a search engine these two pages are the same
   page in two languages. Both pages carry both links, and each names itself —
   that is what the specification asks for, and leaving a page out of its own
   set is the usual way this is got wrong. x-default points at the English
   one, since it is the one a reader of neither language lands on best. */
/* A page's one public address.

   The home page of a tree is served at the directory, not at index.html, and
   it has to be spelled that way everywhere — canonical link, og:url, hreflang
   pair, sitemap entry and the language toggle's href — or the same page has
   two addresses and the canonical tags disagree with the sitemap.

   It is a function rather than a `path === 'index.html'` test repeated at each
   site because the Tamil tree broke exactly that test: ta/index.html is a home
   page too, and a test for the literal string did not recognise it. */
export function address(origin, path) {
  return `${origin}/${cleanPath(path)}`;
}

/* The host serves about.html at /about and redirects the .html spelling to it,
   so the short form is the page's one real address. Files keep their .html
   names on disk and page templates keep writing them; every address a reader
   or a crawler sees goes through here on the way out. */
export function cleanPath(path) {
  return path
    .replace(/(^|\/)index\.html(?=[?#]|$)/, '$1')
    .replace(/\.html(?=[?#]|$)/, '');
}

/** cleanPath for a link: an empty path would mean "this page", not "home". */
export function cleanLink(url) {
  const out = cleanPath(url);
  return /^(?:[?#]|$)/.test(out) ? `./${out}` : out;
}

/** Every page link in a finished document, relative or on our own origin. */
export function cleanLinks(html, origin) {
  return html
    .replace(/(\shref=")([^":]+?\.html(?:[?#][^"]*)?)(")/g, (all, pre, url, post) => pre + cleanLink(url) + post)
    .replace(new RegExp(`${origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/([^"\\s<)]*\\.html)`, 'g'),
      (all, path) => address(origin, path));
}

export function alternates(origin, path) {
  const en = address(origin, path);
  const ta = address(origin, `${TA}/${path}`);
  return `<link rel="alternate" hreflang="en-IN" href="${en}">
<link rel="alternate" hreflang="ta-IN" href="${ta}">
<link rel="alternate" hreflang="x-default" href="${en}">`;
}

/* The control itself. It is a link to this same page in the other language,
   not a switch that reloads and guesses: a reader who wants Tamil gets a
   Tamil URL they can keep, send to someone, or come back to.
   hreflang and lang on the link say what is on the other end, so a screen
   reader announces "தமிழ்" in Tamil rather than spelling it out in English. */
export function toggle(lang, path, depth) {
  const up = '../'.repeat(depth);
  if (lang === TA) {
    // from inside /ta/, the English twin is one level up the same mirror
    return `<a class="chip lang-pick" href="${up}../${path}"
   hreflang="en-IN" lang="en" rel="alternate">English</a>`;
  }
  /* index.html is kept here, rather than linking the directory the way the
     canonical does, because this href is resolved by the browser against the
     page it sits on and has to work from a file:// copy and a sub-directory
     alike. It is the same page either way, and the canonical in its head tells
     a crawler which spelling to index. */
  return `<a class="chip lang-pick" href="${up}${TA}/${path}"
   hreflang="ta-IN" lang="ta" rel="alternate">தமிழ்</a>`;
}
