import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import mrdeekLogo from '@assets/mrdeek-logo.jpg';
import { useAppStore } from '@/store/app';
import { Button } from '@/components/ui/button';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AdminPinDialog } from '@/components/admin-pin-dialog';

export default function Navbar() {
  const [location] = useLocation();
  const { lang, setLang } = useAppStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAr = lang === 'ar';

  const navLinks = [
    { href: '/', labelAr: 'الرئيسية', labelEn: 'Home' },
    { href: '/menu', labelAr: 'القائمة', labelEn: 'Menu' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-black border-b border-primary/20 z-40">
      <div className="container mx-auto px-4 h-full flex items-center justify-between">
        <div className="flex items-center gap-6">
          <AdminPinDialog>
            <img src={mrdeekLogo} alt="MR. DEEK" className="h-10 object-contain hover:scale-105 transition-transform" />
          </AdminPinDialog>
          
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link 
                key={link.href} 
                href={link.href}
                className={`font-bold text-lg transition-colors ${
                  location === link.href ? 'text-primary' : 'text-white hover:text-primary/80'
                }`}
              >
                {isAr ? link.labelAr : link.labelEn}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center bg-secondary rounded-full p-1 border border-border">
            <button
              onClick={() => setLang('ar')}
              className={`px-3 py-1 text-sm font-bold rounded-full transition-colors ${
                lang === 'ar' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'
              }`}
            >
              AR
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-3 py-1 text-sm font-bold rounded-full transition-colors ${
                lang === 'en' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          <Link href="/menu" className="hidden md:flex">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold uppercase text-lg rounded-sm tracking-wide">
              {isAr ? 'اطلب الآن' : 'Order Now'}
            </Button>
          </Link>

          <button 
            className="md:hidden text-white p-2"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-black/95 z-50 flex flex-col pt-20 px-6"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            <button 
              className="absolute top-4 right-4 text-white p-2"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X className="w-8 h-8" />
            </button>

            <div className="flex flex-col gap-6 mt-8">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  className={`text-4xl font-black uppercase transition-colors ${
                    location === link.href ? 'text-primary' : 'text-white'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {isAr ? link.labelAr : link.labelEn}
                </Link>
              ))}
            </div>

            <div className="mt-auto mb-12 flex flex-col gap-6">
              <div className="flex items-center gap-4 bg-secondary w-fit rounded-full p-1 border border-border">
                <button
                  onClick={() => setLang('ar')}
                  className={`px-6 py-2 text-lg font-bold rounded-full transition-colors ${
                    lang === 'ar' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'
                  }`}
                >
                  العربية
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`px-6 py-2 text-lg font-bold rounded-full transition-colors ${
                    lang === 'en' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'
                  }`}
                >
                  English
                </button>
              </div>

              <Link href="/menu" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full bg-primary text-white h-14 text-xl font-black uppercase rounded-sm">
                  {isAr ? 'اطلب الآن' : 'Order Now'}
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
