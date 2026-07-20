import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import bucketImg from '@assets/bucket-nobg.png';
import chickenLogo from '@assets/mrdeek-logo.jpg';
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
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-100 z-40 shadow-sm">
        <div className="h-full px-4 flex items-center justify-between">

          {/* Left: Hamburger */}
          <button
            onClick={() => setIsMenuOpen(true)}
            className="flex flex-col gap-[5px] p-2 group"
            aria-label="Menu"
          >
            <span className="block w-6 h-[2px] bg-gray-900 rounded group-hover:bg-red-600 transition-colors" />
            <span className="block w-6 h-[2px] bg-gray-900 rounded group-hover:bg-red-600 transition-colors" />
            <span className="block w-6 h-[2px] bg-gray-900 rounded group-hover:bg-red-600 transition-colors" />
          </button>

          {/* Center: MR. DEEK name */}
          <AdminPinDialog>
            <button className="absolute left-1/2 -translate-x-1/2">
              <span
                className="select-none font-black leading-none tracking-wide"
                style={{
                  fontSize: '1.75rem',
                  color: '#f1c40f',
                  WebkitTextStroke: '2.5px #c0392b',
                  textShadow: '1px 1px 0 #c0392b',
                  fontFamily: 'Impact, Arial Black, sans-serif',
                }}
              >
                MR. DEEK
              </span>
            </button>
          </AdminPinDialog>

          {/* Right: Bucket + chicken */}
          <button
            onClick={() => openCart(true)}
            className="relative group"
            aria-label="Cart"
            style={{ width: 72, height: 52 }}
          >
            {/* Chicken behind */}
            <img
              src={chickenLogo}
              alt=""
              className="absolute rounded-full object-cover"
              style={{ width: 38, height: 38, bottom: 2, left: 0, zIndex: 1, border: '1.5px solid #eee' }}
            />
            {/* Bucket in front */}
            <img
              src={bucketImg}
              alt="Cart"
              className="absolute object-contain"
              style={{ width: 36, height: 42, bottom: 0, right: 0, zIndex: 2 }}
            />
            {/* Count — black, no circle */}
            <AnimatePresence mode="popLayout">
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ y: 8, opacity: 0, scale: 0.4 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 6, opacity: 0, scale: 0.3 }}
                  transition={{ type: 'spring', stiffness: 700, damping: 24 }}
                  className="absolute font-black text-gray-900 leading-none pointer-events-none"
                  style={{ fontSize: '1rem', bottom: 16, right: 7, zIndex: 4 }}
                >
                  {count > 99 ? '99+' : count}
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
