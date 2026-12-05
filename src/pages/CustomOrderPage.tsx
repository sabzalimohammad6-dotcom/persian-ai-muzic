import { FormEvent, useState } from 'react';
import { CUSTOM_3D_MIC_IMAGE, formatToman } from '../data/catalog';
import { CartItem, CustomOrderRecord, Language, PageId } from '../types';
import { CoverImage } from '../components/CoverImage';

interface CustomOrderPageProps {
  lang: Language;
  navigate: (page: PageId) => void;
  onSubmitCustomOrder: (item: CartItem, orderRecord: CustomOrderRecord) => void;
}

const USE_CASES = [
  {
    id: 'commercial',
    icon: 'campaign',
    iconColor: 'text-cyan-accent',
    titleFa: 'تیزر تبلیغاتی و برند',
    titleEn: 'Brand Commercial & Ad',
    descFa: 'موسیقی امضا و هویت صوتی اختصاصی',
    descEn: 'Signature sound and custom sonic branding',
    price: 950000,
  },
  {
    id: 'ceremony',
    icon: 'celebration',
    iconColor: 'text-soft-violet',
    titleFa: 'مراسم و لحظه خاص',
    titleEn: 'Special Event & Wedding',
    descFa: 'عروسی، سالگرد، تولد و هدیه ماندگار',
    descEn: 'Weddings, anniversaries, birthdays & gifts',
    price: 850000,
  },
  {
    id: 'gaming',
    icon: 'sports_esports',
    iconColor: 'text-primary-accent',
    titleFa: 'بازی، پادکست و یوتیوب',
    titleEn: 'Gaming, Podcast & YouTube',
    descFa: 'لوپ‌شونده بدون کپی‌رایت با ترک‌های جدا',
    descEn: 'Seamless royalty-free loops with full stems',
    price: 780000,
  },
  {
    id: 'film',
    icon: 'movie',
    iconColor: 'text-cyan-accent',
    titleFa: 'موسیقی متن فیلم',
    titleEn: 'Film & Cinema Score',
    descFa: 'ارکسترال سینمایی هماهنگ با سکانس',
    descEn: 'Cinematic orchestral cue synced to picture',
    price: 1200000,
  },
];

const GENRES = [
  { fa: 'سینمایی ارکسترال', en: 'Cinematic Orchestral' },
  { fa: 'پاپ مدرن', en: 'Modern Pop' },
  { fa: 'الکترونیک و سایبرپانک', en: 'Electronic & Cyberpunk' },
  { fa: 'تلفیقی سنتی ایرانی', en: 'Persian Traditional Fusion' },
  { fa: 'امبینت و آرامش‌بخش', en: 'Ambient & Relaxing' },
];

const MOODS = [
  { fa: 'حماسی و انگیزشی', en: 'Epic & Inspiring' },
  { fa: 'عاشقانه و لطیف', en: 'Romantic & Gentle' },
  { fa: 'پرانرژی و مدرن', en: 'Energetic & Modern' },
  { fa: 'نوستالژیک', en: 'Nostalgic' },
];

const VOCALS = [
  {
    id: 'inst',
    labelFa: 'بی‌کلام (Instrumental)',
    labelEn: 'Instrumental',
    chipFa: 'بی‌کلام (Instrumental)',
    chipEn: 'Instrumental',
    extra: 0,
  },
  {
    id: 'fa-vocal',
    labelFa: 'با صدای فارسی (AI Vocal)',
    labelEn: 'Persian AI Vocal',
    chipFa: 'با صدای فارسی (+۲۵۰ هزار)',
    chipEn: 'Persian Vocal (+250k)',
    extra: 250000,
  },
  {
    id: 'en-vocal',
    labelFa: 'با صدای انگلیسی',
    labelEn: 'English AI Vocal',
    chipFa: 'با صدای انگلیسی (+۲۵۰ هزار)',
    chipEn: 'English Vocal (+250k)',
    extra: 250000,
  },
];

const DURATIONS = [
  { id: '60s', labelFa: '۶۰ ثانیه', labelEn: '60 sec', optFa: '۶۰ ثانیه (استاندارد تیزر)', optEn: '60 Seconds (Commercial Standard)', extra: 0 },
  { id: '2-3m', labelFa: '۲ تا ۳ دقیقه', labelEn: '2–3 min', optFa: '۲ تا ۳ دقیقه (+۲۰۰,۰۰۰ تومان)', optEn: '2–3 Minutes (+200,000 Toman)', extra: 200000 },
  { id: '4m+', labelFa: '۴+ دقیقه', labelEn: '4+ min', optFa: '۴+ دقیقه کامل (+۴۰۰,۰۰۰ تومان)', optEn: '4+ Minutes Full (+400,000 Toman)', extra: 400000 },
];

const DELIVERIES = [
  { id: '72h', labelFa: '۷۲ ساعت (استاندارد)', labelEn: '72h (Standard)', optFa: 'تحویل استاندارد (۷۲ ساعت)', optEn: 'Standard Delivery (72 Hours)', extra: 0 },
  { id: '24h', labelFa: '۲۴ ساعت (فوری)', labelEn: '24h (Express)', optFa: 'تحویل فوری استودیویی (۲۴ ساعت · +۳۰۰,۰۰۰ تومان)', optEn: 'Express Studio Delivery (24h · +300,000 Toman)', extra: 300000 },
];

export function CustomOrderPage({ lang, navigate, onSubmitCustomOrder }: CustomOrderPageProps) {
  const isEn = lang === 'en';
  const [selectedUseCase, setSelectedUseCase] = useState(USE_CASES[0]);
  const [selectedGenre, setSelectedGenre] = useState(GENRES[0]);
  const [selectedMood, setSelectedMood] = useState(MOODS[0]);
  const [selectedVocal, setSelectedVocal] = useState(VOCALS[0]);
  const [durationId, setDurationId] = useState('60s');
  const [deliveryId, setDeliveryId] = useState('72h');
  const [notes, setNotes] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const durationObj = DURATIONS.find((d) => d.id === durationId) || DURATIONS[0];
  const deliveryObj = DELIVERIES.find((d) => d.id === deliveryId) || DELIVERIES[0];
  const total =
    selectedUseCase.price + selectedVocal.extra + durationObj.extra + deliveryObj.extra;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const orderNum = `#ORD-${Math.floor(4120 + Math.random() * 800)}`;
    const id = `custom-${Date.now()}`;

    const cartItem: CartItem = {
      id,
      kind: 'custom',
      titleFa: `${selectedUseCase.titleFa} — ${selectedGenre.fa}`,
      titleEn: `${selectedUseCase.titleEn} — ${selectedGenre.en}`,
      subtitleFa: `${selectedMood.fa} · ${selectedVocal.labelFa} + ترک‌های Stems`,
      subtitleEn: `${selectedMood.en} · ${selectedVocal.labelEn} + Stems`,
      metaFa: `${durationObj.labelFa} · تحویل ${deliveryObj.labelFa}`,
      metaEn: `${durationObj.labelEn} · ${deliveryObj.labelEn}`,
      badgeFa: 'سفارش اختصاصی',
      badgeEn: 'Custom Order',
      price: total,
      cover: CUSTOM_3D_MIC_IMAGE,
    };

    const orderRecord: CustomOrderRecord = {
      id,
      orderNumber: orderNum,
      titleFa: `${selectedUseCase.titleFa} — ${selectedGenre.fa}`,
      titleEn: `${selectedUseCase.titleEn} — ${selectedGenre.en}`,
      statusFa: 'ثبت‌شده · در صف استودیو',
      statusEn: 'Queued in Studio',
      step: 1,
      etaFa: deliveryObj.labelFa,
      etaEn: deliveryObj.labelEn,
      cover: CUSTOM_3D_MIC_IMAGE,
      isReviewReady: false,
    };

    onSubmitCustomOrder(cartItem, orderRecord);
    setSubmittedMsg(
      isEn
        ? `Custom order "${selectedUseCase.titleEn}" added to cart (${orderNum}).`
        : `سفارش «${selectedUseCase.titleFa}» با موفقیت ثبت و به سبد خرید اضافه شد (${orderNum}).`
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-xl">
      <section aria-label={isEn ? 'Custom order introduction' : 'معرفی سفارش اختصاصی'} className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-cyan-accent">
          {isEn ? 'AI Custom Production Studio' : 'استودیو تولید اختصاصی هوش مصنوعی'}
        </span>
        <h1 className="font-headline text-headline-lg text-on-surface text-balance">
          {isEn ? 'Commission Custom AI Music' : 'سفارش ساخت موسیقی اختصاصی'}
        </h1>
        <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
          {isEn
            ? 'Choose your story, mood, instrumentation, and vocal language so your unique track is produced in studio quality with full commercial ownership.'
            : 'داستان، حس‌وحال، سازبندی و زبان دلخواهتان را انتخاب کنید تا قطعه منحصربه‌فرد شما با کیفیت استودیویی و مالکیت کامل ساخته شود.'}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <form id="custom-order-form" onSubmit={handleSubmit} className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Step 1: Project Use Case */}
          <section className="glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-mono-md flex items-center justify-center shrink-0">
                {isEn ? '1' : '۱'}
              </span>
              <h2 className="font-title text-title-lg text-on-surface">
                {isEn ? 'Project Use Case & Goal' : 'کاربرد و هدف پروژه'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              {USE_CASES.map((uc) => {
                const isSelected = selectedUseCase.id === uc.id;
                return (
                  <button
                    key={uc.id}
                    type="button"
                    onClick={() => setSelectedUseCase(uc)}
                    className={`rounded-xl p-gutter-md text-start flex items-start gap-gutter-md transition-colors border ${
                      isSelected
                        ? 'bg-primary/20 border-cyan-accent'
                        : 'bg-surface-container-low border-outline hover:border-soft-violet'
                    }`}
                  >
                    <span className={`material-symbols-outlined text-headline-md shrink-0 ${uc.iconColor}`} aria-hidden="true">
                      {uc.icon}
                    </span>
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-title text-title-md text-on-surface">
                        {isEn ? uc.titleEn : uc.titleFa}
                      </span>
                      <span className="font-body text-body-md text-on-surface-variant">
                        {isEn ? uc.descEn : uc.descFa}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Genre, Mood & Vocal */}
          <section className="glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-mono-md flex items-center justify-center shrink-0">
                {isEn ? '2' : '۲'}
              </span>
              <h2 className="font-title text-title-lg text-on-surface">
                {isEn ? 'Genre, Mood & Vocals' : 'سبک، حس‌وحال و وکال'}
              </h2>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-on-surface">
                {isEn ? 'Music Genre' : 'سبک موسیقی'}
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                {GENRES.map((g) => (
                  <button
                    key={g.fa}
                    type="button"
                    onClick={() => setSelectedGenre(g)}
                    className={`px-4 py-2 rounded-full font-label text-label-sm transition-colors ${
                      selectedGenre.fa === g.fa
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {isEn ? g.en : g.fa}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-on-surface">
                {isEn ? 'Primary Mood' : 'حس‌وحال اصلی'}
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                {MOODS.map((m) => (
                  <button
                    key={m.fa}
                    type="button"
                    onClick={() => setSelectedMood(m)}
                    className={`px-4 py-2 rounded-full font-label text-label-sm transition-colors ${
                      selectedMood.fa === m.fa
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low border border-outline text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {isEn ? m.en : m.fa}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-on-surface">
                {isEn ? 'Vocal & Voice Style' : 'نوع صدا و خواننده'}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                {VOCALS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVocal(v)}
                    className={`px-gutter-md py-3 rounded-lg font-label text-label-sm text-center border transition-colors ${
                      selectedVocal.id === v.id
                        ? 'bg-primary/20 border-cyan-accent text-on-surface'
                        : 'bg-surface-container-low border-outline text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {isEn ? v.chipEn : v.chipFa}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Step 3: Duration, Delivery & Notes */}
          <section className="glass-box rounded-xl p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-mono text-mono-md flex items-center justify-center shrink-0">
                {isEn ? '3' : '۳'}
              </span>
              <h2 className="font-title text-title-lg text-on-surface">
                {isEn ? 'Duration, Delivery & Creative Brief' : 'مدت زمان، زمان تحویل و شرح ایده'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="duration-select" className="font-label text-label-lg text-on-surface">
                  {isEn ? 'Track Duration' : 'مدت زمان قطعه'}
                </label>
                <select
                  id="duration-select"
                  value={durationId}
                  onChange={(e) => setDurationId(e.target.value)}
                  className="rounded-lg bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
                >
                  {DURATIONS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {isEn ? d.optEn : d.optFa}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="delivery-select" className="font-label text-label-lg text-on-surface">
                  {isEn ? 'Delivery Speed' : 'سرعت تحویل'}
                </label>
                <select
                  id="delivery-select"
                  value={deliveryId}
                  onChange={(e) => setDeliveryId(e.target.value)}
                  className="rounded-lg bg-surface-container-low border border-outline px-gutter-md py-3 text-body-md text-on-surface focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
                >
                  {DELIVERIES.map((d) => (
                    <option key={d.id} value={d.id}>
                      {isEn ? d.optEn : d.optFa}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="order-notes" className="font-label text-label-lg text-on-surface">
                {isEn
                  ? 'Idea Notes, Lyrics or Reference Link'
                  : 'توضیحات ایده، شعر یا لینک مرجع'}
              </label>
              <textarea
                id="order-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isEn
                    ? 'Example: An epic track opening with intimate piano and building into a full orchestral climax for a tech brand reveal...'
                    : 'برای مثال: یک موسیقی حماسی با شروع آرام پیانو و اوج ارکسترال برای معرفی برند فناوری...'
                }
                className="rounded-lg bg-surface-container-low border border-outline p-gutter-md text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-cyan-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-accent"
              />
            </div>
          </section>
        </form>

        {/* Sticky Order Summary Card */}
        <aside
          aria-label={isEn ? 'Order Summary & Price' : 'خلاصه سفارش و قیمت'}
          className="lg:col-span-4 glass-box rounded-xl overflow-hidden flex flex-col lg:sticky lg:top-28"
        >
          <div className="w-full h-48 overflow-hidden bg-surface-container-high relative">
            <CoverImage
              src={CUSTOM_3D_MIC_IMAGE}
              alt={isEn ? '3D Studio Microphone' : 'میکروفون استودیویی سه‌بعدی'}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
            <span className="absolute bottom-3 start-4 px-3 py-1 rounded-full bg-surface/85 border border-cyan-accent/40 text-cyan-accent font-label text-label-sm">
              {isEn ? 'Custom Order Summary' : 'خلاصه سفارش اختصاصی'}
            </span>
          </div>

          <div className="p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm pb-gutter-md border-b border-outline-variant">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-md text-on-surface-variant">
                  {isEn ? 'Use Case:' : 'کاربرد:'}
                </span>
                <span className="font-label text-label-lg text-on-surface">
                  {isEn ? selectedUseCase.titleEn : selectedUseCase.titleFa}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-md text-on-surface-variant">
                  {isEn ? 'Genre:' : 'سبک:'}
                </span>
                <span className="font-label text-label-lg text-on-surface">
                  {isEn ? selectedGenre.en : selectedGenre.fa}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-md text-on-surface-variant">
                  {isEn ? 'Mood:' : 'حس‌وحال:'}
                </span>
                <span className="font-label text-label-lg text-on-surface">
                  {isEn ? selectedMood.en : selectedMood.fa}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-md text-on-surface-variant">
                  {isEn ? 'Vocals:' : 'وکال:'}
                </span>
                <span className="font-label text-label-lg text-on-surface">
                  {isEn ? selectedVocal.labelEn : selectedVocal.labelFa}
                </span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-body-md text-on-surface-variant">
                  {isEn ? 'Duration & Delivery:' : 'مدت و تحویل:'}
                </span>
                <span className="font-label text-label-sm text-cyan-accent">
                  {isEn
                    ? `${durationObj.labelEn} · ${deliveryObj.labelEn}`
                    : `${durationObj.labelFa} · ${deliveryObj.labelFa}`}
                </span>
              </div>
            </div>

            <ul className="flex flex-col gap-gutter-xs text-on-surface-variant font-body text-body-md">
              <li className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-cyan-accent" aria-hidden="true">
                  verified
                </span>
                <span>{isEn ? '100% Copyright-Free Commercial Ownership' : 'مالکیت ۱۰۰٪ تجاری بدون کپی‌رایت'}</span>
              </li>
              <li className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-cyan-accent" aria-hidden="true">
                  high_quality
                </span>
                <span>{isEn ? '24-bit WAV Master + Individual Stems' : 'خروجی WAV 24-bit + ترک‌های Stems'}</span>
              </li>
              <li className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-cyan-accent" aria-hidden="true">
                  autorenew
                </span>
                <span>{isEn ? '2 Free Studio Revision Rounds' : '۲ مرحله بازبینی و ویرایش رایگان'}</span>
              </li>
            </ul>

            <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
              <div className="flex items-baseline justify-between">
                <span className="font-title text-title-md text-on-surface">
                  {isEn ? 'Total Order Price:' : 'مبلغ نهایی سفارش:'}
                </span>
                <span className="font-headline text-headline-md text-soft-violet tabular-nums">
                  {formatToman(total, lang)}
                </span>
              </div>

              <button
                type="submit"
                form="custom-order-form"
                className="w-full py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-accent hover:text-on-primary-accent transition-colors flex items-center justify-center gap-gutter-sm"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_circle
                </span>
                <span>{isEn ? 'Submit Order & Proceed to Pay' : 'ثبت سفارش و انتقال به پرداخت'}</span>
              </button>

              {submittedMsg && (
                <div className="flex flex-col gap-2 text-center">
                  <p className="font-label text-label-sm text-cyan-accent">{submittedMsg}</p>
                  <button
                    type="button"
                    onClick={() => navigate('checkout')}
                    className="font-label text-label-sm text-soft-violet underline"
                  >
                    {isEn ? 'Go to Checkout Now' : 'مشاهده سبد خرید و پرداخت'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
