import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Cloud,
  Download,
  Pause,
  Play,
  Save,
  X,
} from 'lucide-react';
import type { PhotoItem, UserPhotoNote } from '../types';
import type { CloudStatus } from '../lib/firebaseNotes';
import { ZoomPanImage } from './ZoomPanImage';

const AUTHOR_STORAGE_KEY = 'album-dimanuel-lopez-author-v1';

interface LightboxModalProps {
  photos: PhotoItem[];
  currentIndex: number;
  initialSlideshow?: boolean;
  note?: UserPhotoNote;
  cloudStatus: CloudStatus;
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
  onSaveNote: (photoId: string, note: UserPhotoNote) => Promise<void> | void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  photos,
  currentIndex,
  initialSlideshow = false,
  note,
  cloudStatus,
  onClose,
  onChangeIndex,
  onSaveNote,
}) => {
  const photo = photos[currentIndex];
  const [slideshow, setSlideshow] = useState(initialSlideshow);
  const [intervalSec, setIntervalSec] = useState(4);
  const [editTitle, setEditTitle] = useState(note?.customTitle || photo.title);
  const [editNote, setEditNote] = useState(note?.note || '');
  const [authorName, setAuthorName] = useState(() => {
    try {
      return localStorage.getItem(AUTHOR_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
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

  const handleSave = async () => {
    setSaving(true);
    try {
      if (authorName.trim()) {
        localStorage.setItem(AUTHOR_STORAGE_KEY, authorName.trim());
      }
      await onSaveNote(photo.id, {
        customTitle: editTitle.trim() !== photo.title ? editTitle.trim() : undefined,
        note: editNote.trim() || undefined,
        author: authorName.trim() || undefined,
        updatedAt: new Date().toISOString(),
      });
      setSavedBanner(true);
      window.setTimeout(() => setSavedBanner(false), 2500);
    } finally {
      setSaving(false);
    }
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
        <div className="lightbox-stage" style={{ padding: '0.5rem 3.5rem', overflow: 'hidden' }}>
          {photos.length > 1 && (
            <button
              className="lb-nav-arrow prev"
              onClick={goPrev}
              aria-label="Foto anterior"
            >
              <ChevronLeft size={26} />
            </button>
          )}

          {photo.mediaType === 'video' ? (
            <video
              key={photo.id}
              src={photo.src}
              controls
              autoPlay
              playsInline
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                borderRadius: '6px',
                background: '#000',
              }}
            />
          ) : (
            <ZoomPanImage src={photo.src} alt={editTitle} />
          )}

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
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.78rem',
                color: cloudStatus === 'connected' ? '#8fd694' : '#d6cab8',
              }}
            >
              <Cloud size={14} />
              {cloudStatus === 'connected'
                ? 'Conectado a la nube · visible para toda la familia'
                : 'Guardado local en este navegador'}
            </div>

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

            <label style={{ fontSize: '0.84rem', color: '#c89f65', fontWeight: 600, marginTop: '0.15rem' }}>
              Tu nombre (opcional)
            </label>
            <input
              type="text"
              className="lb-title-input"
              placeholder="Ej. Toni, Tío José, Raquel..."
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />

            {note?.author && note?.updatedAt && (
              <div style={{ fontSize: '0.78rem', color: '#b7a995' }}>
                Última edición por <strong>{note.author}</strong> ·{' '}
                {new Date(note.updatedAt).toLocaleDateString('es-ES')}
              </div>
            )}

            <button
              className="lb-btn active"
              style={{ justifyContent: 'center', marginTop: '0.25rem' }}
              onClick={handleSave}
              disabled={saving}
            >
              <Save size={15} />{' '}
              {saving
                ? 'Guardando...'
                : savedBanner
                  ? cloudStatus === 'connected'
                    ? '¡Guardado para toda la familia!'
                    : '¡Guardado en este navegador!'
                  : 'Guardar recuerdo'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
