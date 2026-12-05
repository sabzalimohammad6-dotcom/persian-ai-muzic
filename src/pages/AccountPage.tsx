import { FormEvent, useState } from 'react';
import { CREATORS, TRACKS, formatToman } from '../data/catalog';
import { CustomOrderRecord, Language, PageId, PurchasedTrack } from '../types';
import { CoverImage } from '../components/CoverImage';
import { downloadLicenseCertificate, downloadSynthesizedWavSample } from '../utils/audioEngine';

interface AccountPageProps {
  lang: Language;
  navigate: (page: PageId) => void;
  profileName: string;
  profileEmail: string;
  walletBalance: number;
  purchasedTracks: PurchasedTrack[];
  customOrders: CustomOrderRecord[];
  onUpdateProfile: (name: string, email: string) => void;
  onTopUpWallet: (amount: number) => void;
  onPlayTrackById: (trackId: string) => void;
  onApproveOrder: (orderId: string) => void;
}

export function AccountPage({
  lang,
  navigate,
  profileName,
  profileEmail,
  walletBalance,
  purchasedTracks,
  customOrders,
  onUpdateProfile,
  onTopUpWallet,
  onPlayTrackById,
  onApproveOrder,
}: AccountPageProps) {
  const isEn = lang === 'en';
  const [activeTab, setActiveTab] = useState<'downloads' | 'orders' | 'settings'>('downloads');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [draftName, setDraftName] = useState(profileName);
  const [draftEmail, setDraftEmail] = useState(profileEmail);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile(draftName.trim() || profileName, draftEmail.trim() || profileEmail);
    setToastMsg(
      isEn
        ? 'Account profile details updated successfully.'
        : 'اطلاعات حساب کاربری با موفقیت به‌روزرسانی شد.'
    );
  };

  const handleTopUp = (amount: number) => {
    onTopUpWallet(amount);
    setToastMsg(
      isEn
        ? `Wallet credited with ${formatToman(amount, lang)}.`
        : `مبلغ ${formatToman(amount, lang)} با موفقیت به کیف پول اضافه شد.`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
      {/* Profile & Quick Stats Banner */}
      <section
        aria-label={isEn ? 'Account overview' : 'اطلاعات حساب کاربری'}
        className="glass-box rounded-xl p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg"
      >
        <div className="flex items-center gap-gutter-md">
          <CoverImage
            src={CREATORS[0].avatar}
            alt={profileName}
            className="w-20 h-20 rounded-full object-cover border-2 border-cyan-accent shrink-0"
          />
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-md text-on-surface">{profileName}</h1>
              <span className="px-3 py-0.5 rounded-full bg-primary/20 border border-soft-violet/40 text-soft-violet font-label text-label-sm">
                {isEn ? 'Studio Pro Member' : 'عضو ویژه استودیو'}
              </span>
            </div>
            <span className="font-mono text-mono-md text-on-surface-variant">{profileEmail}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <div className="rounded-xl bg-surface-container-low border border-outline px-gutter-md py-3 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {isEn ? 'Purchased Tracks' : 'آثار خریداری‌شده'}
            </span>
            <span className="font-headline text-title-lg text-on-surface tabular-nums">
              {isEn
                ? `${purchasedTracks.length} Commercial Works`
                : `${purchasedTracks.length.toLocaleString('fa-IR')} اثر تجاری`}
            </span>
          </div>
          <div className="rounded-xl bg-surface-container-low border border-outline px-gutter-md py-3 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {isEn ? 'Custom Orders' : 'سفارش‌های اختصاصی'}
            </span>
            <span className="font-headline text-title-lg text-cyan-accent tabular-nums">
              {isEn
                ? `${customOrders.length} Active Projects`
                : `${customOrders.length.toLocaleString('fa-IR')} پروژه فعال`}
            </span>
          </div>
          <div className="rounded-xl bg-surface-container-low border border-outline px-gutter-md py-3 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">
              {isEn ? 'Wallet Balance' : 'موجودی کیف پول'}
            </span>
            <span className="font-headline text-title-lg text-soft-violet tabular-nums">
              {formatToman(walletBalance, lang)}
            </span>
          </div>
        </div>
      </section>

      {/* Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div
          className="flex flex-wrap items-center gap-gutter-xs"
          role="tablist"
          aria-label={isEn ? 'Account sections' : 'بخش‌های حساب کاربری'}
        >
          {[
            {
              id: 'downloads' as const,
              fa: 'آثار خریداری‌شده و دانلودها',
              en: 'Purchased Tracks & Downloads',
            },
            {
              id: 'orders' as const,
              fa: 'پیگیری سفارش‌های اختصاصی',
              en: 'Custom Music Orders',
            },
            {
              id: 'settings' as const,
              fa: 'تنظیمات و کیف پول',
              en: 'Settings & Wallet',
            },
          ].map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-2.5 rounded-full font-label text-label-lg transition-colors ${
                  selected
                    ? 'bg-primary text-on-primary'
                    : 'glass-box border border-outline text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {isEn ? tab.en : tab.fa}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => navigate('custom-order')}
          className="inline-flex items-center justify-center gap-gutter-xs px-5 py-2.5 rounded-full bg-surface-container-high border border-soft-violet/40 text-soft-violet hover:border-soft-violet font-label text-label-sm shrink-0 transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_circle
          </span>
          <span>{isEn ? 'New Custom Order' : 'ثبت سفارش اختصاصی جدید'}</span>
        </button>
      </div>

      {/* Interactive Action Toast */}
      {toastMsg && (
        <div className="rounded-xl bg-primary/15 border border-cyan-accent p-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-cyan-accent" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-md text-on-surface">{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-on-surface-variant hover:text-on-surface font-label text-label-sm shrink-0"
          >
            {isEn ? 'Dismiss' : 'بستن'}
          </button>
        </div>
      )}

      {/* TAB 1: Purchased Tracks & Downloads */}
      {activeTab === 'downloads' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-md">
          {purchasedTracks.map((item) => {
            const matchedTrack = TRACKS.find((t) => t.id === item.trackId) || TRACKS[0];
            return (
              <article
                key={item.id}
                className="glass-box rounded-xl p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg"
              >
                <div className="flex items-center gap-gutter-md">
                  <CoverImage
                    src={item.cover}
                    alt={isEn ? item.titleEn : item.titleFa}
                    className="w-20 h-20 rounded-lg object-cover border border-outline shrink-0"
                  />
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-primary/20 border border-cyan-accent/40 text-cyan-accent font-label text-label-sm">
                        {isEn ? item.licenseEn : item.licenseFa}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {item.formatInfo}
                      </span>
                    </div>
                    <h2 className="font-title text-title-lg text-on-surface">
                      {isEn ? item.titleEn : item.titleFa}
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {isEn ? item.purchaseDateEn : item.purchaseDateFa} ·{' '}
                      {isEn ? `License Code: ${item.licenseCode}` : `کد رهگیری مجوز: ${item.licenseCode}`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onPlayTrackById(item.trackId);
                      navigate('player');
                    }}
                    className="px-4 py-2.5 rounded-full bg-surface-container-low border border-outline text-on-surface hover:border-cyan-accent font-label text-label-sm inline-flex items-center gap-gutter-xs transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      play_arrow
                    </span>
                    <span>{isEn ? 'Play' : 'پخش'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadLicenseCertificate(
                        isEn ? item.titleEn : item.titleFa,
                        item.licenseCode,
                        profileName
                      );
                      setToastMsg(
                        isEn
                          ? `Official commercial ownership certificate (${item.licenseCode}) downloaded.`
                          : `گواهی رسمی مالکیت تجاری (کد ${item.licenseCode}) دانلود و آماده مشاهده است.`
                      );
                    }}
                    className="px-4 py-2.5 rounded-full bg-surface-container-low border border-outline text-on-surface hover:border-soft-violet font-label text-label-sm inline-flex items-center gap-gutter-xs transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      verified
                    </span>
                    <span>{isEn ? 'License Certificate' : 'گواهی مالکیت'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadSynthesizedWavSample(
                        `${item.licenseCode}-${matchedTrack.id}`,
                        matchedTrack.bpm * 2
                      );
                      setToastMsg(
                        isEn
                          ? `Studio WAV bundle download started for "${item.titleEn}".`
                          : `دریافت بسته کامل WAV 24-bit قطعه «${item.titleFa}» آغاز شد.`
                      );
                    }}
                    className="px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-primary-accent hover:text-on-primary-accent font-label text-label-sm inline-flex items-center gap-gutter-xs transition-colors"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      download
                    </span>
                    <span>{isEn ? 'Download Files' : 'دانلود فایل‌ها'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* TAB 2: Custom Music Orders Progress */}
      {activeTab === 'orders' && (
        <section role="tabpanel" className="flex flex-col gap-gutter-lg">
          {customOrders.map((ord) => {
            const steps = [
              { num: 1, fa: '۱. ثبت ایده', en: '1. Idea Brief', icon: 'check_circle' },
              { num: 2, fa: '۲. تولید استودیو', en: '2. Studio Production', icon: 'graphic_eq' },
              { num: 3, fa: '۳. بازبینی شما', en: '3. Client Review', icon: 'headphones' },
              { num: 4, fa: '۴. تحویل نهایی', en: '4. Final Delivery', icon: 'inventory_2' },
            ];
            return (
              <article
                key={ord.id}
                className="glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-lg"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <CoverImage
                      src={ord.cover}
                      alt={isEn ? ord.titleEn : ord.titleFa}
                      className="w-16 h-16 rounded-lg object-cover border border-outline shrink-0"
                    />
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center gap-gutter-xs">
                        <span className="font-mono text-mono-sm text-cyan-accent">
                          {isEn ? `Order ${ord.orderNumber}` : `سفارش ${ord.orderNumber}`}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            ord.isReviewReady
                              ? 'bg-cyan-accent/20 text-cyan-accent'
                              : 'bg-surface-container border border-soft-violet/40 text-soft-violet'
                          }`}
                        >
                          {isEn ? ord.statusEn : ord.statusFa}
                        </span>
                      </div>
                      <h2 className="font-title text-title-lg text-on-surface">
                        {isEn ? ord.titleEn : ord.titleFa}
                      </h2>
                    </div>
                  </div>
                  {ord.isReviewReady ? (
                    <button
                      type="button"
                      onClick={() => {
                        onApproveOrder(ord.id);
                        onPlayTrackById(TRACKS[0].id);
                        setToastMsg(
                          isEn
                            ? `Preview loaded for ${ord.orderNumber} and marked approved for final mastering!`
                            : `پیش‌نمایش سفارش ${ord.orderNumber} پخش و برای تحویل نهایی تایید شد.`
                        );
                      }}
                      className="px-5 py-2.5 rounded-full bg-primary text-on-primary hover:bg-primary-accent hover:text-on-primary-accent font-label text-label-sm shrink-0 transition-colors"
                    >
                      {isEn ? ord.etaEn : ord.etaFa}
                    </button>
                  ) : (
                    <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                      {isEn ? ord.etaEn : ord.etaFa}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                  {steps.map((st) => {
                    const done = ord.step > st.num;
                    const current = ord.step === st.num;
                    return (
                      <div
                        key={st.num}
                        className={`rounded-lg p-3 flex items-center gap-2 border ${
                          done
                            ? 'bg-primary/15 border-cyan-accent/50'
                            : current
                              ? 'bg-primary/25 border-cyan-accent'
                              : 'bg-surface-container-low border-outline'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-title-md ${
                            done
                              ? 'text-cyan-accent'
                              : current
                                ? 'text-soft-violet'
                                : 'text-on-surface-variant'
                          }`}
                          aria-hidden="true"
                        >
                          {done ? 'check_circle' : st.icon}
                        </span>
                        <span
                          className={`font-label text-label-sm ${
                            done || current ? 'text-on-surface' : 'text-on-surface-variant'
                          }`}
                        >
                          {isEn ? st.en : st.fa}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* TAB 3: Account Settings & Wallet */}
      {activeTab === 'settings' && (
        <section
          role="tabpanel"
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
        >
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-md"
          >
            <h2 className="font-title text-title-lg text-on-surface">
              {isEn ? 'Edit License Holder Profile' : 'ویرایش مشخصات صاحب امتیاز'}
            </h2>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="prof-name" className="font-label text-label-lg text-on-surface">
                {isEn ? 'Display / Brand Name' : 'نام نمایشی / برند'}
              </label>
              <input
                id="prof-name"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="rounded-lg bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="prof-email" className="font-label text-label-lg text-on-surface">
                {isEn ? 'Primary Email' : 'ایمیل اصلی'}
              </label>
              <input
                id="prof-email"
                type="email"
                dir="ltr"
                value={draftEmail}
                onChange={(e) => setDraftEmail(e.target.value)}
                className="rounded-lg bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface text-left font-mono focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              />
            </div>
            <div className="pt-gutter-sm">
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-primary text-on-primary hover:bg-primary-accent hover:text-on-primary-accent font-label text-label-lg transition-colors"
              >
                {isEn ? 'Save Account Changes' : 'ذخیره تغییرات حساب'}
              </button>
            </div>
          </form>

          <aside className="lg:col-span-5 glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-on-surface">
              {isEn ? 'Quick Wallet Top-Up' : 'شارژ سریع کیف پول'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {isEn
                ? 'Top up your studio wallet to receive 5% bonus credit on custom music orders and commercial track licenses.'
                : 'با شارژ کیف پول، در سفارش‌های اختصاصی و خرید لایسنس آثار ۵٪ اعتبار هدیه دریافت کنید.'}
            </p>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleTopUp(500000)}
                className="py-3 rounded-lg bg-surface-container-low border border-outline hover:border-cyan-accent font-mono text-mono-md text-on-surface transition-colors tabular-nums"
              >
                {isEn ? '+ 500,000 Toman' : '+ ۵۰۰,۰۰۰ تومان'}
              </button>
              <button
                type="button"
                onClick={() => handleTopUp(1000000)}
                className="py-3 rounded-lg bg-surface-container-low border border-outline hover:border-cyan-accent font-mono text-mono-md text-on-surface transition-colors tabular-nums"
              >
                {isEn ? '+ 1,000,000 Toman' : '+ ۱,۰۰۰,۰۰۰ تومان'}
              </button>
            </div>
          </aside>
        </section>
      )}
    </div>
  );
}
