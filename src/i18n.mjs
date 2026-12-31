/* Tamil for the whole site.
 *
 * A page is rendered once, in English, by the same page functions as always.
 * The Tamil copy is that HTML with its translatable parts looked up in a
 * dictionary. None of the twelve page modules has to know about language,
 * and — the reason for doing it this way — every string the site can show is
 * found by the build rather than by somebody remembering to wrap it. A string
 * with no entry is reported, so a gap is visible instead of quietly shipping
 * English inside a Tamil page.
 *
 * A unit of translation is the inner HTML of the outermost element that has
 * no block-level child. That keeps `Harvest more, <em>waste less</em>`
 * together: split at the tag it is two fragments, and Tamil does not put them
 * in that order.
 */

const BLOCK = new Set([
  'address', 'article', 'aside', 'blockquote', 'body', 'dd', 'details', 'div',
  'dl', 'dt', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2',
  'h3', 'h4', 'h5', 'h6', 'head', 'header', 'hgroup', 'html', 'li', 'main',
  'nav', 'ol', 'p', 'picture', 'pre', 'section', 'summary', 'table', 'tbody',
  'td', 'tfoot', 'th', 'thead', 'title', 'tr', 'ul', 'video',
]);
/* html, head and body are never a unit themselves, whatever they contain:
   the head holds meta and link, which are not block elements, so without
   this the whole of it came out as a single string. */
const ALWAYS_CONTAINER = new Set(['#root', 'html', 'head', 'body']);
/* Nothing inside these is prose: script and style are code, and an svg is a
   drawing whose path data would otherwise read as text. */
const OPAQUE = new Set(['script', 'style', 'svg', 'template']);
const VOID = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr',
]);
/* Attributes a reader sees or hears. */
const ATTRS = ['alt', 'title', 'aria-label', 'placeholder', 'data-title'];
/* `content` is prose only on these; not on charset, viewport or image sizes. */
const PROSE_META = /(name="description"|property="og:(title|description|image:alt)")/;

/** Numbers, punctuation and anything already Tamil are not worth translating. */
export function translatable(s) {
  const t = s.trim();
  if (!t) return false;
  if (/[\u0B80-\u0BFF]/.test(t)) return false;
  return /[A-Za-z]{2}/.test(t);
}

const TAG = /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<!doctype[^>]*>|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/gi;

/** Parse into a shallow tree. Unclosed tags simply stay open to the end. */
function parse(html) {
  const root = { name: '#root', children: [] };
  const stack = [root];
  let i = 0;
  let m;
  TAG.lastIndex = 0;
  const push = (node) => stack[stack.length - 1].children.push(node);
  while ((m = TAG.exec(html))) {
    if (m.index > i) push({ type: 'text', value: html.slice(i, m.index) });
    i = m.index + m[0].length;
    const [full, close, rawName, attrs, selfClose] = m;
    if (rawName === undefined) { push({ type: 'raw', value: full }); continue; } // comment, doctype
    const name = rawName.toLowerCase();
    if (close) {
      // close the nearest matching open element; ignore a stray end tag
      const at = stack.map((n) => n.name).lastIndexOf(name);
      if (at > 0) { stack[at].close = full; stack.length = at; }
      else push({ type: 'raw', value: full });
      continue;
    }
    const el = { type: 'el', name, open: full, attrs, children: [] };
    push(el);
    if (!VOID.has(name) && !selfClose) stack.push(el);
  }
  if (i < html.length) push({ type: 'text', value: html.slice(i) });
  return root;
}

const serialise = (nodes) =>
  nodes.map((n) => (n.type === 'el'
    ? n.open + serialise(n.children) + (n.close || '')
    : n.value)).join('');

const escAttr = (s) => s.replace(/"/g, '&quot;');

function translateAttrs(node, visit) {
  let t = node.open;
  for (const a of ATTRS) {
    t = t.replace(new RegExp(`(\\s${a}=")([^"]*)(")`, 'i'), (all, pre, val, post) =>
      (translatable(val) ? pre + escAttr(visit(val)) + post : all));
  }
  if (node.name === 'meta' && PROSE_META.test(node.open)) {
    t = t.replace(/(\scontent=")([^"]*)(")/i, (all, pre, val, post) =>
      (translatable(val) ? pre + escAttr(visit(val)) + post : all));
  }
  node.open = t;
}

/* The only tags allowed inside a single unit. Anything else — an image, a
   drawing, a control — and the element is treated as a container instead, so
   a dictionary key stays a sentence a person can read rather than a span of
   markup with an svg path in the middle of it. */
const UNIT_INLINE = new Set([
  'a', 'abbr', 'b', 'br', 'cite', 'code', 'del', 'em', 'i', 'ins', 'mark',
  'q', 's', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'wbr',
]);

const onlyTextLevel = (node) =>
  node.children.every((c) => c.type !== 'el'
    || (UNIT_INLINE.has(c.name) && onlyTextLevel(c)));

/* A row of links is not a sentence. Keeping them in one unit made a separate
   key for every depth the nav is rendered at, because the hrefs differ by a
   ../ — the same menu, three times over. Split, each link's words are one key
   that serves every page. A link with words around it, like "call <a>now</a>
   please", still stays whole: that has loose text in it. */
const onlyLinks = (node) =>
  node.children.some((c) => c.type === 'el' && c.name === 'a')
  && node.children.every((c) => (c.type === 'el' ? c.name === 'a' : !c.value.trim()));

/* A card heading carries the Tamil name in a span after the English one. The
   pair read as "already Tamil" and the English half was never looked up. */
const hasTamilTwin = (node) =>
  node.children.some((c) => c.type === 'el' && /\sclass="ta"/.test(c.open));

const hasBlockChild = (node) =>
  node.children.some((c) => c.type === 'el' && BLOCK.has(c.name))
  || onlyLinks(node)
  || hasTamilTwin(node)
  || !onlyTextLevel(node);

function walk(node, visit) {
  if (node.type === 'el') {
    translateAttrs(node, visit);
    if (OPAQUE.has(node.name)) return;
  }
  if (node.type !== 'el' || ALWAYS_CONTAINER.has(node.name) || hasBlockChild(node)) {
    // a container: its own loose text is translated run by run, and each
    // element child is considered on its own terms
    for (const c of node.children) {
      if (c.type === 'text' && translatable(c.value)) {
        const lead = c.value.match(/^\s*/)[0];
        const tail = c.value.match(/\s*$/)[0];
        c.value = lead + visit(c.value.trim()) + tail;
      } else if (c.type === 'el') walk(c, visit);
    }
    return;
  }
  // no block child: this element's whole inner HTML is one unit
  const inner = serialise(node.children);
  if (!translatable(inner)) {
    for (const c of node.children) if (c.type === 'el') walk(c, visit);
    return;
  }
  const lead = inner.match(/^\s*/)[0];
  const tail = inner.match(/\s*$/)[0];
  node.children = [{ type: 'raw', value: lead + visit(inner.trim()) + tail }];
}

/**
 * Hand every translation unit to `visit` and put back what it returns.
 * Returning the text unchanged makes this an extractor; returning the Tamil
 * makes it the translator.
 */
export function walkHtml(html, visit) {
  const root = parse(html);
  walk(root, visit);
  return serialise(root.children);
}
