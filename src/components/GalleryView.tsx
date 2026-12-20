import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, Film, Play, Search, X } from 'lucide-react';
import type { PhotoCategory, PhotoItem, UserNoteMap } from '../types';
import { DECADES } from '../data/familyHistory';

interface GalleryViewProps {
  photos: PhotoItem[];
  notes: UserNoteMap;
  selectedDecade: string;
  selectedCategory: string;
  selectedPerson: string;
  selectedPlace: string;
  searchQuery: string;
  onChangeDecade: (decade: string) => void;
  onChangeCategory: (category: string) => void;
  onChangePerson: (person: string) => void;
  onChangePlace: (place: string) => void;
  onChangeSearch: (q: string) => void;
  onResetFilters: () => void;
  onOpenPhoto: (photo: PhotoItem, list: PhotoItem[], startSlideshow?: boolean) => void;
  onExportNotes: () => void;
}

const CATEGORIES: Array<'Todas' | PhotoCategory> = [
  'Todas',
  'Bodas',
  'Comuniones',
  'Bautizos',
  'Retratos y Familia',
];

function normalize(str: string) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  photos,
  notes,
  selectedDecade,
  selectedCategory,
  selectedPerson,
  selectedPlace,
  searchQuery,
  onChangeDecade,
  onChangeCategory,
  onChangePerson,
  onChangePlace,
  onChangeSearch,
  onResetFilters,
  onOpenPhoto,
  onExportNotes,
}) => {
  const [showArchiveVideo, setShowArchiveVideo] = useState(false);

  const allPeople = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of photos) {
      for (const person of p.people) {
        counts.set(person, (counts.get(person) || 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [photos]);

  const allPlaces = useMemo(() => {
    const set = new Set<string>();
    for (const p of photos) p.places.forEach((pl) => set.add(pl));
    return [...set].sort();
  }, [photos]);

  const filtered = useMemo(() => {
    const q = normalize(searchQuery.trim());
    return photos.filter((p) => {
      if (selectedDecade !== 'Todas' && p.decade !== selectedDecade) return false;
      if (selectedCategory !== 'Todas' && p.category !== selectedCategory) return false;
      if (selectedPerson !== 'Todos' && !p.people.includes(selectedPerson)) return false;
      if (selectedPlace !== 'Todos' && !p.places.includes(selectedPlace)) return false;
      if (q) {
        const userNote = notes[p.id];
        const haystack = normalize(
          `${p.title} ${p.originalFilename} ${p.decade} ${p.category} ${p.year || ''} ${p.people.join(' ')} ${p.places.join(' ')} ${userNote?.customTitle || ''} ${userNote?.note || ''}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    photos,
    notes,
    selectedDecade,
    selectedCategory,
    selectedPerson,
    selectedPlace,
    searchQuery,
  ]);

  const hasActiveFilters =
    selectedDecade !== 'Todas' ||
    selectedCategory !== 'Todas' ||
    selectedPerson !== 'Todos' ||
    selectedPlace !== 'Todos' ||
    searchQuery.trim() !== '';

  const notesCount = Object.values(notes).filter(
    (n) => (n.note && n.note.trim()) || (n.customTitle && n.customTitle.trim())
  ).length;

  return (
    <div>
      <span className="section-eyebrow">Archivo Fotográfico · 1939–Actualidad</span>
      <h2 className="section-heading">Álbum por Décadas y Recuerdos</h2>
      <p className="section-lead">
        Explora las fotografías familiares por década, evento, persona o lugar.
        Haz clic en cualquier imagen para verla a tamaño ampliado, iniciar una
        presentación o añadir un recuerdo familiar.
      </p>

      {/* Controls Toolbar */}
      <div className="gallery-toolbar">
        <div className="decade-pills" role="tablist" aria-label="Filtrar por década">
          <button
            className={`pill-btn ${selectedDecade === 'Todas' ? 'active' : ''}`}
            onClick={() => onChangeDecade('Todas')}
          >
            Todas ({photos.length})
          </button>
          {DECADES.map((d) => {
            const count = photos.filter((p) => p.decade === d.id).length;
            return (
              <button
                key={d.id}
                className={`pill-btn ${selectedDecade === d.id ? 'active' : ''}`}
                onClick={() => onChangeDecade(d.id)}
              >
                {d.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="filter-row">
          <div className="search-box">
            <Search size={17} />
            <input
              type="text"
              className="search-input"
              placeholder="Buscar por nombre, año, evento o nota (ej. Elvira, 1957, Boda, Lanzarote)..."
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
            />
            {searchQuery && (
              <button
                className="search-clear"
                onClick={() => onChangeSearch('')}
                aria-label="Limpiar búsqueda"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="select-filter"
            value={selectedCategory}
            onChange={(e) => onChangeCategory(e.target.value)}
            aria-label="Filtrar por tipo de evento"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'Todas' ? 'Todos los eventos' : c}
              </option>
            ))}
          </select>

          <select
            className="select-filter"
            value={selectedPerson}
            onChange={(e) => onChangePerson(e.target.value)}
            aria-label="Filtrar por familiar"
          >
            <option value="Todos">Todos los familiares</option>
            {allPeople.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name} ({p.count})
              </option>
            ))}
          </select>

          <select
            className="select-filter"
            value={selectedPlace}
            onChange={(e) => onChangePlace(e.target.value)}
            aria-label="Filtrar por lugar"
          >
            <option value="Todos">Todos los lugares</option>
            {allPlaces.map((pl) => (
              <option key={pl} value={pl}>
                {pl}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Bar */}
      <div className="results-bar">
        <div>
          Mostrando <strong>{filtered.length}</strong> de {photos.length}{' '}
          fotografías
          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              style={{
                marginLeft: '0.75rem',
                background: 'none',
                border: 'none',
                color: 'var(--accent-gold)',
                fontWeight: 600,
                textDecoration: 'underline',
              }}
            >
              Limpiar filtros
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            className={showArchiveVideo ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setShowArchiveVideo((v) => !v)}
          >
            <Film size={15} /> {showArchiveVideo ? 'Ocultar vídeo Bodas de Oro' : 'Vídeo Bodas de Oro (1997)'}
          </button>
          {notesCount > 0 && (
            <button className="btn-secondary" onClick={onExportNotes}>
              <Download size={15} /> Exportar {notesCount} notas
            </button>
          )}
          {filtered.length > 0 && (
            <button
              className="btn-primary"
              onClick={() => onOpenPhoto(filtered[0], filtered, true)}
            >
              <Play size={15} /> Modo Presentación ({filtered.length})
            </button>
          )}
        </div>
      </div>

      {showArchiveVideo && (
        <div className="card-editorial" style={{ marginBottom: '1.5rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.6rem',
              marginBottom: '0.85rem',
            }}
          >
            <div>
              <strong style={{ fontSize: '1.1rem' }}>
                Vídeo: Bodas de Oro — Juan Dimanuel y María López (1947–1997)
              </strong>
              <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                Archivo audiovisual familiar integrado en el Álbum Fotográfico
              </div>
            </div>
            <a
              href="https://drive.google.com/file/d/1mOeC_L8C5B7Z-IAlRZT9NYPQt6lv4unA/view"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ textDecoration: 'none', padding: '0.45rem 0.9rem', fontSize: '0.88rem' }}
            >
              Abrir en ventana nueva <ExternalLink size={14} />
            </a>
          </div>
          <div className="live-embed-frame">
            <iframe
              src="https://drive.google.com/file/d/1mOeC_L8C5B7Z-IAlRZT9NYPQt6lv4unA/preview"
              title="Bodas de Oro — Juan y María (1947–1997)"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Photo Grid */}
      {filtered.length === 0 ? (
        <div className="card-editorial" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <h3>No se encontraron fotografías con esos filtros</h3>
          <p style={{ color: 'var(--ink-secondary)', marginBottom: '1.25rem' }}>
            Prueba con otro nombre o limpia los filtros activos para ver todo el archivo.
          </p>
          <button className="btn-primary" onClick={onResetFilters}>
            Ver todas las fotografías
          </button>
        </div>
      ) : (
        <div className="photo-grid">
          {filtered.map((photo) => {
            const custom = notes[photo.id];
            const title = custom?.customTitle || photo.title;
            return (
              <article
                key={photo.id}
                className="photo-card"
                onClick={() => onOpenPhoto(photo, filtered, false)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onOpenPhoto(photo, filtered, false);
                }}
              >
                <div className="photo-thumb-wrap" style={{ position: 'relative' }}>
                  {photo.mediaType === 'video' ? (
                    <>
                      <video
                        src={`${photo.src}#t=0.5`}
                        muted
                        playsInline
                        preload="metadata"
                        style={{
                          width: '100%',
                          height: 'auto',
                          display: 'block',
                          borderRadius: '3px',
                          background: '#16120e',
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          bottom: '8px',
                          right: '8px',
                          background: 'rgba(20, 15, 11, 0.82)',
                          color: '#f5e6c8',
                          padding: '3px 8px',
                          borderRadius: '999px',
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          letterSpacing: '0.03em',
                          border: '1px solid rgba(200, 159, 101, 0.45)',
                          pointerEvents: 'none',
                        }}
                      >
                        ▶ Vídeo
                      </span>
                    </>
                  ) : (
                    <img
                      src={photo.thumb}
                      alt={title}
                      loading="lazy"
                      width={photo.width}
                      height={photo.height}
                    />
                  )}
                </div>
                <div className="photo-card-meta">
                  <div className="photo-card-title">{title}</div>
                  <div className="photo-card-tags">
                    <span className="mini-tag gold">
                      {photo.year ? photo.year : photo.decade}
                    </span>
                    {photo.mediaType === 'video' && (
                      <span className="mini-tag">🎬 Vídeo</span>
                    )}
                    {photo.category !== 'Retratos y Familia' && (
                      <span className="mini-tag">{photo.category}</span>
                    )}
                    {custom?.note && <span className="mini-tag">📝 Nota</span>}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
