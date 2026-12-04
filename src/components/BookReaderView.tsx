import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  List,
  Search,
  Type,
  X,
} from 'lucide-react';
import liveSources from '../data/liveSources.json';

export type BookId =
  | 'familia-dimanuel'
  | 'juan-dimanuel'
  | 'maria-lopez'
  | 'las-abuelas';

interface BookBlock {
  type: 'heading' | 'paragraph' | 'list-item' | 'image';
  level?: number;
  text?: string;
  html?: string;
  src?: string;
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
  chapterCount: number;
  chapters: BookChapter[];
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

  return (
    <div>
      <span className="section-eyebrow">
        <BookOpen size={15} /> Libro Interactivo Completo ·{' '}
        {totalWordsAllBooks.toLocaleString('es-ES')} palabras íntegras
      </span>
      <h2 className="section-heading">La Obra Completa — Familia Dimanuel · López</h2>
      <p className="section-lead">
        Todos los textos narrativos, semblanzas, actas, poemas e investigaciones
        íntegras recopiladas por <strong>José Dimanuel López</strong>, sin
        resúmenes ni recortes y organizados en cuatro tomos interactivos.
      </p>

      {/* 4 Volumes Selector */}
      <div className="book-volumes-grid">
        {liveSources.sources.map((src) => {
          const isActive = src.id === activeBookId;
          return (
            <button
              key={src.id}
              className={`book-volume-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelectBook(src.id as BookId)}
            >
              <div className="book-volume-tomo">{src.tomo}</div>
              <div className="book-volume-title">{src.shortTitle}</div>
              <div className="book-volume-meta">
                {src.chapterCount} capítulos ·{' '}
                {(src.wordCount || 0).toLocaleString('es-ES')} palabras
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
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none' }}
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
          <article className={`book-paper font-${fontScale}`}>
            <header className="book-paper-header">
              <div className="book-paper-eyebrow">
                {book.tomo} · {book.chapterCount} capítulos ·{' '}
                {book.wordCount.toLocaleString('es-ES')} palabras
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
                return (
                  <section key={ch.id} className="book-chapter">
                    <div className="book-chapter-num">
                      Capítulo {realIdx + 1} de {book.chapters.length}
                    </div>
                    <h4 className="book-chapter-title">{ch.title}</h4>

                    <div className="book-chapter-body">
                      {ch.blocks.map((block, bIdx) => {
                        if (block.type === 'heading') {
                          return (
                            <h5 key={bIdx} className="book-subheading">
                              {block.text}
                            </h5>
                          );
                        }
                        if (block.type === 'paragraph') {
                          return (
                            <p
                              key={bIdx}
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
                              key={bIdx}
                              className="book-list-item"
                              dangerouslySetInnerHTML={{
                                __html: `• ${block.html || block.text || ''}`,
                              }}
                            />
                          );
                        }
                        if (block.type === 'image' && block.src) {
                          return (
                            <figure key={bIdx} className="book-figure">
                              <img
                                src={block.src}
                                alt=""
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  (e.currentTarget.parentElement as HTMLElement).style.display =
                                    'none';
                                }}
                              />
                            </figure>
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
    </div>
  );
};
