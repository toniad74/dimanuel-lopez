import React from 'react';
import { BookMarked, BookOpen, Film, Images, MapPin, Sparkles } from 'lucide-react';
import type { PhotoItem, UserNoteMap } from '../types';
import type { BookId } from './BookReaderView';
import { DECADES } from '../data/familyHistory';
import liveSources from '../data/liveSources.json';

interface HomeViewProps {
  photos: PhotoItem[];
  notes: UserNoteMap;
  onSelectDecade: (decade: string) => void;
  onOpenPhoto: (photo: PhotoItem, list: PhotoItem[]) => void;
  onNavigate: (tab: 'inicio' | 'libro' | 'album' | 'mapa' | 'homenaje') => void;
  onOpenBook: (bookId: BookId) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  photos,
  notes,
  onSelectDecade,
  onOpenPhoto,
  onNavigate,
  onOpenBook,
}) => {
  const featuredCandidates = [
    photos.find((p) => /abuela.*elvira/i.test(p.originalFilename)),
    photos.find((p) => /boda.*salva.*tere|terelopez.*boda/i.test(p.originalFilename)),
    photos.find((p) => /familia.*1958|familia1955|familia1960/i.test(p.originalFilename)),
    photos.find((p) => /mamaloles/i.test(p.originalFilename)),
  ].filter(Boolean) as PhotoItem[];

  const collagePhotos =
    featuredCandidates.length >= 4
      ? featuredCandidates.slice(0, 4)
      : photos.slice(0, 4);

  const decadeCovers = DECADES.map((d) => {
    const decPhotos = photos.filter((p) => p.decade === d.id);
    const decImages = decPhotos.filter((p) => p.mediaType !== 'video');
    const cover =
      decImages.find((p) => p.orientation === 'landscape') ||
      decImages[0] ||
      null;
    return {
      ...d,
      count: decPhotos.length,
      cover,
    };
  });

  const totalBookImages = liveSources.sources.reduce(
    (sum, s) => sum + ('imageCount' in s && typeof s.imageCount === 'number' ? s.imageCount : 0),
    0
  );

  return (
    <div>
      {/* Editorial Hero */}
      <section className="hero-editorial">
        <div>
          <span className="section-eyebrow">
            <Sparkles size={15} /> Libro Interactivo y Álbum Familiar · Siglo XVI–Actualidad
          </span>
          <h1 className="hero-title">
            Álbum de Familia
            <br />
            <em>Dimanuel López</em>
          </h1>
          <p className="hero-text">
            Investigación genealógica y biográfica de la familia{' '}
            <strong>Dimanuel López</strong> —sin resúmenes, con
            todas sus fotografías, vídeos, audios y actas— unida al álbum
            fotográfico familiar desde 1939 hasta la actualidad.
          </p>

          <div className="hero-actions">
            <button
              className="btn-primary"
              onClick={() => onOpenBook('familia-dimanuel')}
            >
              <BookMarked size={18} /> Leer la Genealogía (4 Tomos)
            </button>
            <button
              className="btn-secondary"
              onClick={() => onNavigate('album')}
            >
              <Images size={18} /> Álbum ({photos.length} fotos)
            </button>
            <button
              className="btn-secondary"
              onClick={() => onNavigate('mapa')}
            >
              <MapPin size={18} /> Mapa y Árboles
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <div className="stat-value">
                {(photos.length + totalBookImages).toLocaleString('es-ES')}
              </div>
              <div className="stat-label">Fotografías y documentos</div>
            </div>
            <div>
              <div className="stat-value">{liveSources.stats.people}</div>
              <div className="stat-label">Antepasados documentados</div>
            </div>
            <div>
              <div className="stat-value">{liveSources.stats.generations}</div>
              <div className="stat-label">Generaciones (desde el s. XVI)</div>
            </div>
          </div>
        </div>

        <div className="hero-collage">
          {collagePhotos.map((photo) => {
            const displayTitle = notes[photo.id]?.customTitle || photo.title;
            return (
              <div
                key={photo.id}
                className="collage-frame"
                onClick={() => onOpenPhoto(photo, collagePhotos)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onOpenPhoto(photo, collagePhotos);
                }}
              >
                <img src={photo.thumb} alt={displayTitle} loading="eager" />
                <div className="collage-caption">{displayTitle}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* The 4 Unabridged Volumes (replaces redundant summary cards) */}
      <section style={{ marginBottom: '3rem' }}>
        <span className="section-eyebrow">
          <BookMarked size={15} /> Genealogía de la Familia Dimanuel López
        </span>
        <h2 className="section-heading">Los Cuatro Tomos del Libro Familiar</h2>
        <p className="section-lead">
          Accede directamente a cada volumen con índice de capítulos,
          buscador de texto, fotografías ampliables y todos los vídeos y
          documentos enlazados.
        </p>

        <div className="book-volumes-grid" style={{ marginTop: '1.35rem' }}>
          {liveSources.sources.map((src) => {
            const imgCount =
              'imageCount' in src && typeof src.imageCount === 'number'
                ? src.imageCount
                : 0;
            return (
              <button
                key={src.id}
                className="book-volume-card"
                onClick={() => onOpenBook(src.id as BookId)}
              >
                <div className="book-volume-tomo">{src.tomo}</div>
                <div className="book-volume-title">{src.shortTitle}</div>
                <p
                  style={{
                    margin: '0.35rem 0 0.65rem',
                    fontSize: '0.9rem',
                    color: 'var(--ink-secondary)',
                    lineHeight: 1.45,
                  }}
                >
                  {src.description}
                </p>
                <div className="book-volume-meta">
                  {src.chapterCount} {src.chapterCount === 1 ? 'apartado' : 'apartados'} ·{' '}
                  {(src.wordCount || 0).toLocaleString('es-ES')} palabras
                  {imgCount > 0 ? ` · ${imgCount} imágenes` : ''}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Decades Showcase */}
      <section>
        <span className="section-eyebrow">
          <BookOpen size={15} /> Archivo Fotográfico · 1939–Actualidad
        </span>
        <h2 className="section-heading">Álbum por Décadas</h2>
        <p className="section-lead">
          Explora las {photos.length} fotografías originales por época, evento o
          familiar y añade recuerdos compartidos con toda la familia.
        </p>

        <div className="decade-grid">
          {decadeCovers.map((d) => (
            <button
              key={d.id}
              className="decade-card"
              onClick={() => onSelectDecade(d.id)}
            >
              <div className="decade-card-img-wrap">
                {d.cover && (
                  <img
                    src={d.cover.thumb}
                    alt={`Década ${d.label}`}
                    loading="lazy"
                  />
                )}
                <span className="decade-count-badge">{d.count} fotos</span>
              </div>
              <div className="decade-card-body">
                <div className="decade-card-title">{d.label}</div>
                <div className="decade-card-sub">{d.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Two Clean Highlight Cards: Map & Tribute */}
      <section className="home-highlights">
        <div className="highlight-card">
          <div>
            <span className="section-eyebrow">
              <MapPin size={15} /> Geografía y Genealogía
            </span>
            <h3>Mapa de Europa y Árboles en Línea</h3>
            <p>
              Recorre el mapa real de Europa con las rutas desde Suiza, Alsacia
              y La Mancha hasta Jaén y el Mediterráneo, y accede directamente a
              FamilySearch y Geneanet.
            </p>
          </div>
          <div>
            <button
              className="btn-secondary"
              onClick={() => onNavigate('mapa')}
            >
              <MapPin size={16} /> Ver Mapa y Árboles
            </button>
          </div>
        </div>

        <div className="highlight-card">
          <div>
            <span className="section-eyebrow">
              <Film size={15} /> Memoria en movimiento
            </span>
            <h3>Homenaje a los Abuelos y Bodas de Oro</h3>
            <p>
              Vuelve a ver el vídeo homenaje a la abuela, la celebración de las
              Bodas de Oro de Juan y María, las presentaciones musicales y los
              retratos de las abuelas.
            </p>
          </div>
          <div>
            <button
              className="btn-primary"
              onClick={() => onNavigate('homenaje')}
            >
              <Film size={16} /> Abrir Homenaje
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
