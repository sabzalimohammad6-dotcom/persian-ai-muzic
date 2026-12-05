import { FormEvent, useEffect, useState } from 'react';
import {
  CATEGORIES,
  CREATORS,
  CUSTOM_3D_MIC_IMAGE,
  TRACKS,
  formatTime,
  formatToman,
} from '../data/catalog';
import { Language, PageId, Track } from '../types';
import { CoverImage } from '../components/CoverImage';
import { HeroWaveStage } from '../components/HeroWaveStage';

interface HomePageProps {
  lang: Language;
  navigate: (page: PageId, hash?: string) => void;
  currentTrack: Track;
  currentTrackIndex: number;
  isPlaying: boolean;
  elapsedSec: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  favorites: string[];
  followedCreators: string[];
  onPlayTrack: (index: number) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (ratio: number) => void;
  onSetVolume: (vol: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleFavorite: (trackId: string) => void;
  onToggleFollowCreator: (creatorId: string) => void;
  onAddTrackToCart: (track: Track) => void;
  onOpenCategoryFilter: (opts: { genre?: string; mood?: string; query?: string }) => void;
}

export function HomePage({
  lang,
  navigate,
  currentTrack,
  currentTrackIndex,
  isPlaying,
  elapsedSec,
  volume,
  shuffle,
  repeat,
  favorites,
  followedCreators,
  onPlayTrack,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onSetVolume,
  onToggleShuffle,
  onToggleRepeat,
  onToggleFavorite,
  onToggleFollowCreator,
  onAddTrackToCart,
  onOpenCategoryFilter,
}: HomePageProps) {
  const isEn = lang === 'en';
  const carouselTracks = TRACKS.slice(0, 5);
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [releaseFilter, setReleaseFilter] = useState<string>('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [showQueuePopover, setShowQueuePopover] = useState(false);

  // Custom desktop play cursor state
  const [cursorVisible, setCursorVisible] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [hoveredTrackIdx, setHoveredTrackIdx] = useState<number | null>(null);

  useEffect(() => {
    const hideCursor = () => setCursorVisible(false);
    window.addEventListener('scroll', hideCursor, { passive: true });
    return () => window.removeEventListener('scroll', hideCursor);
  }, []);

  const activeAlbum = carouselTracks[activeCarouselIndex];
  const isCurrentFav = favorites.includes(currentTrack.id);
  const progressPct = Math.min(
    100,
    Math.max(4, Math.round((elapsedSec / Math.max(1, currentTrack.durationSec)) * 100))
  );

  const newReleaseTracks = [TRACKS[1], TRACKS[2], TRACKS[4]];
  const visibleNewReleases =
    releaseFilter === 'all'
      ? newReleaseTracks
      : newReleaseTracks.filter((t) => t.releaseTagFa === releaseFilter);

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const cursorIcon =
    hoveredTrackIdx !== null && currentTrackIndex === hoveredTrackIdx && isPlaying
      ? 'pause'
      : 'play_arrow';

  return (
    <>
      {/* Custom Play Cursor (Desktop) */}
      <div
        id="custom-play-cursor"
        className={cursorVisible ? 'is-visible' : ''}
        style={{ left: `${cursorPos.x}px`, top: `${cursorPos.y}px` }}
        aria-hidden="true"
      >
        <span
          className="material-symbols-outlined text-on-primary text-headline-md"
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {cursorIcon}
        </span>
      </div>

      {/* B. Hero Section — Immersive 3D Music World */}
      <section id="hero" className="relative overflow-hidden border-b border-outline">
        <div className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg z-10">
            <div className="inline-flex self-start">
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-1.5 rounded-full glass-box border border-cyan-accent/40 text-cyan-accent font-label text-label-sm backdrop-blur-md">
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  auto_awesome
                </span>
                <span>
                  {isEn
                    ? 'First 3D AI Music Marketplace'
                    : 'اولین مارکت‌پلیس سه‌بعدی موسیقی هوش مصنوعی'}
                </span>
              </span>
            </div>

            <h1 className="font-display text-display-lg text-on-surface text-balance">
              {isEn
                ? 'A World of Music, Beyond Imagination'
                : 'دنیایی از موسیقی، فراتر از مرزهای تصور'}
            </h1>

            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
              {isEn
                ? 'Welcome to AI-crafted soundscapes; unique studio tracks shaped for every emotion, every moment, and every story.'
                : 'به دنیای موسیقی‌های ساخته‌شده با هوش مصنوعی خوش آمدید؛ موسیقی‌های منحصربه‌فرد برای هر احساس، هر لحظه و هر داستان.'}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
              <button
                type="button"
                onClick={() => scrollToSection('carousel')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg transition-transform duration-state-change ease-state-change hover:bg-primary-accent hover:text-on-primary-accent hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  explore
                </span>
                <span>{isEn ? 'Explore Music World' : 'کشف دنیای موسیقی'}</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('custom-order')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full glass-box border border-outline text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:border-soft-violet hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent backdrop-blur-md whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  mic
                </span>
                <span>{isEn ? 'Order Custom Music' : 'سفارش موسیقی اختصاصی'}</span>
              </button>
            </div>

            {/* Studio Stats */}
            <div className="grid grid-cols-3 gap-gutter-lg pt-gutter-lg border-t border-outline-variant">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {isEn ? '4,800+' : '۴,۸۰۰+'}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {isEn ? 'Original AI Tracks' : 'قطعه اورجینال AI'}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-cyan-accent tabular-nums">
                  {isEn ? '180+' : '۱۸۰+'}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {isEn ? 'Creators & Composers' : 'خالق و آهنگساز'}
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-md text-soft-violet tabular-nums">
                  {isEn ? '100%' : '۱۰۰٪'}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {isEn ? 'Safe Commercial License' : 'مجوز تجاری امن'}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <HeroWaveStage isPlaying={isPlaying} isEn={isEn} />
          </div>
        </div>
      </section>

      {/* C. Featured 3D Music Carousel */}
      <section
        id="carousel"
        className="py-section bg-transparent border-b border-outline overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-10">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-cyan-accent">
                {isEn ? '3D Album Showcase' : 'نمایشگاه سه‌بعدی آلبوم‌ها'}
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                {isEn ? 'Featured AI Albums' : 'آلبوم‌های برگزیده هوش مصنوعی'}
              </h2>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                id="carousel-prev"
                onClick={() =>
                  setActiveCarouselIndex(
                    (prev) => (prev - 1 + carouselTracks.length) % carouselTracks.length
                  )
                }
                aria-label={isEn ? 'Previous album' : 'آلبوم قبلی'}
                className="w-11 h-11 rounded-full glass-box border border-outline text-on-surface flex items-center justify-center hover:border-cyan-accent transition-colors backdrop-blur-md"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  {isEn ? 'arrow_back' : 'arrow_forward'}
                </span>
              </button>
              <button
                type="button"
                id="carousel-next"
                onClick={() =>
                  setActiveCarouselIndex((prev) => (prev + 1) % carouselTracks.length)
                }
                aria-label={isEn ? 'Next album' : 'آلبوم بعدی'}
                className="w-11 h-11 rounded-full glass-box border border-outline text-on-surface flex items-center justify-center hover:border-cyan-accent transition-colors backdrop-blur-md"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  {isEn ? 'arrow_forward' : 'arrow_back'}
                </span>
              </button>
            </div>
          </div>

          <div className="carousel-stage relative h-[430px] flex items-center justify-center">
            <div
              id="carousel-track"
              className="relative w-full h-full flex items-center justify-center"
            >
              {carouselTracks.map((item, idx) => {
                const offset = idx - activeCarouselIndex;
                const absOffset = Math.abs(offset);
                const translateX = offset * (isEn ? 210 : -210);
                const translateZ = absOffset * -140;
                const rotateY = offset * (isEn ? -18 : 18);
                const scale = Math.max(0.72, 1 - absOffset * 0.14);
                const opacity = absOffset > 2 ? 0 : Math.max(0.35, 1 - absOffset * 0.28);

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={isEn ? item.titleEn : item.titleFa}
                    onClick={() => setActiveCarouselIndex(idx)}
                    className={`carousel-card absolute w-64 h-64 md:w-72 md:h-72 rounded-xl overflow-hidden border bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent ${
                      idx === activeCarouselIndex ? 'border-cyan-accent' : 'border-outline'
                    }`}
                    style={{
                      transform: `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                      opacity,
                      zIndex: 20 - absOffset,
                    }}
                  >
                    <CoverImage
                      src={item.carouselCover || item.cover}
                      alt={isEn ? item.titleEn : item.titleFa}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Album Info Bar */}
          <div
            id="carousel-active-info"
            className="mt-8 max-w-3xl mx-auto rounded-xl glass-box border border-outline p-gutter-lg flex flex-col md:flex-row items-center justify-between gap-gutter-lg backdrop-blur-md"
          >
            <div className="flex flex-col gap-gutter-xs text-center md:text-start">
              <div className="flex items-center justify-center md:justify-start gap-gutter-sm">
                <span className="px-3 py-1 rounded-full bg-surface-container-high text-cyan-accent font-label text-label-sm">
                  {isEn ? activeAlbum.categoryEn : activeAlbum.categoryFa}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">
                  {isEn ? activeAlbum.artistEn : activeAlbum.artistFa}
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-on-surface">
                {isEn ? activeAlbum.titleEn : activeAlbum.titleFa}
              </h3>
              <p className="font-body text-body-md text-on-surface-variant">
                {isEn ? activeAlbum.descEn : activeAlbum.descFa}
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => onPlayTrack(activeCarouselIndex)}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-3 rounded-full bg-surface-container-high border border-outline text-on-surface font-label text-label-lg hover:border-cyan-accent transition-colors whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {currentTrackIndex === activeCarouselIndex && isPlaying ? 'pause' : 'play_arrow'}
                </span>
                <span>
                  {currentTrackIndex === activeCarouselIndex && isPlaying
                    ? isEn
                      ? 'Pause'
                      : 'توقف'
                    : isEn
                      ? 'Preview'
                      : 'پیش‌نمایش'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onAddTrackToCart(activeAlbum)}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-accent hover:text-on-primary-accent transition-colors whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  shopping_bag
                </span>
                <span>{isEn ? 'Buy Album' : 'خرید آلبوم'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* D. 3D Spatial Music Player */}
      <section
        id="spatial-player-section"
        aria-label={isEn ? '3D Spatial Music Player' : 'پخش‌کننده سه‌بعدی موسیقی'}
        className="py-10 bg-transparent border-b border-outline"
      >
        <div className="max-w-7xl mx-auto px-page-margin">
          <aside
            id="global-player"
            aria-label={isEn ? 'Global 3D Music Player' : 'پخش‌کننده سه‌بعدی سراسری موسیقی'}
            className={`player-3d-stage relative z-20 ${isPlaying ? 'is-playing' : ''}`}
          >
            <div className="player-3d-deck max-w-5xl mx-auto rounded-xl glass-box border border-outline px-gutter-lg py-4 flex flex-wrap md:flex-nowrap items-center justify-between gap-gutter-lg">
              {/* 3D Album Cover + Vinyl + Track Info */}
              <div className="flex items-center gap-gutter-md min-w-0">
                <div className="relative flex items-center shrink-0">
                  <div
                    className="vinyl-3d-disc absolute -left-4 w-14 h-14 rounded-full bg-surface border border-outline flex items-center justify-center shadow-lg"
                    aria-hidden="true"
                  >
                    <div className="w-5 h-5 rounded-full bg-primary/80 border border-cyan-accent flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-surface" />
                    </div>
                  </div>
                  <div className="player-3d-cover-wrap relative z-10 w-16 h-16 -mt-5 rounded-lg overflow-hidden border border-cyan-accent/60 bg-surface-container-high shrink-0">
                    <CoverImage
                      src={currentTrack.cover}
                      alt={isEn ? currentTrack.titleEn : currentTrack.titleFa}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="flex flex-col min-w-0 pe-gutter-xs">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-title text-title-md text-on-surface truncate">
                      {isEn ? currentTrack.titleEn : currentTrack.titleFa}
                    </span>
                    <div
                      className="flex items-end gap-0.5 h-5 px-2 py-0.5 rounded-full bg-surface/70 border border-outline shrink-0"
                      aria-hidden="true"
                    >
                      {[0, 110, 220, 90, 310, 160, 260, 70, 190, 340].map((delay, i) => (
                        <span
                          key={i}
                          className={`eq-bar w-1 rounded-full ${
                            i % 3 === 0
                              ? 'h-3 bg-cyan-accent'
                              : i % 3 === 1
                                ? 'h-4 bg-primary-accent'
                                : 'h-2.5 bg-soft-violet'
                          }`}
                          style={{ animationDelay: `${delay}ms` }}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-on-surface-variant truncate">
                    {isEn
                      ? `${currentTrack.artistEn} · 3D Spatial Preview`
                      : `${currentTrack.artistFa} · پیش‌نمایش سه‌بعدی`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(currentTrack.id)}
                  aria-label={isEn ? 'Toggle favorite' : 'افزودن به علاقه‌مندی‌ها'}
                  className={`transition-colors shrink-0 hidden sm:inline-flex ${
                    isCurrentFav
                      ? 'text-primary-accent'
                      : 'text-on-surface-variant hover:text-primary-accent'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {isCurrentFav ? 'favorite' : 'favorite_border'}
                  </span>
                </button>
              </div>

              {/* Transport & Progress Rail */}
              <div className="flex-1 max-w-md flex flex-col items-center gap-gutter-xs">
                <div className="flex items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={onToggleShuffle}
                    aria-label={isEn ? 'Shuffle' : 'پخش تصادفی'}
                    className={`hidden sm:inline-flex transition-colors ${
                      shuffle ? 'text-cyan-accent' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      shuffle
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onPrevTrack}
                    aria-label={isEn ? 'Previous track' : 'قطعه قبلی'}
                    className="w-9 h-9 rounded-full bg-surface-container-high border border-outline text-on-surface flex items-center justify-center hover:border-cyan-accent hover:text-cyan-accent transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {isEn ? 'skip_previous' : 'skip_next'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    aria-label={isEn ? 'Play or pause' : 'پخش یا توقف'}
                    className="w-11 h-11 rounded-full bg-primary text-on-primary border border-soft-violet/40 flex items-center justify-center hover:bg-primary-accent hover:text-on-primary-accent hover:scale-105 transition-transform duration-state-change"
                  >
                    <span
                      className="material-symbols-outlined text-headline-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {isPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onNextTrack}
                    aria-label={isEn ? 'Next track' : 'قطعه بعدی'}
                    className="w-9 h-9 rounded-full bg-surface-container-high border border-outline text-on-surface flex items-center justify-center hover:border-cyan-accent hover:text-cyan-accent transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {isEn ? 'skip_next' : 'skip_previous'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleRepeat}
                    aria-label={isEn ? 'Repeat' : 'تکرار'}
                    className={`hidden sm:inline-flex transition-colors ${
                      repeat ? 'text-soft-violet' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      repeat
                    </span>
                  </button>
                </div>

                <div className="w-full flex items-center gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {formatTime(elapsedSec, lang)}
                  </span>
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label={isEn ? 'Playback progress' : 'پیشرفت پخش'}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPct}
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const raw = isEn
                        ? (e.clientX - rect.left) / rect.width
                        : (rect.right - e.clientX) / rect.width;
                      onSeek(Math.max(0, Math.min(1, raw)));
                    }}
                    className="flex-1 h-1.5 rounded-full bg-surface-container-high overflow-hidden cursor-pointer"
                  >
                    <div
                      className="h-full rounded-full bg-cyan-accent transition-all duration-state-change"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {isEn ? currentTrack.durationEn : currentTrack.durationFa}
                  </span>
                </div>
              </div>

              {/* Volume, Queue & Expand */}
              <div className="hidden md:flex items-center gap-gutter-md shrink-0 relative">
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => onSetVolume(volume > 0 ? 0 : 0.75)}
                    aria-label={isEn ? 'Toggle mute' : 'قطع/وصل صدا'}
                    className="text-on-surface-variant hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {volume === 0 ? 'volume_off' : 'volume_up'}
                    </span>
                  </button>
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label={isEn ? 'Volume' : 'میزان صدا'}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(volume * 100)}
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const raw = isEn
                        ? (e.clientX - rect.left) / rect.width
                        : (rect.right - e.clientX) / rect.width;
                      onSetVolume(Math.max(0, Math.min(1, raw)));
                    }}
                    className="w-16 h-1.5 rounded-full bg-surface-container-high overflow-hidden cursor-pointer"
                  >
                    <div
                      className="h-full rounded-full bg-soft-violet"
                      style={{ width: `${Math.round(volume * 100)}%` }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQueuePopover((v) => !v)}
                  aria-label={isEn ? 'Playback queue' : 'صف پخش'}
                  className={`w-9 h-9 rounded-full bg-surface-container-high border text-on-surface-variant hover:text-on-surface hover:border-primary-accent flex items-center justify-center transition-colors ${
                    showQueuePopover ? 'border-cyan-accent text-cyan-accent' : 'border-outline'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    queue_music
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('player')}
                  aria-label={isEn ? 'Expand fullscreen player' : 'بزرگ‌نمایی پخش‌کننده'}
                  className="w-9 h-9 rounded-full bg-surface-container-high border border-outline text-on-surface-variant hover:text-cyan-accent hover:border-cyan-accent flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    open_in_full
                  </span>
                </button>

                {showQueuePopover && (
                  <div className="absolute bottom-14 end-0 w-72 rounded-xl glass-box border border-outline p-gutter-md flex flex-col gap-gutter-xs z-30 shadow-2xl">
                    <div className="flex items-center justify-between pb-1 border-b border-outline-variant">
                      <span className="font-title text-label-lg text-on-surface">
                        {isEn ? 'Up Next Queue' : 'صف پخش موسیقی'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowQueuePopover(false)}
                        className="text-on-surface-variant hover:text-on-surface text-label-sm"
                      >
                        {isEn ? 'Close' : 'بستن'}
                      </button>
                    </div>
                    {TRACKS.map((t, i) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          onPlayTrack(i);
                          setShowQueuePopover(false);
                        }}
                        className={`w-full text-start px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 transition-colors ${
                          i === currentTrackIndex
                            ? 'bg-primary/25 text-cyan-accent'
                            : 'hover:bg-surface-container-high text-on-surface'
                        }`}
                      >
                        <span className="font-label text-label-sm truncate">
                          {isEn ? t.titleEn : t.titleFa}
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface-variant shrink-0">
                          {isEn ? t.durationEn : t.durationFa}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* E. Trending AI Music */}
      <section id="trending" className="py-section border-b border-outline">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-8">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-soft-violet">
                {isEn ? 'Interactive Play Cursor' : 'نشانگر پخش تعاملی'}
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                {isEn ? 'Trending AI Music' : 'موسیقی‌های پرطرفدار'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('search')}
              className="inline-flex items-center gap-gutter-xs text-cyan-accent font-label text-label-lg hover:underline"
            >
              <span>{isEn ? 'View All Tracks' : 'مشاهده همه قطعات'}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isEn ? 'arrow_forward' : 'arrow_back'}
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {carouselTracks.map((track, idx) => (
              <article
                key={track.id}
                onMouseEnter={() => {
                  setHoveredTrackIdx(idx);
                  setCursorVisible(true);
                }}
                onMouseLeave={() => {
                  setCursorVisible(false);
                  setHoveredTrackIdx(null);
                }}
                onMouseMove={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
                onClick={() => onPlayTrack(idx)}
                className={`playable-track group rounded-lg glass-box border p-gutter-md grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-center transition-colors duration-state-change hover:bg-surface-container-high hover:border-primary-accent backdrop-blur-md ${
                  currentTrackIndex === idx && isPlaying
                    ? 'border-cyan-accent/70 bg-surface-container-high/50'
                    : 'border-outline'
                }`}
              >
                <div className="md:col-span-5 flex items-center gap-gutter-md">
                  <div className="relative w-14 h-14 rounded-md overflow-hidden shrink-0">
                    <CoverImage
                      src={track.cover}
                      alt={isEn ? track.titleEn : track.titleFa}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center gap-gutter-sm">
                      <h3 className="font-title text-title-md text-on-surface">
                        {isEn ? track.titleEn : track.titleFa}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-surface border border-cyan-accent/40 text-cyan-accent font-label text-label-sm">
                        AI
                      </span>
                    </div>
                    <span className="font-body text-body-md text-on-surface-variant">
                      {isEn
                        ? `${track.artistEn} · ${track.categoryEn}`
                        : `${track.artistFa} · ${track.categoryFa}`}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-3 flex items-center gap-gutter-lg text-on-surface-variant tabular-nums">
                  <span className="font-mono text-mono-md">
                    {isEn ? track.durationEn : track.durationFa}
                  </span>
                  <span className="font-mono text-mono-md">
                    {track.bpm.toLocaleString(isEn ? 'en-US' : 'fa-IR')} BPM
                  </span>
                </div>

                <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-gutter-md">
                  <span className="font-title text-title-md text-on-surface tabular-nums">
                    {formatToman(track.price, lang)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayTrack(idx);
                        navigate('player');
                      }}
                      aria-label={isEn ? 'Open lyrics player' : 'پخش تمام‌صفحه'}
                      className="w-9 h-9 rounded-full bg-surface-container-high border border-outline text-on-surface hover:border-cyan-accent hover:text-cyan-accent flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        lyrics
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddTrackToCart(track);
                      }}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-accent hover:text-on-primary-accent transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        add_shopping_cart
                      </span>
                      <span>{isEn ? 'Add' : 'افزودن'}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* F. Music Categories («موسیقی برای هر لحظه») */}
      <section id="categories" className="py-section bg-transparent border-b border-outline">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="flex flex-col gap-gutter-xs mb-10">
            <span className="font-label text-label-sm text-cyan-accent">
              {isEn ? 'Smart Categories' : 'دسته‌بندی‌های هوشمند'}
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              {isEn ? 'Music for Every Moment' : 'موسیقی برای هر لحظه'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  onOpenCategoryFilter({
                    genre: cat.filterGenre,
                    mood: cat.filterMood,
                    query: cat.filterQuery,
                  })
                }
                className={`text-start rounded-xl glass-box border border-outline p-gutter-lg flex flex-col justify-between gap-gutter-md transition-transform duration-state-change hover:-translate-y-1 ${cat.accentBorder} backdrop-blur-md`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`material-symbols-outlined text-headline-md ${cat.iconColor}`}
                    aria-hidden="true"
                  >
                    {cat.icon}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {isEn ? cat.countEn : cat.countFa}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-lg text-on-surface">
                    {isEn ? cat.titleEn : cat.titleFa}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {isEn ? cat.descEn : cat.descFa}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* G & I. New Releases & AI Music Collections */}
      <section id="new-releases" className="py-section border-b border-outline">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-10">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-soft-violet">
                {isEn ? 'Fresh From Studio' : 'تازه‌های استودیو'}
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                {isEn ? 'New Releases & Curated Packs' : 'جدیدترین آثار و مجموعه‌های ویژه'}
              </h2>
            </div>
            <div className="flex flex-wrap gap-gutter-xs">
              {[
                { key: 'all', labelFa: 'همه', labelEn: 'All' },
                { key: 'تولید محتوا', labelFa: 'تولید محتوا', labelEn: 'Content Creation' },
                { key: 'تیزر تبلیغاتی', labelFa: 'تیزر تبلیغاتی', labelEn: 'Brand Commercial' },
                { key: 'پادکست و بازی', labelFa: 'پادکست و بازی', labelEn: 'Podcast & Gaming' },
              ].map((tag) => (
                <button
                  key={tag.key}
                  type="button"
                  onClick={() => setReleaseFilter(tag.key)}
                  className={`px-3 py-1.5 rounded-full border font-label text-label-sm backdrop-blur-md transition-colors whitespace-nowrap shrink-0 ${
                    releaseFilter === tag.key
                      ? 'bg-primary border-primary text-on-primary'
                      : 'glass-box border-outline text-on-surface hover:border-cyan-accent'
                  }`}
                >
                  {isEn ? tag.labelEn : tag.labelFa}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {visibleNewReleases.map((track) => {
              const globalIdx = TRACKS.findIndex((t) => t.id === track.id);
              return (
                <article
                  key={track.id}
                  className="h-full rounded-xl glass-box border border-outline p-gutter-md flex flex-col justify-between gap-gutter-md backdrop-blur-md"
                >
                  <div className="flex flex-col gap-gutter-md">
                    <div className="w-full aspect-square rounded-lg overflow-hidden bg-surface-container-high">
                      <CoverImage
                        src={track.cover}
                        alt={isEn ? track.titleEn : track.titleFa}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <header className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-sm text-cyan-accent">
                          {isEn ? track.releaseDateEn : track.releaseDateFa}
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface-variant">
                          {track.format}
                        </span>
                      </div>
                      <h3 className="font-title text-title-lg text-on-surface">
                        {isEn ? track.titleEn : track.titleFa}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {isEn
                          ? `${track.artistEn} · ${track.descEn}`
                          : `${track.artistFa} · ${track.genreLabelFa}`}
                      </p>
                    </header>
                  </div>
                  <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
                    <span className="font-label text-label-lg text-on-surface tabular-nums">
                      {formatToman(track.price, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onPlayTrack(globalIdx)}
                      className="px-gutter-md py-1.5 rounded-full bg-surface-container-high text-on-surface font-label text-label-sm hover:bg-primary hover:text-on-primary transition-colors whitespace-nowrap shrink-0"
                    >
                      {currentTrackIndex === globalIdx && isPlaying
                        ? isEn
                          ? 'Pause'
                          : 'توقف'
                        : isEn
                          ? 'Play'
                          : 'پخش'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* J. Custom AI Music Promotion */}
      <section id="custom-order" className="py-section bg-transparent border-b border-outline">
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <span className="font-label text-label-sm text-cyan-accent">
              {isEn ? 'Custom Production Studio' : 'استودیو تولید اختصاصی'}
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface text-balance">
              {isEn ? 'Turn Your Story Into Original Music' : 'داستانت را به موسیقی تبدیل کن'}
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
              {isEn
                ? 'From a simple idea to a bespoke studio composition; commission your track with your chosen genre, mood, instrumentation, and vocal language.'
                : 'از یک ایده ساده تا یک قطعه موسیقی اختصاصی؛ موسیقی موردنظرت را با سبک، حس‌وحال، سازبندی و زبان دلخواهت سفارش بده.'}
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('custom-order')}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-accent hover:text-on-primary-accent transition-colors whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  tune
                </span>
                <span>{isEn ? 'Commission Custom Track' : 'سفارش موسیقی اختصاصی'}</span>
              </button>
              <span className="font-label text-label-sm text-on-surface-variant">
                {isEn
                  ? 'Delivered in 24–72 hours · Full Ownership'
                  : 'تحویل بین ۲۴ تا ۷۲ ساعت · مالکیت کامل'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-outline glass-box animate-float-slow backdrop-blur-md">
              <CoverImage
                src={CUSTOM_3D_MIC_IMAGE}
                alt={
                  isEn
                    ? '3D studio microphone with holographic soundwaves'
                    : 'میکروفون استودیویی سه‌بعدی با امواج صوتی هولوگرافیک'
                }
                className="w-full aspect-square object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* K. Featured Creators */}
      <section id="creators" className="py-section border-b border-outline">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="flex flex-col gap-gutter-xs mb-10">
            <span className="font-label text-label-sm text-soft-violet">
              {isEn ? 'AI Artist Community' : 'جامعه هنرمندان AI'}
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              {isEn ? 'Featured Creators' : 'خالقان برگزیده'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {CREATORS.map((creator) => {
              const isFollowed = followedCreators.includes(creator.id);
              return (
                <article
                  key={creator.id}
                  className="h-full rounded-xl glass-box border border-outline p-gutter-lg flex flex-col justify-between gap-gutter-md backdrop-blur-md"
                >
                  <div className="flex items-center gap-gutter-md">
                    <CoverImage
                      src={creator.avatar}
                      alt={isEn ? creator.nameEn : creator.nameFa}
                      className="w-16 h-16 rounded-full object-cover border border-outline shrink-0"
                    />
                    <div className="flex flex-col gap-gutter-xs">
                      <h3 className="font-title text-title-lg text-on-surface">
                        {isEn ? creator.nameEn : creator.nameFa}
                      </h3>
                      <span className="font-label text-label-sm text-cyan-accent">
                        {isEn ? creator.tagsEn : creator.tagsFa}
                      </span>
                    </div>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {isEn ? creator.statsEn : creator.statsFa}
                  </p>
                  <button
                    type="button"
                    onClick={() => onToggleFollowCreator(creator.id)}
                    className={`w-full py-2.5 rounded-full border font-label text-label-lg transition-colors ${
                      isFollowed
                        ? 'bg-primary/20 border-cyan-accent text-cyan-accent'
                        : 'bg-surface-container-high border-outline text-on-surface hover:border-primary-accent'
                    }`}
                  >
                    {isFollowed
                      ? isEn
                        ? 'Following'
                        : 'دنبال شده'
                      : isEn
                        ? 'Follow'
                        : 'دنبال کردن'}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* L & M. Testimonials & Newsletter */}
      <section className="py-section bg-transparent border-b border-outline">
        <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          <div className="lg:col-span-6 rounded-xl glass-box border border-outline p-gutter-xl flex flex-col gap-gutter-md backdrop-blur-md">
            <span
              className="material-symbols-outlined text-headline-md text-cyan-accent"
              aria-hidden="true"
            >
              format_quote
            </span>
            <p className="font-body text-body-lg text-on-surface text-pretty">
              {isEn
                ? '"We needed a royalty-free cinematic instrumental score for our brand campaign. The custom track from Persian AI Muzic exceeded every expectation."'
                : '«برای تیزر برندمان به یک موسیقی سینمایی بی‌کلام نیاز داشتیم که کپی‌رایت نداشته باشد. قطعه اختصاصی‌ای که از Persian AI Muzic گرفتیم فراتر از انتظارمان بود.»'}
            </p>
            <span className="font-label text-label-lg text-on-surface-variant">
              {isEn
                ? 'Nima Farhadi — Art Director at Vista Studio'
                : 'نیما فرهادی — کارگردان هنری استودیو ویستا'}
            </span>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-surface">
              {isEn ? 'Stay Ahead of the Sound' : 'از دنیای موسیقی عقب نمان'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {isEn
                ? 'Receive newly released AI albums and exclusive studio discount codes directly in your inbox.'
                : 'جدیدترین آلبوم‌های هوش مصنوعی و کدهای تخفیف ویژه را مستقیماً در ایمیل خود دریافت کن.'}
            </p>
            <form className="flex flex-col sm:flex-row gap-gutter-sm" onSubmit={handleNewsletterSubmit}>
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={isEn ? 'Enter your email...' : 'ایمیل خود را وارد کنید...'}
                aria-label={isEn ? 'Newsletter email' : 'ایمیل عضویت در خبرنامه'}
                className="flex-1 rounded-full glass-box border border-outline px-gutter-lg py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent backdrop-blur-md"
              />
              <button
                type="submit"
                className="px-gutter-xl py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-accent hover:text-on-primary-accent transition-colors shrink-0"
              >
                {isEn ? 'Subscribe' : 'عضویت در خبرنامه'}
              </button>
            </form>
            {newsletterSubscribed && (
              <p className="font-label text-label-sm text-cyan-accent">
                {isEn
                  ? 'Subscribed! Your studio welcome code is AIMUZIC10.'
                  : 'عضویت شما ثبت شد! کد تخفیف ۱۰٪ شما: AIMUZIC10'}
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
