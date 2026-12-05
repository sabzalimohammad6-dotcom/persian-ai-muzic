import { FormEvent, useState } from 'react';
import { formatToman } from '../data/catalog';
import { CartItem, Language, PageId } from '../types';
import { CoverImage } from '../components/CoverImage';

interface CheckoutPageProps {
  lang: Language;
  navigate: (page: PageId) => void;
  cartItems: CartItem[];
  walletBalance: number;
  profileName: string;
  profileEmail: string;
  onRemoveCartItem: (id: string) => void;
  onRestoreSampleCart: () => void;
  onCompletePurchase: (opts: {
    buyerName: string;
    buyerEmail: string;
    paymentMethodId: 'shetab' | 'wallet' | 'crypto';
    finalTotal: number;
  }) => void;
}

export function CheckoutPage({
  lang,
  navigate,
  cartItems,
  walletBalance,
  profileName,
  profileEmail,
  onRemoveCartItem,
  onRestoreSampleCart,
  onCompletePurchase,
}: CheckoutPageProps) {
  const isEn = lang === 'en';
  const [buyerName, setBuyerName] = useState(profileName);
  const [buyerPhone, setBuyerPhone] = useState('09123456789');
  const [buyerEmail, setBuyerEmail] = useState(profileEmail);
  const [paymentId, setPaymentId] = useState<'shetab' | 'wallet' | 'crypto'>('shetab');
  const [promoCode, setPromoCode] = useState('');
  const [discountRate, setDiscountRate] = useState(0);
  const [promoFeedback, setPromoFeedback] = useState<{
    text: string;
    tone: 'cyan' | 'warning' | 'error';
  } | null>(null);
  const [checkoutDoneMsg, setCheckoutDoneMsg] = useState<string | null>(null);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price, 0);
  const discount = Math.round(subtotal * discountRate);
  const finalTotal = Math.max(0, subtotal - discount);

  const paymentLabels: Record<'shetab' | 'wallet' | 'crypto', { fa: string; en: string }> = {
    shetab: { fa: 'درگاه پرداخت امن شتاب', en: 'Shetab Secure Gateway' },
    wallet: { fa: 'کیف پول Persian AI Muzic', en: 'Persian AI Muzic Wallet' },
    crypto: { fa: 'پرداخت رمزارزی (USDT / TON)', en: 'Crypto Payment (USDT / TON)' },
  };

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'AIMUZIC10') {
      setDiscountRate(0.1);
      setPromoFeedback({
        text: isEn ? '10% studio discount applied.' : 'کد تخفیف ۱۰٪ با موفقیت اعمال شد.',
        tone: 'cyan',
      });
    } else if (code === '') {
      setDiscountRate(0);
      setPromoFeedback({
        text: isEn ? 'Please enter a promo code.' : 'لطفاً یک کد تخفیف وارد کنید.',
        tone: 'warning',
      });
    } else {
      setDiscountRate(0);
      setPromoFeedback({
        text: isEn
          ? 'Invalid promo code (try: AIMUZIC10).'
          : 'کد تخفیف معتبر نیست (کد نمونه: AIMUZIC10).',
        tone: 'error',
      });
    }
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    if (paymentId === 'wallet' && walletBalance < finalTotal) {
      setPromoFeedback({
        text: isEn
          ? 'Insufficient wallet balance. Top up in Account or choose Shetab.'
          : 'موجودی کیف پول کافی نیست. از حساب کاربری شارژ کنید یا درگاه شتاب را انتخاب نمایید.',
        tone: 'error',
      });
      return;
    }

    onCompletePurchase({
      buyerName: buyerName.trim(),
      buyerEmail: buyerEmail.trim(),
      paymentMethodId: paymentId,
      finalTotal,
    });

    const methodName = isEn ? paymentLabels[paymentId].en : paymentLabels[paymentId].fa;
    setCheckoutDoneMsg(
      isEn
        ? `Transaction confirmed via "${methodName}". Download links & ownership certificates have been sent to ${buyerEmail.trim()} and added to your Account.`
        : `تراکنش از طریق «${methodName}» تایید شد. لینک دانلود و گواهی مالکیت به ${buyerEmail.trim()} ارسال و به حساب کاربری اضافه گردید.`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
      {/* Page Title & Back Link */}
      <section
        aria-label={isEn ? 'Checkout Header' : 'عنوان صفحه پرداخت'}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-cyan-accent">
            {isEn ? 'Complete Order & Studio Delivery' : 'تکمیل خرید و دریافت فایل استودیویی'}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            {isEn ? 'Cart & Final Checkout' : 'سبد خرید و پرداخت نهایی'}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
            {isEn
              ? 'Immediately after payment confirmation, your 24-bit WAV download links and official commercial license certificate are delivered.'
              : 'پس از تایید پرداخت، لینک دانلود باکیفیت WAV 24-bit و گواهی رسمی مالکیت تجاری بلافاصله به ایمیل شما ارسال می‌شود.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('custom-order')}
          className="inline-flex items-center gap-gutter-xs px-4 py-2.5 rounded-full glass-box border border-outline text-on-surface hover:border-cyan-accent font-label text-label-sm shrink-0 transition-colors whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {isEn ? 'arrow_back' : 'arrow_forward'}
          </span>
          <span>{isEn ? 'Back to Custom Order' : 'بازگشت به سفارش اختصاصی'}</span>
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* 1. Cart Items */}
          <section
            aria-label={isEn ? 'Selected items' : 'آثار انتخاب‌شده'}
            className="glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-mono-md flex items-center justify-center shrink-0">
                  {isEn ? '1' : '۱'}
                </span>
                <h2 className="font-title text-title-lg text-on-surface">
                  {isEn ? 'Items in Your Cart' : 'آثار موجود در سبد خرید'}
                </h2>
              </div>
              <span className="font-label text-label-sm text-cyan-accent tabular-nums">
                {isEn
                  ? `${cartItems.length} items ready`
                  : `${cartItems.length.toLocaleString('fa-IR')} مورد آماده پرداخت`}
              </span>
            </div>

            {cartItems.length === 0 ? (
              <div className="rounded-xl bg-surface-container-low border border-outline p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-headline-lg text-on-surface-variant"
                  aria-hidden="true"
                >
                  shopping_bag
                </span>
                <p className="font-title text-title-md text-on-surface">
                  {isEn ? 'Your cart is currently empty' : 'سبد خرید شما در حال حاضر خالی است'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={onRestoreSampleCart}
                    className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-sm hover:bg-primary-accent hover:text-on-primary-accent transition-colors"
                  >
                    {isEn ? 'Restore Sample Items' : 'بازگردانی اقلام نمونه'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('search')}
                    className="px-5 py-2.5 rounded-full bg-surface-container-high border border-outline text-on-surface font-label text-label-sm hover:border-cyan-accent transition-colors"
                  >
                    {isEn ? 'Browse Library' : 'مشاهده کتابخانه موسیقی'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-md">
                {cartItems.map((item) => (
                  <article
                    key={item.id}
                    className="cart-item rounded-xl bg-surface-container-low border border-outline p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
                  >
                    <div className="flex items-center gap-gutter-md">
                      <CoverImage
                        src={item.cover}
                        alt={isEn ? item.titleEn : item.titleFa}
                        className="w-20 h-20 rounded-lg object-cover shrink-0 border border-outline"
                      />
                      <div className="flex flex-col gap-gutter-xs">
                        <div className="flex flex-wrap items-center gap-gutter-xs">
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                              item.kind === 'custom'
                                ? 'bg-primary/20 border border-cyan-accent/40 text-cyan-accent'
                                : 'bg-surface-container border border-soft-violet/40 text-soft-violet'
                            }`}
                          >
                            {isEn ? item.badgeEn : item.badgeFa}
                          </span>
                          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                            {isEn ? item.metaEn : item.metaFa}
                          </span>
                        </div>
                        <h3 className="font-title text-title-md text-on-surface">
                          {isEn ? item.titleEn : item.titleFa}
                        </h3>
                        <p className="font-body text-body-md text-on-surface-variant">
                          {isEn ? item.subtitleEn : item.subtitleFa}
                        </p>
                      </div>
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-gutter-sm shrink-0">
                      <span className="font-headline text-title-lg text-soft-violet tabular-nums">
                        {formatToman(item.price, lang)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveCartItem(item.id)}
                        className="inline-flex items-center gap-1 text-on-surface-variant hover:text-error font-label text-label-sm transition-colors"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          delete
                        </span>
                        <span>{isEn ? 'Remove' : 'حذف'}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* 2. Buyer & License Holder Info */}
          <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="flex flex-col gap-gutter-lg">
            <section
              aria-label={isEn ? 'Buyer details' : 'مشخصات خریدار و صاحب امتیاز'}
              className="glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-sm">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-mono-md flex items-center justify-center shrink-0">
                  {isEn ? '2' : '۲'}
                </span>
                <h2 className="font-title text-title-lg text-on-surface">
                  {isEn
                    ? 'Buyer Details & License Certificate Holder'
                    : 'مشخصات خریدار و صدور گواهی مالکیت'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="buyer-name" className="font-label text-label-lg text-on-surface">
                    {isEn ? 'Full Name or Brand Name' : 'نام و نام خانوادگی یا نام برند'}
                  </label>
                  <input
                    id="buyer-name"
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="rounded-lg bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="buyer-phone" className="font-label text-label-lg text-on-surface">
                    {isEn ? 'Mobile Number (SMS Alerts)' : 'شماره موبایل (اطلاع‌رسانی پیامکی)'}
                  </label>
                  <input
                    id="buyer-phone"
                    type="tel"
                    dir="ltr"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="rounded-lg bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface text-left font-mono focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="buyer-email" className="font-label text-label-lg text-on-surface">
                  {isEn
                    ? 'Email for Download Links & License PDF'
                    : 'ایمیل دریافت لینک دانلود و سند لایسنس'}
                </label>
                <input
                  id="buyer-email"
                  type="email"
                  dir="ltr"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  className="rounded-lg bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface text-left font-mono focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
                />
              </div>
            </section>

            {/* 3. Payment Method */}
            <section
              aria-label={isEn ? 'Payment Method' : 'انتخاب روش پرداخت'}
              className="glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-sm">
                <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-mono-md flex items-center justify-center shrink-0">
                  {isEn ? '3' : '۳'}
                </span>
                <h2 className="font-title text-title-lg text-on-surface">
                  {isEn ? 'Payment Method' : 'روش پرداخت'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                <button
                  type="button"
                  onClick={() => setPaymentId('shetab')}
                  className={`rounded-xl p-gutter-md text-start flex flex-col gap-gutter-xs transition-colors border ${
                    paymentId === 'shetab'
                      ? 'bg-primary/20 border-cyan-accent'
                      : 'bg-surface-container-low border-outline hover:border-soft-violet'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="material-symbols-outlined text-headline-md text-cyan-accent" aria-hidden="true">
                      credit_card
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-accent/20 text-cyan-accent font-label text-label-sm">
                      {isEn ? 'Recommended' : 'پیشنهادی'}
                    </span>
                  </div>
                  <span className="font-title text-title-md text-on-surface">
                    {isEn ? 'Shetab Gateway' : 'درگاه شتاب'}
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">
                    {isEn ? 'All Shetab banking cards supported' : 'کلیه کارت‌های بانکی عضو شبکه شتاب'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentId('wallet')}
                  className={`rounded-xl p-gutter-md text-start flex flex-col gap-gutter-xs transition-colors border ${
                    paymentId === 'wallet'
                      ? 'bg-primary/20 border-cyan-accent'
                      : 'bg-surface-container-low border-outline hover:border-soft-violet'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="material-symbols-outlined text-headline-md text-soft-violet" aria-hidden="true">
                      account_balance_wallet
                    </span>
                  </div>
                  <span className="font-title text-title-md text-on-surface">
                    {isEn ? 'Account Wallet' : 'کیف پول حساب'}
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                    {isEn
                      ? `Balance: ${formatToman(walletBalance, lang)}`
                      : `موجودی فعلی: ${formatToman(walletBalance, lang)}`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentId('crypto')}
                  className={`rounded-xl p-gutter-md text-start flex flex-col gap-gutter-xs transition-colors border ${
                    paymentId === 'crypto'
                      ? 'bg-primary/20 border-cyan-accent'
                      : 'bg-surface-container-low border-outline hover:border-soft-violet'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="material-symbols-outlined text-headline-md text-primary-accent" aria-hidden="true">
                      currency_bitcoin
                    </span>
                  </div>
                  <span className="font-title text-title-md text-on-surface">
                    {isEn ? 'Crypto Payment' : 'پرداخت رمزارزی'}
                  </span>
                  <span className="font-body text-body-md text-on-surface-variant">
                    {isEn ? 'Instant settlement with USDT or TON' : 'تسویه آنی با USDT یا شبکه TON'}
                  </span>
                </button>
              </div>
            </section>
          </form>
        </div>

        {/* Sticky Order Summary & Pay CTA */}
        <aside
          aria-label={isEn ? 'Billing Summary' : 'خلاصه صورت‌حساب'}
          className="lg:col-span-4 glass-box rounded-xl p-gutter-lg flex flex-col gap-gutter-md lg:sticky lg:top-28"
        >
          <h2 className="font-title text-title-lg text-on-surface">
            {isEn ? 'Order Summary' : 'خلاصه صورت‌حساب'}
          </h2>

          {/* Promo Code */}
          <div className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-outline-variant">
            <label htmlFor="promo-input" className="font-label text-label-sm text-on-surface-variant">
              {isEn ? 'Promo Code (sample: AIMUZIC10)' : 'کد تخفیف (کد نمونه: AIMUZIC10)'}
            </label>
            <div className="flex items-center gap-gutter-xs">
              <input
                id="promo-input"
                type="text"
                dir="ltr"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="AIMUZIC10"
                className="w-full rounded-lg bg-surface-container-low border border-outline px-3 py-2.5 text-mono-md font-mono text-on-surface text-left placeholder:text-on-surface-variant focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              />
              <button
                type="button"
                onClick={applyPromo}
                className="px-4 py-2.5 rounded-lg bg-surface-container-high border border-outline text-on-surface hover:border-cyan-accent font-label text-label-sm shrink-0 transition-colors"
              >
                {isEn ? 'Apply' : 'اعمال'}
              </button>
            </div>
            {promoFeedback && (
              <p
                className={`font-label text-label-sm ${
                  promoFeedback.tone === 'cyan'
                    ? 'text-cyan-accent'
                    : promoFeedback.tone === 'warning'
                      ? 'text-warning'
                      : 'text-error'
                }`}
              >
                {promoFeedback.text}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-gutter-sm pb-gutter-md border-b border-outline-variant">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-variant">
                {isEn ? 'Subtotal:' : 'جمع کل آثار:'}
              </span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {formatToman(subtotal, lang)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-variant">
                {isEn ? 'Discount:' : 'تخفیف:'}
              </span>
              <span className="font-mono text-mono-md text-cyan-accent tabular-nums">
                {discount > 0
                  ? `${formatToman(discount, lang)}−`
                  : formatToman(0, lang)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-variant">
                {isEn ? 'VAT:' : 'مالیات بر ارزش افزوده:'}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">
                {isEn ? 'Included' : 'شامل قیمت'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-variant">
                {isEn ? 'Selected Method:' : 'درگاه انتخابی:'}
              </span>
              <span className="font-label text-label-sm text-on-surface">
                {isEn ? paymentLabels[paymentId].en : paymentLabels[paymentId].fa}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between">
              <span className="font-title text-title-md text-on-surface">
                {isEn ? 'Total Payable:' : 'مبلغ قابل پرداخت:'}
              </span>
              <span className="font-headline text-headline-md text-soft-violet tabular-nums">
                {formatToman(finalTotal, lang)}
              </span>
            </div>

            <button
              type="submit"
              form="checkout-form"
              disabled={cartItems.length === 0}
              className={`w-full py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-accent hover:text-on-primary-accent transition-colors flex items-center justify-center gap-gutter-sm ${
                cartItems.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                lock
              </span>
              <span>
                {isEn ? 'Pay Now & Unlock Downloads' : 'پرداخت نهایی و دریافت آنی فایل‌ها'}
              </span>
            </button>

            {checkoutDoneMsg && (
              <div className="rounded-xl bg-primary/15 border border-cyan-accent p-gutter-md flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-xs text-cyan-accent font-title text-title-md">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    verified
                  </span>
                  <span>{isEn ? 'Payment Confirmed' : 'پرداخت با موفقیت ثبت شد'}</span>
                </div>
                <p className="font-body text-body-md text-on-surface">{checkoutDoneMsg}</p>
                <button
                  type="button"
                  onClick={() => navigate('account')}
                  className="self-start font-label text-label-sm text-soft-violet underline mt-1"
                >
                  {isEn ? 'Open My Downloads' : 'مشاهده در دانلودهای حساب کاربری'}
                </button>
              </div>
            )}
          </div>

          <ul className="pt-gutter-sm flex flex-col gap-gutter-xs text-on-surface-variant font-body text-body-md">
            <li className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-cyan-accent" aria-hidden="true">
                verified_user
              </span>
              <span>
                {isEn
                  ? 'Encrypted bank-grade payment security'
                  : 'پرداخت امن با رمزنگاری استاندارد بانکی'}
              </span>
            </li>
            <li className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-cyan-accent" aria-hidden="true">
                bolt
              </span>
              <span>
                {isEn
                  ? 'Instant WAV + PDF license delivery'
                  : 'ارسال فوری لینک دانلود WAV + سند PDF'}
              </span>
            </li>
            <li className="flex items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-title-md text-cyan-accent" aria-hidden="true">
                support_agent
              </span>
              <span>
                {isEn
                  ? 'Dedicated studio support at every step'
                  : 'پشتیبانی تخصصی استودیو در تمام مراحل'}
              </span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
