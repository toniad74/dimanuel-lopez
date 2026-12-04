import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  List,
  RotateCw,
  Search,
  Type,
  X,
  ZoomIn,
} from 'lucide-react';
import liveSources from '../data/liveSources.json';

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
  onSelectBook: (id: BookId) => void;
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
  if (/sites\.google\.com\/view\/juan-dimanuel/i.test(url)) return 'juan-dimanuel';
  if (/sites\.google\.com\/view\/maria-lopez-alvarez/i.test(url)) return 'maria-lopez';
  if (/sites\.google\.com\/view\/las-abuelas/i.test(url)) return 'las-abuelas';
  if (/sites\.google\.com\/view\/familia-dimanuel/i.test(url)) return 'familia-dimanuel';
  return null;
}

type RenderGroup =
  | { kind: 'block'; block: BookBlock }
  | { kind: 'images'; images: BookBlock[] };

function groupBlocksForDisplay(blocks: BookBlock[]): RenderGroup[] {
  const groups: RenderGroup[] = [];
  for (const b of blocks) {
    if (b.type === 'image' && b.src) {
      const last = groups[groups.length - 1];
      if (last && last.kind === 'images') {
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

const bookCache = new Map<string, BookDocument>();

export const BookReaderView: React.FC<BookReaderViewProps> = ({
  activeBookId,
  onSelectBook,
}) => {
  const [book, setBook] = useState<BookDocument | null>(
    () => bookCache.get(activeBookId) || null
  );
  const [loading, setLoading] = useState(!bookCache.has(activeBookId));
  const [error, setError] = useState<string | null>(null);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [readMode, setReadMode] = useState<'chapter' | 'full'>('chapter');
  const [fontScale, setFontScale] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileToc, setShowMobileToc] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt?: string } | null>(null);
  const [zoomRotation, setZoomRotation] = useState(0);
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
    setChapterIndex(0);
    setSearchQuery('');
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
    fetch(`./data/books/${activeBookId}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`No se pudo cargar el tomo (${res.status})`);
        return res.json() as Promise<BookDocument>;
      })
      .then((data) => {
        if (cancelled) return;
        bookCache.set(activeBookId, data);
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
    if (searchQuery.trim()) {
      return matchingChapters.map((m) => m.ch);
    }
    if (readMode === 'full') return book.chapters;
    const current = book.chapters[chapterIndex] || book.chapters[0];
    return current ? [current] : [];
  }, [book, readMode, chapterIndex, searchQuery, matchingChapters]);

  const goChapter = (idx: number) => {
    setChapterIndex(idx);
    setReadMode('chapter');
    setSearchQuery('');
    setShowMobileToc(false);
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  // Intercept inline word-links inside narrative paragraphs so videos, Drive photos/PDFs/audio, Slides and other Tomos open seamlessly inside the app!
  const handleRichTextClick = (e: React.MouseEvent<HTMLElement>) => {
    const anchor = (e.target as HTMLElement).closest('a') as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    const kind = anchor.getAttribute('data-kind') || '';
    const label = anchor.textContent?.trim() || 'Recurso multimedia';

    if (kind === 'book') {
      const targetBook = matchInternalBook(href);
      if (targetBook) {
        e.preventDefault();
        onSelectBook(targetBook);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (kind === 'youtube') {
      const embedUrl = toYouTubeEmbed(href);
      if (embedUrl) {
        e.preventDefault();
        setMediaModal({ title: label, embedUrl, externalUrl: href, kind: 'youtube' });
      }
      return;
    }

    if (kind === 'drive-file') {
      const embedUrl = toDrivePreview(href);
      if (embedUrl) {
        e.preventDefault();
        setMediaModal({ title: label, embedUrl, externalUrl: href, kind: 'drive-file' });
      }
      return;
    }

    if (kind === 'slides') {
      const embedUrl = toSlidesEmbed(href);
      if (embedUrl) {
        e.preventDefault();
        setMediaModal({ title: label, embedUrl, externalUrl: href, kind: 'slides' });
      }
    }
  };

  return (
    <div>
      <span className="section-eyebrow">
        <BookOpen size={15} /> Libro Interactivo Completo ·{' '}
        {totalWordsAllBooks.toLocaleString('es-ES')} palabras
        {totalImagesAllBooks > 0 ? ` · ${totalImagesAllBooks} imágenes` : ''}
      </span>
      <h2 className="section-heading">La Obra Completa — Familia Dimanuel · López</h2>
      <p className="section-lead">
        Todos los textos íntegros, fotografías, documentos, vídeos, audios y
        enlaces recopilados por <strong>José Dimanuel López</strong>. Pulsa
        sobre cualquier palabra subrayada (🎬 vídeo, 📄 foto/documento/audio, 📍
        mapa, 📖 otro tomo) para abrirlo directamente aquí.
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
              onClick={() => onSelectBook(src.id as BookId)}
            >
              <div className="book-volume-tomo">{src.tomo}</div>
              <div className="book-volume-title">{src.shortTitle}</div>
              <div className="book-volume-meta">
                {src.chapterCount} cap. ·{' '}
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
              placeholder={`Buscar en ${book.tomo} (ej. Yegler, Los Guindos, Jorairátar, canarios, caracola)...`}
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
              className="pill-btn mobile-toc-btn"
              onClick={() => setShowMobileToc((s) => !s)}
            >
              <List size={15} /> Índice ({book.chapterCount})
            </button>

            <button
              className={`pill-btn ${readMode === 'chapter' ? 'active' : ''}`}
              onClick={() => setReadMode('chapter')}
            >
              Por capítulos
            </button>
            <button
              className={`pill-btn ${readMode === 'full' ? 'active' : ''}`}
              onClick={() => setReadMode('full')}
            >
              Tomo completo
            </button>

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

      {loading && (
        <div className="card-editorial" style={{ textAlign: 'center', padding: '3rem' }}>
          Cargando tomo completo…
        </div>
      )}

      {error && (
        <div className="card-editorial" style={{ color: 'var(--accent-burgundy)' }}>
          {error}
        </div>
      )}

      {book && !loading && (
        <div className="book-layout">
          {/* Table of Contents Sidebar */}
          <aside className={`book-toc ${showMobileToc ? 'open' : ''}`}>
            <div className="book-toc-header">
              <strong>
                {book.tomo} · Índice ({matchingChapters.length})
              </strong>
            </div>
            <nav className="book-toc-list" aria-label="Índice de capítulos">
              {matchingChapters.map(({ ch, idx, matches }) => {
                const isCurrent = readMode === 'chapter' && !searchQuery && idx === chapterIndex;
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

          {/* Main Book Reading Surface */}
          <article
            className={`book-paper font-${fontScale}`}
            onClick={handleRichTextClick}
          >
            <header className="book-paper-header">
              <div className="book-paper-eyebrow">
                {book.tomo} · {book.chapterCount} capítulos ·{' '}
                {book.wordCount.toLocaleString('es-ES')} palabras
                {book.imageCount ? ` · ${book.imageCount} imágenes` : ''}
              </div>
              <h3>{book.title}</h3>
              <p className="book-paper-desc">{book.description}</p>
            </header>

            {searchQuery.trim() && (
              <div className="book-search-banner">
                Mostrando <strong>{matchingChapters.length}</strong> capítulos que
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
                return (
                  <section key={ch.id} className="book-chapter">
                    <div className="book-chapter-num">
                      Capítulo {realIdx + 1} de {book.chapters.length}
                    </div>
                    <h4 className="book-chapter-title">{ch.title}</h4>

                    <div className="book-chapter-body">
                      {groups.map((grp, gIdx) => {
                        if (grp.kind === 'images') {
                          const isMulti = grp.images.length > 1;
                          return (
                            <div
                              key={gIdx}
                              className={isMulti ? 'book-image-grid' : 'book-image-single'}
                            >
                              {grp.images.map((img, iIdx) => (
                                <figure
                                  key={iIdx}
                                  className="book-figure"
                                  onClick={() =>
                                    setZoomedImage({ src: img.src!, alt: img.alt })
                                  }
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      setZoomedImage({ src: img.src!, alt: img.alt });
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
                                    <span className="book-zoom-hint">
                                      <ZoomIn size={14} /> Ampliar
                                    </span>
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
                                    Abrir documento a pantalla completa ↗
                                  </a>
                                </div>
                              )}
                            </div>
                          );
                        }
                        if (block.type === 'heading') {
                          return (
                            <h5 key={gIdx} className="book-subheading">
                              {block.text}
                            </h5>
                          );
                        }
                        if (block.type === 'paragraph') {
                          return (
                            <p
                              key={gIdx}
                              className="book-paragraph"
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
                  disabled={chapterIndex === 0}
                  onClick={() => goChapter(Math.max(0, chapterIndex - 1))}
                >
                  <ChevronLeft size={16} /> Capítulo anterior
                </button>
                <span style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                  {chapterIndex + 1} / {book.chapters.length}
                </span>
                <button
                  className="btn-primary"
                  disabled={chapterIndex >= book.chapters.length - 1}
                  onClick={() =>
                    goChapter(Math.min(book.chapters.length - 1, chapterIndex + 1))
                  }
                >
                  Capítulo siguiente <ChevronRight size={16} />
                </button>
              </footer>
            )}
          </article>
        </div>
      )}

      {/* Fullscreen Image Zoom Modal */}
      {zoomedImage && (
        <div
          className="book-img-lightbox"
          onClick={() => {
            setZoomedImage(null);
            setZoomRotation(0);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div
            style={{
              position: 'fixed',
              top: '1.25rem',
              right: '1.5rem',
              display: 'flex',
              gap: '0.5rem',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="lb-btn"
              onClick={() => setZoomRotation((r) => (r + 90) % 360)}
              aria-label="Girar imagen 90 grados"
            >
              <RotateCw size={16} /> Girar 90°
            </button>
            <button
              className="lb-btn"
              onClick={() => {
                setZoomedImage(null);
                setZoomRotation(0);
              }}
              aria-label="Cerrar imagen"
            >
              <X size={18} /> Cerrar
            </button>
          </div>
          <img
            src={zoomedImage.src}
            alt={zoomedImage.alt || 'Imagen del libro'}
            style={{
              transform: `rotate(${zoomRotation}deg)`,
              transition: 'transform 0.2s ease',
            }}
            onClick={(e) => e.stopPropagation()}
          />
          {zoomedImage.alt && (
            <div className="book-img-lightbox-cap">{zoomedImage.alt}</div>
          )}
        </div>
      )}

      {/* In-App Media Modal for Inline Word Links (YouTube, Drive Photos/PDFs/Audio/Video, Slides) */}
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
