import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const SOURCE_ROOT = 'Z:\\Toni\\Particular\\Toni\\Proyecto Album Familia';
const PROJECT_ROOT = path.resolve(process.cwd());
const PUBLIC_MEDIA = path.join(PROJECT_ROOT, 'public', 'media');
const DATA_DIR = path.join(PROJECT_ROOT, 'src', 'data');

fs.mkdirSync(path.join(PUBLIC_MEDIA, 'photos'), { recursive: true });
fs.mkdirSync(path.join(PUBLIC_MEDIA, 'thumbs'), { recursive: true });
fs.mkdirSync(path.join(PUBLIC_MEDIA, 'fondos'), { recursive: true });
fs.mkdirSync(path.join(PUBLIC_MEDIA, 'video'), { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

function slugify(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72) || 'foto';
}

function detectCategory(folder, filename) {
  const combined = `${folder} ${filename}`.toLowerCase();
  if (/boda/.test(combined)) return 'Bodas';
  if (/bautizo/.test(combined)) return 'Bautizos';
  if (/comuni/.test(combined)) return 'Comuniones';
  return 'Retratos y Familia';
}

function extractYear(filename, decade) {
  const m4 = filename.match(/(19[3-9]\d|200\d)/);
  if (m4) return parseInt(m4[1], 10);
  // Look for short date like 26-3-57 or 12-5-71
  const m2 = filename.match(/\b\d{1,2}[-/.]\d{1,2}[-/.]([3-9]\d)\b/);
  if (m2) return 1900 + parseInt(m2[1], 10);
  return null;
}

const PEOPLE_RULES = [
  { label: 'Abuela Elvira Yegles', re: /abuela\s*elvira|elvira\s*ye(g)?les/i },
  { label: 'Mamaloles', re: /mamaloles/i },
  { label: 'Severa Gómez', re: /severa/i },
  { label: 'Juan Dimanuel', re: /juandimanuel|juan\s+dimanuel|juanito|papa(?![a-z])/i },
  { label: 'Elvira', re: /elvira/i },
  { label: 'José Dimanuel', re: /\bjose\b|\bjosé\b|josedimanuel/i },
  { label: 'Salva', re: /salva|salba/i },
  { label: 'Tía Tere López', re: /terelopez|t[ií]a\s*tere|\btere\b/i },
  { label: 'Tía Carmen', re: /carmen/i },
  { label: 'Loli', re: /loli|dolores/i },
  { label: 'Maite', re: /maite/i },
  { label: 'Ramón', re: /ram[oó]n/i },
  { label: 'Ángel', re: /[aá]ngel/i },
  { label: 'Javier', re: /javier|\bjavi\b/i },
  { label: 'Manolo', re: /manolo/i },
  { label: 'Toni Amaya', re: /\btoni\b|toniamaya/i },
  { label: 'Raquel', re: /raquel/i },
  { label: 'Laura', re: /laura/i },
  { label: 'Pablo', re: /pablo/i },
  { label: 'Daniel', re: /daniel/i },
  { label: 'Ana', re: /\bana\b|anaplans|anaypili|anamari/i },
  { label: 'Pili', re: /pili/i },
  { label: 'Alberto', re: /alberto/i },
  { label: 'Jesús', re: /jes[uú]s/i },
];

const PLACE_RULES = [
  { label: 'Valencia', re: /valencia/i },
  { label: 'Lanzarote', re: /lanzarote/i },
  { label: 'Madrid', re: /madrid/i },
  { label: 'Barcelona', re: /barcelona/i },
];

function extractTags(filename, rules) {
  const found = [];
  for (const r of rules) {
    if (r.re.test(filename)) found.push(r.label);
  }
  return found;
}

function cleanTitle(rawName) {
  let s = rawName.replace(/\.[^.]+$/, '').trim();
  // Remove orientation hints
  s = s.replace(/\((horizontal|vertical)\)/gi, '').trim();
  // Fix common concatenated tokens
  s = s
    .replace(/([a-záéíóúñ])([A-ZÁÉÍÓÚÑ])/g, '$1 $2')
    .replace(/([A-Za-zÁÉÍÓÚáéíóúÑñ])(\d{4})/g, '$1 $2')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Specific cleanups for common family filename shorthands
  const replacements = [
    [/\bPAPAYMAMA\b/gi, 'Papá y Mamá'],
    [/\bPapa\b/g, 'Papá'],
    [/\bMama\b/g, 'Mamá'],
    [/\bMamacon\b/gi, 'Mamá con'],
    [/\bMamaloles\b/gi, 'Mamaloles'],
    [/\bTio\b/g, 'Tío'],
    [/\bTia\b/g, 'Tía'],
    [/\bComunion\b/gi, 'Comunión'],
    [/\bLopez\b/g, 'López'],
    [/\bGomez\b/g, 'Gómez'],
    [/\bAlvarez\b/g, 'Álvarez'],
    [/\bRamon\b/g, 'Ramón'],
    [/\bAngel\b/g, 'Ángel'],
    [/\bJose\b/g, 'José'],
    [/\bJesus\b/g, 'Jesús'],
    [/\bSALBABIGOTE\b/gi, 'Salva con bigote'],
    [/\bSalvamili\b/gi, 'Salva en la mili'],
    [/\bToni Amayabebé\b/gi, 'Toni Amaya bebé'],
    [/\bToni Amayapequeño\b/gi, 'Toni Amaya pequeño'],
    [/\bLoliy\b/gi, 'Loli y'],
    [/\bCarmenypacoen\b/gi, 'Carmen y Paco en'],
    [/\bPapaen\b/gi, 'Papá en'],
    [/\bAnay\b/gi, 'Ana y'],
    [/\bAngely\b/gi, 'Ángel y'],
    [/\bJosey\b/gi, 'José y'],
    [/\bLopezy\b/gi, 'López y'],
    [/\bTere Lopezy\b/gi, 'Tere López y'],
    [/\bEn Lanzarote/gi, 'En Lanzarote'],
    [/\bRAQUEL-COMUNION/gi, 'Raquel — Comunión '],
    [/\bSALVA-COMUNIÓN/gi, 'Salva — Comunión '],
    [/\b¿Bisabuelos\b/gi, '¿Bisabuelos?'],
    [/\bYeles\b/g, 'Yegles'],
  ];
  for (const [re, rep] of replacements) {
    s = s.replace(re, rep);
  }
  s = s.replace(/\s+/g, ' ').trim();
  // Capitalize first letter
  if (s.length > 0) s = s[0].toUpperCase() + s.slice(1);
  return s;
}

async function processPhotos() {
  const photosRoot = path.join(SOURCE_ROOT, 'Fotos Proyecto');
  const allFiles = walkFiles(photosRoot).filter((f) => /\.(jpe?g|png|gif|webp)$/i.test(f));
  console.log(`Encontradas ${allFiles.length} fotografías en Fotos Proyecto.`);

  const usedSlugs = new Set();
  const records = [];
  let processed = 0;

  for (const srcPath of allFiles) {
    const rel = path.relative(photosRoot, srcPath);
    const parts = rel.split(path.sep);
    const decade = parts[0] || 'Otras';
    const folder = parts.slice(0, -1).join('/');
    const originalFilename = path.basename(srcPath);

    let baseSlug = slugify(originalFilename.replace(/\.[^.]+$/, ''));
    let slug = `${decade}__${baseSlug}`;
    let counter = 2;
    while (usedSlugs.has(slug)) {
      slug = `${decade}__${baseSlug}-${counter++}`;
    }
    usedSlugs.add(slug);

    const decPhotoDir = path.join(PUBLIC_MEDIA, 'photos', decade);
    const decThumbDir = path.join(PUBLIC_MEDIA, 'thumbs', decade);
    fs.mkdirSync(decPhotoDir, { recursive: true });
    fs.mkdirSync(decThumbDir, { recursive: true });

    const fileName = `${baseSlug}${counter > 2 ? '-' + (counter - 1) : ''}.jpg`;
    const destPhoto = path.join(decPhotoDir, fileName);
    const destThumb = path.join(decThumbDir, fileName);

    // Copy original untouched to preserve 100% authenticity
    if (!fs.existsSync(destPhoto)) {
      fs.copyFileSync(srcPath, destPhoto);
    }

    // Read metadata & generate fast thumbnail
    let width = 800;
    let height = 600;
    try {
      const meta = await sharp(srcPath).metadata();
      const isRotated = meta.orientation && meta.orientation >= 5;
      width = (isRotated ? meta.height : meta.width) || 800;
      height = (isRotated ? meta.width : meta.height) || 600;

      if (!fs.existsSync(destThumb)) {
        await sharp(srcPath)
          .rotate()
          .resize({ width: 520, withoutEnlargement: true })
          .jpeg({ quality: 82, mozjpeg: true })
          .toFile(destThumb);
      }
    } catch (err) {
      console.warn(`Aviso con ${originalFilename}:`, err.message);
      if (!fs.existsSync(destThumb)) fs.copyFileSync(srcPath, destThumb);
    }

    const ratio = width / height;
    const orientation = ratio > 1.12 ? 'landscape' : ratio < 0.88 ? 'portrait' : 'square';

    records.push({
      id: slug,
      title: cleanTitle(originalFilename),
      originalFilename,
      decade,
      category: detectCategory(folder, originalFilename),
      year: extractYear(originalFilename, decade),
      people: extractTags(originalFilename, PEOPLE_RULES),
      places: extractTags(originalFilename, PLACE_RULES),
      orientation,
      width,
      height,
      src: `./media/photos/${decade}/${fileName}`,
      thumb: `./media/thumbs/${decade}/${fileName}`,
    });

    processed++;
    if (processed % 50 === 0 || processed === allFiles.length) {
      console.log(`  Procesadas ${processed}/${allFiles.length} fotos...`);
    }
  }

  // Sort by decade, then year (if known), then title
  records.sort((a, b) => {
    if (a.decade !== b.decade) return a.decade.localeCompare(b.decade);
    if (a.year && b.year && a.year !== b.year) return a.year - b.year;
    return a.title.localeCompare(b.title, 'es');
  });

  fs.writeFileSync(path.join(DATA_DIR, 'photos.json'), JSON.stringify(records, null, 2), 'utf8');
  console.log(`Guardado src/data/photos.json (${records.length} registros).`);
}

async function processFondos() {
  const fondosRoot = path.join(SOURCE_ROOT, 'Fondos Proyecto');
  const files = fs.readdirSync(fondosRoot).filter((f) => /\.(jpe?g|png)$/i.test(f));
  const fondos = [];
  for (const f of files) {
    const src = path.join(fondosRoot, f);
    const fileName = `${slugify(f.replace(/\.[^.]+$/, ''))}.jpg`;
    const dest = path.join(PUBLIC_MEDIA, 'fondos', fileName);
    if (!fs.existsSync(dest)) fs.copyFileSync(src, dest);
    fondos.push({
      id: slugify(f.replace(/\.[^.]+$/, '')),
      name: f.replace(/\.[^.]+$/, ''),
      src: `./media/fondos/${fileName}`,
    });
  }
  fs.writeFileSync(path.join(DATA_DIR, 'fondos.json'), JSON.stringify(fondos, null, 2), 'utf8');
  console.log(`Copiados ${fondos.length} fondos originales de 2005.`);
}

function processVideo() {
  const srcAvi = path.join(SOURCE_ROOT, 'Videos Abuela', 'abuela.avi');
  const destMp4 = path.join(PUBLIC_MEDIA, 'video', 'abuela.mp4');
  const destPoster = path.join(PUBLIC_MEDIA, 'video', 'abuela-poster.jpg');

  if (!fs.existsSync(destMp4)) {
    console.log('Convirtiendo abuela.avi a MP4 (H.264 + AAC) con FFmpeg...');
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i', srcAvi,
        '-vf', 'yadif=0:-1:0,scale=trunc(iw*2/2)*2:trunc(ih*2/2)*2:flags=lanczos',
        '-c:v', 'libx264',
        '-crf', '19',
        '-preset', 'medium',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '160k',
        '-movflags', '+faststart',
        destMp4,
      ],
      { stdio: 'inherit' }
    );
    console.log('Vídeo convertido:', destMp4);
  } else {
    console.log('abuela.mp4 ya existe, omitiendo conversión.');
  }

  if (!fs.existsSync(destPoster)) {
    execFileSync(
      'ffmpeg',
      ['-y', '-ss', '00:00:08', '-i', destMp4, '-vframes', '1', '-q:v', '2', destPoster],
      { stdio: 'inherit' }
    );
    console.log('Póster extraído:', destPoster);
  }
}

async function main() {
  await processPhotos();
  await processFondos();
  processVideo();
  console.log('¡Pipeline de medios completado!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
