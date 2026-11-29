/**
 * Petit analyseur HTML pour afficher en natif le contenu Shopify
 * (descriptions produit, pages, politiques) : paragraphes, titres,
 * listes, liens, gras/italique et tableaux (guide des tailles).
 */

export type Inline = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  small?: boolean;
  underline?: boolean;
  href?: string;
};

export type TableCell = { text: string; colSpan: number; header: boolean };

export type Block =
  | { type: 'paragraph'; inlines: Inline[] }
  | { type: 'heading'; level: number; inlines: Inline[] }
  | { type: 'list'; ordered: boolean; items: Inline[][] }
  | { type: 'table'; rows: TableCell[][] }
  | { type: 'quote'; inlines: Inline[] }
  | { type: 'divider' };

type Node =
  | { kind: 'text'; text: string }
  | { kind: 'element'; tag: string; attrs: Record<string, string>; children: Node[] };

const VOID_TAGS = new Set(['br', 'img', 'hr', 'meta', 'link', 'input', 'source', 'wbr']);

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  laquo: '«',
  raquo: '»',
  hellip: '…',
  ndash: '–',
  mdash: '—',
  eacute: 'é',
  egrave: 'è',
  ecirc: 'ê',
  agrave: 'à',
  acirc: 'â',
  ccedil: 'ç',
  ocirc: 'ô',
  ucirc: 'û',
  icirc: 'î',
  euml: 'ë',
  iuml: 'ï',
  deg: '°',
  middot: '·',
  times: '×',
  frac12: '½',
  frac14: '¼',
  frac34: '¾',
};

export function decodeEntities(text: string) {
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+\d*);/g, (match, code: string) => {
    if (code[0] === '#') {
      const value = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(value) ? String.fromCodePoint(value) : match;
    }
    return ENTITIES[code] ?? match;
  });
}

function parseAttrs(raw: string) {
  const attrs: Record<string, string> = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return attrs;
}

function parseTree(html: string): Node[] {
  const root: Node = { kind: 'element', tag: 'root', attrs: {}, children: [] };
  const stack: Extract<Node, { kind: 'element' }>[] = [root as Extract<Node, { kind: 'element' }>];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*?)(\/?)>|([^<]+)|</g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const current = stack[stack.length - 1];
    if (m[0].startsWith('<!--')) continue;
    if (m[5] !== undefined || m[0] === '<') {
      current.children.push({ kind: 'text', text: decodeEntities(m[5] ?? '<') });
      continue;
    }
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    if (closing) {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const el: Extract<Node, { kind: 'element' }> = {
      kind: 'element',
      tag,
      attrs: parseAttrs(m[3] ?? ''),
      children: [],
    };
    current.children.push(el);
    if (!VOID_TAGS.has(tag) && m[4] !== '/' && tag !== 'script' && tag !== 'style') {
      stack.push(el);
    }
  }
  return root.kind === 'element' ? root.children : [];
}

type Style = Omit<Inline, 'text'>;

function collectInlines(nodes: Node[], style: Style, out: Inline[]) {
  for (const node of nodes) {
    if (node.kind === 'text') {
      const text = node.text.replace(/\s+/g, ' ');
      if (text) out.push({ ...style, text });
      continue;
    }
    switch (node.tag) {
      case 'br':
        out.push({ ...style, text: '\n' });
        break;
      case 'strong':
      case 'b':
        collectInlines(node.children, { ...style, bold: true }, out);
        break;
      case 'em':
      case 'i':
        collectInlines(node.children, { ...style, italic: true }, out);
        break;
      case 'u':
        collectInlines(node.children, { ...style, underline: true }, out);
        break;
      case 'small':
        collectInlines(node.children, { ...style, small: true }, out);
        break;
      case 'a':
        collectInlines(node.children, { ...style, href: node.attrs.href }, out);
        break;
      case 'img':
      case 'script':
      case 'style':
        break;
      default:
        collectInlines(node.children, style, out);
    }
  }
}

function tidy(inlines: Inline[]) {
  // Supprime les espaces en début/fin de bloc et autour des sauts de ligne.
  const result = inlines.filter((i) => i.text.length > 0);
  if (result.length) {
    result[0] = { ...result[0], text: result[0].text.replace(/^[  ]+/, '') };
    const last = result.length - 1;
    result[last] = { ...result[last], text: result[last].text.replace(/[ \n]+$/, '') };
  }
  return result.filter((i) => i.text.length > 0);
}

function textOf(nodes: Node[]): string {
  return nodes
    .map((n) => (n.kind === 'text' ? n.text : n.tag === 'br' ? '\n' : textOf(n.children)))
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

const BLOCK_TAGS = new Set([
  'p', 'div', 'section', 'article', 'header', 'footer', 'ul', 'ol', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'table', 'blockquote', 'hr', 'figure', 'tbody', 'thead',
]);

function walkBlocks(nodes: Node[], blocks: Block[]) {
  let pending: Node[] = [];
  const flush = () => {
    if (!pending.length) return;
    const inlines: Inline[] = [];
    collectInlines(pending, {}, inlines);
    const clean = tidy(inlines);
    if (clean.length) blocks.push({ type: 'paragraph', inlines: clean });
    pending = [];
  };

  for (const node of nodes) {
    if (node.kind === 'text' || !BLOCK_TAGS.has(node.tag)) {
      pending.push(node);
      continue;
    }
    flush();
    switch (node.tag) {
      case 'p': {
        const inlines: Inline[] = [];
        collectInlines(node.children, {}, inlines);
        const clean = tidy(inlines);
        if (clean.length) blocks.push({ type: 'paragraph', inlines: clean });
        break;
      }
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6': {
        const inlines: Inline[] = [];
        collectInlines(node.children, {}, inlines);
        const clean = tidy(inlines);
        if (clean.length) blocks.push({ type: 'heading', level: Number(node.tag[1]), inlines: clean });
        break;
      }
      case 'ul':
      case 'ol': {
        const items: Inline[][] = [];
        for (const child of node.children) {
          if (child.kind === 'element' && child.tag === 'li') {
            const inlines: Inline[] = [];
            collectInlines(child.children, {}, inlines);
            const clean = tidy(inlines);
            if (clean.length) items.push(clean);
          }
        }
        if (items.length) blocks.push({ type: 'list', ordered: node.tag === 'ol', items });
        break;
      }
      case 'blockquote': {
        const inlines: Inline[] = [];
        collectInlines(node.children, {}, inlines);
        const clean = tidy(inlines);
        if (clean.length) blocks.push({ type: 'quote', inlines: clean });
        break;
      }
      case 'hr':
        blocks.push({ type: 'divider' });
        break;
      case 'table': {
        const rows: TableCell[][] = [];
        const visit = (list: Node[]) => {
          for (const child of list) {
            if (child.kind !== 'element') continue;
            if (child.tag === 'tr') {
              const row: TableCell[] = [];
              for (const cell of child.children) {
                if (cell.kind === 'element' && (cell.tag === 'td' || cell.tag === 'th')) {
                  row.push({
                    text: textOf(cell.children),
                    colSpan: Math.max(1, parseInt(cell.attrs.colspan ?? '1', 10) || 1),
                    header: cell.tag === 'th',
                  });
                }
              }
              if (row.length) rows.push(row);
            } else {
              visit(child.children);
            }
          }
        };
        visit(node.children);
        if (rows.length) blocks.push({ type: 'table', rows });
        break;
      }
      default:
        walkBlocks(node.children, blocks);
    }
  }
  flush();
}

export function parseHtml(html: string | null | undefined): Block[] {
  if (!html) return [];
  const blocks: Block[] = [];
  walkBlocks(parseTree(html), blocks);
  return blocks;
}

export function blocksToText(blocks: Block[]) {
  return blocks
    .map((b) => {
      if (b.type === 'paragraph' || b.type === 'heading' || b.type === 'quote') {
        return b.inlines.map((i) => i.text).join('');
      }
      if (b.type === 'list') return b.items.map((it) => it.map((i) => i.text).join('')).join('\n');
      return '';
    })
    .filter(Boolean)
    .join('\n\n');
}

export type DescriptionSection = { title: string; blocks: Block[] };

/**
 * Découpe une description produit en introduction + sections
 * (Composition, Entretien, Guide des tailles…) à partir des titres.
 */
export function splitDescription(html: string) {
  const blocks = parseHtml(html);
  const intro: Block[] = [];
  const sections: DescriptionSection[] = [];
  for (const block of blocks) {
    if (block.type === 'heading') {
      sections.push({ title: block.inlines.map((i) => i.text).join('').trim(), blocks: [] });
    } else if (sections.length) {
      sections[sections.length - 1].blocks.push(block);
    } else {
      intro.push(block);
    }
  }
  return { intro, sections };
}
