import { useState } from 'react';
import { Language, PageId, Track } from '../types';
import { CoverImage } from './CoverImage';
import { formatToman } from '../data/catalog';

interface HeaderProps {
  currentPage: PageId;
  lang: Language;
  setLang: (lang: Language) => void;
  navigate: (page: PageId, hash?: string) => void;
  cartCount: number;
  favoritesCount: number;
  onOpenFavorites: () => void;
}

export function SiteHeader({
  currentPage,
  lang,
  setLang,
  navigate,
  cartCount,
  favoritesCount,
  onOpenFavorites,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isEn = lang === 'en';

  const navLinkClass = (active: boolean, accent = false) =>
    `font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
      active
        ? 'text-cyan-accent'
        : accent
          ? 'text-soft-violet hover:text-cyan-accent'
          : 'text-on-surface-variant hover:text-on-surface'
    }`;

  const go = (page: PageId, hash?: string) => {
    setMobileMenuOpen(false);
    navigate(page, hash);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-surface/80 backdrop-blur-md border-b border-outline">
      <div className="max-w-7xl mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-xl min-w-0">
          <button
            type="button"
            onClick={() => go('home')}
            className="flex items-center gap-gutter-sm shrink-0 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent rounded-md"
          >
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                graphic_eq
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-on-surface leading-none whitespace-nowrap">
                Persian AI Muzic
              </span>
              <span className="font-label text-label-sm text-cyan-accent mt-1 whitespace-nowrap">
                {isEn ? 'Music Beyond Imagination' : 'موسیقی فراتر از تصور'}
              </span>
            </div>
          </button>

          <nav
            aria-label={isEn ? 'Main navigation' : 'منوی اصلی'}
            className="hidden lg:flex items-center gap-gutter-lg"
          >
            <button
              type="button"
              onClick={() => go('home', 'hero')}
              className={navLinkClass(currentPage === 'home')}
            >
              {isEn ? 'Home' : 'صفحه اصلی'}
            </button>
            <button
              type="button"
              onClick={() => go('search')}
              className={navLinkClass(currentPage === 'search')}
            >
              {isEn ? 'Library' : 'کتابخانه موسیقی'}
            </button>
            <button
              type="button"
              onClick={() => go('home', 'categories')}
              className={navLinkClass(false)}
            >
              {isEn ? 'Categories' : 'دسته‌بندی‌ها'}
            </button>
            <button
              type="button"
              onClick={() => go('home', 'carousel')}
              className={navLinkClass(false)}
            >
              {isEn ? 'AI Albums' : 'آلبوم‌های هوش مصنوعی'}
            </button>
            <button
              type="button"
              onClick={() => go('home', 'creators')}
              className={navLinkClass(false)}
            >
              {isEn ? 'Creators' : 'خالقان اثر'}
            </button>
            <button
              type="button"
              onClick={() => go('custom-order')}
              className={navLinkClass(currentPage === 'custom-order', true)}
            >
              {isEn ? 'Custom Order' : 'سفارش موسیقی اختصاصی'}
            </button>
            <button
              type="button"
              onClick={() => go('home', 'footer')}
              className={navLinkClass(false)}
            >
              {isEn ? 'About' : 'درباره ما'}
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <div
            className="flex items-center rounded-full glass-box border border-outline p-1 backdrop-blur-md"
            role="group"
            aria-label={isEn ? 'Switch language' : 'تغییر زبان'}
          >
            <button
              type="button"
              onClick={() => setLang('fa')}
              className={`px-2.5 py-1 rounded-full font-mono text-mono-sm transition-colors ${
                lang === 'fa'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              FA
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 rounded-full font-mono text-mono-sm transition-colors ${
                lang === 'en'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => go('search')}
            aria-label={isEn ? 'Search library' : 'جستجو'}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full glass-box border transition-colors duration-state-change backdrop-blur-md ${
              currentPage === 'search'
                ? 'border-cyan-accent text-cyan-accent'
                : 'border-outline text-on-surface hover:border-cyan-accent'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              search
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenFavorites}
            aria-label={isEn ? 'Favorites' : 'علاقه‌مندی‌ها'}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full glass-box border border-outline text-on-surface hover:border-primary-accent transition-colors duration-state-change backdrop-blur-md"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              favorite
            </span>
            {favoritesCount > 0 && (
              <span className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-primary text-on-primary font-mono text-mono-sm flex items-center justify-center">
                {favoritesCount.toLocaleString(isEn ? 'en-US' : 'fa-IR')}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => go('checkout')}
            aria-label={isEn ? 'Cart and checkout' : 'سبد خرید'}
            className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full glass-box border transition-colors duration-state-change backdrop-blur-md ${
              currentPage === 'checkout'
                ? 'border-cyan-accent text-cyan-accent'
                : 'border-outline text-on-surface hover:border-cyan-accent'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shopping_bag
            </span>
            <span
              id="cart-badge"
              className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-cyan-accent text-on-cyan-accent font-mono text-mono-sm flex items-center justify-center tabular-nums"
            >
              {cartCount.toLocaleString(isEn ? 'en-US' : 'fa-IR')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => go('account')}
            aria-label={isEn ? 'Account dashboard' : 'حساب کاربری'}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full glass-box border transition-colors duration-state-change backdrop-blur-md ${
              currentPage === 'account'
                ? 'border-cyan-accent text-cyan-accent'
                : 'border-outline text-on-surface hover:border-soft-violet'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={isEn ? 'Menu' : 'منو'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full glass-box border border-outline text-on-surface"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-outline bg-surface-container-low/95 backdrop-blur-md px-page-margin py-gutter-md flex flex-col gap-gutter-sm">
          <button
            type="button"
            onClick={() => go('home', 'hero')}
            className="text-start py-2 font-label text-label-lg text-on-surface"
          >
            {isEn ? 'Home' : 'صفحه اصلی'}
          </button>
          <button
            type="button"
            onClick={() => go('search')}
            className="text-start py-2 font-label text-label-lg text-on-surface"
          >
            {isEn ? 'Music Library' : 'کتابخانه موسیقی'}
          </button>
          <button
            type="button"
            onClick={() => go('home', 'categories')}
            className="text-start py-2 font-label text-label-lg text-on-surface"
          >
            {isEn ? 'Categories' : 'دسته‌بندی‌ها'}
          </button>
          <button
            type="button"
            onClick={() => go('home', 'carousel')}
            className="text-start py-2 font-label text-label-lg text-on-surface"
          >
            {isEn ? 'AI Albums' : 'آلبوم‌های هوش مصنوعی'}
          </button>
          <button
            type="button"
            onClick={() => go('custom-order')}
            className="text-start py-2 font-label text-label-lg text-soft-violet"
          >
            {isEn ? 'Custom Order' : 'سفارش موسیقی اختصاصی'}
          </button>
          <button
            type="button"
            onClick={() => go('player')}
            className="text-start py-2 font-label text-label-lg text-cyan-accent"
          >
            {isEn ? 'Fullscreen Player' : 'پخش‌کننده تمام‌صفحه'}
          </button>
        </div>
      )}
    </header>
  );
}

interface FooterProps {
  lang: Language;
  navigate: (page: PageId, hash?: string) => void;
}

export function SiteFooter({ lang, navigate }: FooterProps) {
  const isEn = lang === 'en';

  return (
    <footer
      id="footer"
      className="relative z-10 bg-surface/65 backdrop-blur-md border-t border-outline py-section mt-section"
    >
      <div className="max-w-7xl mx-auto px-page-margin grid grid-cols-1 md:grid-cols-4 gap-gutter-xl">
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-headline text-title-lg text-on-surface">Persian AI Muzic</span>
          <p className="font-body text-body-md text-on-surface-variant">
            {isEn
              ? 'Dedicated 3D marketplace for discovering, licensing, and commissioning AI-composed music with commercial rights.'
              : 'مارکت‌پلیس تخصصی کشف، خرید و سفارش موسیقی‌های ساخته‌شده با هوش مصنوعی با مجوز رسمی تجاری.'}
          </p>
        </div>
        <div className="flex flex-col gap-gutter-xs items-start">
          <h3 className="font-title text-title-md text-on-surface mb-2">
            {isEn ? 'Quick Links' : 'دسترسی سریع'}
          </h3>
          <button
            type="button"
            onClick={() => navigate('home', 'carousel')}
            className="font-body text-body-md text-on-surface-variant hover:text-cyan-accent"
          >
            {isEn ? 'Featured Albums' : 'آلبوم‌های برگزیده'}
          </button>
          <button
            type="button"
            onClick={() => navigate('search')}
            className="font-body text-body-md text-on-surface-variant hover:text-cyan-accent"
          >
            {isEn ? 'Music Library' : 'کتابخانه موسیقی'}
          </button>
          <button
            type="button"
            onClick={() => navigate('custom-order')}
            className="font-body text-body-md text-on-surface-variant hover:text-cyan-accent"
          >
            {isEn ? 'Custom Order' : 'سفارش اختصاصی'}
          </button>
        </div>
        <div className="flex flex-col gap-gutter-xs items-start">
          <h3 className="font-title text-title-md text-on-surface mb-2">
            {isEn ? 'Help & Support' : 'راهنما و پشتیبانی'}
          </h3>
          <button
            type="button"
            onClick={() => navigate('account')}
            className="font-body text-body-md text-on-surface-variant hover:text-cyan-accent"
          >
            {isEn ? 'Download Guide & Account' : 'راهنمای خرید و دانلود'}
          </button>
          <button
            type="button"
            onClick={() => navigate('checkout')}
            className="font-body text-body-md text-on-surface-variant hover:text-cyan-accent"
          >
            {isEn ? 'Licensing & Checkout' : 'شرایط و مجوزهای استفاده'}
          </button>
          <button
            type="button"
            onClick={() => navigate('player')}
            className="font-body text-body-md text-on-surface-variant hover:text-cyan-accent"
          >
            {isEn ? 'Studio Player' : 'پخش‌کننده استودیویی'}
          </button>
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <h3 className="font-title text-title-md text-on-surface mb-2">
            {isEn ? 'Contact Us' : 'ارتباط با ما'}
          </h3>
          <span className="font-mono text-mono-md text-on-surface-variant">
            hello@persianaimuzic.ir
          </span>
          <span className="font-label text-label-sm text-on-surface-variant mt-2">
            {isEn
              ? '© 2026 Persian AI Muzic. All rights reserved.'
              : '© ۱۴۰۵ Persian AI Muzic. تمامی حقوق محفوظ است.'}
          </span>
        </div>
      </div>
    </footer>
  );
}

interface FavoritesDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  favoriteTracks: Track[];
  onPlayTrack: (track: Track) => void;
  onToggleFavorite: (trackId: string) => void;
  onAddTrackToCart: (track: Track) => void;
}

export function FavoritesDrawer({
  open,
  onClose,
  lang,
  favoriteTracks,
  onPlayTrack,
  onToggleFavorite,
  onAddTrackToCart,
}: FavoritesDrawerProps) {
  if (!open) return null;
  const isEn = lang === 'en';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Saved Favorites' : 'آثار مورد علاقه'}
    >
      <div
        className="w-full max-w-md h-full bg-surface-container-low border-s border-outline p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-gutter-sm border-b border-outline">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-primary-accent" aria-hidden="true">
              favorite
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">
              {isEn ? 'Favorite Tracks' : 'علاقه‌مندی‌های شما'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'بستن'}
            className="w-9 h-9 rounded-full bg-surface-container-high border border-outline text-on-surface flex items-center justify-center hover:border-cyan-accent"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {favoriteTracks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-gutter-sm py-12">
            <span className="material-symbols-outlined text-display-lg text-on-surface-variant" aria-hidden="true">
              favorite_border
            </span>
            <p className="font-title text-title-md text-on-surface">
              {isEn ? 'No saved tracks yet' : 'هنوز قطعه‌ای به علاقه‌مندی‌ها اضافه نشده'}
            </p>
            <p className="font-body text-body-md text-on-surface-variant">
              {isEn
                ? 'Tap the heart icon on the player to save tracks here.'
                : 'روی آیکون قلب در پخش‌کننده کلیک کنید تا قطعات محبوبتان اینجا ذخیره شوند.'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {favoriteTracks.map((track) => (
              <div
                key={track.id}
                className="rounded-xl glass-box p-gutter-md flex items-center justify-between gap-gutter-sm"
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <CoverImage
                    src={track.cover}
                    alt={isEn ? track.titleEn : track.titleFa}
                    className="w-12 h-12 rounded-md object-cover shrink-0 border border-outline"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-on-surface truncate">
                      {isEn ? track.titleEn : track.titleFa}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant truncate">
                      {isEn ? track.artistEn : track.artistFa} · {formatToman(track.price, lang)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onPlayTrack(track)}
                    aria-label={isEn ? 'Play' : 'پخش'}
                    className="w-9 h-9 rounded-full bg-surface-container-high border border-outline text-on-surface hover:border-cyan-accent flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      play_arrow
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddTrackToCart(track)}
                    aria-label={isEn ? 'Add to cart' : 'افزودن به سبد'}
                    className="w-9 h-9 rounded-full bg-primary text-on-primary hover:bg-primary-accent flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      add_shopping_cart
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(track.id)}
                    aria-label={isEn ? 'Remove favorite' : 'حذف از علاقه‌مندی‌ها'}
                    className="w-9 h-9 rounded-full bg-surface-container-high border border-outline text-primary-accent hover:border-error flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      delete
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
