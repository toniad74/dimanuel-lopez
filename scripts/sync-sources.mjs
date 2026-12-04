import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const OUTPUT_FILE = path.resolve(process.cwd(), 'src', 'data', 'liveSources.json');
const BOOKS_DIR = path.resolve(process.cwd(), 'public', 'data', 'books');

const SOURCES = [
  {
    id: 'familia-dimanuel',
    tomo: 'Tomo I',
    title: 'Familia Dimanuel · López — Investigación Genealógica Completa',
    shortTitle: 'Genealogía e Historia',
    url: 'https://sites.google.com/view/familia-dimanuel',
    description:
      'La investigación íntegra: 15 generaciones, colonización de Sierra Morena (1767), minería de La Carolina, estudio completo de apellidos y enlaces a las actas históricas.',
  },
  {
    id: 'juan-dimanuel',
    tomo: 'Tomo II',
    title: 'Juan Dimanuel Yegles — «De profesión MINERO»',
    shortTitle: 'Juan Dimanuel',
    url: 'https://sites.google.com/view/juan-dimanuel',
    description:
      'Relato biográfico completo de la vida del abuelo Juan (1924–2009), desde su infancia en Las Navas de Tolosa hasta las minas de Los Guindos y la vida familiar.',
  },
  {
    id: 'maria-lopez',
    tomo: 'Tomo III',
    title: 'María López Álvarez — «De profesión SL — Sus Labores»',
    shortTitle: 'María López',
    url: 'https://sites.google.com/view/maria-lopez-alvarez',
    description:
      'Relato biográfico completo de la abuela María (1925–2002), su entrega a sus doce hijos, su cocina, sus recuerdos y su vida en La Carolina.',
  },
  {
    id: 'las-abuelas',
    tomo: 'Tomo IV',
    title: 'Las Abuelas — Elvira Yegles y María Dolores Álvarez («Mamaloles»)',
    shortTitle: 'Las Abuelas',
    url: 'https://sites.google.com/view/las-abuelas/inicio',
    description:
      'Relato íntegro dedicado a las bisabuelas Elvira Yegles Durillo (1897–1970) y María Dolores Álvarez Gómez (1900–1986).',
  },
];

function decodeEntities(str) {
  return str
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .trim();
}

/**
 * Sanitize inline HTML inside a paragraph or list item:
 * keeps only clean <a>, <strong>/<b>, <em>/<i>, <br>
 */
function cleanInlineHtml(innerHtml) {
  // Replace spans that have bold/italic inline styles or keep plain links
  let s = innerHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  // Preserve <a href="...">text</a> cleanly (unwrapping Google redirect URLs)
  const linkTokens = [];
  s = s.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, rawHref, inner) => {
    let href = decodeEntities(rawHref).trim();
    // Unwrap https://www.google.com/url?q=...&sa=D...
    const qMatch = href.match(/^https:\/\/www\.google\.com\/url\?q=([^&]+)/i);
    if (qMatch) {
      try {
        href = decodeURIComponent(qMatch[1]);
      } catch {
        // keep original
      }
    }
    const label = stripTags(inner).replace(/\s+/g, ' ').trim();
    if (!label) return '';
    if (!/^https?:\/\//i.test(href)) return label;
    const token = `__LINK_${linkTokens.length}__`;
    const safeHref = href.replace(/"/g, '&quot;');
    linkTokens.push(
      `<a href="${safeHref}" target="_blank" rel="noreferrer">${label}</a>`
    );
    return token;
  });

  // Preserve <br>
  s = s.replace(/<br\s*\/?>/gi, '__BR__');
  // Strip all remaining tags
  s = decodeEntities(s.replace(/<[^>]+>/g, ''))
    .replace(/[ \t]+/g, ' ')
    .trim();

  // Escape raw < > before reinserting safe links and <br>
  s = s.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  s = s.replace(/__BR__/g, '<br />');
  linkTokens.forEach((htmlLink, idx) => {
    s = s.replace(`__LINK_${idx}__`, htmlLink);
  });

  return s.trim();
}

function isBoilerplateText(text) {
  const t = text.trim();
  if (!t) return true;
  if (/^Volver a GENEALOG[IÍ]A$/i.test(t)) return true;
  if (/^Buscar en este sitio$/i.test(t)) return true;
  if (/^Ir al contenido principal$/i.test(t)) return true;
  if (/^Ir a la navegaci[oó]n$/i.test(t)) return true;
  if (/^Google Sites$/i.test(t)) return true;
  if (/^Informar de uso inadecuado$/i.test(t)) return true;
  if (/^Detalles de la p[aá]gina$/i.test(t)) return true;
  if (/^P[aá]gina actualizada$/i.test(t)) return true;
  return false;
}

/**
 * Extract the complete unabridged book structure from a Google Sites HTML page
 */
function parseGoogleSiteToBook(html, sourceMeta) {
  const mainIdx = html.indexOf('role="main"');
  const mainHtml = mainIdx >= 0 ? html.slice(mainIdx) : html;
  const rawSections = mainHtml.split(/<section\b[^>]*>/i).slice(1);

  const blocks = [];
  const seenParagraphs = new Set();

  for (const rawSec of rawSections) {
    const secHtml = rawSec.split(/<\/section>/i)[0] || '';
    if (!secHtml.trim()) continue;

    // Match headings, paragraphs, list items, and images in exact document order
    const tokenRegex =
      /<(h[1-4])\b[^>]*>([\s\S]*?)<\/\1>|<p\b[^>]*>([\s\S]*?)<\/p>|<li\b[^>]*>([\s\S]*?)<\/li>|<img\b[^>]*src="(https:\/\/[^"]+)"[^>]*>/gi;

    let match;
    while ((match = tokenRegex.exec(secHtml)) !== null) {
      const [, hTag, hInner, pInner, liInner, imgSrc] = match;

      if (hTag && hInner) {
        const text = stripTags(hInner).replace(/\s+/g, ' ').trim();
        if (text.length >= 2 && !isBoilerplateText(text)) {
          blocks.push({
            type: 'heading',
            level: Number(hTag[1]),
            text,
          });
        }
      } else if (pInner !== undefined) {
        const plain = stripTags(pInner).replace(/\s+/g, ' ').trim();
        if (plain.length >= 2 && !isBoilerplateText(plain)) {
          // Deduplicate consecutive identical index/nav blocks
          const key = plain.slice(0, 140);
          if (plain.length < 180 && seenParagraphs.has(key) && /^👉|^ÍNDICE/i.test(plain)) {
            continue;
          }
          seenParagraphs.add(key);
          blocks.push({
            type: 'paragraph',
            text: plain,
            html: cleanInlineHtml(pInner),
          });
        }
      } else if (liInner !== undefined) {
        const plain = stripTags(liInner).replace(/\s+/g, ' ').trim();
        if (plain.length >= 2 && !isBoilerplateText(plain)) {
          blocks.push({
            type: 'list-item',
            text: plain,
            html: cleanInlineHtml(liInner),
          });
        }
      } else if (imgSrc) {
        const cleanUrl = decodeEntities(imgSrc);
        // Skip Google UI icons / 1px trackers
        if (/gstatic\.com|google\.com\/images\/cleardot|favicon/i.test(cleanUrl)) continue;
        blocks.push({
          type: 'image',
          src: cleanUrl,
        });
      }
    }
  }

  // Group blocks into readable chapters
  const chapters = [];
  let currentChapter = {
    id: 'cap-1',
    title: sourceMeta.shortTitle,
    blocks: [],
  };

  for (const b of blocks) {
    const isMajorHeading =
      b.type === 'heading' &&
      b.text.length >= 3 &&
      b.text.length <= 130 &&
      !/^👉/.test(b.text);

    // Also treat ALL-CAPS section titles in paragraphs (like "A.- LÍNEA DE JUAN DIMANUEL YEGLES" or "GENERACIÓN 2") as chapter breaks
    const isCapsChapter =
      b.type === 'paragraph' &&
      b.text.length >= 8 &&
      b.text.length <= 95 &&
      /^(A\.|B\.|GENERACI[ÓO]N|APELLIDOS|MINER[ÍI]A|LA CAROLINA|COLONIZACI[ÓO]N|LAS ABUELAS|ELVIRA YEGLES|MAR[ÍI]A DOLORES|MAMALOLES|INFANCIA|JUVENTUD|MATRIMONIO|FAMILIA|EP[ÍI]LOGO)/i.test(
        b.text
      ) &&
      !b.html.includes('<a ');

    if ((isMajorHeading || isCapsChapter) && currentChapter.blocks.length > 0) {
      chapters.push(currentChapter);
      currentChapter = {
        id: `cap-${chapters.length + 1}`,
        title: b.text,
        blocks: [],
      };
      if (isCapsChapter) continue;
    } else if ((isMajorHeading || isCapsChapter) && currentChapter.blocks.length === 0) {
      currentChapter.title = b.text;
      if (isCapsChapter) continue;
    } else {
      currentChapter.blocks.push(b);
    }
  }

  if (currentChapter.blocks.length > 0) {
    chapters.push(currentChapter);
  }

  // If a book had very few headings (like maria-lopez or las-abuelas), split long chapters cleanly into ~18-block reading sections so navigation is effortless
  const finalChapters = [];
  for (const ch of chapters) {
    const textBlocks = ch.blocks.filter((x) => x.type !== 'image');
    if (chapters.length <= 3 && textBlocks.length > 26) {
      const chunkSize = 20;
      let part = 1;
      for (let i = 0; i < ch.blocks.length; i += chunkSize) {
        const slice = ch.blocks.slice(i, i + chunkSize);
        const firstText = slice.find((x) => x.type === 'paragraph' && x.text.length > 25);
        const preview = firstText
          ? firstText.text.slice(0, 48).replace(/\s+\S*$/, '') + '…'
          : `Parte ${part}`;
        finalChapters.push({
          id: `cap-${finalChapters.length + 1}`,
          title: part === 1 ? ch.title : `${ch.title} (${part}) — ${preview}`,
          blocks: slice,
        });
        part++;
      }
    } else {
      finalChapters.push({
        ...ch,
        id: `cap-${finalChapters.length + 1}`,
      });
    }
  }

  const totalWords = blocks
    .filter((b) => b.text)
    .reduce((sum, b) => sum + b.text.split(/\s+/).length, 0);

  return {
    id: sourceMeta.id,
    tomo: sourceMeta.tomo,
    title: sourceMeta.title,
    shortTitle: sourceMeta.shortTitle,
    description: sourceMeta.description,
    url: sourceMeta.url,
    syncedAt: new Date().toISOString(),
    wordCount: totalWords,
    chapterCount: finalChapters.length,
    chapters: finalChapters,
  };
}

function extractGenealogyStats(plainText) {
  const apellidosMatch = plainText.match(/(\d[\d.]*)\s+apellidos/i);
  const personasMatch = plainText.match(/(\d[\d.]*)\s+personas/i);
  const nombresMatch = plainText.match(/(\d[\d.]*)\s+nombres/i);
  const genMatch = plainText.match(/(\d{1,2})\s+generaciones/i);
  return {
    surnames: apellidosMatch ? apellidosMatch[1] : '646',
    people: personasMatch ? personasMatch[1] : '1.154',
    names: nombresMatch ? nombresMatch[1] : '354',
    generations: genMatch ? genMatch[1] : '15',
  };
}

async function syncAll() {
  console.log('Sincronizando y extrayendo el contenido íntegro de los 4 tomos...');
  fs.mkdirSync(BOOKS_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });

  let previous = null;
  if (fs.existsSync(OUTPUT_FILE)) {
    try {
      previous = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf8'));
    } catch {
      previous = null;
    }
  }

  const results = [];
  let globalStats = { surnames: '646', people: '1.154', names: '354', generations: '15' };

  for (const src of SOURCES) {
    try {
      const res = await fetch(src.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const book = parseGoogleSiteToBook(html, src);
      const allText = book.chapters
        .flatMap((c) => c.blocks.map((b) => b.text || ''))
        .join('\n');
      const hash = crypto.createHash('sha256').update(allText).digest('hex').slice(0, 12);

      if (src.id === 'familia-dimanuel') {
        globalStats = extractGenealogyStats(allText);
      }

      const bookPath = path.join(BOOKS_DIR, `${src.id}.json`);
      fs.writeFileSync(bookPath, JSON.stringify(book), 'utf8');

      const prevSrc = previous?.sources?.find((s) => s.id === src.id);
      const changed = prevSrc ? prevSrc.contentHash !== hash : false;

      results.push({
        id: src.id,
        tomo: src.tomo,
        title: src.title,
        shortTitle: src.shortTitle,
        url: src.url,
        description: src.description,
        status: 'ok',
        contentHash: hash,
        changedSinceLastSync: changed,
        wordCount: book.wordCount,
        chapterCount: book.chapterCount,
        bookFile: `./data/books/${src.id}.json`,
      });

      console.log(
        `  [OK] ${src.id}: ${book.chapterCount} capítulos, ${book.wordCount} palabras (hash ${hash}${changed ? ' — ¡ACTUALIZADO!' : ''})`
      );
    } catch (err) {
      console.warn(`  [WARN] Error con ${src.id}:`, err.message);
      const prevSrc = previous?.sources?.find((s) => s.id === src.id);
      if (prevSrc) results.push(prevSrc);
    }
  }

  const payload = {
    lastSyncedAt: new Date().toISOString(),
    stats: globalStats,
    sources: results,
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Guardado ${OUTPUT_FILE} y los 4 tomos íntegros en ${BOOKS_DIR}`);
}

syncAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
