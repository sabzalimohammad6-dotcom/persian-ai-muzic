import { useMemo, useState } from 'react';
import { TRACKS, formatToman } from '../data/catalog';
import { Language, PageId, Track } from '../types';
import { CoverImage } from '../components/CoverImage';

interface SearchPageProps {
  lang: Language;
  navigate: (page: PageId) => void;
  initialGenre: string;
  initialMood: string;
  initialQuery: string;
  currentTrackIndex: number;
  isPlaying: boolean;
  onPlayTrack: (index: number) => void;
  onAddTrackToCart: (track: Track) => void;
}

export function SearchPage({
  lang,
  navigate,
  initialGenre,
  initialMood,
  initialQuery,
  currentTrackIndex,
  isPlaying,
  onPlayTrack,
  onAddTrackToCart,
}: SearchPageProps) {
  const isEn = lang === 'en';
  const [query, setQuery] = useState(initialQuery);
  const [activeGenre, setActiveGenre] = useState(initialGenre || 'all');
  const [activeMood, setActiveMood] = useState(initialMood || 'all');
  const [activeBpm, setActiveBpm] = useState<'all' | 'slow' | 'mid' | 'fast'>('all');
  const [activeFormat, setActiveFormat] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'bpm-desc'>('popular');

  const genreCounts = useMemo(() => {
    return {
      all: TRACKS.length,
      سینمایی: TRACKS.filter((t) => t.genreKey === 'سینمایی').length,
      الکترونیک: TRACKS.filter((t) => t.genreKey === 'الکترونیک').length,
      ترنس: TRACKS.filter((t) => t.genreKey === 'ترنس').length,
      'بی‌کلام': TRACKS.filter((t) => t.genreKey === 'بی‌کلام').length,
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = TRACKS.filter((item) => {
      const matchesQ =
        !q ||
        item.titleFa.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.artistFa.toLowerCase().includes(q) ||
        item.artistEn.toLowerCase().includes(q) ||
        item.genreLabelFa.toLowerCase().includes(q) ||
        item.genreLabelEn.toLowerCase().includes(q) ||
        item.moodFa.toLowerCase().includes(q) ||
        item.moodEn.toLowerCase().includes(q);
      const matchesGenre = activeGenre === 'all' || item.genreKey === activeGenre;
      const matchesMood = activeMood === 'all' || item.moodFa === activeMood;
      const matchesBpm =
        activeBpm === 'all' ||
        (activeBpm === 'slow' && item.bpm <= 90) ||
        (activeBpm === 'mid' && item.bpm > 90 && item.bpm <= 120) ||
        (activeBpm === 'fast' && item.bpm > 120);
      const matchesFormat =
        activeFormat === 'all' ||
        (activeFormat === 'WAV 24-bit' && item.format.includes('WAV')) ||
        (activeFormat === 'Stems' && item.format.includes('Stems')) ||
        (activeFormat === 'MP3 320' && item.format.includes('MP3'));
      return matchesQ && matchesGenre && matchesMood && matchesBpm && matchesFormat;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'bpm-desc') return [...list].sort((a, b) => b.bpm - a.bpm);
    return [...list].sort((a, b) => b.popular - a.popular);
  }, [query, activeGenre, activeMood, activeBpm, activeFormat, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setActiveGenre('all');
    setActiveMood('all');
    setActiveBpm('all');
    setActiveFormat('all');
  };

  const genreLabelMap: Record<string, string> = {
    all: isEn ? 'All Genres' : 'همه سبک‌ها',
    سینمایی: isEn ? 'Cinematic & Orchestral' : 'سینمایی',
    الکترونیک: isEn ? 'Electronic & Cyberpunk' : 'الکترونیک',
    ترنس: isEn ? 'Trance & Techno' : 'ترنس',
    'بی‌کلام': isEn ? 'Ambient & Instrumental' : 'بی‌کلام',
  };

  return (
    <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
      {/* Search Header & AI Smart Query Bar */}
      <section aria-label={isEn ? 'Smart Music Search' : 'جستجوی هوشمند موسیقی'} className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-cyan-accent">
            {isEn ? 'Smart Library Search Engine' : 'موتور جستجوی هوشمند کتابخانه'}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            {isEn
              ? 'Advanced Music Search & Genre Filters'
              : 'جستجوی پیشرفته و فیلتر سبک‌های موسیقی'}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
            {isEn
              ? 'Find your ideal track by genre, mood, BPM tempo, file format, or project use case.'
              : 'قطعه ایده‌آل خود را بر اساس سبک، حس‌وحال، سرعت ریتم (BPM)، فرمت فایل یا کاربرد پروژه پیدا کنید.'}
          </p>
        </div>

        <div className="glass-box rounded-xl p-gutter-md flex flex-col md:flex-row items-stretch md:items-center gap-gutter-md">
          <div className="relative flex-1 flex items-center">
            <span
              className="material-symbols-outlined text-title-lg text-cyan-accent absolute start-4 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isEn
                  ? 'Search by title, artist, genre or mood (e.g. Cinematic, Cyberpunk, Wedding)...'
                  : 'جستجو بر اساس نام قطعه، هنرمند، سبک یا حس‌وحال (مثلاً: سینمایی، سایبرپانک، عروسی)...'
              }
              aria-label={isEn ? 'Search query' : 'عبارت جستجو'}
              className="w-full rounded-full bg-surface-container-low border border-outline ps-12 pe-gutter-lg py-3 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
            />
          </div>
          <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
            {[
              { fa: 'سینمایی', en: 'Cinematic' },
              { fa: 'سایبرپانک', en: 'Cyberpunk' },
              { fa: 'عروسی', en: 'Wedding' },
              { fa: 'آرامش‌بخش', en: 'Ambient' },
            ].map((term) => (
              <button
                key={term.fa}
                type="button"
                onClick={() => setQuery(isEn ? term.en : term.fa)}
                className="px-3 py-2 rounded-full bg-surface-container-high border border-outline text-on-surface font-label text-label-sm hover:border-cyan-accent transition-colors whitespace-nowrap shrink-0"
              >
                {isEn ? term.en : term.fa}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2-Column Filters + Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <aside
          aria-label={isEn ? 'Advanced Filters' : 'فیلترهای پیشرفته'}
          className="lg:col-span-3 glass-box rounded-xl p-gutter-lg flex flex-col gap-gutter-lg"
        >
          <div className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <div className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-soft-violet" aria-hidden="true">
                tune
              </span>
              <h2 className="font-title text-title-md text-on-surface">
                {isEn ? 'Precision Filters' : 'فیلترهای دقیق'}
              </h2>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="font-label text-label-sm text-cyan-accent hover:underline"
            >
              {isEn ? 'Reset' : 'پاک کردن'}
            </button>
          </div>

          {/* Genre Filter */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-lg text-on-surface">
              {isEn ? 'Music Genre' : 'سبک موسیقی'}
            </span>
            <div className="flex flex-col gap-gutter-xs">
              {[
                { key: 'all', fa: 'همه سبک‌ها', en: 'All Genres', count: genreCounts.all },
                {
                  key: 'سینمایی',
                  fa: 'سینمایی و ارکسترال',
                  en: 'Cinematic & Orchestral',
                  count: genreCounts['سینمایی'],
                },
                {
                  key: 'الکترونیک',
                  fa: 'الکترونیک و سایبرپانک',
                  en: 'Electronic & Cyberpunk',
                  count: genreCounts['الکترونیک'],
                },
                {
                  key: 'ترنس',
                  fa: 'ترنس و تکنو',
                  en: 'Trance & Techno',
                  count: genreCounts['ترنس'],
                },
                {
                  key: 'بی‌کلام',
                  fa: 'آرامش‌بخش و بی‌کلام',
                  en: 'Ambient & Instrumental',
                  count: genreCounts['بی‌کلام'],
                },
              ].map((g) => {
                const isOn = activeGenre === g.key;
                return (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => setActiveGenre(g.key)}
                    className={`w-full text-start px-gutter-md py-2 rounded-lg font-label text-label-sm flex items-center justify-between transition-colors ${
                      isOn
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span>{isEn ? g.en : g.fa}</span>
                    <span className="font-mono text-mono-sm tabular-nums">
                      {g.count.toLocaleString(isEn ? 'en-US' : 'fa-IR')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mood Filter */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-label text-label-lg text-on-surface">
              {isEn ? 'Mood' : 'حس‌وحال (Mood)'}
            </span>
            <div className="flex flex-wrap gap-gutter-xs">
              {[
                { key: 'all', fa: 'همه', en: 'All' },
                { key: 'عاشقانه', fa: 'عاشقانه', en: 'Romantic' },
                { key: 'حماسی', fa: 'حماسی', en: 'Epic' },
                { key: 'انرژیک', fa: 'انرژیک', en: 'Energetic' },
                { key: 'آرام', fa: 'آرام', en: 'Calm' },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setActiveMood(m.key)}
                  className={`px-3 py-1.5 rounded-full font-label text-label-sm transition-colors ${
                    activeMood === m.key
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {isEn ? m.en : m.fa}
                </button>
              ))}
            </div>
          </div>

          {/* BPM Tempo Filter */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-label text-label-lg text-on-surface">
              {isEn ? 'Tempo (BPM)' : 'سرعت ریتم (BPM)'}
            </span>
            <div className="flex flex-col gap-gutter-xs">
              {[
                { key: 'all' as const, fa: 'همه سرعت‌ها', en: 'All Tempos' },
                { key: 'slow' as const, fa: 'آرام (۶۰ تا ۹۰ BPM)', en: 'Slow (60–90 BPM)' },
                { key: 'mid' as const, fa: 'متوسط (۹۱ تا ۱۲۰ BPM)', en: 'Medium (91–120 BPM)' },
                {
                  key: 'fast' as const,
                  fa: 'تند و پرانرژی (۱۲۰+ BPM)',
                  en: 'Fast & Driving (120+ BPM)',
                },
              ].map((b) => (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => setActiveBpm(b.key)}
                  className={`w-full text-start px-gutter-md py-1.5 rounded-lg font-label text-label-sm transition-colors ${
                    activeBpm === b.key
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {isEn ? b.en : b.fa}
                </button>
              ))}
            </div>
          </div>

          {/* Audio Format Filter */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            <span className="font-label text-label-lg text-on-surface">
              {isEn ? 'Quality & Format' : 'کیفیت و فرمت فایل'}
            </span>
            <div className="flex flex-wrap gap-gutter-xs">
              {['WAV 24-bit', 'Stems', 'MP3 320'].map((fmt) => {
                const isOn = activeFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setActiveFormat((prev) => (prev === fmt ? 'all' : fmt))}
                    className={`px-3 py-1 rounded-full font-mono text-mono-sm transition-colors ${
                      isOn
                        ? 'bg-surface-container-high border border-cyan-accent text-cyan-accent'
                        : 'bg-surface-container-high border border-outline text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Results Column */}
        <section
          aria-label={isEn ? 'Search Results' : 'نتایج جستجوی موسیقی'}
          className="lg:col-span-9 flex flex-col gap-gutter-md"
        >
          <div className="glass-box rounded-xl px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-title text-title-md text-on-surface tabular-nums">
                {isEn
                  ? `${filtered.length} tracks found`
                  : `${filtered.length.toLocaleString('fa-IR')} قطعه یافت شد`}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-surface-container-high text-cyan-accent font-label text-label-sm">
                {genreLabelMap[activeGenre] || activeGenre}
              </span>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <label htmlFor="sort-select" className="font-label text-label-sm text-on-surface-variant">
                {isEn ? 'Sort:' : 'مرتب‌سازی:'}
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-full bg-surface-container-low border border-outline px-gutter-md py-1.5 text-label-sm font-label text-on-surface focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              >
                <option value="popular">{isEn ? 'Most Popular' : 'محبوب‌ترین'}</option>
                <option value="price-asc">{isEn ? 'Price: Low to High' : 'ارزان‌ترین'}</option>
                <option value="price-desc">{isEn ? 'Price: High to Low' : 'گران‌ترین'}</option>
                <option value="bpm-desc">{isEn ? 'Highest BPM' : 'بیشترین BPM'}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {filtered.length === 0 ? (
              <div className="glass-box rounded-xl p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-display-lg text-soft-violet"
                  aria-hidden="true"
                >
                  music_off
                </span>
                <h3 className="font-headline text-headline-md text-on-surface">
                  {isEn ? 'No tracks match these filters' : 'قطعه‌ای با این فیلترها پیدا نشد'}
                </h3>
                <p className="font-body text-body-md text-on-surface-variant max-w-prose">
                  {isEn
                    ? 'Adjust your filters or reset them to browse the full studio catalog.'
                    : 'فیلترها را تغییر دهید یا از دکمه پاک کردن استفاده کنید تا تمام آثار کتابخانه نمایش داده شوند.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-gutter-lg py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg"
                >
                  {isEn ? 'Show All Tracks' : 'نمایش همه قطعات'}
                </button>
              </div>
            ) : (
              filtered.map((item) => {
                const idx = TRACKS.findIndex((t) => t.id === item.id);
                const isItemPlaying = currentTrackIndex === idx && isPlaying;
                return (
                  <article
                    key={item.id}
                    className="glass-box glass-box-interactive rounded-xl p-gutter-md grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-center"
                  >
                    <div className="md:col-span-5 flex items-center gap-gutter-md">
                      <CoverImage
                        src={item.cover}
                        alt={isEn ? item.titleEn : item.titleFa}
                        className="w-16 h-16 rounded-lg object-cover shrink-0 border border-outline"
                      />
                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex items-center gap-gutter-sm">
                          <h3 className="font-title text-title-md text-on-surface">
                            {isEn ? item.titleEn : item.titleFa}
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-surface border border-cyan-accent/40 text-cyan-accent font-label text-label-sm">
                            AI
                          </span>
                        </div>
                        <span className="font-body text-body-md text-on-surface-variant">
                          {isEn
                            ? `${item.artistEn} · ${item.genreLabelEn}`
                            : `${item.artistFa} · ${item.genreLabelFa}`}
                        </span>
                      </div>
                    </div>

                    <div className="md:col-span-3 flex flex-wrap items-center gap-gutter-sm text-on-surface-variant">
                      <span className="px-2.5 py-1 rounded-full bg-surface-container-low border border-outline font-label text-label-sm text-soft-violet">
                        {isEn ? item.moodEn : item.moodFa}
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums">
                        {item.bpm.toLocaleString(isEn ? 'en-US' : 'fa-IR')} BPM
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums">
                        {isEn ? item.durationEn : item.durationFa}
                      </span>
                    </div>

                    <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-gutter-sm">
                      <span className="font-title text-title-md text-on-surface tabular-nums">
                        {formatToman(item.price, lang)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onPlayTrack(idx);
                          navigate('player');
                        }}
                        aria-label={isEn ? `Play ${item.titleEn}` : `پخش ${item.titleFa}`}
                        className={`w-10 h-10 rounded-full bg-surface-container-high border flex items-center justify-center transition-colors ${
                          isItemPlaying
                            ? 'border-cyan-accent text-cyan-accent'
                            : 'border-outline text-on-surface hover:border-cyan-accent hover:text-cyan-accent'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-title-md"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          {isItemPlaying ? 'pause' : 'play_arrow'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddTrackToCart(item)}
                        className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-accent hover:text-on-primary-accent transition-colors whitespace-nowrap shrink-0"
                      >
                        <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                          add_shopping_cart
                        </span>
                        <span>{isEn ? 'Add' : 'افزودن'}</span>
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
