import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import bucketImg from '@assets/bucket-nobg.png';
import chickenLogo from '@assets/mrdeek-logo-clean.png';
import chickenPin from '@assets/chicken-mascot-nobg.png';
import heroBurger from '../assets/hero-bg.jpg';
import { useAppStore } from '@/store/app';
import { AnimatePresence, motion } from 'framer-motion';
import { AdminPinDialog } from '@/components/admin-pin-dialog';
import { useCartStore } from '@/store/cart';
import { X, MapPin, LogIn } from 'lucide-react';

export default function Navbar() {
  const [location] = useLocation();
  const { lang, setLang } = useAppStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { totalItems, setIsOpen: openCart } = useCartStore();
  const count = totalItems();
  const isAr = lang === 'ar';

  return (
    <>
      {/* ── Top Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-100 z-40"
        style={{ boxShadow: '0 2px 12px rgba(210,32,45,0.10)' }}>
        <div className="h-full px-3 flex items-center justify-between">

          {/* Left: Hamburger — brand red */}
          <button
            onClick={() => setIsMenuOpen(true)}
            className="flex flex-col gap-[5px] p-2 group"
            aria-label="Menu"
          >
            <span className="block w-6 h-[2.5px] rounded-full transition-colors" style={{ background: '#d2202d' }} />
            <span className="block w-5 h-[2.5px] rounded-full transition-colors" style={{ background: '#f8a91c' }} />
            <span className="block w-6 h-[2.5px] rounded-full transition-colors" style={{ background: '#d2202d' }} />
          </button>

          {/* Center: MR. DEEK — KFC-style Bebas Neue */}
          <AdminPinDialog>
            <button className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span
                className="select-none leading-none"
                style={{
                  fontFamily: '"Bebas Neue", "Arial Black", sans-serif',
                  fontSize: '2.4rem',
                  letterSpacing: '0.08em',
                  /* Yellow-orange gradient fill */
                  background: 'linear-gradient(175deg, #fcee1d 0%, #f8a91c 45%, #fcee1d 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  /* Multi-layer red 3-D outline — like KFC boldness */
                  filter: [
                    'drop-shadow(0   0   0px #d2202d)',
                    'drop-shadow(0   1px 0px #d2202d)',
                    'drop-shadow(1px 0   0px #d2202d)',
                    'drop-shadow(-1px 0  0px #d2202d)',
                    'drop-shadow(0  -1px 0px #d2202d)',
                    'drop-shadow(2px 3px 0px #7a0b14)',
                    'drop-shadow(3px 4px 6px rgba(0,0,0,0.3))',
                  ].join(' '),
                }}
              >
                MR. DEEK
              </span>
            </button>
          </AdminPinDialog>

          {/* Right: Chicken logo + Bucket — upgraded */}
          <button
            onClick={() => openCart(true)}
            className="relative group"
            aria-label="Cart"
            style={{ width: 96, height: 58 }}
          >
            {/* Bucket — left side (swapped) */}
            <motion.img
              src={bucketImg}
              alt="Cart"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.93 }}
              className="absolute object-contain"
              style={{
                width: 52,
                height: 60,
                bottom: 0,
                left: 0,
                zIndex: 2,
                filter: 'drop-shadow(0 3px 8px rgba(210,32,45,0.45))',
              }}
            />

            {/* Chicken logo — right side, white border (swapped) */}
            <motion.img
              src={chickenLogo}
              alt=""
              whileHover={{ scale: 1.08 }}
              className="absolute rounded-full object-cover"
              style={{
                width: 44,
                height: 44,
                bottom: 4,
                right: 0,
                zIndex: 1,
                border: '2.5px solid #ffffff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              }}
            />

            {/* Count badge */}
            <AnimatePresence mode="popLayout">
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ y: 10, opacity: 0, scale: 0.3 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 8, opacity: 0, scale: 0.2 }}
                  transition={{ type: 'spring', stiffness: 700, damping: 20 }}
                  className="absolute font-black leading-none pointer-events-none flex items-center justify-center rounded-full"
                  style={{
                    fontSize: '0.7rem',
                    width: 19,
                    height: 19,
                    bottom: 32,
                    right: 6,
                    zIndex: 5,
                    background: '#fcee1d',
                    color: '#d2202d',
                    border: '1.5px solid #d2202d',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
                  }}
                >
                  {count > 9 ? '9+' : count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </nav>

      {/* ── Fixed bottom "Order Now" button ── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 px-0">
        <Link href="/menu">
          <motion.div
            whileTap={{ scale: 0.98 }}
            className="w-full bg-red-600 flex items-center justify-center cursor-pointer"
            style={{ height: 52 }}
          >
            <span className="text-white font-black text-xl uppercase tracking-widest">
              {isAr ? 'اطلب الآن' : 'Order Now'}
            </span>
          </motion.div>
        </Link>
      </div>

      {/* ── Side Drawer (KFC style) ── */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setIsMenuOpen(false)}
            />

            {/* Drawer panel */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.26 }}
              className="fixed top-0 left-0 h-full w-80 bg-white z-50 flex flex-col overflow-y-auto"
              style={{ maxWidth: '85vw' }}
            >
              {/* Top bar */}
              <div className="flex items-center justify-between px-5 pt-10 pb-4">
                <div />
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-700" />
                </button>
              </div>

              {/* Headline */}
              <div className="px-5 pb-6">
                <h2 className="text-3xl font-black text-gray-900 leading-tight uppercase">
                  {isAr ? 'الآن\nيصير\nأسطوري' : 'NOW IT\nGETS\nLEGENDARY'}
                </h2>
                <Link
                  href="/menu"
                  onClick={() => setIsMenuOpen(false)}
                  className="inline-flex items-center gap-1 mt-3 text-sm font-bold text-gray-500 hover:text-red-600 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  {isAr ? 'تسجيل الدخول / Sign In' : 'Sign In / تسجيل الدخول'}
                  <span className="ml-1">→</span>
                </Link>
              </div>

              {/* Menu cards — KFC style */}
              <div className="flex flex-col gap-0.5 bg-gray-100">

                {/* Products card */}
                <Link href="/menu" onClick={() => setIsMenuOpen(false)}>
                  <div className="bg-white flex items-center justify-between px-5 py-5 active:bg-gray-50 transition-colors">
                    <span className="text-base font-black text-gray-900 uppercase tracking-wide">
                      {isAr ? 'المنتجات' : 'Products'}
                    </span>
                    <div className="w-20 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={heroBurger}
                        alt="Products"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  </div>
                </Link>

                {/* Find MR. DEEK card */}
                <Link href="/location" onClick={() => setIsMenuOpen(false)}>
                  <div className="bg-white flex items-center justify-between px-5 py-5 active:bg-gray-50 transition-colors">
                    <span className="text-base font-black text-gray-900 uppercase tracking-wide">
                      {isAr ? 'اوجد MR. DEEK' : 'Find MR. DEEK'}
                    </span>
                    <div className="w-20 h-16 flex items-center justify-center flex-shrink-0">
                      <div className="relative">
                        <div
                          className="w-14 h-14 rounded-full border-4 border-red-600 overflow-hidden flex items-center justify-center bg-white"
                          style={{
                            clipPath: 'none',
                            boxShadow: '0 4px 0 #c0392b',
                          }}
                        >
                          <img
                            src={chickenLogo}
                            alt="MR. DEEK location"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {/* Pin bottom */}
                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[10px] border-t-red-600" />
                      </div>
                    </div>
                  </div>
                </Link>

              </div>

              {/* Language toggle at bottom */}
              <div className="mt-auto px-5 py-6 border-t border-gray-100">
                <div className="flex gap-2">
                  <button
                    onClick={() => setLang('ar')}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-colors ${
                      lang === 'ar' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    العربية
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-colors ${
                      lang === 'en' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
