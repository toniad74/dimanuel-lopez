import React, { useEffect, useState } from 'react';
import { BookMarked, BookOpen, Film, GitBranch, Heart, Images } from 'lucide-react';
import photosData from './data/photos.json';
import type { PhotoItem, UserNoteMap, UserPhotoNote } from './types';
import { HomeView } from './components/HomeView';
import { GalleryView } from './components/GalleryView';
import { BiographiesView } from './components/BiographiesView';
import { OriginsView } from './components/OriginsView';
import { TributeView } from './components/TributeView';
import { BookReaderView, type BookId } from './components/BookReaderView';
import { LightboxModal } from './components/LightboxModal';
import {
  savePhotoNoteToCloud,
  subscribeToPhotoNotes,
  type CloudStatus,
} from './lib/firebaseNotes';

type TabId = 'inicio' | 'libro' | 'album' | 'biografias' | 'origenes' | 'homenaje';

const STORAGE_KEY = 'album-dimanuel-lopez-notes-v1';

const ALL_PHOTOS = photosData as PhotoItem[];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('inicio');
  const [activeBookId, setActiveBookId] = useState<BookId>('familia-dimanuel');
  const [selectedDecade, setSelectedDecade] = useState<string>('Todas');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [selectedPerson, setSelectedPerson] = useState<string>('Todos');
  const [selectedPlace, setSelectedPlace] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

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

  useEffect(() => {
    const unsubscribe = subscribeToPhotoNotes(
      (cloudNotes) => {
        setNotes(cloudNotes);
      },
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

  const navigate = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBook = (bookId: BookId) => {
    setActiveBookId(bookId);
    navigate('libro');
  };

  const handleSelectDecade = (decade: string) => {
    setSelectedDecade(decade);
    setSelectedCategory('Todas');
    setSelectedPerson('Todos');
    setSelectedPlace('Todos');
    setSearchQuery('');
    navigate('album');
  };

  const handleJumpToPhotos = (query: string) => {
    setSelectedDecade('Todas');
    setSelectedCategory('Todas');
    setSelectedPerson('Todos');
    setSelectedPlace('Todos');
    setSearchQuery(query);
    navigate('album');
  };

  const handleResetFilters = () => {
    setSelectedDecade('Todas');
    setSelectedCategory('Todas');
    setSelectedPerson('Todos');
    setSelectedPlace('Todos');
    setSearchQuery('');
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
      {/* Sticky Header */}
      <header className="site-header">
        <div className="header-inner">
          <button className="brand-btn" onClick={() => navigate('inicio')}>
            <span className="brand-monogram">DL</span>
            <span>
              <span className="brand-title">Familia Dimanuel · López</span>
              <span className="brand-sub">Álbum e Historia · 1767–2026</span>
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
              className={`nav-tab ${activeTab === 'biografias' ? 'active' : ''}`}
              onClick={() => navigate('biografias')}
            >
              <Heart size={16} /> Biografías
            </button>
            <button
              className={`nav-tab ${activeTab === 'origenes' ? 'active' : ''}`}
              onClick={() => navigate('origenes')}
            >
              <GitBranch size={16} /> Orígenes y Árbol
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

        {activeTab === 'libro' && (
          <BookReaderView
            activeBookId={activeBookId}
            onSelectBook={setActiveBookId}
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
            onChangeDecade={setSelectedDecade}
            onChangeCategory={setSelectedCategory}
            onChangePerson={setSelectedPerson}
            onChangePlace={setSelectedPlace}
            onChangeSearch={setSearchQuery}
            onResetFilters={handleResetFilters}
            onOpenPhoto={handleOpenPhoto}
            onExportNotes={handleExportNotes}
          />
        )}

        {activeTab === 'biografias' && (
          <BiographiesView
            photos={ALL_PHOTOS}
            onJumpToPhotos={handleJumpToPhotos}
            onOpenPhoto={(p, list) => handleOpenPhoto(p, list, false)}
            onOpenBook={handleOpenBook}
          />
        )}

        {activeTab === 'origenes' && (
          <OriginsView
            onJumpToPhotos={handleJumpToPhotos}
            onOpenBook={handleOpenBook}
          />
        )}

        {activeTab === 'homenaje' && (
          <TributeView
            photos={ALL_PHOTOS}
            onOpenPhoto={(p, list) => handleOpenPhoto(p, list, false)}
          />
        )}
      </main>

      <footer className="site-footer">
        <strong>Álbum de Familia Dimanuel · López</strong> · Memoria
        familiar e historia de nuestros orígenes.
      </footer>

      {/* Lightbox & Slideshow Modal */}
      {lightboxState && (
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
      )}
    </div>
  );
}

export default App;
