import React from 'react';
import { BookMarked, BookOpen, Film, GitBranch, Heart, Images, Play, Sparkles } from 'lucide-react';
import type { PhotoItem, UserNoteMap } from '../types';
import type { BookId } from './BookReaderView';
import { DECADES } from '../data/familyHistory';
import liveSources from '../data/liveSources.json';

interface HomeViewProps {
  photos: PhotoItem[];
  notes: UserNoteMap;
  onSelectDecade: (decade: string) => void;
  onOpenPhoto: (photo: PhotoItem, list: PhotoItem[]) => void;
  onNavigate: (tab: 'inicio' | 'libro' | 'album' | 'biografias' | 'origenes' | 'homenaje') => void;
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
  // Pick 4 iconic archival portraits for the hero collage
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
    const cover =
      decPhotos.find((p) => p.orientation === 'landscape') ||
      decPhotos[0] ||
      null;
    return {
      ...d,
      count: decPhotos.length,
      cover,
    };
  });

  return (
    <div>
      {/* Editorial Hero */}
      <section className="hero-editorial">
        <div>
          <span className="section-eyebrow">
            <Sparkles size={15} /> Memoria Familiar · 1767–Actualidad
          </span>
          <h1 className="hero-title">
            Álbum de Familia <em>Dimanuel · López</em>
          </h1>
          <p className="hero-text">
            Más de dos siglos y medio de historia viva: desde los colonos suizos
            llegados a Sierra Morena en 1767 hasta las seis décadas de
            fotografías familiares recopiladas por los abuelos, unidas al
            homenaje a la abuela y la investigación genealógica del tío José.
          </p>

          <div className="hero-actions">
            <button
              className="btn-primary"
              onClick={() => onOpenBook('familia-dimanuel')}
            >
              <BookMarked size={18} /> Leer el Libro Completo (4 Tomos)
            </button>
            <button
              className="btn-secondary"
              onClick={() => onNavigate('album')}
            >
              <Images size={18} /> Explorar las {photos.length} fotos
            </button>
            <button
              className="btn-secondary"
              onClick={() => onNavigate('biografias')}
            >
              <Heart size={18} /> Los Abuelos y Las Abuelas
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <div className="stat-value">{photos.length}</div>
              <div className="stat-label">Fotografías (1939–1998)</div>
            </div>
            <div>
              <div className="stat-value">{liveSources.stats.people}</div>
              <div className="stat-label">Antepasados documentados</div>
            </div>
            <div>
              <div className="stat-value">{liveSources.stats.generations}</div>
              <div className="stat-label">Generaciones desde el s. XVI</div>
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

      {/* Decades Showcase */}
      <section>
        <span className="section-eyebrow">
          <BookOpen size={15} /> Recorrido cronológico
        </span>
        <h2 className="section-heading">Explorar por décadas</h2>
        <p className="section-lead">
          Recorre seis décadas de recuerdos familiares organizados
          cronológicamente, desde los primeros retratos de los años cuarenta
          hasta las celebraciones y viajes de los noventa.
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

      {/* Two Editorial Highlights */}
      <section className="home-highlights">
        <div className="highlight-card">
          <div>
            <span className="section-eyebrow">
              <Film size={15} /> Memoria en movimiento
            </span>
            <h3>Homenaje a la Abuela</h3>
            <p>
              Un espacio dedicado al vídeo homenaje de la abuela y a los
              retratos más entrañables de las abuelas de la familia, junto con
              la presentación musical recopilada por el tío José.
            </p>
          </div>
          <div>
            <button
              className="btn-primary"
              onClick={() => onNavigate('homenaje')}
            >
              <Play size={16} /> Ver homenaje a la abuela
            </button>
          </div>
        </div>

        <div className="highlight-card">
          <div>
            <span className="section-eyebrow">
              <GitBranch size={15} /> Historia de nuestros apellidos
            </span>
            <h3>De Suiza y Alsacia a Sierra Morena</h3>
            <p>
              Descubre cómo los pentabuelos <strong>Melchor Yegler Lauberin</strong>{' '}
              y <strong>María Anna Suterin</strong> llegaron desde el lago
              Constanza en 1767, por qué <em>Yegler</em> acabó siendo{' '}
              <em>Yegles</em>, y el árbol genealógico conectado a las fotos.
            </p>
          </div>
          <div>
            <button
              className="btn-secondary"
              onClick={() => onNavigate('origenes')}
            >
              <GitBranch size={16} /> Explorar orígenes y árbol
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
