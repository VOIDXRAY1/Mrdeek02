import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import mrdeekTextLogo from '@assets/mrdeek-text-logo-nobg.png';
import bucketImg from '@assets/bucket-nobg.png';
import chickenMascot from '@assets/mrdeek-logo.jpg';
import { useAppStore } from '@/store/app';
import { AnimatePresence, motion } from 'framer-motion';
import { AdminPinDialog } from '@/components/admin-pin-dialog';
import { useCartStore } from '@/store/cart';
import { X } from 'lucide-react';

export default function Navbar() {
  const [location] = useLocation();
  const { lang, setLang } = useAppStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { totalItems, setIsOpen: openCart } = useCartStore();
  const count = totalItems();
  const isAr = lang === 'ar';

  const navLinks = [
    { href: '/', labelAr: 'الرئيسية', labelEn: 'Home' },
    { href: '/menu', labelAr: 'القائمة', labelEn: 'Menu' },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 h-24 bg-white border-b border-gray-200 z-40 shadow-sm">
        <div className="max-w-screen-xl mx-auto px-4 h-full flex items-center justify-between">

          {/* Left: Hamburger */}
          <button
            onClick={() => setIsMenuOpen(true)}
            className="flex flex-col gap-1.5 p-2 group"
            aria-label="Menu"
          >
            <span className="w-6 h-[2.5px] bg-gray-800 rounded-full transition-all group-hover:bg-red-600" />
            <span className="w-6 h-[2.5px] bg-gray-800 rounded-full transition-all group-hover:bg-red-600" />
            <span className="w-6 h-[2.5px] bg-gray-800 rounded-full transition-all group-hover:bg-red-600" />
          </button>

          {/* Center: MR. DEEK logo */}
          <AdminPinDialog>
            <button className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
              <span
                className="select-none font-black tracking-wider leading-none"
                style={{
                  fontSize: '2rem',
                  WebkitTextStroke: '3px #c0392b',
                  color: '#f1c40f',
                  textShadow: '2px 2px 0 #c0392b, -1px -1px 0 #c0392b',
                  fontFamily: 'Impact, Arial Black, sans-serif',
                  letterSpacing: '0.05em',
                }}
              >
                MR. DEEK
              </span>
            </button>
          </AdminPinDialog>

          {/* Right: Chicken + Bucket cart */}
          <button
            onClick={() => openCart(true)}
            className="relative group"
            aria-label="Cart"
            style={{ width: 80, height: 72 }}
          >
            {/* Chicken — big, left side of container */}
            <img
              src={chickenMascot}
              alt="chicken"
              className="absolute object-cover rounded-full"
              style={{ width: 50, height: 50, bottom: 4, left: 0, zIndex: 1, border: '2px solid #f0f0f0' }}
            />
            {/* Bucket — overlaps in front from right */}
            <img
              src={bucketImg}
              alt="Cart"
              className="absolute object-contain transition-transform group-hover:scale-105"
              style={{ width: 42, height: 48, bottom: 0, right: 0, zIndex: 2 }}
            />
            {/* Black number — sits inside bucket opening */}
            <AnimatePresence mode="popLayout">
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ y: 6, opacity: 0, scale: 0.5 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 5, opacity: 0, scale: 0.4 }}
                  transition={{ type: 'spring', stiffness: 600, damping: 22 }}
                  className="absolute font-black text-gray-900 leading-none"
                  style={{ fontSize: '1.1rem', bottom: 18, right: 8, zIndex: 3 }}
                >
                  {count > 99 ? '99+' : count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </nav>

      {/* Side Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-50"
              onClick={() => setIsMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: isAr ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isAr ? '100%' : '-100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className={`fixed top-0 ${isAr ? 'right-0' : 'left-0'} h-full w-72 bg-white z-50 flex flex-col shadow-2xl`}
              dir={isAr ? 'rtl' : 'ltr'}
            >
              {/* Drawer header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                <img src={mrdeekTextLogo} alt="MR. DEEK" className="h-8 object-contain" />
                <button onClick={() => setIsMenuOpen(false)} className="text-gray-500 hover:text-red-600 transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Nav links */}
              <div className="flex flex-col py-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`px-6 py-4 text-lg font-bold border-b border-gray-50 transition-colors ${
                      location === link.href
                        ? 'text-red-600 bg-red-50'
                        : 'text-gray-800 hover:text-red-600 hover:bg-gray-50'
                    }`}
                  >
                    {isAr ? link.labelAr : link.labelEn}
                  </Link>
                ))}
              </div>

              {/* Language toggle */}
              <div className="px-6 py-4 mt-auto border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-3 font-medium uppercase tracking-wider">
                  {isAr ? 'اللغة' : 'Language'}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLang('ar')}
                    className={`flex-1 py-2 rounded-lg font-bold text-sm transition-colors ${
                      lang === 'ar' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    العربية
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`flex-1 py-2 rounded-lg font-bold text-sm transition-colors ${
                      lang === 'en' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
