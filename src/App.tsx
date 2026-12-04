import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowUp, BookMarked, BookOpen, Film, Images, MapPin } from 'lucide-react';
import photosData from './data/photos.json';
import type { PhotoItem, UserNoteMap, UserPhotoNote } from './types';
import { HomeView } from './components/HomeView';
import type { BookId } from './components/BookReaderView';
import {
  savePhotoNoteToCloud,
  subscribeToPhotoNotes,
  type CloudStatus,
} from './lib/firebaseNotes';

// Code-split heavy views so initial mobile load is blazing fast
const BookReaderView = lazy(() =>
  import('./components/BookReaderView').then((m) => ({ default: m.BookReaderView }))
);
const GalleryView = lazy(() =>
  import('./components/GalleryView').then((m) => ({ default: m.GalleryView }))
);
const MapTreesView = lazy(() =>
  import('./components/MapTreesView').then((m) => ({ default: m.MapTreesView }))
);
const TributeView = lazy(() =>
  import('./components/TributeView').then((m) => ({ default: m.TributeView }))
);
const LightboxModal = lazy(() =>
  import('./components/LightboxModal').then((m) => ({ default: m.LightboxModal }))
);

type TabId = 'inicio' | 'libro' | 'album' | 'mapa' | 'homenaje';

const VALID_BOOKS: BookId[] = [
  'familia-dimanuel',
  'juan-dimanuel',
  'maria-lopez',
  'las-abuelas',
];

const STORAGE_KEY = 'album-dimanuel-lopez-notes-v1';
const ALL_PHOTOS = photosData as PhotoItem[];

function parseHash(): {
  tab: TabId;
  bookId: BookId;
  chapterIndex: number;
  decade: string;
} {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean);
  const first = parts[0];

  if (first === 'libro') {
    const maybeBook = parts[1] as BookId;
    const bookId = VALID_BOOKS.includes(maybeBook) ? maybeBook : 'familia-dimanuel';
    const chapNum = parseInt(parts[2] || '1', 10);
    const chapterIndex = Number.isFinite(chapNum) && chapNum >= 1 ? chapNum - 1 : 0;
    return { tab: 'libro', bookId, chapterIndex, decade: 'Todas' };
  }
  if (first === 'album') {
    const decade = parts[1] ? decodeURIComponent(parts[1]) : 'Todas';
    return { tab: 'album', bookId: 'familia-dimanuel', chapterIndex: 0, decade };
  }
  if (first === 'mapa') {
    return { tab: 'mapa', bookId: 'familia-dimanuel', chapterIndex: 0, decade: 'Todas' };
  }
  if (first === 'homenaje') {
    return { tab: 'homenaje', bookId: 'familia-dimanuel', chapterIndex: 0, decade: 'Todas' };
  }
  return { tab: 'inicio', bookId: 'familia-dimanuel', chapterIndex: 0, decade: 'Todas' };
}

export function App() {
  const initial = parseHash();
  const [activeTab, setActiveTab] = useState<TabId>(initial.tab);
  const [activeBookId, setActiveBookId] = useState<BookId>(initial.bookId);
  const [chapterIndex, setChapterIndex] = useState<number>(initial.chapterIndex);
  const [selectedDecade, setSelectedDecade] = useState<string>(initial.decade);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [selectedPerson, setSelectedPerson] = useState<string>('Todos');
  const [selectedPlace, setSelectedPlace] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [notes, setNotes] = useState<UserNoteMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UserNoteMap) : {};
    } catch {
      return {};
    }
  });

  const [cloudStatus, setCloudStatus] = useState<CloudStatus>('unconfigured');

  const [lightboxState, setLightboxState] = useState<{
    list: PhotoItem[];
    index: number;
    slideshow: boolean;
  } | null>(null);

  // Sync browser Back/Forward with URL hash
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setActiveTab(parsed.tab);
      if (parsed.tab === 'libro') {
        setActiveBookId(parsed.bookId);
        setChapterIndex(parsed.chapterIndex);
      } else if (parsed.tab === 'album') {
        setSelectedDecade(parsed.decade);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Reading progress bar & floating Scroll-to-Top button
  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, (top / docHeight) * 100) : 0);
      setShowScrollTop(top > 450);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeTab]);

  useEffect(() => {
    const unsubscribe = subscribeToPhotoNotes(
      (cloudNotes) => setNotes(cloudNotes),
      (status) => setCloudStatus(status)
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage quota issues
    }
  }, [notes]);

  const updateHash = (hash: string) => {
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
    }
  };

  const navigate = (tab: TabId) => {
    setActiveTab(tab);
    if (tab === 'inicio') updateHash('#inicio');
    else if (tab === 'libro') updateHash(`#libro/${activeBookId}/${chapterIndex + 1}`);
    else if (tab === 'album') updateHash(selectedDecade === 'Todas' ? '#album' : `#album/${selectedDecade}`);
    else if (tab === 'mapa') updateHash('#mapa');
    else if (tab === 'homenaje') updateHash('#homenaje');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBook = (bookId: BookId, chapIdx = 0) => {
    setActiveBookId(bookId);
    setChapterIndex(chapIdx);
    setActiveTab('libro');
    updateHash(`#libro/${bookId}/${chapIdx + 1}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeChapter = (idx: number) => {
    setChapterIndex(idx);
    updateHash(`#libro/${activeBookId}/${idx + 1}`);
  };

  const handleSelectDecade = (decade: string) => {
    setSelectedDecade(decade);
    setSelectedCategory('Todas');
    setSelectedPerson('Todos');
    setSelectedPlace('Todos');
    setSearchQuery('');
    setActiveTab('album');
    updateHash(decade === 'Todas' ? '#album' : `#album/${decade}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSelectedDecade('Todas');
    setSelectedCategory('Todas');
    setSelectedPerson('Todos');
    setSelectedPlace('Todos');
    setSearchQuery('');
    updateHash('#album');
  };

  const handleOpenPhoto = (
    photo: PhotoItem,
    list: PhotoItem[],
    startSlideshow = false
  ) => {
    const idx = list.findIndex((p) => p.id === photo.id);
    setLightboxState({
      list,
      index: idx >= 0 ? idx : 0,
      slideshow: startSlideshow,
    });
  };

  const handleSaveNote = async (photoId: string, updated: UserPhotoNote) => {
    setNotes((prev) => {
      const next = { ...prev };
      if (!updated.customTitle && !updated.note) {
        delete next[photoId];
      } else {
        next[photoId] = updated;
      }
      return next;
    });
    try {
      await savePhotoNoteToCloud(photoId, updated);
    } catch (err) {
      console.error('No se pudo guardar en Firebase:', err);
    }
  };

  const handleExportNotes = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'notas-album-familia.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Subtle Top Reading Progress Bar */}
      <div
        className="reading-progress"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      {/* Sticky Header — Streamlined 4 Non-Redundant Sections */}
      <header className="site-header">
        <div className="header-inner">
          <button className="brand-btn" onClick={() => navigate('inicio')}>
            <span className="brand-monogram">DL</span>
            <span>
              <span className="brand-title">Familia Dimanuel · López</span>
              <span className="brand-sub">Libro Interactivo y Álbum · 1767–2026</span>
            </span>
          </button>

          <nav className="nav-tabs" aria-label="Navegación principal">
            <button
              className={`nav-tab ${activeTab === 'inicio' ? 'active' : ''}`}
              onClick={() => navigate('inicio')}
            >
              <BookOpen size={16} /> Portada
            </button>
            <button
              className={`nav-tab ${activeTab === 'libro' ? 'active' : ''}`}
              onClick={() => navigate('libro')}
            >
              <BookMarked size={16} /> Libro Completo
            </button>
            <button
              className={`nav-tab ${activeTab === 'album' ? 'active' : ''}`}
              onClick={() => navigate('album')}
            >
              <Images size={16} /> Álbum ({ALL_PHOTOS.length})
            </button>
            <button
              className={`nav-tab ${activeTab === 'mapa' ? 'active' : ''}`}
              onClick={() => navigate('mapa')}
            >
              <MapPin size={16} /> Mapa y Árboles
            </button>
            <button
              className={`nav-tab ${activeTab === 'homenaje' ? 'active' : ''}`}
              onClick={() => navigate('homenaje')}
            >
              <Film size={16} /> Homenaje
            </button>
          </nav>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="page-container">
        {activeTab === 'inicio' && (
          <HomeView
            photos={ALL_PHOTOS}
            notes={notes}
            onSelectDecade={handleSelectDecade}
            onOpenPhoto={(p, list) => handleOpenPhoto(p, list, false)}
            onNavigate={navigate}
            onOpenBook={handleOpenBook}
          />
        )}

        <Suspense
          fallback={
            <div className="card-editorial" style={{ textAlign: 'center', padding: '3rem' }}>
              Cargando sección…
            </div>
          }
        >
          {activeTab === 'libro' && (
            <BookReaderView
              activeBookId={activeBookId}
              chapterIndex={chapterIndex}
              onSelectBook={handleOpenBook}
              onChangeChapter={handleChangeChapter}
            />
          )}

          {activeTab === 'album' && (
            <GalleryView
              photos={ALL_PHOTOS}
              notes={notes}
              selectedDecade={selectedDecade}
              selectedCategory={selectedCategory}
              selectedPerson={selectedPerson}
              selectedPlace={selectedPlace}
              searchQuery={searchQuery}
              onChangeDecade={(dec) => {
                setSelectedDecade(dec);
                updateHash(dec === 'Todas' ? '#album' : `#album/${dec}`);
              }}
              onChangeCategory={setSelectedCategory}
              onChangePerson={setSelectedPerson}
              onChangePlace={setSelectedPlace}
              onChangeSearch={setSearchQuery}
              onResetFilters={handleResetFilters}
              onOpenPhoto={handleOpenPhoto}
              onExportNotes={handleExportNotes}
            />
          )}

          {activeTab === 'mapa' && <MapTreesView onOpenBook={handleOpenBook} />}

          {activeTab === 'homenaje' && (
            <TributeView
              photos={ALL_PHOTOS}
              onOpenPhoto={(p, list) => handleOpenPhoto(p, list, false)}
              onOpenBook={handleOpenBook}
            />
          )}
        </Suspense>
      </main>

      <footer className="site-footer">
        <strong>Álbum de Familia Dimanuel · López</strong> · Memoria familiar
        e investigación genealógica de José Dimanuel López.
      </footer>

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          className="scroll-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Subir arriba"
          title="Subir arriba"
        >
          <ArrowUp size={18} />
        </button>
      )}

      {/* Lightbox & Slideshow Modal */}
      {lightboxState && (
        <Suspense fallback={null}>
          <LightboxModal
            photos={lightboxState.list}
            currentIndex={lightboxState.index}
            initialSlideshow={lightboxState.slideshow}
            note={notes[lightboxState.list[lightboxState.index].id]}
            cloudStatus={cloudStatus}
            onClose={() => setLightboxState(null)}
            onChangeIndex={(newIdx) =>
              setLightboxState((prev) => (prev ? { ...prev, index: newIdx } : null))
            }
            onSaveNote={handleSaveNote}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
