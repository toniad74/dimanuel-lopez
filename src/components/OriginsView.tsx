import React, { useState } from 'react';
import {
  BookMarked,
  Compass,
  ExternalLink,
  GitBranch,
  Images,
  MapPin,
  RefreshCw,
  ScrollText,
} from 'lucide-react';
import type { BookId } from './BookReaderView';
import {
  ANCESTOR_TREE,
  EXTERNAL_TREES,
  MAP_LOCATIONS,
  SURNAME_STORIES,
  TIMELINE_MILESTONES,
} from '../data/familyHistory';
import {
  EUROPE_COUNTRIES,
  EUROPE_MAP_VIEWBOX,
  PROJECTED_COORDS,
} from '../data/europeMapPaths';
import liveSources from '../data/liveSources.json';

interface OriginsViewProps {
  onJumpToPhotos: (query: string) => void;
  onOpenBook: (bookId: BookId) => void;
}

const GEN_LABELS: Record<number, string> = {
  1: 'Siglos XVI–XVIII · Raíces más antiguas y Colonos de 1767',
  2: 'Siglo XIX · Trastatarabuelos y Tatarabuelos',
  3: 'Bisabuelos · Las parejas de 1923',
  4: 'Abuelos · Juan Dimanuel Yegles y María López Álvarez (1947)',
  5: 'Generación de Hijos · Padres y Tíos (Dimanuel López)',
  6: 'Generación de Nietos y Sobrinos',
};

export const OriginsView: React.FC<OriginsViewProps> = ({
  onJumpToPhotos,
  onOpenBook,
}) => {
  const [activeLoc, setActiveLoc] = useState(MAP_LOCATIONS[3]); // La Carolina default
  const generations = [1, 2, 3, 4, 5, 6];

  const syncDateFormatted = new Date(liveSources.lastSyncedAt).toLocaleDateString(
    'es-ES',
    { day: 'numeric', month: 'long', year: 'numeric' }
  );

  return (
    <div>
      <span className="section-eyebrow">
        <Compass size={15} /> Historia y Genealogía · Siglo XVI – Actualidad
      </span>
      <h2 className="section-heading">Nuestros Orígenes y Árbol Familiar</h2>
      <p className="section-lead">
        Más de <strong>{liveSources.stats.surnames} apellidos</strong> y{' '}
        <strong>{liveSources.stats.people} antepasados</strong> documentados a
        lo largo de hasta <strong>{liveSources.stats.generations} generaciones</strong>{' '}
        por José Dimanuel López en archivos históricos, FamilySearch y Geneanet.
      </p>

      <div style={{ marginTop: '1.1rem' }}>
        <button
          className="btn-primary"
          onClick={() => onOpenBook('familia-dimanuel')}
        >
          <BookMarked size={17} /> Leer la investigación íntegra en el Tomo I (51.500+ palabras)
        </button>
      </div>

      {/* Roots Map + Historical Timeline */}
      <div className="origins-grid">
        {/* Timeline */}
        <div className="card-editorial">
          <span className="section-eyebrow">
            <ScrollText size={14} /> Cronología familiar
          </span>
          <h3 style={{ fontSize: '1.75rem', marginBottom: '1.25rem' }}>
            Cinco siglos de historia familiar
          </h3>

          <div className="timeline-list">
            {TIMELINE_MILESTONES.map((m) => (
              <div key={m.year + m.title} className="timeline-item">
                <span className="timeline-dot" />
                <div className="timeline-year">{m.year}</div>
                <h4>{m.title}</h4>
                <div className="timeline-place">
                  <MapPin size={13} style={{ verticalAlign: '-2px' }} /> {m.place}
                </div>
                <p style={{ margin: '0 0 0.35rem', fontWeight: 500 }}>
                  {m.summary}
                </p>
                <p style={{ margin: 0, fontSize: '0.93rem', color: 'var(--ink-secondary)' }}>
                  {m.details}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Stylized Map of Routes */}
        <div className="card-editorial" style={{ position: 'sticky', top: '90px' }}>
          <span className="section-eyebrow">
            <MapPin size={14} /> Mapa de rutas familiares
          </span>
          <h3 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>
            De Suiza, Alsacia y La Mancha a Jaén y el Mediterráneo
          </h3>
          <p style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)', marginTop: 0 }}>
            Pulsa sobre cada punto para descubrir el vínculo histórico con la familia.
          </p>

          <svg
            viewBox={EUROPE_MAP_VIEWBOX}
            style={{
              width: '100%',
              height: 'auto',
              background: 'linear-gradient(180deg, #e7dfd1 0%, #ded4c3 100%)',
              borderRadius: '10px',
              border: '1px solid var(--border-strong)',
              marginBottom: '1rem',
              display: 'block',
            }}
            role="img"
            aria-label="Mapa geográfico de Europa Occidental con las rutas familiares desde Suiza, Alsacia y La Mancha hasta Jaén, Granada y el Mediterráneo"
          >
            {/* Vintage cartographic graticule */}
            <g stroke="rgba(122, 92, 54, 0.14)" strokeWidth="0.8" strokeDasharray="3 4">
              <line x1="0" y1="130" x2="600" y2="130" />
              <line x1="0" y1="260" x2="600" y2="260" />
              <line x1="0" y1="390" x2="600" y2="390" />
              <line x1="150" y1="0" x2="150" y2="520" />
              <line x1="300" y1="0" x2="300" y2="520" />
              <line x1="450" y1="0" x2="450" y2="520" />
            </g>

            {/* Real Natural Earth 50m Western Europe country polygons */}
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

            {/* Cartographic sea & country labels */}
            <g
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontStyle="italic"
              fill="#7c6954"
              pointerEvents="none"
            >
              <text x="68" y="210" fontSize="14" opacity="0.7">
                Océano Atlántico
              </text>
              <text x="360" y="458" fontSize="14" opacity="0.72">
                Mar Mediterráneo
              </text>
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

            {/* Historical migration routes */}
            {(() => {
              const p = PROJECTED_COORDS;
              return (
                <g fill="none" strokeLinecap="round">
                  {/* 1767 Swiss colonization route: Lengnau -> La Carolina */}
                  <path
                    d={`M ${p.lengnau.x} ${p.lengnau.y} Q 345 255 ${p['la-carolina'].x} ${p['la-carolina'].y}`}
                    stroke="#9c6f38"
                    strokeWidth="2.6"
                    strokeDasharray="7 5"
                  />
                  {/* 1767 Alsatian colonization route: Oberlauterbach/Stundwiller -> La Carolina */}
                  <path
                    d={`M ${p.alsacia.x} ${p.alsacia.y} Q 318 222 ${p['la-carolina'].x} ${p['la-carolina'].y}`}
                    stroke="#c2924e"
                    strokeWidth="2.2"
                    strokeDasharray="5 5"
                  />
                  {/* Spanish family routes (La Mancha, Jorairátar, Cartagena, Madrid, Valencia, Barcelona) */}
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

            {/* Legend box */}
            <g transform="translate(14, 14)" pointerEvents="none">
              <rect
                x="0"
                y="0"
                width="174"
                height="48"
                rx="6"
                fill="rgba(255, 253, 249, 0.9)"
                stroke="#d3c2aa"
                strokeWidth="1"
              />
              <line x1="10" y1="17" x2="32" y2="17" stroke="#9c6f38" strokeWidth="2.4" strokeDasharray="5 3" />
              <text x="38" y="21" fontSize="10.5" fill="#4b3c2f" fontFamily="Source Sans 3, sans-serif">
                Colonos 1767 (Suiza/Alsacia)
              </text>
              <line x1="10" y1="35" x2="32" y2="35" stroke="#7a3b34" strokeWidth="2.1" strokeDasharray="4 3" />
              <text x="38" y="39" fontSize="10.5" fill="#4b3c2f" fontFamily="Source Sans 3, sans-serif">
                Ramas españolas (S. XVI–XX)
              </text>
            </g>

            {/* Interactive location pins positioned at exact GPS coordinates */}
            {MAP_LOCATIONS.map((loc) => {
              const coords = PROJECTED_COORDS[loc.id] || { x: 300, y: 260 };
              const isSelected = activeLoc.id === loc.id;
              return (
                <g
                  key={loc.id}
                  onClick={() => setActiveLoc(loc)}
                  style={{ cursor: 'pointer' }}
                >
                  {isSelected && (
                    <circle
                      cx={coords.x}
                      cy={coords.y}
                      r="15"
                      fill="rgba(122, 59, 52, 0.2)"
                      stroke="rgba(122, 59, 52, 0.45)"
                      strokeWidth="1"
                    />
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

          {/* Selected Location Detail */}
          <div
            style={{
              background: 'var(--bg-paper)',
              border: '1px solid var(--border-strong)',
              borderRadius: '8px',
              padding: '1rem 1.15rem',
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
            <h4 style={{ fontSize: '1.35rem', margin: '0.15rem 0 0.35rem' }}>
              {activeLoc.name}
            </h4>
            <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--ink-secondary)' }}>
              {activeLoc.description}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.4rem',
              marginTop: '0.9rem',
            }}
          >
            {MAP_LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                className={`pill-btn ${activeLoc.id === loc.id ? 'active' : ''}`}
                style={{ fontSize: '0.8rem', padding: '0.3rem 0.65rem' }}
                onClick={() => setActiveLoc(loc)}
              >
                {loc.name.split('·')[0].trim()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Surname Curiosities */}
      <section style={{ marginTop: '3rem' }}>
        <span className="section-eyebrow">Etimología y curiosidades</span>
        <h3 style={{ fontSize: '2.1rem' }}>La historia detrás de nuestros apellidos</h3>
        <div className="surname-grid">
          {SURNAME_STORIES.map((s) => (
            <article key={s.surname} className="surname-card">
              <h4>{s.surname}</h4>
              <div className="surname-evo">{s.evolution}</div>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-muted)', margin: '0 0 0.5rem' }}>
                <strong>Origen:</strong> {s.origin}
              </p>
              <p style={{ fontSize: '0.93rem', fontWeight: 600, margin: '0 0 0.45rem' }}>
                {s.meaning}
              </p>
              <p style={{ fontSize: '0.92rem', color: 'var(--ink-secondary)', margin: 0 }}>
                {s.story}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive Generational Family Tree */}
      <section style={{ marginTop: '3rem' }}>
        <span className="section-eyebrow">
          <GitBranch size={15} /> Linaje conectado al archivo
        </span>
        <h3 style={{ fontSize: '2.1rem' }}>Árbol Genealógico Interactivo</h3>
        <p className="section-lead">
          Desde las raíces del siglo XVI y los colonos de 1767 hasta las
          generaciones actuales. En los familiares con fotografías conservadas
          puedes saltar directamente a sus retratos.
        </p>

        <div className="tree-generations">
          {generations.map((gen) => {
            const nodes = ANCESTOR_TREE.filter((n) => n.generation === gen);
            return (
              <div key={gen} className="tree-gen-row">
                <div className="tree-gen-label">{GEN_LABELS[gen]}</div>
                <div className="tree-nodes-grid">
                  {nodes.map((node) => (
                    <div
                      key={node.id}
                      className={`ancestor-card branch-${node.branch}`}
                    >
                      <div className="ancestor-rel">{node.relation}</div>
                      <h4>{node.name}</h4>
                      {(node.years || node.origin) && (
                        <div style={{ fontSize: '0.83rem', color: 'var(--ink-muted)' }}>
                          {[node.years, node.origin].filter(Boolean).join(' · ')}
                        </div>
                      )}
                      <p className="ancestor-note">{node.note}</p>
                      {node.photoQuery && (
                        <div style={{ marginTop: '0.6rem' }}>
                          <button
                            className="pill-btn"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              fontSize: '0.82rem',
                            }}
                            onClick={() => onJumpToPhotos(node.photoQuery!)}
                          >
                            <Images size={14} /> Ver fotos en el álbum
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* External Trees & Live Synced Sources */}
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
                <RefreshCw size={14} /> Fuentes genealógicas vivas
              </span>
              <h3 style={{ fontSize: '1.85rem' }}>
                Árboles completos y sitios conectados
              </h3>
            </div>
            <span className="sync-badge">
              Última sincronización: {syncDateFormatted}
            </span>
          </div>

          <p style={{ color: 'var(--ink-secondary)', marginTop: 0 }}>
            Este álbum se mantiene conectado con los sitios genealógicos de José
            Dimanuel López, FamilySearch y Geneanet para seguir creciendo a
            medida que se incorporan nuevas actas e historias.
          </p>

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
    </div>
  );
};
