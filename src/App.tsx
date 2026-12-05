import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CART_ITEMS,
  INITIAL_CUSTOM_ORDERS,
  INITIAL_PURCHASED_TRACKS,
  TRACKS,
} from './data/catalog';
import {
  CartItem,
  CustomOrderRecord,
  Language,
  PageId,
  PurchasedTrack,
  Track,
} from './types';
import { audioEngine } from './utils/audioEngine';
import { SpatialBackgroundCanvas } from './components/SpatialBackgroundCanvas';
import { FavoritesDrawer, SiteFooter, SiteHeader } from './components/SiteShell';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { FullscreenPlayerPage } from './pages/FullscreenPlayerPage';
import { CustomOrderPage } from './pages/CustomOrderPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';

export default function App() {
  const [page, setPage] = useState<PageId>('home');
  const [lang, setLang] = useState<Language>('fa');

  // Shared Audio Player State
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(72); // matches ۰۱:۱۲ initial state
  const [volume, setVolume] = useState(0.75);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  // Shared Commerce & User State
  const [cartItems, setCartItems] = useState<CartItem[]>(INITIAL_CART_ITEMS);
  const [favorites, setFavorites] = useState<string[]>([TRACKS[0].id]);
  const [followedCreators, setFollowedCreators] = useState<string[]>([]);
  const [purchasedTracks, setPurchasedTracks] = useState<PurchasedTrack[]>(INITIAL_PURCHASED_TRACKS);
  const [customOrders, setCustomOrders] = useState<CustomOrderRecord[]>(INITIAL_CUSTOM_ORDERS);
  const [walletBalance, setWalletBalance] = useState(1800000);
  const [profileName, setProfileName] = useState('استودیو خلاق آوا');
  const [profileEmail, setProfileEmail] = useState('studio@avacreative.ir');

  // Search pre-filter state (when clicking category cards)
  const [searchSeed, setSearchSeed] = useState<{
    genre: string;
    mood: string;
    query: string;
    nonce: number;
  }>({ genre: 'all', mood: 'all', query: '', nonce: 0 });

  // UI Overlays
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [toastBanner, setToastBanner] = useState<string | null>(null);

  const currentTrack = TRACKS[currentTrackIndex] || TRACKS[0];
  const isEn = lang === 'en';

  // Keep <html lang dir> synced
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
  }, [lang]);

  // Web Audio playback lifecycle
  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (isPlaying) {
      audioEngine.start(currentTrack.synthPreset, currentTrack.bpm);
    } else {
      audioEngine.stop();
    }
    return () => {
      audioEngine.stop();
    };
  }, [isPlaying, currentTrack]);

  // Playback progress timer
  const handleNextTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => {
      if (shuffle) {
        return Math.floor(Math.random() * TRACKS.length);
      }
      return (prev + 1) % TRACKS.length;
    });
    setElapsedSec(0);
    setIsPlaying(true);
  }, [shuffle]);

  const handlePrevTrack = useCallback(() => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setElapsedSec(0);
    setIsPlaying(true);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) {
          if (repeat) return 0;
          handleNextTrack();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentTrack.durationSec, repeat, handleNextTrack]);

  // Auto-dismiss transient toast
  useEffect(() => {
    if (!toastBanner) return;
    const t = window.setTimeout(() => setToastBanner(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastBanner]);

  const navigate = useCallback((nextPage: PageId, hash?: string) => {
    setPage(nextPage);
    if (hash) {
      window.setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handlePlayTrack = (index: number) => {
    if (currentTrackIndex === index) {
      setIsPlaying((p) => !p);
    } else {
      setCurrentTrackIndex(index);
      setElapsedSec(0);
      setIsPlaying(true);
    }
  };

  const handlePlayTrackById = (trackId: string) => {
    const idx = TRACKS.findIndex((t) => t.id === trackId);
    if (idx >= 0) {
      setCurrentTrackIndex(idx);
      setElapsedSec(0);
      setIsPlaying(true);
    }
  };

  const handleAddTrackToCart = (track: Track) => {
    const already = cartItems.some((c) => c.trackId === track.id);
    if (already) {
      setCartItems((prev) => [
        ...prev,
        {
          id: `track-${track.id}-${Date.now()}`,
          kind: 'track',
          trackId: track.id,
          titleFa: `${track.titleFa} — ${track.artistFa}`,
          titleEn: `${track.titleEn} — ${track.artistEn}`,
          subtitleFa: `خروجی ${track.format} + مجوز استفاده نامحدود تبلیغاتی`,
          subtitleEn: `${track.format} + Unlimited commercial license`,
          metaFa: `${track.durationFa} · ${track.bpm.toLocaleString('fa-IR')} BPM`,
          metaEn: `${track.durationEn} · ${track.bpm} BPM`,
          badgeFa: 'لایسنس تجاری',
          badgeEn: 'Commercial License',
          price: track.price,
          cover: track.cover,
        },
      ]);
    } else {
      setCartItems((prev) => [
        ...prev,
        {
          id: `track-${track.id}-${Date.now()}`,
          kind: 'track',
          trackId: track.id,
          titleFa: `${track.titleFa} — ${track.artistFa}`,
          titleEn: `${track.titleEn} — ${track.artistEn}`,
          subtitleFa: `خروجی ${track.format} + مجوز استفاده نامحدود تبلیغاتی`,
          subtitleEn: `${track.format} + Unlimited commercial license`,
          metaFa: `${track.durationFa} · ${track.bpm.toLocaleString('fa-IR')} BPM`,
          metaEn: `${track.durationEn} · ${track.bpm} BPM`,
          badgeFa: 'لایسنس تجاری',
          badgeEn: 'Commercial License',
          price: track.price,
          cover: track.cover,
        },
      ]);
    }
    setToastBanner(
      isEn
        ? `"${track.titleEn}" added to cart.`
        : `قطعه «${track.titleFa}» به سبد خرید اضافه شد.`
    );
  };

  const handleToggleFavorite = (trackId: string) => {
    setFavorites((prev) =>
      prev.includes(trackId) ? prev.filter((id) => id !== trackId) : [...prev, trackId]
    );
  };

  const handleToggleFollowCreator = (creatorId: string) => {
    setFollowedCreators((prev) =>
      prev.includes(creatorId) ? prev.filter((id) => id !== creatorId) : [...prev, creatorId]
    );
  };

  const handleSubmitCustomOrder = (item: CartItem, orderRecord: CustomOrderRecord) => {
    setCartItems((prev) => [item, ...prev]);
    setCustomOrders((prev) => [orderRecord, ...prev]);
  };

  const handleCompletePurchase = (opts: {
    buyerName: string;
    buyerEmail: string;
    paymentMethodId: 'shetab' | 'wallet' | 'crypto';
    finalTotal: number;
  }) => {
    if (opts.paymentMethodId === 'wallet') {
      setWalletBalance((prev) => Math.max(0, prev - opts.finalTotal));
    }
    const newPurchases: PurchasedTrack[] = cartItems.map((item, idx) => ({
      id: `pur-${Date.now()}-${idx}`,
      trackId: item.trackId || TRACKS[0].id,
      titleFa: item.titleFa,
      titleEn: item.titleEn,
      licenseFa: item.kind === 'custom' ? 'مالکیت انحصاری سفارش' : 'لایسنس تجاری نامحدود',
      licenseEn: item.kind === 'custom' ? 'Exclusive Custom Ownership' : 'Unlimited Commercial License',
      formatInfo: item.metaFa,
      purchaseDateFa: 'تاریخ خرید: ۱۲ آذر ۱۴۰۵',
      purchaseDateEn: 'Purchased: Dec 03, 2026',
      licenseCode: `PAM-${Math.floor(89000 + Math.random() * 9999)}`,
      cover: item.cover,
    }));
    setPurchasedTracks((prev) => [...newPurchases, ...prev]);
    setCartItems([]);
  };

  const handleApproveOrder = (orderId: string) => {
    setCustomOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              step: 4,
              isReviewReady: false,
              statusFa: 'تاییدشده · تحویل نهایی',
              statusEn: 'Approved · Final Delivery',
              etaFa: 'تکمیل شده',
              etaEn: 'Completed',
            }
          : o
      )
    );
  };

  const favoriteTracks = useMemo(
    () => TRACKS.filter((t) => favorites.includes(t.id)),
    [favorites]
  );

  return (
    <div className="min-h-screen relative">
      <SpatialBackgroundCanvas page={page} isPlaying={isPlaying} />

      {page !== 'player' && (
        <SiteHeader
          currentPage={page}
          lang={lang}
          setLang={setLang}
          navigate={navigate}
          cartCount={cartItems.length}
          favoritesCount={favorites.length}
          onOpenFavorites={() => setFavoritesOpen(true)}
        />
      )}

      {page === 'player' ? (
        <FullscreenPlayerPage
          lang={lang}
          setLang={setLang}
          navigate={navigate}
          currentTrack={currentTrack}
          currentTrackIndex={currentTrackIndex}
          isPlaying={isPlaying}
          elapsedSec={elapsedSec}
          volume={volume}
          shuffle={shuffle}
          repeat={repeat}
          favorites={favorites}
          cartCount={cartItems.length}
          onPlayTrack={handlePlayTrack}
          onTogglePlay={() => setIsPlaying((p) => !p)}
          onPrevTrack={handlePrevTrack}
          onNextTrack={handleNextTrack}
          onSeek={(ratio) => setElapsedSec(Math.round(ratio * currentTrack.durationSec))}
          onSeekToSeconds={(sec) => {
            setElapsedSec(sec);
            setIsPlaying(true);
          }}
          onSetVolume={setVolume}
          onToggleShuffle={() => setShuffle((s) => !s)}
          onToggleRepeat={() => setRepeat((r) => !r)}
          onToggleFavorite={handleToggleFavorite}
          onAddTrackToCart={handleAddTrackToCart}
        />
      ) : (
        <main className="relative z-10">
          {page === 'home' && (
            <HomePage
              lang={lang}
              navigate={navigate}
              currentTrack={currentTrack}
              currentTrackIndex={currentTrackIndex}
              isPlaying={isPlaying}
              elapsedSec={elapsedSec}
              volume={volume}
              shuffle={shuffle}
              repeat={repeat}
              favorites={favorites}
              followedCreators={followedCreators}
              onPlayTrack={handlePlayTrack}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onPrevTrack={handlePrevTrack}
              onNextTrack={handleNextTrack}
              onSeek={(ratio) => setElapsedSec(Math.round(ratio * currentTrack.durationSec))}
              onSetVolume={setVolume}
              onToggleShuffle={() => setShuffle((s) => !s)}
              onToggleRepeat={() => setRepeat((r) => !r)}
              onToggleFavorite={handleToggleFavorite}
              onToggleFollowCreator={handleToggleFollowCreator}
              onAddTrackToCart={handleAddTrackToCart}
              onOpenCategoryFilter={(opts) => {
                setSearchSeed({
                  genre: opts.genre || 'all',
                  mood: opts.mood || 'all',
                  query: opts.query || '',
                  nonce: Date.now(),
                });
                navigate('search');
              }}
            />
          )}

          {page === 'search' && (
            <SearchPage
              key={searchSeed.nonce}
              lang={lang}
              navigate={navigate}
              initialGenre={searchSeed.genre}
              initialMood={searchSeed.mood}
              initialQuery={searchSeed.query}
              currentTrackIndex={currentTrackIndex}
              isPlaying={isPlaying}
              onPlayTrack={handlePlayTrack}
              onAddTrackToCart={handleAddTrackToCart}
            />
          )}

          {page === 'custom-order' && (
            <CustomOrderPage
              lang={lang}
              navigate={navigate}
              onSubmitCustomOrder={handleSubmitCustomOrder}
            />
          )}

          {page === 'checkout' && (
            <CheckoutPage
              lang={lang}
              navigate={navigate}
              cartItems={cartItems}
              walletBalance={walletBalance}
              profileName={profileName}
              profileEmail={profileEmail}
              onRemoveCartItem={(id) =>
                setCartItems((prev) => prev.filter((item) => item.id !== id))
              }
              onRestoreSampleCart={() => setCartItems(INITIAL_CART_ITEMS)}
              onCompletePurchase={handleCompletePurchase}
            />
          )}

          {page === 'account' && (
            <AccountPage
              lang={lang}
              navigate={navigate}
              profileName={profileName}
              profileEmail={profileEmail}
              walletBalance={walletBalance}
              purchasedTracks={purchasedTracks}
              customOrders={customOrders}
              onUpdateProfile={(name, email) => {
                setProfileName(name);
                setProfileEmail(email);
              }}
              onTopUpWallet={(amount) => setWalletBalance((b) => b + amount)}
              onPlayTrackById={handlePlayTrackById}
              onApproveOrder={handleApproveOrder}
            />
          )}
        </main>
      )}

      {page !== 'player' && <SiteFooter lang={lang} navigate={navigate} />}

      <FavoritesDrawer
        open={favoritesOpen}
        onClose={() => setFavoritesOpen(false)}
        lang={lang}
        favoriteTracks={favoriteTracks}
        onPlayTrack={(track) => {
          const idx = TRACKS.findIndex((t) => t.id === track.id);
          if (idx >= 0) handlePlayTrack(idx);
          setFavoritesOpen(false);
          navigate('player');
        }}
        onToggleFavorite={handleToggleFavorite}
        onAddTrackToCart={handleAddTrackToCart}
      />

      {toastBanner && (
        <div
          role="status"
          className="fixed bottom-6 start-6 z-50 rounded-full glass-box border border-cyan-accent px-gutter-lg py-3 flex items-center gap-gutter-sm shadow-2xl"
        >
          <span className="material-symbols-outlined text-title-md text-cyan-accent" aria-hidden="true">
            shopping_bag
          </span>
          <span className="font-label text-label-sm text-on-surface">{toastBanner}</span>
          <button
            type="button"
            onClick={() => {
              setToastBanner(null);
              navigate('checkout');
            }}
            className="font-label text-label-sm text-soft-violet hover:underline ms-2"
          >
            {isEn ? 'Checkout' : 'سبد خرید'}
          </button>
        </div>
      )}
    </div>
  );
}
