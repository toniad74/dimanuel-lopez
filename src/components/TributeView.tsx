import React, { useState } from 'react';
import { BookMarked, ExternalLink, Film, Heart, Presentation } from 'lucide-react';
import type { PhotoItem } from '../types';
import type { BookId } from './BookReaderView';
import { ABUELA_DEDICATION, LIVE_MEDIA_EMBEDS } from '../data/familyHistory';

interface TributeViewProps {
  photos: PhotoItem[];
  onOpenPhoto: (photo: PhotoItem, list: PhotoItem[]) => void;
  onOpenBook: (bookId: BookId) => void;
}

export const TributeView: React.FC<TributeViewProps> = ({
  photos,
  onOpenPhoto,
  onOpenBook,
}) => {
  const [activeEmbed, setActiveEmbed] = useState(LIVE_MEDIA_EMBEDS[0]);

  const grandmothersPhotos = photos.filter((p) =>
    /abuela|mamaloles|severa|elvira.*yegles|elvira.*yeles/i.test(p.originalFilename)
  );

  return (
    <div>
      <span className="section-eyebrow">
        <Heart size={15} /> Memoria Viva y Audiovisuales
      </span>
      <h2 className="section-heading">Homenaje a los Abuelos</h2>
      <p className="section-lead">
        Un espacio íntimo dedicado al recuerdo de nuestros mayores: el vídeo
        homenaje a la abuela, las Bodas de Oro de Juan y María, las
        presentaciones musicales y los retratos de las abuelas.
      </p>

      {/* Main Abuela Video + Heartfelt Dedication */}
      <div className="tribute-grid">
        <div>
          <div className="video-frame">
            <video
              controls
              preload="metadata"
              poster="./media/video/abuela-poster.jpg"
            >
              <source src="./media/video/abuela.mp4" type="video/mp4" />
              Tu navegador no soporta la reproducción de vídeo HTML5.
            </video>
          </div>
          <div
            style={{
              marginTop: '0.75rem',
              color: 'var(--ink-secondary)',
              fontSize: '0.92rem',
            }}
          >
            <Film size={15} style={{ verticalAlign: '-2px' }} />{' '}
            <strong>Vídeo homenaje a la abuela</strong> (1 min 27 s)
          </div>
        </div>

        <article className="archival-letter">
          <div
            style={{
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: 'var(--accent-gold)',
              fontWeight: 700,
              marginBottom: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Heart size={14} /> {ABUELA_DEDICATION.eyebrow}
          </div>

          <h3 style={{ fontSize: '1.7rem', marginBottom: '0.9rem' }}>
            {ABUELA_DEDICATION.title}
          </h3>

          {ABUELA_DEDICATION.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1.25rem' }}>
            <button
              className="btn-primary"
              onClick={() => onOpenBook('las-abuelas')}
            >
              <BookMarked size={15} /> Leer Tomo IV: Las Abuelas
            </button>
            <button
              className="btn-secondary"
              onClick={() => onOpenBook('maria-lopez')}
            >
              Leer Tomo III: María López
            </button>
          </div>
        </article>
      </div>

      {/* Live Updating Media & Presentations (Bodas de Oro + 3 Google Slides) */}
      <section style={{ marginTop: '3rem' }}>
        <span className="section-eyebrow">
          <Presentation size={15} /> Audiovisuales y Presentaciones en Directo
        </span>
        <h3 style={{ fontSize: '2rem', marginBottom: '0.35rem' }}>
          Bodas de Oro y Presentaciones Familiares
        </h3>
        <p className="section-lead" style={{ marginBottom: '1.25rem' }}>
          Enlazadas en directo: cualquier nueva fotografía o diapositiva aparece
          aquí automáticamente.
        </p>

        <div className="card-editorial">
          <div className="decade-pills" style={{ marginBottom: '1.15rem' }}>
            {LIVE_MEDIA_EMBEDS.map((item) => (
              <button
                key={item.id}
                className={`pill-btn ${activeEmbed.id === item.id ? 'active' : ''}`}
                onClick={() => setActiveEmbed(item)}
              >
                {item.title}
              </button>
            ))}
          </div>

          <div className="live-embed-frame">
            <iframe
              key={activeEmbed.id}
              src={activeEmbed.embedUrl}
              title={activeEmbed.title}
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginTop: '0.9rem',
            }}
          >
            <div>
              <strong>{activeEmbed.title}</strong>
              <div style={{ fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
                {activeEmbed.subtitle}
              </div>
            </div>
            <a
              href={activeEmbed.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ textDecoration: 'none', padding: '0.5rem 1rem', fontSize: '0.9rem' }}
            >
              Abrir a pantalla completa <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* Portraits of the Grandmothers */}
      {grandmothersPhotos.length > 0 && (
        <section style={{ marginTop: '3rem' }}>
          <span className="section-eyebrow">Retratos entrañables</span>
          <h3 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
            Las Abuelas en el Álbum ({grandmothersPhotos.length} fotos)
          </h3>
          <div className="photo-grid">
            {grandmothersPhotos.map((photo) => (
              <article
                key={photo.id}
                className="photo-card"
                onClick={() => onOpenPhoto(photo, grandmothersPhotos)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onOpenPhoto(photo, grandmothersPhotos);
                }}
              >
                <div className="photo-thumb-wrap">
                  <img src={photo.thumb} alt={photo.title} loading="lazy" />
                </div>
                <div className="photo-card-meta">
                  <div className="photo-card-title">{photo.title}</div>
                  <div className="photo-card-tags">
                    <span className="mini-tag gold">{photo.year || photo.decade}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
