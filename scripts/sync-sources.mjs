import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const OUTPUT_FILE = path.resolve(process.cwd(), 'src', 'data', 'liveSources.json');
const BOOKS_DIR = path.resolve(process.cwd(), 'public', 'data', 'books');
const BOOK_IMAGES_DIR = path.resolve(process.cwd(), 'public', 'media', 'book-images');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

const SOURCES = [
  {
    id: 'familia-dimanuel',
    tomo: 'Tomo I',
    title: 'Familia Dimanuel · López — Investigación Genealógica Completa',
    shortTitle: 'Genealogía e Historia',
    url: 'https://sites.google.com/view/familia-dimanuel',
    description:
      'La investigación íntegra: 15 generaciones, colonización de Sierra Morena (1767), minería de La Carolina, estudio completo de apellidos, fotografías históricas y enlaces a las actas.',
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

function classifyLink(href) {
  if (/youtube\.com\/watch|youtu\.be\//i.test(href)) return 'youtube';
  if (/drive\.google\.com\/file\/d\//i.test(href)) return 'drive-file';
  if (/drive\.google\.com\/drive\/.*folders\//i.test(href)) return 'drive-folder';
  if (/docs\.google\.com\/presentation\/d\//i.test(href)) return 'slides';
  if (/google\.com\/maps|goo\.gl\/maps|maps\.app\.goo\.gl/i.test(href)) return 'maps';
  if (/familysearch\.org|geneanet\.org/i.test(href)) return 'genealogy';
  if (/sites\.google\.com\/view\/(familia-dimanuel|juan-dimanuel|maria-lopez-alvarez|las-abuelas)/i.test(href)) {
    return 'book';
  }
  return 'web';
}

function cleanInlineHtml(innerHtml) {
  let s = innerHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const linkTokens = [];
  s = s.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, rawHref, inner) => {
    let href = decodeEntities(rawHref).trim();
    const qMatch = href.match(/^https:\/\/www\.google\.com\/url\?q=([^&]+)/i);
    if (qMatch) {
      try {
        href = decodeURIComponent(qMatch[1]);
      } catch {
        // keep original
      }
    }
    // Normalize /u/0/ or /u/1/ Google Drive links so any family member can open them
    href = href.replace(/drive\.google\.com\/drive\/u\/\d+\//i, 'drive.google.com/drive/');
    const label = stripTags(inner).replace(/\s+/g, ' ').trim();
    if (!label) return '';
    if (!/^https?:\/\//i.test(href)) return label;
    const kind = classifyLink(href);
    const token = `__LINK_${linkTokens.length}__`;
    const safeHref = href.replace(/"/g, '&quot;');
    linkTokens.push(
      `<a href="${safeHref}" data-kind="${kind}" target="_blank" rel="noreferrer">${label}</a>`
    );
    return token;
  });

  s = s.replace(/<br\s*\/?>/gi, '__BR__');
  s = decodeEntities(s.replace(/<[^>]+>/g, ''))
    .replace(/[ \t]+/g, ' ')
    .trim();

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
  if (/^VOLVER AL BLOG\b/i.test(t)) return true;
  if (/clica\s+(r[aá]pido\s+)?sobre la primera (imagen|diapositiva)/i.test(t)) return true;
  if (/^Buscar en este sitio$/i.test(t)) return true;
  if (/^Ir al contenido principal$/i.test(t)) return true;
  if (/^Ir a la navegaci[oó]n$/i.test(t)) return true;
  if (/^Google Sites$/i.test(t)) return true;
  if (/^Informar de uso inadecuado$/i.test(t)) return true;
  if (/^Detalles de la p[aá]gina$/i.test(t)) return true;
  if (/^P[aá]gina actualizada$/i.test(t)) return true;
  return false;
}

const ROTATE_OVERRIDES = {
  'familia-dimanuel/img-012.jpg': 90,
};

async function downloadBookImages(bookId, imageBlocks, cookies) {
  const outDir = path.join(BOOK_IMAGES_DIR, bookId);
  fs.mkdirSync(outDir, { recursive: true });

  let saved = 0;
  let skipped = 0;
  const CONCURRENCY = 8;
  let cursor = 0;

  async function worker() {
    while (cursor < imageBlocks.length) {
      const idx = cursor++;
      const block = imageBlocks[idx];
      const remoteUrl = block.remoteSrc;
      const fileName = `img-${String(idx + 1).padStart(3, '0')}.jpg`;
      const destPath = path.join(outDir, fileName);

      if (fs.existsSync(destPath) && !process.argv.includes('--force-images')) {
        try {
          const existingMeta = await sharp(destPath).metadata();
          block.src = `./media/book-images/${bookId}/${fileName}`;
          block.width = existingMeta.width;
          block.height = existingMeta.height;
          saved++;
          continue;
        } catch {
          // fall through to re-download
        }
      }

      try {
        const res = await fetch(remoteUrl, {
          headers: {
            'User-Agent': UA,
            ...(cookies ? { Cookie: cookies } : {}),
          },
        });
        if (!res.ok) {
          skipped++;
          block.src = '';
          continue;
        }
        const ct = res.headers.get('content-type') || '';
        if (!ct.startsWith('image/')) {
          skipped++;
          block.src = '';
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 1800) {
          // Tiny decorative icon / spacer
          skipped++;
          block.src = '';
          continue;
        }

        const meta = await sharp(buf).metadata();
        if ((meta.width || 0) < 55 || (meta.height || 0) < 55) {
          skipped++;
          block.src = '';
          continue;
        }

        const overrideKey = `${bookId}/${fileName}`;
        const extraRotate = ROTATE_OVERRIDES[overrideKey] || 0;
        let pipeline = sharp(buf).rotate();
        if (extraRotate) {
          pipeline = pipeline.rotate(extraRotate);
        }
        const outInfo = await pipeline
          .resize({ width: 3200, withoutEnlargement: true })
          .jpeg({ quality: 94, chromaSubsampling: '4:4:4', mozjpeg: true })
          .toFile(destPath);

        block.src = `./media/book-images/${bookId}/${fileName}`;
        block.width = outInfo.width;
        block.height = outInfo.height;
        saved++;
      } catch {
        skipped++;
        block.src = '';
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  return { saved, skipped };
}

async function parseGoogleSiteToBook(html, sourceMeta, cookies) {
  const mainIdx = html.indexOf('role="main"');
  const mainHtml = mainIdx >= 0 ? html.slice(mainIdx) : html;
  const rawSections = mainHtml.split(/<section\b[^>]*>/i).slice(1);

  const blocks = [];
  const imageBlocks = [];
  const seenParagraphs = new Set();

  for (const rawSec of rawSections) {
    const secHtml = rawSec.split(/<\/section>/i)[0] || '';
    if (!secHtml.trim()) continue;

    const tokenRegex =
      /<(h[1-4])\b[^>]*>([\s\S]*?)<\/\1>|<p\b[^>]*>([\s\S]*?)<\/p>|<li\b[^>]*>([\s\S]*?)<\/li>|<img\b[^>]*src="(https:\/\/[^"]+)"[^>]*>|data-embed-doc-id="([^"]+)"/gi;

    let match;
    while ((match = tokenRegex.exec(secHtml)) !== null) {
      const [fullTag, hTag, hInner, pInner, liInner, imgSrc, embedDocId] = match;

      if (embedDocId) {
        blocks.push({
          type: 'embed',
          embedUrl: `https://drive.google.com/file/d/${embedDocId}/preview`,
          externalUrl: `https://drive.google.com/file/d/${embedDocId}/view`,
          title: 'Documento / Audiovisual incrustado',
        });
      } else if (hTag && hInner) {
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
        if (/gstatic\.com|google\.com\/images\/cleardot|favicon/i.test(cleanUrl)) continue;
        const altMatch = fullTag.match(/\balt="([^"]*)"/i);
        const alt = altMatch ? decodeEntities(altMatch[1]).trim() : '';
        const imgBlock = {
          type: 'image',
          remoteSrc: cleanUrl,
          src: '',
          alt,
        };
        blocks.push(imgBlock);
        imageBlocks.push(imgBlock);
      }
    }
  }

  // Download and localize all images while URLs are fresh!
  const imgStats = await downloadBookImages(sourceMeta.id, imageBlocks, cookies);

  // Clean out failed/tiny images and strip temporary remoteSrc
  const cleanBlocks = blocks
    .filter((b) => b.type !== 'image' || Boolean(b.src))
    .map((b) => {
      if (b.type === 'image') {
        const { remoteSrc: _r, ...rest } = b;
        return rest;
      }
      return b;
    });

  // Group blocks into readable chapters
  const chapters = [];
  let currentChapter = {
    id: 'cap-1',
    title: sourceMeta.shortTitle,
    blocks: [],
  };

  for (const b of cleanBlocks) {
    const looksLikeSentence =
      b.text &&
      (b.text.length > 68 ||
        /^(Pinchando|Aqu[ií],|Mar[ií]a Dolores tuvo|Villanueva de la Fuente estaba|👉|Clica)/i.test(
          b.text
        ) ||
        /\.\s+[A-ZÁÉÍÓÚÑ]/.test(b.text));

    const isMajorHeading =
      b.type === 'heading' &&
      b.text.length >= 3 &&
      !looksLikeSentence;

    const isCapsChapter =
      b.type === 'paragraph' &&
      b.text.length >= 8 &&
      b.text.length <= 68 &&
      /^(A\.|B\.|GENERACI[ÓO]N|APELLIDOS|MINER[ÍI]A|LA CAROLINA|COLONIZACI[ÓO]N|LAS ABUELAS|ELVIRA YEGLES|MAR[ÍI]A DOLORES|MAMALOLES|INFANCIA|JUVENTUD|MATRIMONIO|FAMILIA|EP[ÍI]LOGO)/i.test(
        b.text
      ) &&
      !b.html.includes('<a ');

    const isDuplicateOfCurrent =
      (isMajorHeading || isCapsChapter) &&
      currentChapter.title.toLowerCase() === b.text.toLowerCase();

    if (isDuplicateOfCurrent) {
      continue;
    }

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

  const finalChapters = [];
  for (const ch of chapters) {
    const textBlocks = ch.blocks.filter((x) => x.type !== 'image');
    if (chapters.length <= 3 && textBlocks.length > 26) {
      const chunkSize = 24;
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

  const totalWords = cleanBlocks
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
    imageCount: imgStats.saved,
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
  console.log('Sincronizando texto íntegro e imágenes de los 4 tomos...');
  fs.mkdirSync(BOOKS_DIR, { recursive: true });
  fs.mkdirSync(BOOK_IMAGES_DIR, { recursive: true });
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
      const res = await fetch(src.url, { headers: { 'User-Agent': UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const cookies = res.headers.getSetCookie
        ? res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
        : '';
      const html = await res.text();
      const book = await parseGoogleSiteToBook(html, src, cookies);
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
        imageCount: book.imageCount,
        chapterCount: book.chapterCount,
        bookFile: `./data/books/${src.id}.json`,
      });

      console.log(
        `  [OK] ${src.id}: ${book.chapterCount} capítulos, ${book.wordCount} palabras, ${book.imageCount} imágenes guardadas`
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
  console.log(`Guardado ${OUTPUT_FILE}, tomos en ${BOOKS_DIR} e imágenes en ${BOOK_IMAGES_DIR}`);
}

syncAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
