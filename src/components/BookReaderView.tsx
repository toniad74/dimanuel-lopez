import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Feather,
  Link2,
  List,
  Search,
  Type,
  X,
  ZoomIn,
} from 'lucide-react';
import liveSources from '../data/liveSources.json';
import { ZoomPanImage } from './ZoomPanImage';

export type BookId =
  | 'familia-dimanuel'
  | 'juan-dimanuel'
  | 'maria-lopez'
  | 'las-abuelas';

interface BookBlock {
  type: 'heading' | 'paragraph' | 'list-item' | 'image' | 'embed';
  level?: number;
  text?: string;
  html?: string;
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  linkHref?: string;
  linkKind?: string;
  role?: 'nature-divider';
  natureRole?: 'bird' | 'flora';
  isPoem?: boolean;
  isPoemTitle?: boolean;
  isPoemMeta?: boolean;
  isGenerationHeading?: boolean;
  isAncestorPair?: boolean;
  isTownHeading?: boolean;
  standalone?: boolean;
  fullPortrait?: boolean;
  isCompactCrest?: boolean;
  embedUrl?: string;
  externalUrl?: string;
  title?: string;
}

interface BookChapter {
  id: string;
  title: string;
  blocks: BookBlock[];
}

interface BookDocument {
  id: BookId;
  tomo: string;
  title: string;
  shortTitle: string;
  description: string;
  url: string;
  syncedAt: string;
  wordCount: number;
  imageCount?: number;
  chapterCount: number;
  chapters: BookChapter[];
}

interface ActiveMediaModal {
  title: string;
  embedUrl: string;
  externalUrl: string;
  kind: 'youtube' | 'drive-file' | 'slides';
}

interface BookReaderViewProps {
  activeBookId: BookId;
  chapterIndex: number;
  onSelectBook: (id: BookId, chapterIdx?: number) => void;
  onChangeChapter: (idx: number) => void;
}

function normalize(str: string) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function toYouTubeEmbed(url: string): string | null {
  const m1 = url.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/i);
  if (m1) return `https://www.youtube.com/embed/${m1[1]}?autoplay=1`;
  const m2 = url.match(/[?&]v=([A-Za-z0-9_-]{6,})/i);
  if (m2) return `https://www.youtube.com/embed/${m2[1]}?autoplay=1`;
  const m3 = url.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{6,})/i);
  if (m3) return `https://www.youtube.com/embed/${m3[1]}?autoplay=1`;
  return null;
}

function toDrivePreview(url: string): string | null {
  const m = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i);
  if (m) return `https://drive.google.com/file/d/${m[1]}/preview`;
  return null;
}

function toSlidesEmbed(url: string): string | null {
  if (/docs\.google\.com\/presentation\/d\//i.test(url)) {
    return url.replace(/\/pub(\?|$)/i, '/embed$1');
  }
  return null;
}

function matchInternalBook(url: string): BookId | null {
  if (/sites\.google\.com\/view\/juan-dimanuel|familia-dimanuel-lopez\.blogspot\.com\/.*minero-de-profesion/i.test(url)) return 'juan-dimanuel';
  if (/sites\.google\.com\/view\/maria-lopez-alvarez|familia-dimanuel-lopez\.blogspot\.com\/.*de-profesion-sus-labores/i.test(url)) return 'maria-lopez';
  if (/sites\.google\.com\/view\/las-abuelas|familia-dimanuel-lopez\.blogspot\.com\/.*las-abuelas/i.test(url)) return 'las-abuelas';
  if (/sites\.google\.com\/view\/familia-dimanuel|familia-dimanuel-lopez\.blogspot\.com/i.test(url)) return 'familia-dimanuel';
  return null;
}

type RenderGroup =
  | { kind: 'block'; block: BookBlock }
  | { kind: 'images'; images: BookBlock[] }
  | { kind: 'nature-divider'; items: BookBlock[] };

function isSmallCrest(img: BookBlock) {
  return Boolean(
    img.isCompactCrest ||
      (img.width && img.height && img.width < 170 && img.height < 170)
  );
}

function groupBlocksForDisplay(blocks: BookBlock[]): RenderGroup[] {
  const groups: RenderGroup[] = [];
  for (const b of blocks) {
    if (b.type === 'image' && b.src) {
      if (b.role === 'nature-divider') {
        const last = groups[groups.length - 1];
        if (last && last.kind === 'nature-divider') {
          last.items.push(b);
        } else {
          groups.push({ kind: 'nature-divider', items: [b] });
        }
        continue;
      }
      if (b.standalone) {
        groups.push({ kind: 'images', images: [b] });
        continue;
      }
      const last = groups[groups.length - 1];
      const prevStandalone =
        last && last.kind === 'images' && last.images[last.images.length - 1]?.standalone;
      if (
        last &&
        last.kind === 'images' &&
        !prevStandalone &&
        isSmallCrest(last.images[0]) === isSmallCrest(b)
      ) {
        last.images.push(b);
      } else {
        groups.push({ kind: 'images', images: [b] });
      }
    } else {
      groups.push({ kind: 'block', block: b });
    }
  }
  return groups;
}

function canonicalGeneration(text: string): { key: string; label: string } | null {
  const t = text.trim();
  if (/\bDODECABUELOS\b|^12[ªa]?\s+Generaci[oó]n\b/i.test(t)) return { key: 'gen12', label: '12ª Gen. · Dodecabuelos' };
  if (/\bTRIDECABUELOS\b|^13[ªa]?\s+Generaci[oó]n\b/i.test(t)) return { key: 'gen13', label: '13ª Gen. · Tridecabuelos' };
  if (/\bTETRADECABUELOS\b|^14[ªa]?\s+Generaci[oó]n\b/i.test(t)) return { key: 'gen14', label: '14ª Gen. · Tetradecabuelos' };
  if (/\bPENTADECABUELOS\b|^15[ªa]?\s+Generaci[oó]n\b/i.test(t)) return { key: 'gen15', label: '15ª Gen. · Pentadecabuelos' };
  if (/\bDECABUELOS\b/i.test(t)) return { key: 'decabuelos', label: 'Decabuelos · 12ª Gen.' };
  if (/\bENEABUELOS\b/i.test(t)) return { key: 'eneabuelos', label: 'Eneabuelos · 11ª Gen.' };
  if (/\bOCTABUELOS\b/i.test(t)) return { key: 'octabuelos', label: 'Octabuelos · 10ª Gen.' };
  if (/\bHEPTABUELOS\b/i.test(t)) return { key: 'heptabuelos', label: 'Heptabuelos · 9ª Gen.' };
  if (/\bHEXABUELOS\b/i.test(t)) return { key: 'hexabuelos', label: 'Hexabuelos · 8ª Gen.' };
  if (/\bPENTABUELOS\b/i.test(t)) return { key: 'pentabuelos', label: 'Pentabuelos · 7ª Gen.' };
  if (/\bTRASTATARABUELOS\b/i.test(t)) return { key: 'trastatarabuelos', label: 'Trastatarabuelos · 6ª Gen.' };
  if (/\bTATARABUELOS\b/i.test(t)) return { key: 'tatarabuelos', label: 'Tatarabuelos · 5ª Gen.' };
  if (/\bBISABUELOS\b/i.test(t)) return { key: 'bisabuelos', label: 'Bisabuelos · 4ª Gen.' };
  if (/\bABUELOS\b/i.test(t)) return { key: 'abuelos', label: 'Abuelos · 3ª Gen.' };
  return null;
}

function buildGenerationJumpIndex(
  chId: string,
  chTitle: string,
  groups: RenderGroup[]
): { id: string; label: string; groupIndex: number }[] {
  const items: { id: string; label: string; groupIndex: number }[] = [];
  const seenKeys = new Set<string>();

  if (/^Antecedentes/i.test(chTitle) && groups.length > 0) {
    items.push({ id: `${chId}-gen-antecedentes`, label: 'Antecedentes', groupIndex: 0 });
    seenKeys.add('antecedentes');
  }

  for (let i = 0; i < groups.length; i++) {
    const g = groups[i];
    if (g.kind !== 'block') continue;
    const text = (g.block.text || '').trim();

    if (
      !seenKeys.has('ascendientes') &&
      text.length <= 80 &&
      /^ASCENDIENTES\s+(PATERNOS|MATERNOS)/i.test(text)
    ) {
      items.push({ id: `${chId}-gen-ascendientes`, label: 'Ascendientes', groupIndex: i });
      seenKeys.add('ascendientes');
      continue;
    }

    if (g.block.isGenerationHeading) {
      const match = canonicalGeneration(text);
      if (match && !seenKeys.has(match.key)) {
        items.push({ id: `${chId}-gen-${match.key}`, label: match.label, groupIndex: i });
        seenKeys.add(match.key);
      }
    }
  }

  return items;
}

function getLinkBadgeLabel(kind?: string): string {
  switch (kind) {
    case 'youtube':
      return '🎬 Ver vídeo';
    case 'drive-file':
      return '📄 Abrir documento';
    case 'drive-folder':
      return '📁 Ver carpeta';
    case 'slides':
      return '🎞️ Abrir presentación';
    case 'maps':
      return '📍 Ver en mapa';
    default:
      return '🌐 Abrir enlace';
  }
}

const bookCache = new Map<string, BookDocument>();

async function fetchBook(id: BookId): Promise<BookDocument> {
  const cached = bookCache.get(id);
  if (cached) return cached;
  const res = await fetch(`./data/books/${id}.json`);
  if (!res.ok) throw new Error(`No se pudo cargar el tomo (${res.status})`);
  const data = (await res.json()) as BookDocument;
  bookCache.set(id, data);
  return data;
}

export const BookReaderView: React.FC<BookReaderViewProps> = ({
  activeBookId,
  chapterIndex,
  onSelectBook,
  onChangeChapter,
}) => {
  const [book, setBook] = useState<BookDocument | null>(
    () => bookCache.get(activeBookId) || null
  );
  const [allBooks, setAllBooks] = useState<BookDocument[]>([]);
  const [loading, setLoading] = useState(!bookCache.has(activeBookId));
  const [error, setError] = useState<string | null>(null);
  const [readMode, setReadMode] = useState<'chapter' | 'full'>('chapter');
  const [fontScale, setFontScale] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchScope, setSearchScope] = useState<'current' | 'all'>('current');
  const [showMobileToc, setShowMobileToc] = useState(false);
  const [copiedChapter, setCopiedChapter] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt?: string } | null>(null);
  const [mediaModal, setMediaModal] = useState<ActiveMediaModal | null>(null);

  useEffect(() => {
    if (!zoomedImage && !mediaModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomedImage(null);
        setMediaModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedImage, mediaModal]);

  useEffect(() => {
    let cancelled = false;
    setShowMobileToc(false);

    const cached = bookCache.get(activeBookId);
    if (cached) {
      setBook(cached);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetchBook(activeBookId)
      .then((data) => {
        if (cancelled) return;
        setBook(data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeBookId]);

  useEffect(() => {
    if (searchScope !== 'all' || allBooks.length === 4) return;
    const ids: BookId[] = ['familia-dimanuel', 'juan-dimanuel', 'maria-lopez', 'las-abuelas'];
    Promise.all(ids.map((id) => fetchBook(id)))
      .then((loaded) => setAllBooks(loaded))
      .catch(() => {});
  }, [searchScope, allBooks.length]);

  const safeChapterIndex = book
    ? Math.min(Math.max(0, chapterIndex), Math.max(0, book.chapters.length - 1))
    : 0;

  const matchingChapters = useMemo(() => {
    if (!book) return [];
    const q = normalize(searchQuery.trim());
    if (!q) return book.chapters.map((ch, idx) => ({ ch, idx, matches: 0 }));
    return book.chapters
      .map((ch, idx) => {
        const inTitle = normalize(ch.title).includes(q) ? 1 : 0;
        const inBlocks = ch.blocks.filter(
          (b) => b.text && normalize(b.text).includes(q)
        ).length;
        return { ch, idx, matches: inTitle + inBlocks };
      })
      .filter((x) => x.matches > 0);
  }, [book, searchQuery]);

  const globalResults = useMemo(() => {
    if (searchScope !== 'all') return [];
    const q = normalize(searchQuery.trim());
    if (q.length < 2) return [];
    const out: Array<{
      bookId: BookId;
      tomo: string;
      shortTitle: string;
      chapterIdx: number;
      chapterTitle: string;
      snippet: string;
      matches: number;
    }> = [];
    for (const b of allBooks) {
      b.chapters.forEach((ch, idx) => {
        const hitBlock = ch.blocks.find((bl) => bl.text && normalize(bl.text).includes(q));
        const titleHit = normalize(ch.title).includes(q);
        if (hitBlock || titleHit) {
          const matches =
            (titleHit ? 1 : 0) +
            ch.blocks.filter((bl) => bl.text && normalize(bl.text).includes(q)).length;
          out.push({
            bookId: b.id,
            tomo: b.tomo,
            shortTitle: b.shortTitle,
            chapterIdx: idx,
            chapterTitle: ch.title,
            snippet: hitBlock?.text ? hitBlock.text.slice(0, 150) + '…' : ch.title,
            matches,
          });
        }
      });
    }
    return out;
  }, [searchScope, searchQuery, allBooks]);

  const totalWordsAllBooks = liveSources.sources.reduce(
    (sum, s) => sum + (s.wordCount || 0),
    0
  );
  const totalImagesAllBooks = liveSources.sources.reduce(
    (sum, s) => sum + ('imageCount' in s && typeof s.imageCount === 'number' ? s.imageCount : 0),
    0
  );

  const visibleChapters: BookChapter[] = useMemo(() => {
    if (!book) return [];
    if (searchScope === 'current' && searchQuery.trim()) {
      return matchingChapters.map((m) => m.ch);
    }
    if (readMode === 'full') return book.chapters;
    const current = book.chapters[safeChapterIndex] || book.chapters[0];
    return current ? [current] : [];
  }, [book, readMode, safeChapterIndex, searchQuery, searchScope, matchingChapters]);

  const goChapter = (idx: number) => {
    onChangeChapter(idx);
    setReadMode('chapter');
    setSearchQuery('');
    setShowMobileToc(false);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handleCopyChapterLink = (chIdx: number, chId: string) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#libro/${activeBookId}/${chIdx + 1}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopiedChapter(chId);
    window.setTimeout(() => setCopiedChapter(null), 2200);
  };

  const openLinkedResource = (
    href: string,
    kind: string | undefined,
    label: string,
    e?: React.MouseEvent
  ): boolean => {
    if (kind === 'book') {
      const targetBook = matchInternalBook(href);
      if (targetBook) {
        e?.preventDefault();
        onSelectBook(targetBook, 0);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      return false;
    }

    if (kind === 'youtube') {
      const embedUrl = toYouTubeEmbed(href);
      if (embedUrl) {
        e?.preventDefault();
        setMediaModal({ title: label, embedUrl, externalUrl: href, kind: 'youtube' });
        return true;
      }
      return false;
    }

    if (kind === 'drive-file') {
      const embedUrl = toDrivePreview(href);
      if (embedUrl) {
        e?.preventDefault();
        setMediaModal({ title: label, embedUrl, externalUrl: href, kind: 'drive-file' });
        return true;
      }
      return false;
    }

    if (kind === 'slides') {
      const embedUrl = toSlidesEmbed(href);
      if (embedUrl) {
        e?.preventDefault();
        setMediaModal({ title: label, embedUrl, externalUrl: href, kind: 'slides' });
        return true;
      }
      return false;
    }

    return false;
  };

  const handleRichTextClick = (e: React.MouseEvent<HTMLElement>) => {
    const anchor = (e.target as HTMLElement).closest('a') as HTMLAnchorElement | null;
    if (!anchor) return;
    const bookId = anchor.getAttribute('data-book-link') as BookId | null;
    if (bookId) {
      e.preventDefault();
      onSelectBook(bookId, 0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const href = anchor.getAttribute('href') || '';
    const kind = anchor.getAttribute('data-kind') || '';
    const label = anchor.textContent?.trim() || 'Recurso multimedia';
    openLinkedResource(href, kind, label, e);
  };

  const handleImageAction = (img: BookBlock, fallbackTitle: string) => {
    if (img.linkHref) {
      const label =
        img.natureRole === 'bird'
          ? 'Ave del entorno — Ficha y canto'
          : img.natureRole === 'flora'
            ? 'Flora del entorno — Ficha botánica'
            : fallbackTitle;
      const handled = openLinkedResource(img.linkHref, img.linkKind, label);
      if (!handled) {
        window.open(img.linkHref, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    if (img.src) {
      setZoomedImage({ src: img.src, alt: img.alt });
    }
  };

  return (
    <div>
      <span className="section-eyebrow">
        <BookOpen size={15} /> Libro Interactivo ·{' '}
        {totalWordsAllBooks.toLocaleString('es-ES')} palabras
        {totalImagesAllBooks > 0 ? ` · ${totalImagesAllBooks} imágenes` : ''}
      </span>
      <h2 className="section-heading">GENEALOGÍA DE LA FAMILIA DIMANUEL LÓPEZ</h2>
      <p className="section-lead">
        Todos los textos, fotografías, documentos, vídeos, audios y
        enlaces originales, organizados en bloques amplios para una lectura
        continua y ordenada.
      </p>

      {/* 4 Volumes Selector */}
      <div className="book-volumes-grid">
        {liveSources.sources.map((src) => {
          const isActive = src.id === activeBookId;
          const imgCount =
            'imageCount' in src && typeof src.imageCount === 'number'
              ? src.imageCount
              : 0;
          return (
            <button
              key={src.id}
              className={`book-volume-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelectBook(src.id as BookId, 0)}
            >
              <div className="book-volume-tomo">{src.tomo}</div>
              <div className="book-volume-title">{src.shortTitle}</div>
              <div className="book-volume-meta">
                {src.chapterCount} {src.chapterCount === 1 ? 'apartado' : 'apartados'} ·{' '}
                {(src.wordCount || 0).toLocaleString('es-ES')} palabras
                {imgCount > 0 ? ` · ${imgCount} fotos` : ''}
              </div>
            </button>
          );
        })}
      </div>

      {/* Book Reader Toolbar */}
      {book && (
        <div className="book-toolbar">
          <div className="search-box" style={{ flex: '1 1 260px' }}>
            <Search size={17} />
            <input
              type="text"
              className="search-input"
              placeholder={
                searchScope === 'all'
                  ? 'Buscar en los 4 tomos a la vez (ej. Jorairátar, canarios, caracola, Yegler)...'
                  : `Buscar en ${book.tomo} (ej. Yegler, Los Guindos, Jorairátar, canarios)...`
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="search-clear"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="book-toolbar-actions">
            <button
              className={`pill-btn ${searchScope === 'all' ? 'active' : ''}`}
              onClick={() => setSearchScope((s) => (s === 'current' ? 'all' : 'current'))}
              title="Buscar simultáneamente en los 4 tomos"
            >
              {searchScope === 'all' ? 'Buscando en 4 tomos' : 'Buscar en 4 tomos'}
            </button>

            {book.chapters.length > 1 && (
              <>
                <button
                  className="pill-btn mobile-toc-btn"
                  onClick={() => setShowMobileToc((s) => !s)}
                >
                  <List size={15} /> Índice ({book.chapterCount})
                </button>

                <button
                  className={`pill-btn ${readMode === 'chapter' ? 'active' : ''}`}
                  onClick={() => setReadMode('chapter')}
                >
                  Por apartados
                </button>
                <button
                  className={`pill-btn ${readMode === 'full' ? 'active' : ''}`}
                  onClick={() => setReadMode('full')}
                >
                  Vista continua
                </button>
              </>
            )}

            <div className="font-size-group" aria-label="Tamaño de letra">
              <Type size={14} style={{ color: 'var(--ink-muted)', marginRight: '0.25rem' }} />
              <button
                className={`font-btn ${fontScale === 'normal' ? 'active' : ''}`}
                onClick={() => setFontScale('normal')}
                title="Letra normal"
              >
                A
              </button>
              <button
                className={`font-btn ${fontScale === 'large' ? 'active' : ''}`}
                onClick={() => setFontScale('large')}
                title="Letra grande"
              >
                A+
              </button>
              <button
                className={`font-btn ${fontScale === 'xlarge' ? 'active' : ''}`}
                onClick={() => setFontScale('xlarge')}
                title="Letra muy grande"
              >
                A++
              </button>
            </div>

            <a
              href={book.url}
              target="_blank"
              rel="noreferrer"
              className="pill-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                textDecoration: 'none',
              }}
            >
              Fuente original <ExternalLink size={13} />
            </a>
          </div>
        </div>
      )}

      {/* Global 4-Volume Search Results */}
      {searchScope === 'all' && searchQuery.trim().length >= 2 && (
        <div className="card-editorial" style={{ marginBottom: '1.5rem' }}>
          <div style={{ marginBottom: '0.75rem', fontWeight: 600 }}>
            Resultados en los 4 tomos para «{searchQuery}» ({globalResults.length} apartados):
          </div>
          {globalResults.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
              No se encontraron coincidencias en ninguno de los 4 tomos.
            </p>
          ) : (
            <div className="global-search-results">
              {globalResults.slice(0, 30).map((r) => (
                <button
                  key={`${r.bookId}-${r.chapterIdx}`}
                  className="global-search-item"
                  onClick={() => {
                    setSearchScope('current');
                    setSearchQuery('');
                    setReadMode('chapter');
                    onSelectBook(r.bookId, r.chapterIdx);
                    window.scrollTo({ top: 180, behavior: 'smooth' });
                  }}
                >
                  <div className="global-search-meta">
                    <span>
                      {r.tomo} · {r.shortTitle} · Apartado {r.chapterIdx + 1}
                    </span>
                    <span className="toc-match-badge">{r.matches}</span>
                  </div>
                  <div className="global-search-title">{r.chapterTitle}</div>
                  <div className="global-search-snippet">{r.snippet}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {loading && (
        <div className="card-editorial" style={{ textAlign: 'center', padding: '3rem' }}>
          Cargando tomo…
        </div>
      )}

      {error && (
        <div className="card-editorial" style={{ color: 'var(--accent-burgundy)' }}>
          {error}
        </div>
      )}

      {book && !loading && (
        <div className={`book-layout ${book.chapters.length <= 1 ? 'single-toc' : ''}`}>
          {/* Table of Contents Sidebar (only shown when book has multiple broad sections) */}
          {book.chapters.length > 1 && (
            <aside className={`book-toc ${showMobileToc ? 'open' : ''}`}>
              <div className="book-toc-header">
                <strong>
                  {book.tomo} · Índice ({matchingChapters.length})
                </strong>
              </div>
              <nav className="book-toc-list" aria-label="Índice de apartados">
                {matchingChapters.map(({ ch, idx, matches }) => {
                  const isCurrent =
                    readMode === 'chapter' && !searchQuery && idx === safeChapterIndex;
                  return (
                    <button
                      key={ch.id}
                      className={`book-toc-item ${isCurrent ? 'active' : ''}`}
                      onClick={() => goChapter(idx)}
                    >
                      <span className="toc-num">{idx + 1}.</span>
                      <span className="toc-text">{ch.title}</span>
                      {searchQuery && matches > 0 && (
                        <span className="toc-match-badge">{matches}</span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </aside>
          )}

          {/* Main Book Reading Surface */}
          <article
            className={`book-paper font-${fontScale}`}
            onClick={handleRichTextClick}
          >
            <header className="book-paper-header">
              <div className="book-paper-eyebrow">
                {book.tomo} · {book.chapterCount}{' '}
                {book.chapterCount === 1 ? 'apartado' : 'apartados'} ·{' '}
                {book.wordCount.toLocaleString('es-ES')} palabras
                {book.imageCount ? ` · ${book.imageCount} imágenes` : ''}
              </div>
              <h3>{book.title}</h3>
              <p className="book-paper-desc">{book.description}</p>
            </header>

            {searchScope === 'current' && searchQuery.trim() && (
              <div className="book-search-banner">
                Mostrando <strong>{matchingChapters.length}</strong> apartados que
                contienen «{searchQuery}»
              </div>
            )}

            {visibleChapters.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', padding: '2rem 0' }}>
                No se encontraron coincidencias para «{searchQuery}» en este tomo.
              </p>
            ) : (
              visibleChapters.map((ch) => {
                const realIdx = book.chapters.findIndex((c) => c.id === ch.id);
                const groups = groupBlocksForDisplay(ch.blocks);
                const jumpItems = buildGenerationJumpIndex(ch.id, ch.title, groups);
                const anchorMap = new Map<number, string>(
                  jumpItems.map((it) => [it.groupIndex, it.id])
                );
                return (
                  <section key={ch.id} className="book-chapter">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div className="book-chapter-num">
                        {book.chapters.length > 1
                          ? `Apartado ${realIdx + 1} de ${book.chapters.length}`
                          : book.tomo}
                      </div>
                      <button
                        className="pill-btn"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontSize: '0.78rem',
                          padding: '0.25rem 0.65rem',
                        }}
                        onClick={() => handleCopyChapterLink(realIdx, ch.id)}
                      >
                        {copiedChapter === ch.id ? (
                          <>
                            <Check size={13} /> ¡Enlace copiado!
                          </>
                        ) : (
                          <>
                            <Link2 size={13} /> Compartir apartado
                          </>
                        )}
                      </button>
                    </div>
                    <h4 className="book-chapter-title">{ch.title}</h4>

                    {jumpItems.length >= 4 && (
                      <nav
                        className="book-gen-index"
                        aria-label="Índice rápido por generaciones"
                      >
                        <div className="book-gen-index-title">
                          Índice rápido por generaciones
                        </div>
                        <div className="book-gen-index-list">
                          {jumpItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              className="book-gen-pill"
                              onClick={() => {
                                const el = document.getElementById(item.id);
                                if (el) {
                                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }
                              }}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </nav>
                    )}

                    <div className="book-chapter-body">
                      {groups.map((grp, gIdx) => {
                        const anchorId = anchorMap.get(gIdx);
                        if (grp.kind === 'nature-divider') {
                          return (
                            <aside
                              key={gIdx}
                              id={anchorId}
                              className="book-nature-divider"
                              aria-label="Separador natural: aves y flora del entorno"
                            >
                              <div className="nature-divider-thumbs">
                                {grp.items.map((item, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    className="nature-thumb-btn"
                                    onClick={() =>
                                      handleImageAction(
                                        item,
                                        item.natureRole === 'bird'
                                          ? 'Ave del entorno'
                                          : 'Flora del entorno'
                                      )
                                    }
                                    title={
                                      item.linkHref
                                        ? item.natureRole === 'bird'
                                          ? 'Ver ficha o canto del ave'
                                          : 'Ver ficha botánica de la planta'
                                        : 'Ampliar ilustración'
                                    }
                                  >
                                    <img
                                      src={item.src}
                                      alt={
                                        item.natureRole === 'bird'
                                          ? 'Ave del entorno'
                                          : 'Flora del entorno'
                                      }
                                      loading="lazy"
                                    />
                                    <span className="nature-thumb-tag">
                                      {item.natureRole === 'bird' ? '🦜 Ave' : '🌸 Flora'}
                                    </span>
                                  </button>
                                ))}
                              </div>
                              <div className="nature-divider-caption">
                                <Feather size={14} />{' '}
                                <span>
                                  <strong>
                                    {grp.items.length === 1
                                      ? grp.items[0].natureRole === 'bird'
                                        ? 'Ave del entorno'
                                        : 'Flora del entorno'
                                      : 'Aves y flora del entorno'}
                                  </strong>{' '}
                                  — separador entre bloques · pulsa sobre las miniaturas para ver su ficha o canto
                                </span>
                              </div>
                            </aside>
                          );
                        }

                        if (grp.kind === 'images') {
                          const smallGroup = isSmallCrest(grp.images[0]);
                          const isMulti = grp.images.length > 1;
                          return (
                            <div
                              key={gIdx}
                              id={anchorId}
                              className={
                                smallGroup
                                  ? 'book-crest-row'
                                  : isMulti
                                    ? 'book-image-grid'
                                    : 'book-image-single'
                              }
                            >
                              {grp.images.map((img, iIdx) => (
                                <figure
                                  key={iIdx}
                                  className={[
                                    smallGroup ? 'book-figure-small' : 'book-figure',
                                    img.fullPortrait ? 'book-figure-full-portrait' : '',
                                  ]
                                    .filter(Boolean)
                                    .join(' ')}
                                  onClick={() => handleImageAction(img, ch.title)}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      handleImageAction(img, ch.title);
                                    }
                                  }}
                                >
                                  <div className="book-figure-img-wrap">
                                    <img
                                      src={img.src}
                                      alt={img.alt || ch.title}
                                      loading="lazy"
                                      width={img.width}
                                      height={img.height}
                                    />
                                    {img.linkHref && (
                                      <span className="book-link-badge">
                                        {getLinkBadgeLabel(img.linkKind)}
                                      </span>
                                    )}
                                    {!smallGroup && (
                                      <button
                                        type="button"
                                        className="book-zoom-hint"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setZoomedImage({ src: img.src!, alt: img.alt });
                                        }}
                                        aria-label="Ampliar imagen"
                                      >
                                        <ZoomIn size={14} /> Ampliar
                                      </button>
                                    )}
                                  </div>
                                  {img.alt && (
                                    <figcaption className="book-figcaption">
                                      {img.alt}
                                    </figcaption>
                                  )}
                                </figure>
                              ))}
                            </div>
                          );
                        }

                        const block = grp.block;
                        if (block.type === 'embed' && block.embedUrl) {
                          return (
                            <div key={gIdx} className="book-inline-embed">
                              <div className="live-embed-frame">
                                <iframe
                                  src={block.embedUrl}
                                  title={block.title || 'Documento incrustado'}
                                  loading="lazy"
                                  allow="autoplay; fullscreen"
                                  allowFullScreen
                                />
                              </div>
                              {block.externalUrl && (
                                <div style={{ marginTop: '0.45rem', textAlign: 'right' }}>
                                  <a
                                    href={block.externalUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ fontSize: '0.84rem', fontWeight: 600 }}
                                  >
                                    Abrir documento en ventana nueva ↗
                                  </a>
                                </div>
                              )}
                            </div>
                          );
                        }
                        if (block.type === 'heading') {
                          return (
                            <h5
                              key={gIdx}
                              id={anchorId}
                              className={[
                                'book-subheading',
                                block.isTownHeading ? 'book-town-heading' : '',
                                block.isGenerationHeading ? 'book-generation-heading' : '',
                              ]
                                .filter(Boolean)
                                .join(' ')}
                            >
                              {block.text}
                            </h5>
                          );
                        }
                        if (block.type === 'paragraph') {
                          const pClasses = [
                            'book-paragraph',
                            block.isPoem ? 'book-poem-line' : '',
                            block.isPoemTitle ? 'book-poem-title' : '',
                            block.isPoemMeta ? 'book-poem-meta' : '',
                            block.isGenerationHeading ? 'book-generation-heading' : '',
                            block.isAncestorPair ? 'book-ancestor-pair' : '',
                          ]
                            .filter(Boolean)
                            .join(' ');
                          return (
                            <p
                              key={gIdx}
                              id={anchorId}
                              className={pClasses}
                              dangerouslySetInnerHTML={{
                                __html: block.html || block.text || '',
                              }}
                            />
                          );
                        }
                        if (block.type === 'list-item') {
                          return (
                            <div
                              key={gIdx}
                              className="book-list-item"
                              dangerouslySetInnerHTML={{
                                __html: `• ${block.html || block.text || ''}`,
                              }}
                            />
                          );
                        }
                        return null;
                      })}
                    </div>
                  </section>
                );
              })
            )}

            {/* Chapter Navigation Footer */}
            {readMode === 'chapter' && !searchQuery.trim() && book.chapters.length > 1 && (
              <footer className="book-chapter-nav">
                <button
                  className="btn-secondary"
                  disabled={safeChapterIndex === 0}
                  onClick={() => goChapter(Math.max(0, safeChapterIndex - 1))}
                >
                  <ChevronLeft size={16} /> Apartado anterior
                </button>
                <span style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                  {safeChapterIndex + 1} / {book.chapters.length}
                </span>
                <button
                  className="btn-primary"
                  disabled={safeChapterIndex >= book.chapters.length - 1}
                  onClick={() =>
                    goChapter(Math.min(book.chapters.length - 1, safeChapterIndex + 1))
                  }
                >
                  Apartado siguiente <ChevronRight size={16} />
                </button>
              </footer>
            )}
          </article>
        </div>
      )}

      {/* Fullscreen Interactive Zoom & Pan Image Modal */}
      {zoomedImage && (
        <div
          className="book-img-lightbox"
          onClick={() => setZoomedImage(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="book-img-lightbox-topbar"
            onClick={(e) => e.stopPropagation()}
          >
            <span style={{ color: '#e5dac8', fontSize: '0.88rem' }}>
              Rueda del ratón o botones para hacer zoom · Arrastra para moverte por la imagen
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <a
                className="lb-btn"
                href={zoomedImage.src}
                download
                style={{ textDecoration: 'none' }}
              >
                <Download size={15} /> Descargar
              </a>
              <button
                className="lb-btn"
                onClick={() => setZoomedImage(null)}
                aria-label="Cerrar imagen"
              >
                <X size={18} /> Cerrar
              </button>
            </div>
          </div>

          <div
            style={{ width: '100%', flex: 1, minHeight: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <ZoomPanImage
              src={zoomedImage.src}
              alt={zoomedImage.alt || 'Imagen del libro'}
            />
          </div>

          {zoomedImage.alt && (
            <div className="book-img-lightbox-cap">{zoomedImage.alt}</div>
          )}
        </div>
      )}

      {/* In-App Media Modal for Inline Word & Image Links */}
      {mediaModal && (
        <div
          className="book-img-lightbox"
          onClick={() => setMediaModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="book-media-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="book-media-modal-bar">
              <strong style={{ color: '#fffdf9' }}>{mediaModal.title}</strong>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <a
                  href={mediaModal.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="lb-btn"
                  style={{ textDecoration: 'none' }}
                >
                  Abrir fuera <ExternalLink size={14} />
                </a>
                <button
                  className="lb-btn"
                  onClick={() => setMediaModal(null)}
                  aria-label="Cerrar visor"
                >
                  <X size={16} /> Cerrar
                </button>
              </div>
            </div>
            <div className="book-media-modal-frame">
              <iframe
                src={mediaModal.embedUrl}
                title={mediaModal.title}
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
