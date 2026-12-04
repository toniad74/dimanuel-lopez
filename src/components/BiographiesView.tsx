import React from 'react';
import { BookMarked, Calendar, ExternalLink, Heart, Images, MapPin, Sparkles } from 'lucide-react';
import type { PhotoItem } from '../types';
import type { BookId } from './BookReaderView';
import { BIOGRAPHIES } from '../data/familyHistory';

interface BiographiesViewProps {
  photos: PhotoItem[];
  onJumpToPhotos: (query: string) => void;
  onOpenPhoto: (photo: PhotoItem, list: PhotoItem[]) => void;
  onOpenBook: (bookId: BookId) => void;
}

const BIO_TO_BOOK: Record<string, BookId> = {
  'juan-dimanuel': 'juan-dimanuel',
  'maria-lopez': 'maria-lopez',
  'elvira-yegles': 'las-abuelas',
  mamaloles: 'las-abuelas',
};

export const BiographiesView: React.FC<BiographiesViewProps> = ({
  photos,
  onJumpToPhotos,
  onOpenPhoto,
  onOpenBook,
}) => {
  return (
    <div>
      <span className="section-eyebrow">
        <Heart size={15} /> Semblanzas Familiares
      </span>
      <h2 className="section-heading">Los Abuelos y Las Abuelas</h2>
      <p className="section-lead">
        Historias de vida, esfuerzo, cocina, ternura y memoria de los cuatro
        pilares de la familia Dimanuel · López, basadas en la investigación y
        recuerdos recopilados por José Dimanuel López.
      </p>

      <div className="bio-list">
        {BIOGRAPHIES.map((bio) => {
          const regex = new RegExp(bio.photoPattern, 'i');
          const portrait =
            photos.find((p) => regex.test(p.originalFilename)) || null;

          return (
            <article key={bio.id} className="bio-card">
              <div className="bio-media-col">
                {portrait ? (
                  <div
                    className="bio-portrait-frame"
                    onClick={() => onOpenPhoto(portrait, [portrait])}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') onOpenPhoto(portrait, [portrait]);
                    }}
                  >
                    <img src={portrait.thumb} alt={bio.name} loading="lazy" />
                    <div className="collage-caption">
                      {portrait.title} · Clic para ampliar
                    </div>
                  </div>
                ) : (
                  <div className="bio-portrait-placeholder">{bio.name[0]}</div>
                )}

                {bio.quote && (
                  <blockquote className="bio-quote">{bio.quote}</blockquote>
                )}
              </div>

              <div className="bio-content-col">
                <div className="bio-role">{bio.role}</div>
                <h3 className="bio-name">
                  {bio.name}{' '}
                  {bio.nickname && (
                    <span style={{ color: 'var(--accent-gold)', fontStyle: 'italic' }}>
                      {bio.nickname}
                    </span>
                  )}
                </h3>

                <div className="bio-meta-grid">
                  <div>
                    <Calendar size={14} /> <strong>Vida:</strong> {bio.lifespan}
                  </div>
                  <div>
                    <MapPin size={14} /> <strong>Nacimiento:</strong> {bio.birth}
                  </div>
                  <div>
                    <MapPin size={14} /> <strong>Fallecimiento:</strong> {bio.death}
                  </div>
                  <div>
                    <Sparkles size={14} /> <strong>Oficio:</strong> {bio.profession}
                  </div>
                </div>

                <p className="bio-summary">{bio.summary}</p>

                <ul className="bio-highlights">
                  {bio.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>

                <div className="bio-actions">
                  <button
                    className="btn-primary"
                    onClick={() => onOpenBook(BIO_TO_BOOK[bio.id] || 'familia-dimanuel')}
                  >
                    <BookMarked size={16} /> Leer relato completo en el Libro
                  </button>
                  <button
                    className="btn-secondary"
                    onClick={() => onJumpToPhotos(bio.photoQuery)}
                  >
                    <Images size={16} /> Ver fotos en el álbum
                  </button>
                  <a
                    href={bio.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                    style={{ textDecoration: 'none' }}
                  >
                    Fuente original <ExternalLink size={15} />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
