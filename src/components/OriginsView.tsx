import React, { useState } from 'react';
import {
  Compass,
  ExternalLink,
  GitBranch,
  Images,
  MapPin,
  RefreshCw,
  ScrollText,
} from 'lucide-react';
import {
  ANCESTOR_TREE,
  EXTERNAL_TREES,
  MAP_LOCATIONS,
  SURNAME_STORIES,
  TIMELINE_MILESTONES,
} from '../data/familyHistory';
import liveSources from '../data/liveSources.json';

interface OriginsViewProps {
  onJumpToPhotos: (query: string) => void;
}

const GEN_LABELS: Record<number, string> = {
  1: 'Siglos XVI–XVIII · Raíces más antiguas y Colonos de 1767',
  2: 'Siglo XIX · Trastatarabuelos y Tatarabuelos',
  3: 'Bisabuelos · Las parejas de 1923',
  4: 'Abuelos · Juan Dimanuel Yegles y María López Álvarez (1947)',
  5: 'Generación de Hijos · Padres y Tíos (Dimanuel López)',
  6: 'Generación de Nietos y Sobrinos',
};

export const OriginsView: React.FC<OriginsViewProps> = ({ onJumpToPhotos }) => {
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
            viewBox="0 0 100 100"
            style={{
              width: '100%',
              height: 'auto',
              background: 'linear-gradient(180deg, #f4ece0 0%, #ebe0ce 100%)',
              borderRadius: '10px',
              border: '1px solid var(--border-strong)',
              marginBottom: '1rem',
            }}
            role="img"
            aria-label="Mapa estilizado de las rutas familiares desde Suiza, Alsacia y La Mancha hasta Jaén, Granada y el Mediterráneo"
          >
            <g stroke="rgba(156,111,56,0.14)" strokeWidth="0.3">
              <line x1="0" y1="25" x2="100" y2="25" />
              <line x1="0" y1="50" x2="100" y2="50" />
              <line x1="0" y1="75" x2="100" y2="75" />
              <line x1="25" y1="0" x2="25" y2="100" />
              <line x1="50" y1="0" x2="50" y2="100" />
              <line x1="75" y1="0" x2="75" y2="100" />
            </g>

            {/* Stylized silhouette of Iberian Peninsula + France/Alps */}
            <path
              d="M 16 56 L 44 52 L 56 54 L 54 64 L 47 73 L 45 81 L 34 86 L 20 84 L 16 74 Z"
              fill="#fffaf0"
              stroke="#cbb79b"
              strokeWidth="0.8"
            />
            <path
              d="M 44 52 L 42 36 L 52 16 L 68 14 L 77 24 L 74 36 L 62 46 L 56 54 Z"
              fill="#fcf6ea"
              stroke="#cbb79b"
              strokeWidth="0.8"
            />

            {/* Migration paths */}
            <path
              d="M 69 26 Q 50 44 34 74"
              fill="none"
              stroke="#9c6f38"
              strokeWidth="0.9"
              strokeDasharray="2 1.5"
            />
            <path
              d="M 63 20 Q 48 42 34 74"
              fill="none"
              stroke="#b88b4a"
              strokeWidth="0.7"
              strokeDasharray="1.5 1.5"
            />
            <path
              d="M 36 66 L 34 74 M 37 83 L 34 74 M 34 74 L 45 79 M 34 74 L 34 59 M 34 74 Q 44 70 46 68 L 53 57"
              fill="none"
              stroke="#7a3b34"
              strokeWidth="0.75"
              strokeDasharray="1.5 1.2"
            />

            <text x="69" y="12" fontSize="3.2" fill="#847262" textAnchor="middle" fontStyle="italic">
              Suiza / Alsacia
            </text>
            <text x="25" y="66" fontSize="3.2" fill="#847262" textAnchor="middle" fontStyle="italic">
              España
            </text>

            {MAP_LOCATIONS.map((loc) => {
              const isSelected = activeLoc.id === loc.id;
              return (
                <g
                  key={loc.id}
                  onClick={() => setActiveLoc(loc)}
                  style={{ cursor: 'pointer' }}
                >
                  {isSelected && (
                    <circle
                      cx={loc.x}
                      cy={loc.y}
                      r="4.2"
                      fill="rgba(156,111,56,0.22)"
                    />
                  )}
                  <circle
                    cx={loc.x}
                    cy={loc.y}
                    r={isSelected ? '2.4' : '1.7'}
                    fill={isSelected ? '#7a3b34' : '#9c6f38'}
                    stroke="#fffdf9"
                    strokeWidth="0.6"
                  />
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
