import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetMenuItems, useGetSettings, useGetOffers } from '@workspace/api-client-react';
import { useAppStore } from '@/store/app';
import { useCartStore } from '@/store/cart';
import chickenMascot from '@assets/chicken-mascot-nobg.png';
import heroBg from '../assets/hero-bg.jpg';
import { Plus, Minus } from 'lucide-react';

export default function Home() {
  const { lang } = useAppStore();
  const isAr = lang === 'ar';
  const [currentSlide, setCurrentSlide] = useState(0);

  const { data: settings } = useGetSettings();
  const { data: offers } = useGetOffers({ params: { activeOnly: true } });
  const { data: menuItems } = useGetMenuItems({ params: {} });
  const { addItem, items, updateQuantity } = useCartStore();

  // Build hero slides: default bg + offer images
  const heroImages = [
    heroBg,
    ...(offers?.filter((o) => o.imageUrl).map((o) => o.imageUrl!) ?? []),
  ];

  // Auto-slide every 4 seconds
  useEffect(() => {
    if (heroImages.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const getItemQty = (id: number) =>
    items.find((i) => i.item.id === id)?.quantity ?? 0;

  const visibleItems = menuItems?.filter((item) => item.available) ?? [];

  return (
    <div className="bg-white min-h-screen" dir={isAr ? 'rtl' : 'ltr'}>

      {/* ── Hero Slideshow ── */}
      <section className="relative w-full overflow-hidden bg-gray-100" style={{ height: '55vw', maxHeight: 560, minHeight: 260 }}>
        <AnimatePresence mode="sync">
          <motion.img
            key={currentSlide}
            src={heroImages[currentSlide]}
            alt="hero"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* Chicken mascot — floats gently */}
        <motion.img
          src={chickenMascot}
          alt="MR. DEEK mascot"
          animate={{ y: [0, -12, 0] }}
          transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
          className={`absolute bottom-0 ${isAr ? 'left-2 sm:left-6' : 'right-2 sm:right-6'} h-52 sm:h-64 md:h-80 object-contain pointer-events-none select-none`}
          style={{ mixBlendMode: 'multiply' }}
        />

        {/* Slide dots */}
        {heroImages.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {heroImages.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === currentSlide ? 'w-6 bg-red-600' : 'w-2 bg-white/70'
                }`}
              />
            ))}
          </div>
        )}
      </section>


      {/* ── Offers Row (if any) ── */}
      {offers && offers.length > 0 && (
        <section className="bg-white px-4 pt-8 pb-2">
          <h2 className="text-xl font-black text-gray-900 mb-4">
            {isAr
              ? (settings?.offersSectionTitleAr ?? 'عروض خاصة')
              : (settings?.offersSectionTitleEn ?? 'Special Offers')}
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory scrollbar-none">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="snap-start flex-shrink-0 w-56 rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
              >
                <div className="relative w-full pt-[65%] bg-gray-100">
                  {offer.imageUrl ? (
                    <img
                      src={offer.imageUrl}
                      alt={isAr ? offer.titleAr : offer.titleEn}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <img src={chickenMascot} alt="" className="h-16 opacity-20" />
                    </div>
                  )}
                  {offer.badgeText && (
                    <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-black px-2 py-0.5 rounded-full">
                      {offer.badgeText}
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <p className="font-bold text-sm text-gray-900 line-clamp-1">
                    {isAr ? offer.titleAr : offer.titleEn}
                  </p>
                  {offer.price && (
                    <p className="text-red-600 font-black text-sm mt-0.5">
                      {offer.price.toLocaleString()} LL
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
