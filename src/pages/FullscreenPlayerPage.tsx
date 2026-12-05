import { useState } from 'react';
import { TRACKS, formatTime, formatToman } from '../data/catalog';
import { Language, PageId, Track } from '../types';
import { CoverImage } from '../components/CoverImage';

interface FullscreenPlayerPageProps {
  lang: Language;
  setLang: (lang: Language) => void;
  navigate: (page: PageId) => void;
  currentTrack: Track;
  currentTrackIndex: number;
  isPlaying: boolean;
  elapsedSec: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  favorites: string[];
  cartCount: number;
  onPlayTrack: (index: number) => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (ratio: number) => void;
  onSeekToSeconds: (sec: number) => void;
  onSetVolume: (vol: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleFavorite: (trackId: string) => void;
  onAddTrackToCart: (track: Track) => void;
}

export function FullscreenPlayerPage({
  lang,
  setLang,
  navigate,
  currentTrack,
  currentTrackIndex,
  isPlaying,
  elapsedSec,
  volume,
  shuffle,
  repeat,
  favorites,
  cartCount,
  onPlayTrack,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onSeekToSeconds,
  onSetVolume,
  onToggleShuffle,
  onToggleRepeat,
  onToggleFavorite,
  onAddTrackToCart,
}: FullscreenPlayerPageProps) {
  const isEn = lang === 'en';
  const [activeTab, setActiveTab] = useState<'lyrics' | 'queue'>('lyrics');
  const [justAdded, setJustAdded] = useState(false);

  const isFav = favorites.includes(currentTrack.id);
  const progressPct = Math.min(
    100,
    Math.max(4, Math.round((elapsedSec / Math.max(1, currentTrack.durationSec)) * 100))
  );

  // Determine active lyric line based on elapsedSec
  let activeLyricIdx = 0;
  currentTrack.lyrics.forEach((line, idx) => {
    if (elapsedSec >= line.timeSec) activeLyricIdx = idx;
  });

  const handleBuy = () => {
    onAddTrackToCart(currentTrack);
    setJustAdded(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Contextual Top Bar */}
      <header className="relative z-20 w-full border-b border-outline bg-surface/65 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full glass-box text-on-surface font-label text-label-lg hover:border-cyan-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {isEn ? 'arrow_back' : 'arrow_forward'}
              </span>
              <span>{isEn ? 'Back to Marketplace' : 'بازگشت به مارکت‌پلیس'}</span>
            </button>
            <div className="hidden sm:flex items-center gap-gutter-sm">
              <span className="px-3 py-1 rounded-full glass-box text-cyan-accent font-label text-label-sm">
                {isEn ? 'Studio Fullscreen Player' : 'پخش تمام‌صفحه استودیو'}
              </span>
              <span className="px-3 py-1 rounded-full bg-surface-container text-soft-violet font-mono text-mono-sm border border-outline">
                24-bit WAV · Spatial 3D
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <div
              className="hidden sm:flex items-center rounded-full glass-box border border-outline p-1"
              role="group"
              aria-label={isEn ? 'Switch language' : 'تغییر زبان'}
            >
              <button
                type="button"
                onClick={() => setLang('fa')}
                className={`px-2 py-0.5 rounded-full font-mono text-mono-sm ${
                  lang === 'fa' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                }`}
              >
                FA
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded-full font-mono text-mono-sm ${
                  lang === 'en' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleFavorite(currentTrack.id)}
              aria-label={isEn ? 'Toggle favorite' : 'افزودن به علاقه‌مندی‌ها'}
              className={`inline-flex items-center justify-center w-10 h-10 rounded-full glass-box transition-colors ${
                isFav ? 'text-primary-accent border-primary-accent' : 'text-on-surface hover:border-primary-accent'
              }`}
            >
              <span
                className="material-symbols-outlined text-title-md"
                style={{ fontVariationSettings: isFav ? "'FILL' 1" : "'FILL' 0" }}
                aria-hidden="true"
              >
                {isFav ? 'favorite' : 'favorite_border'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleBuy}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-accent hover:text-on-primary-accent transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_bag
              </span>
              <span>{isEn ? 'Buy & Download' : 'خرید و دانلود کامل'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Full-Screen Split Player & Lyrics Stage */}
      <main
        id="player-root"
        className={`relative z-10 max-w-7xl mx-auto w-full px-page-margin py-gutter-xl min-h-[calc(100vh-80px)] flex items-center ${
          isPlaying ? 'is-playing' : ''
        }`}
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Art, Equalizer & Transport */}
          <section
            aria-label={isEn ? 'Playback controls and 3D artwork' : 'کنترل‌های پخش و کاور سه‌بعدی'}
            className="lg:col-span-5 flex flex-col items-center lg:items-stretch gap-gutter-lg"
          >
            <div className="player-art-stage relative flex items-center justify-center py-gutter-md">
              <div
                className="vinyl-3d-disc absolute left-4 sm:left-8 w-56 h-56 md:w-64 md:h-64 rounded-full border border-outline flex items-center justify-center"
                aria-hidden="true"
              >
                <div className="w-20 h-20 rounded-full bg-primary border-2 border-soft-violet flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-surface border border-cyan-accent" />
                </div>
              </div>

              <div className="player-art-card relative z-10 w-64 h-64 md:w-72 md:h-72 rounded-xl overflow-hidden border border-soft-violet/40 bg-surface-container">
                <CoverImage
                  src={currentTrack.cover}
                  alt={isEn ? currentTrack.titleEn : currentTrack.titleFa}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs text-center lg:text-start">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-gutter-sm">
                <span className="px-3 py-1 rounded-full bg-surface-container border border-cyan-accent/40 text-cyan-accent font-label text-label-sm">
                  {isEn ? currentTrack.categoryEn : currentTrack.categoryFa}
                </span>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {currentTrack.bpm.toLocaleString(isEn ? 'en-US' : 'fa-IR')} BPM ·{' '}
                  {currentTrack.musicalKey}
                </span>
              </div>
              <h1 className="font-headline text-headline-lg text-on-surface mt-1">
                {isEn ? currentTrack.titleEn : currentTrack.titleFa}
              </h1>
              <p className="font-body text-body-lg text-soft-violet">
                {isEn
                  ? `${currentTrack.artistEn} · Studio AI`
                  : `${currentTrack.artistFa} · هوش مصنوعی استودیویی`}
              </p>
            </div>

            {/* 16-Bar Live Harmonic Equalizer */}
            <div
              className="glass-box rounded-lg px-gutter-md py-3 flex items-end justify-between gap-1 h-14"
              aria-hidden="true"
            >
              {[0, 90, 180, 60, 240, 130, 300, 40, 210, 150, 270, 110, 200, 80, 290, 170].map(
                (delay, i) => (
                  <span
                    key={i}
                    className={`eq-bar flex-1 rounded-full ${
                      i % 3 === 0
                        ? 'h-6 bg-cyan-accent'
                        : i % 3 === 1
                          ? 'h-9 bg-primary-accent'
                          : 'h-7 bg-soft-violet'
                    }`}
                    style={{ animationDelay: `${delay}ms` }}
                  />
                )
              )}
            </div>

            {/* Scrubbing Progress & Transport Controls */}
            <div className="glass-box rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label={isEn ? 'Playback progress bar' : 'نوار پیشرفت پخش'}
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
                  className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden cursor-pointer"
                >
                  <div
                    className="h-full rounded-full bg-cyan-accent transition-all duration-state-change"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span className="font-mono text-mono-sm tabular-nums">
                    {formatTime(elapsedSec, lang)}
                  </span>
                  <span className="font-mono text-mono-sm tabular-nums">
                    {isEn ? currentTrack.durationEn : currentTrack.durationFa}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-gutter-md">
                <button
                  type="button"
                  onClick={onToggleShuffle}
                  aria-label={isEn ? 'Shuffle' : 'پخش تصادفی'}
                  className={`transition-colors ${
                    shuffle ? 'text-cyan-accent' : 'text-on-surface-variant hover:text-cyan-accent'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    shuffle
                  </span>
                </button>

                <div className="flex items-center gap-gutter-md">
                  <button
                    type="button"
                    onClick={onPrevTrack}
                    aria-label={isEn ? 'Previous track' : 'قطعه قبلی'}
                    className="w-11 h-11 rounded-full bg-surface-container-high border border-outline text-on-surface flex items-center justify-center hover:border-cyan-accent hover:text-cyan-accent transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {isEn ? 'skip_previous' : 'skip_next'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    aria-label={isEn ? 'Play or pause' : 'پخش یا توقف'}
                    className="w-14 h-14 rounded-full bg-primary text-on-primary border border-soft-violet/40 flex items-center justify-center hover:bg-primary-accent hover:text-on-primary-accent hover:scale-105 transition-transform duration-state-change"
                  >
                    <span
                      className="material-symbols-outlined text-headline-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {isPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={onNextTrack}
                    aria-label={isEn ? 'Next track' : 'قطعه بعدی'}
                    className="w-11 h-11 rounded-full bg-surface-container-high border border-outline text-on-surface flex items-center justify-center hover:border-cyan-accent hover:text-cyan-accent transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      {isEn ? 'skip_next' : 'skip_previous'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onToggleRepeat}
                  aria-label={isEn ? 'Repeat' : 'تکرار قطعه'}
                  className={`transition-colors ${
                    repeat ? 'text-soft-violet' : 'text-on-surface-variant hover:text-soft-violet'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    repeat
                  </span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => onSetVolume(volume > 0 ? 0 : 0.75)}
                    aria-label={isEn ? 'Mute toggle' : 'صدا'}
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
                    className="w-24 h-1.5 rounded-full bg-surface-container-high overflow-hidden cursor-pointer"
                  >
                    <div
                      className="h-full rounded-full bg-soft-violet"
                      style={{ width: `${Math.round(volume * 100)}%` }}
                    />
                  </div>
                </div>
                <span className="font-title text-title-md text-soft-violet tabular-nums">
                  {formatToman(currentTrack.price, lang)}
                </span>
              </div>
            </div>
          </section>

          {/* Synced Persian Lyrics & Up-Next Queue */}
          <section
            aria-label={isEn ? 'Synced Lyrics and Queue' : 'متن و لیریکس هماهنگ‌شده'}
            className="lg:col-span-7"
          >
            <div className="glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-headline-md text-cyan-accent" aria-hidden="true">
                    lyrics
                  </span>
                  <div className="flex flex-col">
                    <h2 className="font-title text-title-lg text-on-surface">
                      {isEn ? 'Synced Lyrics' : 'متن و لیریکس هماهنگ‌شده'}
                    </h2>
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {isEn
                        ? 'Click any line to jump directly to that timestamp'
                        : 'روی هر خط کلیک کنید تا به آن لحظه از قطعه بروید'}
                    </span>
                  </div>
                </div>

                <div
                  className="flex items-center rounded-full bg-surface-container-low border border-outline p-1"
                  role="tablist"
                  aria-label={isEn ? 'Display mode' : 'حالت نمایش'}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'lyrics'}
                    onClick={() => setActiveTab('lyrics')}
                    className={`px-gutter-md py-1.5 rounded-full font-label text-label-sm transition-colors ${
                      activeTab === 'lyrics'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {isEn ? 'Live Lyrics' : 'لیریکس زنده'}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'queue'}
                    onClick={() => setActiveTab('queue')}
                    className={`px-gutter-md py-1.5 rounded-full font-label text-label-sm transition-colors ${
                      activeTab === 'queue'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {isEn ? 'Up Next Queue' : 'صف پخش بعدی'}
                  </button>
                </div>
              </div>

              {activeTab === 'lyrics' ? (
                <div className="flex flex-col gap-gutter-sm py-gutter-sm" role="tabpanel">
                  {currentTrack.lyrics.map((line, idx) => {
                    const isActive = idx === activeLyricIdx;
                    return (
                      <button
                        key={line.timeSec}
                        type="button"
                        onClick={() => onSeekToSeconds(line.timeSec)}
                        className={
                          isActive
                            ? 'lyric-line w-full text-start rounded-lg bg-primary/20 border-s-2 border-cyan-accent px-gutter-lg py-3.5 flex items-baseline justify-between gap-gutter-md'
                            : 'lyric-line w-full text-start rounded-lg px-gutter-lg py-2.5 flex items-baseline justify-between gap-gutter-md hover:bg-surface-container-high/40'
                        }
                      >
                        <span
                          className={
                            isActive
                              ? 'font-headline text-headline-md text-on-surface'
                              : 'font-body text-body-lg text-on-surface-variant'
                          }
                        >
                          {isEn ? line.textEn : line.textFa}
                        </span>
                        <span
                          className={`font-mono text-mono-sm shrink-0 tabular-nums ${
                            isActive ? 'text-cyan-accent' : 'text-on-surface-variant'
                          }`}
                        >
                          {isEn ? line.timeEn : line.timeFa}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-sm py-gutter-sm" role="tabpanel">
                  {TRACKS.map((t, idx) => {
                    const isCurrent = idx === currentTrackIndex;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onPlayTrack(idx)}
                        className={
                          isCurrent
                            ? 'w-full rounded-lg bg-primary/20 border border-cyan-accent/50 p-gutter-md flex items-center justify-between gap-gutter-md text-start'
                            : 'w-full rounded-lg bg-surface-container/40 border border-outline p-gutter-md flex items-center justify-between gap-gutter-md text-start hover:border-soft-violet transition-colors'
                        }
                      >
                        <div className="flex items-center gap-gutter-md">
                          <CoverImage
                            src={t.cover}
                            alt={isEn ? t.titleEn : t.titleFa}
                            className="w-12 h-12 rounded-md object-cover shrink-0"
                          />
                          <div className="flex flex-col">
                            <span className="font-title text-title-md text-on-surface">
                              {isEn ? t.titleEn : t.titleFa}
                            </span>
                            <span className="font-label text-label-sm text-on-surface-variant">
                              {isEn ? t.artistEn : t.artistFa}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-gutter-md shrink-0">
                          <span className="font-mono text-mono-sm text-cyan-accent tabular-nums">
                            {isEn ? t.durationEn : t.durationFa}
                          </span>
                          <span
                            className={`material-symbols-outlined text-title-md ${
                              isCurrent ? 'text-cyan-accent' : 'text-on-surface-variant'
                            }`}
                            aria-hidden="true"
                          >
                            {isCurrent ? 'graphic_eq' : 'play_arrow'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-outline-variant">
                <span className="font-label text-label-sm text-on-surface-variant">
                  {isEn
                    ? 'Full unwatermarked studio version with commercial license'
                    : 'نسخه کامل بدون واترمارک صوتی با مجوز تجاری'}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('checkout')}
                  className="font-label text-label-sm text-cyan-accent hover:underline"
                >
                  {justAdded
                    ? isEn
                      ? `"${currentTrack.titleEn}" added to cart (${cartCount}) — Go to Checkout`
                      : `«${currentTrack.titleFa}» به سبد خرید اضافه شد (${cartCount.toLocaleString('fa-IR')}) — رفتن به پرداخت`
                    : isEn
                      ? `Ready to add to cart (${cartCount})`
                      : 'آماده افزودن به سبد خرید'}
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
