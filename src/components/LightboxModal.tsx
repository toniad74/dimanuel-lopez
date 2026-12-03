import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Pause,
  Play,
  Save,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PhotoItem, UserPhotoNote } from '../types';

interface LightboxModalProps {
  photos: PhotoItem[];
  currentIndex: number;
  initialSlideshow?: boolean;
  note?: UserPhotoNote;
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
  onSaveNote: (photoId: string, note: UserPhotoNote) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  photos,
  currentIndex,
  initialSlideshow = false,
  note,
  onClose,
  onChangeIndex,
  onSaveNote,
}) => {
  const photo = photos[currentIndex];
  const [zoomed, setZoomed] = useState(false);
  const [slideshow, setSlideshow] = useState(initialSlideshow);
  const [intervalSec, setIntervalSec] = useState(4);
  const [editTitle, setEditTitle] = useState(note?.customTitle || photo.title);
  const [editNote, setEditNote] = useState(note?.note || '');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setZoomed(false);
    setEditTitle(note?.customTitle || photo.title);
    setEditNote(note?.note || '');
    setSavedBanner(false);
  }, [photo.id, note]);

  const goPrev = () => {
    onChangeIndex((currentIndex - 1 + photos.length) % photos.length);
  };

  const goNext = () => {
    onChangeIndex((currentIndex + 1) % photos.length);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') target.blur();
        return;
      }
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === ' ') {
        e.preventDefault();
        setSlideshow((s) => !s);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentIndex, photos.length]);

  useEffect(() => {
    if (!slideshow) return;
    const timer = window.setInterval(() => {
      onChangeIndex((currentIndex + 1) % photos.length);
    }, intervalSec * 1000);
    return () => window.clearInterval(timer);
  }, [slideshow, intervalSec, currentIndex, photos.length]);

  const handleSave = () => {
    onSaveNote(photo.id, {
      customTitle: editTitle.trim() !== photo.title ? editTitle.trim() : undefined,
      note: editNote.trim() || undefined,
    });
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div className="lightbox-overlay" role="dialog" aria-modal="true">
      {/* Topbar */}
      <div className="lightbox-topbar">
        <div style={{ fontSize: '0.95rem', color: '#e5dac8' }}>
          <strong>
            {currentIndex + 1} / {photos.length}
          </strong>{' '}
          · Década {photo.decade}
        </div>

        <div className="lightbox-controls">
          <button
            className={`lb-btn ${slideshow ? 'active' : ''}`}
            onClick={() => setSlideshow((s) => !s)}
          >
            {slideshow ? <Pause size={15} /> : <Play size={15} />}
            {slideshow ? 'Pausar pase' : 'Presentación'}
          </button>

          {slideshow && (
            <select
              className="lb-btn"
              value={intervalSec}
              onChange={(e) => setIntervalSec(Number(e.target.value))}
              style={{ background: '#2a2018' }}
              aria-label="Velocidad de presentación"
            >
              <option value={3}>Cada 3s</option>
              <option value={4}>Cada 4s</option>
              <option value={6}>Cada 6s</option>
              <option value={10}>Cada 10s</option>
            </select>
          )}

          <button className="lb-btn" onClick={() => setZoomed((z) => !z)}>
            {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
            {zoomed ? 'Ajustar' : 'Ampliar'}
          </button>

          <a
            className="lb-btn"
            href={photo.src}
            download={photo.originalFilename}
            style={{ textDecoration: 'none' }}
          >
            <Download size={15} /> Descargar original
          </a>

          <button className="lb-btn" onClick={onClose} aria-label="Cerrar visor">
            <X size={16} /> Cerrar
          </button>
        </div>
      </div>

      {/* Main Stage + Info Sidebar */}
      <div className="lightbox-body">
        <div className="lightbox-stage">
          {photos.length > 1 && (
            <button
              className="lb-nav-arrow prev"
              onClick={goPrev}
              aria-label="Foto anterior"
            >
              <ChevronLeft size={26} />
            </button>
          )}

          <img
            src={photo.src}
            alt={editTitle}
            className={zoomed ? 'zoomed' : ''}
            onClick={() => setZoomed((z) => !z)}
            style={{ cursor: zoomed ? 'zoom-out' : 'zoom-in' }}
          />

          {photos.length > 1 && (
            <button
              className="lb-nav-arrow next"
              onClick={goNext}
              aria-label="Foto siguiente"
            >
              <ChevronRight size={26} />
            </button>
          )}
        </div>

        <aside className="lightbox-sidebar">
          <div>
            <span
              style={{
                fontSize: '0.75rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#c89f65',
                fontWeight: 600,
              }}
            >
              {photo.category} · {photo.year || photo.decade}
            </span>
            <h3 style={{ marginTop: '0.25rem' }}>{note?.customTitle || photo.title}</h3>
          </div>

          <div className="lb-meta-list">
            <div>
              <strong>Archivo original:</strong> {photo.originalFilename}
            </div>
            <div>
              <strong>Resolución:</strong> {photo.width} × {photo.height} px
            </div>
            {photo.people.length > 0 && (
              <div>
                <strong>Familiares detectados:</strong> {photo.people.join(', ')}
              </div>
            )}
            {photo.places.length > 0 && (
              <div>
                <strong>Lugar:</strong> {photo.places.join(', ')}
              </div>
            )}
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.12)', width: '100%' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <label style={{ fontSize: '0.84rem', color: '#c89f65', fontWeight: 600 }}>
              Título personalizado
            </label>
            <input
              type="text"
              className="lb-title-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />

            <label style={{ fontSize: '0.84rem', color: '#c89f65', fontWeight: 600, marginTop: '0.25rem' }}>
              Anécdota o recuerdo familiar
            </label>
            <textarea
              className="lb-note-area"
              placeholder="Escribe quién aparece, el lugar o la historia detrás de esta fotografía..."
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
            />

            <button
              className="lb-btn active"
              style={{ justifyContent: 'center', marginTop: '0.25rem' }}
              onClick={handleSave}
            >
              <Save size={15} /> {savedBanner ? '¡Guardado en este navegador!' : 'Guardar recuerdo'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
