import React, { useState } from 'react';
import {
  BookMarked,
  ExternalLink,
  Film,
  Heart,
  MapPin,
  Presentation,
  RefreshCw,
} from 'lucide-react';
import type { PhotoItem } from '../types';
import type { BookId } from './BookReaderView';
import {
  ABUELA_DEDICATION,
  EXTERNAL_TREES,
  LIVE_MEDIA_EMBEDS,
  MAP_LOCATIONS,
} from '../data/familyHistory';
import {
  EUROPE_COUNTRIES,
  EUROPE_MAP_VIEWBOX,
  PROJECTED_COORDS,
} from '../data/europeMapPaths';
import liveSources from '../data/liveSources.json';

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
  const [activeLoc, setActiveLoc] = useState(MAP_LOCATIONS[3]);

  const grandmothersPhotos = photos.filter((p) =>
    /abuela|mamaloles|severa|elvira.*yegles|elvira.*yeles/i.test(p.originalFilename)
  );

  const syncDateFormatted = new Date(liveSources.lastSyncedAt).toLocaleDateString(
    'es-ES',
    { day: 'numeric', month: 'long', year: 'numeric' }
  );

  return (
    <div>
      <span className="section-eyebrow">
        <Heart size={15} /> Mapa de Raíces y Audiovisuales
      </span>
      <h2 className="section-heading">Mapa de Europa y Homenaje</h2>
      <p className="section-lead">
        Las rutas geográficas reales de la familia desde Suiza, Alsacia y La
        Mancha hasta Jaén y el Mediterráneo, junto con el vídeo homenaje a la
        abuela, las Bodas de Oro y las presentaciones históricas en directo.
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

      {/* Real Geographic Map of Europe */}
      <section style={{ marginTop: '3rem' }}>
        <div className="card-editorial">
          <span className="section-eyebrow">
            <MapPin size={14} /> Cartografía histórica real (Natural Earth 50m)
          </span>
          <h3 style={{ fontSize: '1.9rem', marginBottom: '0.4rem' }}>
            De Suiza, Alsacia y La Mancha a Jaén y el Mediterráneo
          </h3>
          <p style={{ fontSize: '0.96rem', color: 'var(--ink-secondary)', marginTop: 0 }}>
            Pulsa sobre cada enclave para ver su vínculo con la familia. Toda la
            historia documentada de cada lugar está íntegra en el{' '}
            <button
              onClick={() => onOpenBook('familia-dimanuel')}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'var(--accent-gold)',
                fontWeight: 700,
                textDecoration: 'underline',
                fontSize: 'inherit',
              }}
            >
              Tomo I del Libro Completo
            </button>
            .
          </p>

          <div className="origins-grid" style={{ marginTop: '1.1rem' }}>
            <svg
              viewBox={EUROPE_MAP_VIEWBOX}
              style={{
                width: '100%',
                height: 'auto',
                background: 'linear-gradient(180deg, #e7dfd1 0%, #ded4c3 100%)',
                borderRadius: '10px',
                border: '1px solid var(--border-strong)',
                display: 'block',
              }}
              role="img"
              aria-label="Mapa geográfico de Europa Occidental con las rutas familiares"
            >
              <g stroke="rgba(122, 92, 54, 0.14)" strokeWidth="0.8" strokeDasharray="3 4">
                <line x1="0" y1="130" x2="600" y2="130" />
                <line x1="0" y1="260" x2="600" y2="260" />
                <line x1="0" y1="390" x2="600" y2="390" />
                <line x1="150" y1="0" x2="150" y2="520" />
                <line x1="300" y1="0" x2="300" y2="520" />
                <line x1="450" y1="0" x2="450" y2="520" />
              </g>
              <g>
                {EUROPE_COUNTRIES.map((country) => (
                  <path
                    key={country.id}
                    d={country.d}
                    fill={country.highlight ? '#fdf9f0' : '#efe7d8'}
                    stroke={country.highlight ? '#b89f7d' : '#cbbba3'}
                    strokeWidth={country.highlight ? 1.1 : 0.75}
                    strokeLinejoin="round"
                  />
                ))}
              </g>
              <g
                fontFamily="Cormorant Garamond, Georgia, serif"
                fontStyle="italic"
                fill="#7c6954"
                pointerEvents="none"
              >
                <text x="68" y="210" fontSize="14" opacity="0.7">Océano Atlántico</text>
                <text x="360" y="458" fontSize="14" opacity="0.72">Mar Mediterráneo</text>
              </g>
              <g
                fontFamily="Source Sans 3, sans-serif"
                fontSize="10"
                fontWeight="600"
                letterSpacing="1.8"
                fill="#8a745d"
                pointerEvents="none"
              >
                <text x="128" y="348">ESPAÑA</text>
                <text x="290" y="188">FRANCIA</text>
                <text x="458" y="160">SUIZA</text>
                <text x="515" y="74">ALEMANIA</text>
                <text x="530" y="295">ITALIA</text>
              </g>
              {(() => {
                const p = PROJECTED_COORDS;
                return (
                  <g fill="none" strokeLinecap="round">
                    <path
                      d={`M ${p.lengnau.x} ${p.lengnau.y} Q 345 255 ${p['la-carolina'].x} ${p['la-carolina'].y}`}
                      stroke="#9c6f38"
                      strokeWidth="2.6"
                      strokeDasharray="7 5"
                    />
                    <path
                      d={`M ${p.alsacia.x} ${p.alsacia.y} Q 318 222 ${p['la-carolina'].x} ${p['la-carolina'].y}`}
                      stroke="#c2924e"
                      strokeWidth="2.2"
                      strokeDasharray="5 5"
                    />
                    <path
                      d={`M ${p['la-mancha'].x} ${p['la-mancha'].y} L ${p['la-carolina'].x} ${p['la-carolina'].y}
                          M ${p.jorairatar.x} ${p.jorairatar.y} L ${p['la-carolina'].x} ${p['la-carolina'].y}
                          M ${p['la-carolina'].x} ${p['la-carolina'].y} L ${p.cartagena.x} ${p.cartagena.y}
                          M ${p['la-carolina'].x} ${p['la-carolina'].y} L ${p.madrid.x} ${p.madrid.y}
                          M ${p['la-carolina'].x} ${p['la-carolina'].y} Q 225 412 ${p.valencia.x} ${p.valencia.y} Q 295 368 ${p.barcelona.x} ${p.barcelona.y}`}
                      stroke="#7a3b34"
                      strokeWidth="2.1"
                      strokeDasharray="5 4"
                    />
                  </g>
                );
              })()}
              <g transform="translate(14, 14)" pointerEvents="none">
                <rect x="0" y="0" width="174" height="48" rx="6" fill="rgba(255, 253, 249, 0.9)" stroke="#d3c2aa" strokeWidth="1" />
                <line x1="10" y1="17" x2="32" y2="17" stroke="#9c6f38" strokeWidth="2.4" strokeDasharray="5 3" />
                <text x="38" y="21" fontSize="10.5" fill="#4b3c2f" fontFamily="Source Sans 3, sans-serif">Colonos 1767 (Suiza/Alsacia)</text>
                <line x1="10" y1="35" x2="32" y2="35" stroke="#7a3b34" strokeWidth="2.1" strokeDasharray="4 3" />
                <text x="38" y="39" fontSize="10.5" fill="#4b3c2f" fontFamily="Source Sans 3, sans-serif">Ramas españolas (S. XVI–XX)</text>
              </g>
              {MAP_LOCATIONS.map((loc) => {
                const coords = PROJECTED_COORDS[loc.id] || { x: 300, y: 260 };
                const isSelected = activeLoc.id === loc.id;
                return (
                  <g key={loc.id} onClick={() => setActiveLoc(loc)} style={{ cursor: 'pointer' }}>
                    {isSelected && (
                      <circle cx={coords.x} cy={coords.y} r="15" fill="rgba(122, 59, 52, 0.2)" stroke="rgba(122, 59, 52, 0.45)" strokeWidth="1" />
                    )}
                    <circle
                      cx={coords.x}
                      cy={coords.y}
                      r={isSelected ? 7.5 : 5.5}
                      fill={isSelected ? '#7a3b34' : '#9c6f38'}
                      stroke="#fffdf9"
                      strokeWidth="2"
                    />
                    <title>{`${loc.name} (${loc.region}, ${loc.year})`}</title>
                  </g>
                );
              })}
            </svg>

            <div>
              <div
                style={{
                  background: 'var(--bg-paper)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '8px',
                  padding: '1.2rem 1.3rem',
                  marginBottom: '1rem',
                }}
              >
                <div
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    color: 'var(--accent-gold)',
                  }}
                >
                  {activeLoc.region} · {activeLoc.year}
                </div>
                <h4 style={{ fontSize: '1.45rem', margin: '0.2rem 0 0.45rem' }}>
                  {activeLoc.name}
                </h4>
                <p style={{ margin: 0, fontSize: '0.98rem', color: 'var(--ink-secondary)' }}>
                  {activeLoc.description}
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {MAP_LOCATIONS.map((loc) => (
                  <button
                    key={loc.id}
                    className={`pill-btn ${activeLoc.id === loc.id ? 'active' : ''}`}
                    style={{ fontSize: '0.84rem', padding: '0.35rem 0.75rem' }}
                    onClick={() => setActiveLoc(loc)}
                  >
                    {loc.name.split('·')[0].trim()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Updating Media & Presentations (Bodas de Oro + 3 Google Slides) */}
      <section style={{ marginTop: '3rem' }}>
        <span className="section-eyebrow">
          <Presentation size={15} /> Contenido en directo · Actualización automática
        </span>
        <h3 style={{ fontSize: '2rem', marginBottom: '0.35rem' }}>
          Bodas de Oro y Presentaciones Históricas
        </h3>
        <p className="section-lead" style={{ marginBottom: '1.25rem' }}>
          Presentaciones y vídeos enlazados en directo desde Google: cualquier
          nueva fotografía o diapositiva aparece aquí automáticamente.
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

      {/* External Genealogy Trees */}
      <section style={{ marginTop: '3rem' }}>
        <div className="card-editorial">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <span className="section-eyebrow">
                <RefreshCw size={14} /> Fuentes conectadas
              </span>
              <h3 style={{ fontSize: '1.85rem' }}>
                Árboles en FamilySearch, Geneanet y Fuentes Originales
              </h3>
            </div>
            <span className="sync-badge">
              Última sincronización: {syncDateFormatted}
            </span>
          </div>

          <div className="external-links-grid">
            {EXTERNAL_TREES.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="external-link-card"
              >
                <div>
                  <div className="external-link-title">{item.title}</div>
                  <div className="external-link-sub">{item.subtitle}</div>
                </div>
                <ExternalLink size={16} style={{ flexShrink: 0 }} />
              </a>
            ))}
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
