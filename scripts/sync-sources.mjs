import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const OUTPUT_FILE = path.resolve(process.cwd(), 'src', 'data', 'liveSources.json');

const SOURCES = [
  {
    id: 'familia-dimanuel',
    title: 'Familia Dimanuel López — Sitio Genealógico Principal',
    url: 'https://sites.google.com/view/familia-dimanuel',
    description: 'Árboles, actas históricas, colonización de Sierra Morena y minería de La Carolina.',
  },
  {
    id: 'juan-dimanuel',
    title: 'Juan Dimanuel Yegles — De profesión Minero',
    url: 'https://sites.google.com/view/juan-dimanuel',
    description: 'Semblanza biográfica del abuelo Juan (1924–2009).',
  },
  {
    id: 'maria-lopez',
    title: 'María López Álvarez — De profesión Sus Labores',
    url: 'https://sites.google.com/view/maria-lopez-alvarez',
    description: 'Semblanza biográfica de la abuela María (1925–2002).',
  },
  {
    id: 'las-abuelas',
    title: 'Las Abuelas — Elvira Yegles y María Dolores Álvarez',
    url: 'https://sites.google.com/view/las-abuelas/inicio',
    description: 'Semblanza de las bisabuelas Elvira (1897–1970) y Mamaloles (1900–1986).',
  },
];

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h1|h2|h3|h4|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

function extractHeadings(html) {
  const matches = [...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)];
  const headings = [];
  const seen = new Set();
  for (const m of matches) {
    const text = stripHtml(m[1]).replace(/\s+/g, ' ').trim();
    if (text.length >= 4 && text.length <= 120 && !seen.has(text)) {
      seen.add(text);
      headings.push(text);
    }
  }
  return headings.slice(0, 24);
}

function extractExternalLinks(html) {
  const urls = [...new Set(html.match(/https?:\/\/[^"'<>\s\\)]+/g) || [])];
  const slides = urls
    .filter((u) => u.includes('docs.google.com/presentation/d/'))
    .map((u) => u.replace(/&amp;/g, '&'));
  const familySearch = urls.filter((u) => u.includes('familysearch.org/'));
  const geneanet = urls.filter((u) => u.includes('geneanet.org/'));
  const driveVideos = urls.filter((u) => /drive\.google\.com\/file\/d\//.test(u));
  const driveFolders = urls.filter((u) => /drive\.google\.com\/drive\/folders\//.test(u));

  return {
    slides: [...new Set(slides)],
    familySearch: [...new Set(familySearch)],
    geneanet: [...new Set(geneanet)],
    driveFilesCount: driveVideos.length,
    driveFoldersCount: driveFolders.length,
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
  console.log('Sincronizando fuentes genealógicas en vivo...');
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
  const allSlides = new Set();
  const allFamilySearch = new Set();
  const allGeneanet = new Set();
  let totalDriveFolders = 0;

  for (const src of SOURCES) {
    try {
      const res = await fetch(src.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const text = stripHtml(html);
      const hash = crypto.createHash('sha256').update(text).digest('hex').slice(0, 12);
      const headings = extractHeadings(html);
      const links = extractExternalLinks(html);

      links.slides.forEach((u) => allSlides.add(u));
      links.familySearch.forEach((u) => allFamilySearch.add(u));
      links.geneanet.forEach((u) => allGeneanet.add(u));
      totalDriveFolders += links.driveFoldersCount;

      if (src.id === 'familia-dimanuel') {
        globalStats = extractGenealogyStats(text);
      }

      const prevSrc = previous?.sources?.find((s) => s.id === src.id);
      const changed = prevSrc ? prevSrc.contentHash !== hash : false;

      results.push({
        ...src,
        status: 'ok',
        contentHash: hash,
        changedSinceLastSync: changed,
        wordCount: text.split(/\s+/).length,
        headingsCount: headings.length,
        headings: headings.slice(0, 12),
        driveFoldersCount: links.driveFoldersCount,
      });
      console.log(`  [OK] ${src.id} (${text.split(/\s+/).length} palabras, hash ${hash}${changed ? ' — ¡ACTUALIZADO!' : ''})`);
    } catch (err) {
      console.warn(`  [WARN] No se pudo sincronizar ${src.id}:`, err.message);
      const prevSrc = previous?.sources?.find((s) => s.id === src.id);
      results.push(
        prevSrc || {
          ...src,
          status: 'offline',
          contentHash: '',
          changedSinceLastSync: false,
          wordCount: 0,
          headingsCount: 0,
          headings: [],
          driveFoldersCount: 0,
        }
      );
    }
  }

  const payload = {
    lastSyncedAt: new Date().toISOString(),
    stats: globalStats,
    totalDriveFolders,
    discoveredLinks: {
      slides: [...allSlides],
      familySearch: [...allFamilySearch],
      geneanet: [...allGeneanet],
    },
    sources: results,
  };

  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Guardado ${OUTPUT_FILE}`);
}

syncAll().catch((err) => {
  console.error(err);
  process.exit(1);
});
