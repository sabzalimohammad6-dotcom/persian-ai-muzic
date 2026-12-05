export type PageId = 'home' | 'search' | 'player' | 'custom-order' | 'checkout' | 'account';
export type Language = 'fa' | 'en';

export interface LyricLine {
  timeSec: number;
  timeFa: string;
  timeEn: string;
  textFa: string;
  textEn: string;
}

export interface Track {
  id: string;
  titleFa: string;
  titleEn: string;
  artistFa: string;
  artistEn: string;
  categoryFa: string;
  categoryEn: string;
  descFa: string;
  descEn: string;
  genreKey: 'سینمایی' | 'الکترونیک' | 'ترنس' | 'بی‌کلام';
  genreLabelFa: string;
  genreLabelEn: string;
  moodFa: 'عاشقانه' | 'حماسی' | 'انرژیک' | 'آرام';
  moodEn: string;
  releaseTagFa: string;
  releaseTagEn: string;
  releaseDateFa: string;
  releaseDateEn: string;
  bpm: number;
  musicalKey: string;
  durationSec: number;
  durationFa: string;
  durationEn: string;
  format: string;
  price: number;
  cover: string;
  carouselCover?: string;
  popular: number;
  synthPreset: 'cinematic' | 'cyberpunk' | 'romantic' | 'trance' | 'ambient' | 'epic';
  lyrics: LyricLine[];
}

export interface CartItem {
  id: string;
  kind: 'custom' | 'track';
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  metaFa: string;
  metaEn: string;
  badgeFa: string;
  badgeEn: string;
  price: number;
  cover: string;
  trackId?: string;
}

export interface PurchasedTrack {
  id: string;
  trackId: string;
  titleFa: string;
  titleEn: string;
  licenseFa: string;
  licenseEn: string;
  formatInfo: string;
  purchaseDateFa: string;
  purchaseDateEn: string;
  licenseCode: string;
  cover: string;
}

export interface CustomOrderRecord {
  id: string;
  orderNumber: string;
  titleFa: string;
  titleEn: string;
  statusFa: string;
  statusEn: string;
  step: 1 | 2 | 3 | 4;
  etaFa: string;
  etaEn: string;
  cover: string;
  isReviewReady: boolean;
}

export interface CreatorProfile {
  id: string;
  nameFa: string;
  nameEn: string;
  tagsFa: string;
  tagsEn: string;
  statsFa: string;
  statsEn: string;
  avatar: string;
}

export interface CategoryCardItem {
  id: string;
  icon: string;
  countFa: string;
  countEn: string;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  accentBorder: string;
  iconColor: string;
  filterGenre?: string;
  filterMood?: string;
  filterQuery?: string;
}
