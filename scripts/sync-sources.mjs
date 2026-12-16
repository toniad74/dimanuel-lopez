import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const OUTPUT_FILE = path.resolve(process.cwd(), 'src', 'data', 'liveSources.json');
const BOOKS_DIR = path.resolve(process.cwd(), 'public', 'data', 'books');
const BOOK_IMAGES_DIR = path.resolve(process.cwd(), 'public', 'media', 'book-images');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

const ROTATE_OVERRIDES = {
  'familia-dimanuel/img-012.jpg': 90,
};

const SOURCES = [
  {
    id: 'familia-dimanuel',
    tomo: 'Tomo I',
    title: 'Familia Dimanuel López — Investigación Genealógica',
    shortTitle: 'Genealogía e Historia',
    url: 'https://sites.google.com/view/familia-dimanuel',
    description:
      '15 generaciones, colonización de Sierra Morena (1767), minería de La Carolina, estudio de apellidos, fotografías históricas y enlaces a las actas.',
  },
  {
    id: 'juan-dimanuel',
    tomo: 'Tomo II',
    title: 'Juan Dimanuel Yegles — «De profesión MINERO»',
    shortTitle: 'Juan Dimanuel',
    url: 'https://sites.google.com/view/juan-dimanuel',
    description:
      'Relato biográfico de la vida del abuelo Juan (1924–2009), desde su infancia en Las Navas de Tolosa hasta las minas de Los Guindos y la vida familiar.',
  },
  {
    id: 'maria-lopez',
    tomo: 'Tomo III',
    title: 'María López Álvarez — «De profesión SL — Sus Labores»',
    shortTitle: 'María López',
    url: 'https://sites.google.com/view/maria-lopez-alvarez',
    description:
      'Relato biográfico de la abuela María (1925–2002), su entrega a sus doce hijos, su cocina, sus recuerdos y su vida en La Carolina.',
  },
  {
    id: 'las-abuelas',
    tomo: 'Tomo IV',
    title: 'Las Abuelas — Elvira Yegles y María Dolores Álvarez («Mamaloles»)',
    shortTitle: 'Las Abuelas',
    url: 'https://sites.google.com/view/las-abuelas/inicio',
    description:
      'Relato dedicado a las bisabuelas Elvira Yegles Durillo (1897–1970) y María Dolores Álvarez Gómez (1900–1986).',
  },
];

// Broad, cohesive top-level sections for Tomo I (matching Uncle Jose's blog index without 82 tiny fragments)
const TOMO1_MAJOR_CHAPTERS = [
  {
    re: /^Apellidos de la familia|^Apellidos y lugares de procedencia$/i,
    title: 'Apellidos, Actas y Lugares de Procedencia',
  },
  {
    re: /^A\.-\s*L[ÍI]NEA DE JUAN DIMANUEL YEGLES$/i,
    title: 'A.— Línea de Juan Dimanuel Yegles',
  },
  {
    re: /^B\.-\s*L[ÍI]NEA DE MAR[ÍI]A L[ÓO]PEZ [ÁA]LVAREZ$/i,
    title: 'B.— Línea de María López Álvarez',
  },
  {
    re: /^Or[ií]genes\.\s*Localizaci[oó]n de ambas l[ií]neas$/i,
    title: 'Orígenes y Territorio de La Carolina',
  },
  {
    re: /^ANTECEDIENTES DE LA L[ÍI]NEA PATERNA$/i,
    title: 'Antecedentes y Ascendientes de la Línea Paterna',
  },
  {
    re: /^[ÁA]RBOL GENEAL[ÓO]GICO RESUMEN DE JUAN DIMANUEL YEGLES$/i,
    title: 'Árbol Genealógico y Generaciones de Juan Dimanuel Yegles',
  },
  {
    re: /^ANTECEDIENTES DE LA L[ÍI]NEA MATERNA$/i,
    title: 'Antecedentes y Ascendientes de la Línea Materna',
  },
  {
    re: /^[ÁA]RBOL GENEAL[ÓO]GICO RESUMEN DE MAR[ÍI]A L[ÓO]PEZ [ÁA]LVAREZ$/i,
    title: 'Árbol Genealógico y Generaciones de María López Álvarez',
  },
  {
    re: /^FOTOS DE FAMILIA$/i,
    title: 'Fotos de Familia',
  },
  {
    re: /^ANEXOS\.\s*M[ÁA]S DATOS\.$/i,
    title: 'Anexos: Lugares, Rutas y Procedencia de los Apellidos',
  },
  {
    re: /^👉?IM[ÁA]GENES ANTIGUAS DE LA CAROLINA$/i,
    title: 'Anexos: La Carolina Antigua, Minería y Concesiones',
  },
  {
    re: /^LIBROS:\s*LA COLONIZACI[ÓO]N EN SIERRA MORENA/i,
    title: 'Anexos: Libros, Siglo XVIII, Apellidos y Nombres',
  },
];

// Botanical & wildlife divider URLs / Drive sheets from Uncle Jose's blog
const FLORA_DOMAINS =
  /orquideasibericas\.info|ecoagricultor\.com|ecologiaverde\.com|agromatica\.es|infojardin\.com|botanical-online\.com|cordobapedia\.wikanda\.es|jardineriaon\.com|sierradebaza\.org|lifeder\.com\/trifolium|elhorticultor\.org|naturalezaparatodos\.es/i;

const BIRD_DRIVE_IDS = new Set([
  '1S2Ymotw8Cox3fq4vzFxoJCFDwUqdliZs',
  '1dSguf0cIKg4gJTvZkdS5Gr7MKDdGAHHq',
  '1Ype0Ku49l0j2HhO0egkf6g4gtlYvoMHS',
  '1j9Cylc0Kl-STklHzw-quE33U-nBGQMLM',
  '1tng36KQd14uVaAW7mjwfGoMiBYG0ok-5',
  '1D4c5lBR-1GR_-oAVTdm9pFIBhbU7GOZ_',
  '1BZ2U7ZKkQ1SIgGKbRBsrREaA_hDsakX3',
  '1CKLdpUozbmmbrLW2g0pSL6cVi-LAuiCI',
  '1bsZVpu1IHF0wN2OXvGA4IkNv-_1hPzo-',
  '1D3hFao0YeDDo1yLDa67HmwukdZz5Oowg',
  '1_fQhizKKaRA7U6cM9shPrAI63uIcUiEQ',
  '1_vqVOY69zSbFH7g1-3m8Z1aSqGNjdl2J',
  '1QGNnwhQWZU2H6fCoLymZbO792dpya0d4',
]);

const BIRD_YOUTUBE_IDS = new Set([
  'Wcys62aXfdk',
  'Mx6K311Pi6A',
  '_qPEvrA4Dqg',
]);

const FLORA_YOUTUBE_IDS = new Set([
  'raIGpwe4T68',
]);

// Explicitly verified unlinked nature-divider image paths (never blindly infer from neighbors)
const VERIFIED_UNLINKED_NATURE = new Map([
  ['./media/book-images/familia-dimanuel/img-098.jpg', 'flora'],
  ['./media/book-images/familia-dimanuel/img-121.jpg', 'bird'],
  ['./media/book-images/familia-dimanuel/img-133.jpg', 'bird'],
  ['./media/book-images/familia-dimanuel/img-134.jpg', 'flora'],
]);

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

function unwrapHref(rawHref) {
  let href = decodeEntities(rawHref).trim();
  const qMatch = href.match(/^https:\/\/www\.google\.com\/url\?q=([^&]+)/i);
  if (qMatch) {
    try {
      href = decodeURIComponent(qMatch[1]);
    } catch {
      // keep original
    }
  }
  return href.replace(/drive\.google\.com\/drive\/u\/\d+\//i, 'drive.google.com/drive/');
}

function classifyLink(href) {
  if (/youtube\.com\/watch|youtu\.be\/|youtube\.com\/shorts\//i.test(href)) return 'youtube';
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

function detectNatureDividerRole(href) {
  if (!href) return null;
  if (FLORA_DOMAINS.test(href)) return 'flora';
  const driveMatch = href.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i);
  if (driveMatch && BIRD_DRIVE_IDS.has(driveMatch[1])) return 'bird';
  const ytMatch = href.match(/(?:youtu\.be\/|[?&]v=)([A-Za-z0-9_-]+)/i);
  if (ytMatch && BIRD_YOUTUBE_IDS.has(ytMatch[1])) return 'bird';
  if (ytMatch && FLORA_YOUTUBE_IDS.has(ytMatch[1])) return 'flora';
  return null;
}

function cleanInlineHtml(innerHtml) {
  let s = innerHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const linkTokens = [];
  s = s.replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, rawHref, inner) => {
    const href = unwrapHref(rawHref);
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
  if (/^ÍNDICE\s*\(usa el icono/i.test(t)) return true;
  if (/^👉?\s*Fotos del pueblo, ayer y hoy\.?$/i.test(t)) return true;
  if (/^Buscar en este sitio$/i.test(t)) return true;
  if (/^Ir al contenido principal$/i.test(t)) return true;
  if (/^Ir a la navegaci[oó]n$/i.test(t)) return true;
  if (/^Google Sites$/i.test(t)) return true;
  if (/^Informar de uso inadecuado$/i.test(t)) return true;
  if (/^Detalles de la p[aá]gina$/i.test(t)) return true;
  if (/^P[aá]gina actualizada$/i.test(t)) return true;
  return false;
}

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

function buildChaptersForBook(sourceId, sourceMeta, cleanBlocks) {
  // Tomo III (maria-lopez) and Tomo IV (las-abuelas): single cohesive narrative each
  if (sourceId === 'maria-lopez' || sourceId === 'las-abuelas') {
    const title =
      sourceId === 'maria-lopez'
        ? 'María López Álvarez — «De profesión SL · Sus Labores»'
        : 'Las Abuelas — Elvira Yegles y María Dolores Álvarez («Mamaloles»)';
    return [{ id: 'cap-1', title, blocks: cleanBlocks }];
  }

  // Tomo II (juan-dimanuel): 2 broad sections (Semblanza + Anexo médico sobre el plomo)
  if (sourceId === 'juan-dimanuel') {
    const chapters = [
      { id: 'cap-1', title: 'Semblanza: De profesión MINERO', blocks: [] },
      { id: 'cap-2', title: 'Anexo médico: Intoxicación por plomo y salud', blocks: [] },
    ];
    let currentIdx = 0;
    for (const b of cleanBlocks) {
      if (b.type === 'heading' && /Intoxicaci[oó]n por plomo/i.test(b.text || '')) {
        currentIdx = 1;
        continue;
      }
      if (b.type === 'heading' && /^De profesi[oó]n MINERO$/i.test(b.text || '')) {
        continue;
      }
      chapters[currentIdx].blocks.push(b);
    }
    return chapters.filter((c) => c.blocks.length > 0);
  }

  // Tomo I (familia-dimanuel): group into 12 broad cohesive sections matching Uncle Jose's ÍNDICE
  const chapters = [];
  let currentChapter = {
    id: 'cap-1',
    title: 'Apellidos, Actas y Lugares de Procedencia',
    blocks: [],
  };
  let seenApellidosHeader = false;

  for (const b of cleanBlocks) {
    // Skip the redundant top navigation index links block inside Sec 1 before "Apellidos de la familia"
    if (
      !seenApellidosHeader &&
      b.type === 'paragraph' &&
      /^ÍNDICE|👉\s*Fotos del pueblo/i.test(b.text || '')
    ) {
      continue;
    }

    if (b.type === 'heading' || b.type === 'paragraph') {
      const txt = (b.text || '').trim();
      if (/Apellidos de la familia|Apellidos y lugares/i.test(txt)) {
        seenApellidosHeader = true;
      }

      const major = TOMO1_MAJOR_CHAPTERS.find((rule) => rule.re.test(txt));
      if (major && (b.type === 'heading' || !b.html?.includes('<a '))) {
        if (currentChapter.title === major.title) {
          continue;
        }
        if (currentChapter.blocks.length > 0) {
          chapters.push(currentChapter);
        }
        currentChapter = {
          id: `cap-${chapters.length + 1}`,
          title: major.title,
          blocks: [],
        };
        continue;
      }
    }

    currentChapter.blocks.push(b);
  }

  if (currentChapter.blocks.length > 0) {
    chapters.push(currentChapter);
  }

  // Filter out any tiny empty/index-only intro chapter (< 2 blocks)
  return chapters
    .filter((c) => c.blocks.length > 0)
    .map((c, i) => ({ ...c, id: `cap-${i + 1}` }));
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

    // Match <a><img></a> FIRST so we never lose the link wrapping an image!
    const tokenRegex =
      /<(h[1-4])\b[^>]*>([\s\S]*?)<\/\1>|<p\b[^>]*>([\s\S]*?)<\/p>|<li\b[^>]*>([\s\S]*?)<\/li>|<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]{0,600}?<img\b[^>]*src="(https:\/\/[^"]+)"[^>]*>[\s\S]{0,200}?)<\/a>|<img\b[^>]*src="(https:\/\/[^"]+)"[^>]*>|data-embed-doc-id="([^"]+)"/gi;

    let match;
    while ((match = tokenRegex.exec(secHtml)) !== null) {
      const [
        fullTag,
        hTag,
        hInner,
        pInner,
        liInner,
        aImgHref,
        aImgInner,
        aImgSrc,
        plainImgSrc,
        embedDocId,
      ] = match;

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
      } else if (aImgSrc || plainImgSrc) {
        const cleanUrl = decodeEntities(aImgSrc || plainImgSrc);
        if (/gstatic\.com|google\.com\/images\/cleardot|favicon/i.test(cleanUrl)) continue;
        const altSource = aImgInner || fullTag;
        const altMatch = altSource.match(/\balt="([^"]*)"/i);
        const alt = altMatch ? decodeEntities(altMatch[1]).trim() : '';
        const linkHref = aImgHref ? unwrapHref(aImgHref) : undefined;
        const linkKind = linkHref ? classifyLink(linkHref) : undefined;
        const natureRole = detectNatureDividerRole(linkHref);

        const imgBlock = {
          type: 'image',
          remoteSrc: cleanUrl,
          src: '',
          alt,
          ...(linkHref ? { linkHref, linkKind } : {}),
          ...(natureRole ? { role: 'nature-divider', natureRole } : {}),
        };
        blocks.push(imgBlock);
        imageBlocks.push(imgBlock);
      }
    }
  }

  const imgStats = await downloadBookImages(sourceMeta.id, imageBlocks, cookies);

  const cleanBlocks = blocks
    .filter((b) => b.type !== 'image' || Boolean(b.src))
    .map((b) => {
      if (b.type === 'image') {
        const { remoteSrc: _r, ...rest } = b;
        return rest;
      }
      return b;
    });

  // Tag ONLY explicitly verified unlinked nature dividers (rockrose img-098 and finch painting img-121)
  for (const cur of cleanBlocks) {
    if (cur.type === 'image' && !cur.role && cur.src && VERIFIED_UNLINKED_NATURE.has(cur.src)) {
      cur.role = 'nature-divider';
      cur.natureRole = VERIFIED_UNLINKED_NATURE.get(cur.src);
    }
  }

  let finalChapters = buildChaptersForBook(sourceMeta.id, sourceMeta, cleanBlocks);
  finalChapters = applyCuratedCorrections(sourceMeta.id, finalChapters);

  const visibleBlocks = finalChapters.flatMap((c) => c.blocks);
  const totalWords = visibleBlocks
    .filter((b) => b.text)
    .reduce((sum, b) => sum + b.text.split(/\s+/).length, 0);
  const actualImages = visibleBlocks.filter((b) => b.type === 'image').length;

  return {
    id: sourceMeta.id,
    tomo: sourceMeta.tomo,
    title: sourceMeta.title,
    shortTitle: sourceMeta.shortTitle,
    description: sourceMeta.description,
    url: sourceMeta.url,
    syncedAt: new Date().toISOString(),
    wordCount: totalWords,
    imageCount: actualImages || imgStats.saved,
    chapterCount: finalChapters.length,
    chapters: finalChapters,
  };
}

const POEM_RANGES = [
  { start: /^De los bellos recuerdos de la infancia$/i, end: /^Remembranza, del poeta carolinense Eulogio Muñoa$/i, metaEnd: true },
  { start: /^Tomad un poco de jazm[ií]n y rosa\.$/i, end: /^\(De Eulogio Muñoa, 1906-2002\)$/i, metaEnd: true },
  { start: /^De qu[ée] le sirve al minero$/i, end: /^labra su sepultura\.$/i, metaEnd: false },
  { start: /^JORNADA MINERA$/i, end: /^\(Guillermo Sena Medina, Estampa de minas\)$/i, metaEnd: true },
  { start: /^Nac[ií] en un pueblo claro,$/i, end: /^\(De Eulogio Muñoa, poeta carolinense\)$/i, metaEnd: true },
  { start: /^Yo no maldigo mi suerte porque minero nac[ií]$/i, end: /^yo soy minero\.$/i, metaEnd: false },
  { start: /^Un hombre quiso llegar$/i, end: /^\(Del poeta Eulogio Muñoa\)$/i, metaEnd: true },
  { start: /^Todos los d[ií]as viene mi jilguero$/i, end: /^\(De Eulogio Muñoa\)$/i, metaEnd: true },
  { start: /^No te detengas en mi tumba a llorar\.$/i, end: /^-De M\.E\. Frye-$/i, metaEnd: true },
  { start: /^Las vueltas que el mundo da,$/i, end: /^Antonio Chac[oó]n-1913$/i, metaEnd: true },
  { start: /^Tengo sobre la palma de la mano$/i, end: /^\(De Eulogio Muñoa, 1906-2002\)$/i, metaEnd: true },
  { start: /^Los Reyes del ni[ñn]o pobre$/i, end: /^-de Eulogio Muñoa-$/i, metaEnd: true },
  { start: /^Manos las de mi madre, tan acariciadoras/i, end: /^-Alfredo Espino-$/i, metaEnd: true },
  { start: /^Abuela, t[úu] que fuiste el centro$/i, end: /^\(Pablo Neruda\)$/i, metaEnd: true },
  { start: /^Cruzaron casi un siglo de sombras,$/i, end: /^por una estirpe fuerte que nunca os olvida\.$/i, metaEnd: false },
];

function tagPoemsInChapter(blocks) {
  let activeRule = null;
  for (const b of blocks) {
    const t = (b.text || '').trim();
    if (!activeRule && b.type === 'paragraph') {
      const rule = POEM_RANGES.find((r) => r.start.test(t));
      if (rule) {
        activeRule = rule;
        b.isPoem = true;
        if (/^(JORNADA MINERA|Los Reyes del ni[ñn]o pobre)$/i.test(t)) {
          b.isPoemTitle = true;
        }
        continue;
      }
    }
    if (activeRule) {
      if (b.type === 'paragraph') {
        b.isPoem = true;
        if (activeRule.end.test(t)) {
          if (activeRule.metaEnd) b.isPoemMeta = true;
          activeRule = null;
        } else if (/^-(Camar[oó]n de la Isla|Carmen Linares)-$/i.test(t)) {
          b.isPoemMeta = true;
        }
      } else {
        activeRule = null;
      }
    }
  }
}

function makeBookCrossRef(targetBookId, label) {
  return {
    type: 'paragraph',
    text: label,
    html: `<a href="#libro/${targetBookId}/1" data-book-link="${targetBookId}">${label}</a>`,
  };
}

function tagGenerationEpigraphs(blocks) {
  const genRe = /^(LOS |LAS |LoS )?(ABUELOS|BISABUELOS|TATARABUELOS|TRASTATARABUELOS|PENTABUELOS|HEXABUELOS|HEPTABUELOS|OCTABUELOS|ENEABUELOS|DECABUELOS)\b|^\d+ª?\s+Generaci[oó]n\b|^Generaci[oó]n\s+\d+\b/i;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const t = (b.text || '').trim();
    if ((b.type === 'paragraph' || b.type === 'heading') && genRe.test(t) && t.length <= 120) {
      b.isGenerationHeading = true;
      // Tag immediate uppercase ancestor name lines directly beneath (e.g. "MATEO DIMANUEL TARAZAGA")
      for (let j = i + 1; j <= i + 4 && j < blocks.length; j++) {
        const nb = blocks[j];
        if (nb.type !== 'paragraph') break;
        const nt = (nb.text || '').trim();
        if (!nt || nt.length > 100 || genRe.test(nt)) break;
        const looksLikeUpperAncestor =
          nt === nt.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(nt) && !/^Clica|Nota|Fuente/i.test(nt);
        const looksLikeSecondMarriage = /^\(\s*2[ªa]s?\s+nupcias/i.test(nt);
        if (looksLikeUpperAncestor || looksLikeSecondMarriage) {
          nb.isAncestorPair = true;
        } else {
          break;
        }
      }
    }
  }
}

const TOWN_PAIRS_META = [
  {
    title: 'La Carolina, Jaén',
    mapSrc: '/img-192.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=La+Carolina,+Ja%C3%A9n',
  },
  {
    title: 'Carboneros, Jaén',
    mapSrc: '/img-194.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Carboneros,+Ja%C3%A9n',
  },
  {
    title: 'Aldea Isabela, Jaén',
    mapSrc: '/img-196.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=La+Isabela,+La+Carolina,+Ja%C3%A9n',
    photoSrc: '/img-197.jpg',
    photoUrl: 'https://www.google.com/maps/search/?api=1&query=Aldea+La+Isabela,+Ja%C3%A9n',
    photoKind: 'maps',
  },
  {
    title: 'Baños de la Encina, Jaén',
    mapSrc: '/img-198.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Ba%C3%B1os+de+la+Encina,+Ja%C3%A9n',
  },
  {
    title: 'Aldea La Fernandina, Jaén',
    mapSrc: '/img-200.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=La+Fernandina,+La+Carolina,+Ja%C3%A9n',
  },
  {
    title: 'Guarromán, Jaén',
    mapSrc: '/img-202.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Guarrom%C3%A1n,+Ja%C3%A9n',
  },
  {
    title: 'Villanueva de la Fuente, Ciudad Real',
    mapSrc: '/img-204.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Villanueva+de+la+Fuente,+Ciudad+Real',
  },
  {
    title: 'El Acebuchar (Carboneros), Jaén',
    mapSrc: '/img-206.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=El+Acebuchar,+Carboneros,+Ja%C3%A9n',
    photoSrc: '/img-207.jpg',
    photoUrl: 'https://www.google.com/maps/search/?api=1&query=El+Acebuchar,+Ja%C3%A9n',
    photoKind: 'maps',
  },
  {
    title: 'Ruta La Carolina – Baños de la Encina, Jaén',
    mapSrc: '/img-208.jpg',
    mapUrl: 'https://www.google.com/maps/dir/La+Carolina,+Ja%C3%A9n/Ba%C3%B1os+de+la+Encina,+Ja%C3%A9n',
  },
  {
    title: 'Aldea del Rey, Ciudad Real',
    mapSrc: '/img-210.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Aldea+del+Rey,+Ciudad+Real',
  },
  {
    title: 'Viso del Marqués, Ciudad Real',
    mapSrc: '/img-212.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Viso+del+Marqu%C3%A9s,+Ciudad+Real',
  },
  {
    title: 'Jorairátar, Granada',
    mapSrc: '/img-214.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Jorair%C3%A1tar,+Granada',
  },
  {
    title: 'Alcaraz, Albacete',
    mapSrc: '/img-216.jpg',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Alcaraz,+Albacete',
  },
];

function applyCuratedCorrections(sourceId, chapters) {
  if (sourceId === 'familia-dimanuel') {
    let censosYeglerImg = null;

    // Step A: extract Censos 1804 img-253 from Anexos: Lugares, Rutas... so it moves to Antecedentes Paterna
    for (const ch of chapters) {
      if (/Anexos:\s*Lugares, Rutas/i.test(ch.title)) {
        const idx253 = ch.blocks.findIndex(
          (b) => b.type === 'image' && b.src?.includes('/img-253.jpg')
        );
        if (idx253 >= 0) {
          censosYeglerImg = ch.blocks.splice(idx253, 1)[0];
        }
      }
    }

    // Step B: remove "Fotos de Familia" chapter (moved to Photo Archive / Álbum)
    chapters = chapters.filter((ch) => !/^Fotos de Familia$/i.test(ch.title));

    for (const ch of chapters) {
      // Deduplicate consecutive identical heading/paragraph lines (e.g. "PLANO DE LAS CONCESIONES MINERAS")
      const deduped = [];
      for (const b of ch.blocks) {
        if (
          deduped.length >= 2 &&
          (b.type === 'heading' || b.type === 'paragraph') &&
          b.text &&
          deduped.slice(-2).some((prev) => prev.text && prev.text.trim() === b.text.trim())
        ) {
          continue;
        }
        deduped.push(b);
      }
      ch.blocks = deduped;

      // Rewrite two first-person researcher remarks to anonymous third person
      for (const b of ch.blocks) {
        if (b.type === 'paragraph' && b.text) {
          if (/Como ya he dicho anteriormente/i.test(b.text)) {
            b.text = b.text.replace(/Como ya he dicho anteriormente/gi, 'Como se ha indicado anteriormente');
            if (b.html) {
              b.html = b.html.replace(/Como ya he dicho anteriormente/gi, 'Como se ha indicado anteriormente');
            }
          }
          if (/Sobre este apellido no he encontrado/i.test(b.text)) {
            b.text = b.text.replace(
              /no he encontrado a[úu]n referencias/gi,
              'no se han encontrado aún referencias'
            );
            if (b.html) {
              b.html = b.html.replace(
                /no he encontrado a[úu]n referencias/gi,
                'no se han encontrado aún referencias'
              );
            }
          }
        }
      }

      // Ch Orígenes: remove family color group photo img-018 (moved to Álbum)
      if (/Or[ií]genes y Territorio de La Carolina/i.test(ch.title)) {
        ch.blocks = ch.blocks.filter(
          (b) => !(b.type === 'image' && b.src?.includes('/img-018.jpg'))
        );
      }

      // Línea Paterna: move grandfather portrait img-031 below ASCENDIENTES PATERNOS, remove duplicate semblanzas + insert Censos 1804 img-253
      if (/Antecedentes y Ascendientes de la L[ií]nea Paterna/i.test(ch.title)) {
        const idx31 = ch.blocks.findIndex(
          (b) => b.type === 'image' && b.src?.includes('/img-031.jpg')
        );
        let grandfatherPortrait = null;
        if (idx31 >= 0) {
          grandfatherPortrait = ch.blocks.splice(idx31, 1)[0];
          grandfatherPortrait.standalone = true;
          grandfatherPortrait.fullPortrait = true;
          grandfatherPortrait.alt = 'Retrato de Juan Dimanuel Yegles';
        }
        if (grandfatherPortrait) {
          const lineIdx = ch.blocks.findIndex(
            (b) => /^-L[ÍI]NEA DE JUAN DIMANUEL YEGLES-$/i.test((b.text || '').trim())
          );
          if (lineIdx >= 0) {
            ch.blocks.splice(lineIdx + 1, 0, grandfatherPortrait);
          } else {
            const ascIdx = ch.blocks.findIndex(
              (b) => /ASCENDIENTES PATERNOS\. FAMILIARES/i.test(b.text || '')
            );
            if (ascIdx >= 0) ch.blocks.splice(ascIdx + 1, 0, grandfatherPortrait);
          }
        }

        const jStart = ch.blocks.findIndex(
          (b) => b.type === 'paragraph' && /Semblanza de Juan Dimanuel/i.test(b.text || '')
        );
        const jEnd = ch.blocks.findIndex(
          (b) => b.type === 'paragraph' && /^Vivió hasta los 85 años/i.test(b.text || '')
        );
        if (jStart >= 0 && jEnd >= jStart) {
          ch.blocks.splice(
            jStart,
            jEnd - jStart + 1,
            makeBookCrossRef(
              'juan-dimanuel',
              '👉 Leer la semblanza de Juan Dimanuel Yegles en el Tomo II («De profesión MINERO»).'
            )
          );
        }

        const eStart = ch.blocks.findIndex(
          (b) => b.type === 'paragraph' && /Semblanza de las abuelas/i.test(b.text || '')
        );
        const eEnd = ch.blocks.findIndex(
          (b) => b.type === 'paragraph' && /^El a[ñn]o delfallecimiento de Elvira/i.test(b.text || '')
        );
        if (eStart >= 0 && eEnd >= eStart) {
          ch.blocks.splice(
            eStart,
            eEnd - eStart + 1,
            makeBookCrossRef(
              'las-abuelas',
              '👉 Leer la semblanza de Elvira Yegles Durillo en el Tomo IV («Las Abuelas»).'
            )
          );
        }

        if (censosYeglerImg) {
          const yeglerDocIdx = ch.blocks.findIndex(
            (b) => b.type === 'paragraph' && /documento de 1796 n[úu]mero cincuenta y tres/i.test(b.text || '')
          );
          if (yeglerDocIdx >= 0) {
            censosYeglerImg.alt = 'Censos de Carboneros (1804) — Miguel Felden y Juan Yegler, suertes n.º 102 y 119';
            ch.blocks.splice(yeglerDocIdx + 1, 0, censosYeglerImg);
          } else {
            ch.blocks.push(censosYeglerImg);
          }
        }
      }

      // Línea Materna: remove population chart img-101, isolate img-123 chronology from 3 photos below it, remove duplicate semblanzas
      if (/Antecedentes y Ascendientes de la L[ií]nea Materna/i.test(ch.title)) {
        ch.blocks = ch.blocks.filter(
          (b) => !(b.type === 'image' && b.src?.includes('/img-101.jpg'))
        );

        const img123 = ch.blocks.find(
          (b) => b.type === 'image' && b.src?.includes('/img-123.jpg')
        );
        if (img123) {
          img123.standalone = true;
        }

        const mStart = ch.blocks.findIndex(
          (b) => b.type === 'paragraph' && /Semblanza de Mar[ií]a L[oó]pez/i.test(b.text || '')
        );
        const mEnd = ch.blocks.findIndex(
          (b) => b.type === 'paragraph' && /^Esto convierte a La Carolina/i.test(b.text || '')
        );
        if (mStart >= 0 && mEnd >= mStart) {
          ch.blocks.splice(
            mStart,
            mEnd - mStart + 1,
            makeBookCrossRef(
              'maria-lopez',
              '👉 Leer la semblanza de María López Álvarez en el Tomo III («De profesión SL · Sus Labores»).'
            )
          );
        }

        const dStart = ch.blocks.findIndex(
          (b) => b.type === 'paragraph' && /Seblanza de las abuelas/i.test(b.text || '')
        );
        const dEnd = ch.blocks.findIndex(
          (b) => b.type === 'paragraph' && /^PARA SABER M[ÁA]S DE LA ABUELA MAR[ÍI]A DOLORES/i.test(b.text || '')
        );
        if (dStart >= 0 && dEnd >= dStart) {
          ch.blocks.splice(
            dStart,
            dEnd - dStart + 1,
            makeBookCrossRef(
              'las-abuelas',
              '👉 Leer la semblanza de María Dolores Álvarez Gómez («Mamaloles») en el Tomo IV («Las Abuelas»).'
            )
          );
        }
      }

      // Árbol Genealógico María López: move inline Bodas de Oro video embed out + pair missing bird with orchid img-160
      if (/[ÁA]rbol Geneal[oó]gico y Generaciones de Mar[ií]a L[oó]pez/i.test(ch.title)) {
        ch.blocks = ch.blocks.filter(
          (b) => !(b.type === 'embed' && b.embedUrl?.includes('1mOeC_L8C5B7Z-IAlRZT9NYPQt6lv4unA'))
        );

        const idxOrchid = ch.blocks.findIndex(
          (b) => b.type === 'image' && b.src?.includes('/img-160.jpg')
        );
        if (idxOrchid >= 0) {
          const prev = ch.blocks[idxOrchid - 1];
          if (!prev || prev.role !== 'nature-divider') {
            ch.blocks.splice(idxOrchid, 0, {
              type: 'image',
              src: './media/book-images/familia-dimanuel/img-139.jpg',
              alt: 'Chochín común (Troglodytes troglodytes)',
              linkHref: 'https://drive.google.com/file/d/1QGNnwhQWZU2H6fCoLymZbO792dpya0d4/view?usp=sharing',
              linkKind: 'drive-file',
              role: 'nature-divider',
              natureRole: 'bird',
              width: 1280,
              height: 1807,
            });
          }
        }
      }

      // Anexos: Lugares, Rutas y Procedencia de los Apellidos:
      // 1) Remove demographic chart img-254 + lead paragraph
      // 2) Add town headings and Google Maps links to town map/photo pairs (img-192..217)
      // 3) Compact sizing for surname crests after PROCEDENCIA DE LOS APELLIDOS
      if (/Anexos:\s*Lugares, Rutas/i.test(ch.title)) {
        ch.blocks = ch.blocks.filter(
          (b) =>
            !(b.type === 'image' && b.src?.includes('/img-254.jpg')) &&
            !(b.type === 'paragraph' && /^Como se muestra en la gr[áa]fica/i.test(b.text || ''))
        );

        // Link German/Swiss origin maps (img-185, img-188) cleanly if unlinked
        for (const b of ch.blocks) {
          if (b.type === 'image' && b.src?.includes('/img-185.jpg') && !b.linkHref) {
            b.linkHref = 'https://www.google.com/maps/search/?api=1&query=Lengnau,+Aargau,+Suiza';
            b.linkKind = 'maps';
          }
          if (b.type === 'image' && b.src?.includes('/img-188.jpg') && !b.linkHref) {
            b.linkHref = 'https://www.google.com/maps/search/?api=1&query=Stundwiller,+Alsacia,+Francia';
            b.linkKind = 'maps';
          }
        }

        // Apply town links & insert town subheadings before each map image
        for (let i = 0; i < ch.blocks.length; i++) {
          const b = ch.blocks[i];
          if (b.type === 'image' && b.src) {
            const town = TOWN_PAIRS_META.find((tm) => b.src.endsWith(tm.mapSrc));
            if (town) {
              b.linkHref = town.mapUrl;
              b.linkKind = 'maps';
              const prev = ch.blocks[i - 1];
              if (!prev || !prev.isTownHeading) {
                ch.blocks.splice(i, 0, {
                  type: 'heading',
                  level: 4,
                  text: town.title,
                  isTownHeading: true,
                });
                i++;
              }
            }
            const townPhoto = TOWN_PAIRS_META.find((tm) => tm.photoSrc && b.src.endsWith(tm.photoSrc));
            if (townPhoto && !b.linkHref) {
              b.linkHref = townPhoto.photoUrl;
              b.linkKind = townPhoto.photoKind;
            }
          }
        }

        // Compact surname crest sizing from PROCEDENCIA DE LOS APELLIDOS onward (up to LOS YEGLER)
        let inSurnames = false;
        for (const b of ch.blocks) {
          if (b.type === 'heading' && /PROCEDENCIA DE LOS APELLIDOS/i.test(b.text || '')) {
            inSurnames = true;
            continue;
          }
          if (b.type === 'heading' && /LOS YEGLER\. DE LENGNAU/i.test(b.text || '')) {
            inSurnames = false;
            continue;
          }
          if (inSurnames && b.type === 'image') {
            b.isCompactCrest = true;
          }
        }
      }
    }

    chapters = chapters.map((ch, idx) => ({ ...ch, id: `cap-${idx + 1}` }));
  }

  for (const ch of chapters) {
    tagPoemsInChapter(ch.blocks);
    tagGenerationEpigraphs(ch.blocks);
  }
  return chapters;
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
  const cacheFlagIdx = process.argv.indexOf('--from-cache');
  const cacheDir = cacheFlagIdx >= 0 ? process.argv[cacheFlagIdx + 1] : null;

  console.log(
    cacheDir
      ? `Reconstruyendo tomos desde caché local (${cacheDir})...`
      : 'Sincronizando texto íntegro e imágenes de los 4 tomos...'
  );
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
  let globalStats = previous?.stats || {
    surnames: '646',
    people: '1.154',
    names: '354',
    generations: '15',
  };

  for (const src of SOURCES) {
    try {
      let html = '';
      let cookies = '';

      if (cacheDir) {
        const cacheFile = path.join(cacheDir, `${src.id}.html`);
        html = fs.readFileSync(cacheFile, 'utf8');
      } else {
        const res = await fetch(src.url, { headers: { 'User-Agent': UA } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        cookies = res.headers.getSetCookie
          ? res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
          : '';
        html = await res.text();
      }

      // Guard against Google Sign-in redirect pages so we NEVER overwrite valid local data
      if (!html.includes('role="main"') || html.includes('accounts.google.com/ServiceLogin')) {
        console.warn(`  [SKIP] ${src.id}: requiere inicio de sesión en Google; conservando versión local.`);
        const prevSrc = previous?.sources?.find((s) => s.id === src.id);
        if (prevSrc) results.push(prevSrc);
        continue;
      }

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
        `  [OK] ${src.id}: ${book.chapterCount} capítulos amplios, ${book.wordCount} palabras, ${book.imageCount} imágenes`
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
  console.log(`Guardado ${OUTPUT_FILE} y tomos en ${BOOKS_DIR}`);
}

syncAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
