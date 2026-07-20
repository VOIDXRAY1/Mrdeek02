import { useState, useEffect, useRef } from 'react';
import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetSettings, useGetOffers } from '@workspace/api-client-react';
import { useAppStore } from '@/store/app';
import chickenMascot from '@assets/chicken-mascot-nobg.png';
import chickenLogo from '@assets/mrdeek-logo-clean.png';
import heroBg from '../assets/hero-bg.jpg';
import { SiInstagram } from 'react-icons/si';
import { Plus, Minus, Mail, CheckCircle, Lock } from 'lucide-react';

/* ── Inline admin login widget for the footer ── */
const API_BASE = import.meta.env.BASE_URL?.replace(/\/$/, '') ?? '';

function AdminLoginInline() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true); setErr('');
    try {
      const res = await fetch(`${API_BASE}/api/auth/send-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
        credentials: 'include',
      });
      if (res.ok) { setSent(true); }
      else { const d = await res.json().catch(() => ({})); setErr(d.error ?? 'غير مصرح'); }
    } catch { setErr('تعذّر الاتصال'); }
    finally { setLoading(false); }
  };

  return (
    <div className="border-t px-5 py-4 text-center" style={{ borderColor: '#e8e8e8' }}>
      {!open ? (
        <button
          onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 100); }}
          className="text-xs text-gray-300 hover:text-gray-500 transition-colors flex items-center gap-1.5 mx-auto"
        >
          <Lock className="w-3 h-3" />
          Admin
        </button>
      ) : sent ? (
        <div className="flex flex-col items-center gap-2 py-2">
          <CheckCircle className="w-8 h-8 text-green-500" />
          <p className="text-sm font-bold text-gray-700">تحقق من بريدك الإلكتروني!</p>
          <p className="text-xs text-gray-400">انقر على الرابط في الإيميل لتسجيل الدخول</p>
        </div>
      ) : (
        <form onSubmit={handleSend} className="flex gap-2 max-w-xs mx-auto">
          <input
            ref={inputRef}
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setErr(''); }}
            placeholder="البريد الإلكتروني"
            className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-red-400"
            dir="ltr"
          />
          <button
            type="submit"
            disabled={loading || !email.trim()}
            className="px-3 py-2 rounded-lg text-white text-sm font-bold disabled:opacity-50"
            style={{ background: '#d2202d' }}
          >
            {loading ? '...' : <Mail className="w-4 h-4" />}
          </button>
        </form>
      )}
      {err && <p className="text-xs text-red-500 mt-1">{err}</p>}
    </div>
  );
}

/* ── Static hero slides (animated Ken-Burns on each) ── */
const HERO_SLIDES = [
  {
    src: heroBg,
    objectPosition: 'center center',
    textAr: 'دجاج زكي\nالطعم اللبناني',
    textEn: 'Legendary\nLebanese Taste',
    panFrom: 'scale(1.08) translate(-2%, 0%)',
    panTo:   'scale(1.0)  translate(2%, -2%)',
  },
  {
    src: heroBg,
    objectPosition: 'right center',
    textAr: 'اطلب الآن\nوخلّي الطعم يجيك',
    textEn: 'Order Now\nWe Bring The Taste',
    panFrom: 'scale(1.1) translate(3%, -3%)',
    panTo:   'scale(1.0) translate(-2%, 1%)',
  },
  {
    src: heroBg,
    objectPosition: 'left bottom',
    textAr: 'عروض حاررة\nلفترة محدودة',
    textEn: 'Hot Deals\nLimited Time',
    panFrom: 'scale(1.05) translate(0%, 2%)',
    panTo:   'scale(1.12)  translate(-3%, -3%)',
  },
];

const FOOTER_LINKS = [
  { labelAr: 'القائمة', labelEn: 'Products', href: '/menu' },
  { labelAr: 'اوجد MR. DEEK', labelEn: 'Find MR. DEEK', href: '/location' },
  { labelAr: 'تواصل معنا', labelEn: 'Contact Us', href: '#' },
];

export default function Home() {
  const { lang } = useAppStore();
  const isAr = lang === 'ar';
  const [slide, setSlide] = useState(0);
  const [openLink, setOpenLink] = useState<number | null>(null);

  const { data: settings } = useGetSettings();
  const { data: offers } = useGetOffers({ params: { activeOnly: true } });

  /* Auto-slide every 5 s */
  useEffect(() => {
    const t = setInterval(() => setSlide((p) => (p + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  const current = HERO_SLIDES[slide];

  return (
    <div className="bg-white min-h-screen" dir={isAr ? 'rtl' : 'ltr'}>

      {/* ══════════ HERO SLIDESHOW ══════════ */}
      <section
        className="relative w-full overflow-hidden bg-gray-900 select-none"
        style={{ height: '62vw', maxHeight: 580, minHeight: 280 }}
      >
        {/* Image + Ken-Burns */}
        <AnimatePresence mode="sync">
          <motion.div
            key={slide}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
          >
            <motion.img
              src={current.src}
              alt="hero"
              className="w-full h-full object-cover"
              style={{ objectPosition: current.objectPosition }}
              initial={{ transform: current.panFrom }}
              animate={{ transform: current.panTo }}
              transition={{ duration: 5.5, ease: 'linear' }}
            />
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/50" />
          </motion.div>
        </AnimatePresence>

        {/* Slide text */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`txt-${slide}`}
            className={`absolute bottom-10 ${isAr ? 'right-5' : 'left-5'} z-10`}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
          >
            {(isAr ? current.textAr : current.textEn).split('\n').map((line, i) => (
              <p
                key={i}
                className="text-white font-black leading-tight drop-shadow-lg"
                style={{ fontSize: i === 0 ? '1.6rem' : '1rem', opacity: i === 0 ? 1 : 0.85 }}
              >
                {line}
              </p>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Chicken mascot */}
        <motion.img
          src={chickenMascot}
          alt=""
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
          className={`absolute bottom-0 ${isAr ? 'left-2' : 'right-2'} h-44 sm:h-56 object-contain pointer-events-none`}
          style={{ mixBlendMode: 'multiply', zIndex: 5 }}
        />

        {/* Dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setSlide(i)}
              className={`h-2 rounded-full transition-all duration-400 ${
                i === slide ? 'w-7 bg-red-500' : 'w-2 bg-white/60'
              }`}
            />
          ))}
        </div>
      </section>

      {/* ══════════ OFFERS — KFC-style stacked sections ══════════ */}
      {offers && offers.length > 0 && (
        <section className="bg-white">

          {/* Section heading */}
          <div className="px-5 pt-7 pb-4">
            <p className="text-xs font-black uppercase tracking-widest text-red-600 mb-0.5">
              {isAr ? 'عروض' : 'Offers'}
            </p>
            <h2 className="text-2xl font-black text-gray-900 leading-tight uppercase">
              {isAr
                ? (settings?.offersSectionTitleAr ?? 'عروض ناارة')
                : (settings?.offersSectionTitleEn ?? 'Hot Offers')}
            </h2>
          </div>

          {/* Stacked full-width offer cards */}
          <div className="flex flex-col gap-0.5 bg-gray-100">
            {offers.map((offer, idx) => {
              /* Gradient fallbacks per card index */
              const gradients = [
                'from-red-900 via-red-700 to-orange-600',
                'from-gray-900 via-gray-800 to-red-900',
                'from-orange-900 via-red-800 to-gray-900',
              ];
              const grad = gradients[idx % gradients.length];

              return (
                <Link key={offer.id} href="/menu">
                  <motion.div
                    whileTap={{ scale: 0.995 }}
                    className="relative w-full overflow-hidden bg-white cursor-pointer"
                    style={{ height: '58vw', maxHeight: 340, minHeight: 200 }}
                  >
                    {/* Image or gradient bg */}
                    {offer.imageUrl ? (
                      <img
                        src={offer.imageUrl}
                        alt={isAr ? offer.titleAr : offer.titleEn}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div className={`absolute inset-0 bg-gradient-to-br ${grad} flex items-center justify-center`}>
                        <img src={chickenLogo} alt="" className="w-24 h-24 rounded-full object-cover opacity-20" />
                      </div>
                    )}

                    {/* Dark overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Badge */}
                    {offer.badgeText && (
                      <span className="absolute top-4 left-4 bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wide shadow-lg">
                        {offer.badgeText}
                      </span>
                    )}

                    {/* Bottom text */}
                    <div className={`absolute bottom-0 ${isAr ? 'right-0 text-right' : 'left-0 text-left'} p-5 z-10`}>
                      <p className="text-white font-black uppercase tracking-wide text-xl leading-tight drop-shadow-lg">
                        {isAr ? offer.titleAr : offer.titleEn}
                      </p>
                      {(offer.descriptionAr || offer.descriptionEn) && (
                        <p className="text-white/75 text-sm mt-1 leading-snug max-w-xs">
                          {isAr ? offer.descriptionAr : offer.descriptionEn}
                        </p>
                      )}
                      {offer.price && (
                        <p className="text-red-400 font-black text-lg mt-1">
                          {offer.price.toLocaleString()} LL
                        </p>
                      )}
                    </div>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ══════════ KFC-STYLE FOOTER SECTION ══════════ */}
      <section style={{ background: '#f4f4f4', borderTop: '4px solid #d2202d' }}>

        {/* Logo */}
        <div className="flex flex-col items-center pt-8 pb-5" style={{ borderBottom: '1px solid #e0e0e0' }}>
          <img
            src={chickenLogo}
            alt="MR. DEEK"
            className="object-contain mb-3"
            style={{ width: 80, height: 80 }}
          />
          <span
            className="font-black leading-none"
            style={{
              fontFamily: '"Bebas Neue", "Arial Black", sans-serif',
              fontSize: '1.6rem',
              letterSpacing: '0.07em',
              background: 'linear-gradient(175deg, #fcee1d 0%, #f8a91c 50%, #fcee1d 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(1px 1px 0px #d2202d)',
            }}
          >
            MR. DEEK
          </span>
        </div>

        {/* Accordion links */}
        <div style={{ borderBottom: '1px solid #e0e0e0' }}>
          {FOOTER_LINKS.map((item, i) => (
            <div key={i} style={{ borderBottom: '1px solid #e8e8e8' }}>
              <button
                onClick={() => setOpenLink(openLink === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4"
              >
                <span className="font-black text-gray-900 text-base uppercase tracking-wide">
                  {isAr ? item.labelAr : item.labelEn}
                </span>
                {openLink === i
                  ? <Minus className="w-4 h-4 flex-shrink-0" style={{ color: '#d2202d' }} />
                  : <Plus className="w-4 h-4 flex-shrink-0 text-gray-400" />}
              </button>
              {openLink === i && (
                <div className="px-5 pb-4">
                  <Link href={item.href} className="text-sm font-bold" style={{ color: '#d2202d' }}>
                    {isAr ? `اذهب إلى ${item.labelAr}` : `Go to ${item.labelEn}`} →
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* LET'S GET SOCIAL */}
        <div id="social-section" className="px-5 pt-7 pb-4 text-center">
          <p className="text-xs font-black uppercase tracking-widest text-gray-900 mb-5">
            {isAr ? 'تابعنا' : "Let's Get Social"}
          </p>
          <div className="flex justify-center gap-5">
            {settings?.instagramHandle && (
              <a
                href={`https://instagram.com/${settings.instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-md"
                style={{ background: 'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)' }}
              >
                <SiInstagram className="w-6 h-6" />
              </a>
            )}
          </div>
        </div>

        {/* Admin login — discreet, email-based */}
        <AdminLoginInline />

        {/* Copyright */}
        <p className="text-center text-xs text-gray-400 font-medium pb-6">
          © {new Date().getFullYear()} MR. DEEK.{' '}
          {isAr ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
        </p>
      </section>

    </div>
  );
}
