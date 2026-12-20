export type PhotoCategory = 'Bodas' | 'Bautizos' | 'Comuniones' | 'Retratos y Familia';

export interface PhotoItem {
  id: string;
  title: string;
  originalFilename: string;
  decade: string;
  category: PhotoCategory;
  year: number | null;
  people: string[];
  places: string[];
  orientation: 'landscape' | 'portrait' | 'square';
  width: number;
  height: number;
  src: string;
  thumb: string;
  mediaType?: 'image' | 'video';
}

export interface TimelineMilestone {
  year: string;
  title: string;
  place: string;
  branch: 'Yegler / Suiza' | 'Dimanuel / Jaén' | 'López / Granada' | 'La Mancha' | 'Álbum Familiar';
  summary: string;
  details: string;
}

export interface SurnameStory {
  surname: string;
  evolution: string;
  origin: string;
  meaning: string;
  story: string;
}

export interface AncestorNode {
  id: string;
  name: string;
  relation: string;
  generation: number; // 1 = earliest, 6 = grandchildren
  branch: 'yegler' | 'dimanuel' | 'lopez' | 'union';
  years?: string;
  origin?: string;
  note: string;
  photoQuery?: string;
}

export interface BiographyProfile {
  id: string;
  name: string;
  nickname?: string;
  role: string;
  lifespan: string;
  birth: string;
  death: string;
  profession: string;
  summary: string;
  highlights: string[];
  quote?: string;
  photoPattern: string;
  photoQuery: string;
  sourceUrl: string;
  sourceLabel: string;
}

export interface LiveEmbedItem {
  id: string;
  title: string;
  subtitle: string;
  kind: 'slides' | 'video';
  embedUrl: string;
  externalUrl: string;
}

export interface UserPhotoNote {
  customTitle?: string;
  note?: string;
  author?: string;
  updatedAt?: string;
}

export type UserNoteMap = Record<string, UserPhotoNote>;
