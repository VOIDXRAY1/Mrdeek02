import React from 'react';
import { Link } from 'wouter';
import { useLanguage } from '@/hooks/use-language';
import { Button } from './ui/button';
import { AdminPinDialog } from './admin-pin-dialog';
import { Menu } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export function Navbar() {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-50 w-full bg-secondary border-b border-black">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        
        {/* Logo Section - KFC Red Area */}
        <div className="flex-shrink-0 h-full flex items-center relative z-10">
          <div className="absolute inset-y-0 -inset-x-4 bg-primary -z-10 skew-x-[-10deg] hidden md:block"></div>
          <AdminPinDialog>
            <div className="font-display font-black text-3xl text-white tracking-tight uppercase flex items-center gap-2 cursor-pointer md:px-4">
              <span className="text-primary md:text-white">MR.</span>
              <span className="text-white">DEEK</span>
            </div>
          </AdminPinDialog>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 font-display uppercase tracking-widest text-lg">
          <Link href="/" className="text-white hover:text-primary transition-colors">
            {t('الرئيسية', 'Home')}
          </Link>
          <Link href="/menu" className="text-white hover:text-primary transition-colors">
            {t('القائمة', 'Menu')}
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleLanguage}
            className="text-white hover:text-primary transition-colors font-display font-bold px-2 py-1"
          >
            {language === 'ar' ? 'EN' : 'ع'}
          </button>
          
          <div className="hidden md:block">
            <Button size="lg" className="text-lg shadow-xl shadow-primary/20">
              {t('اطلب الآن', 'Order Now')}
            </Button>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white hover:text-primary hover:bg-transparent">
                  <Menu className="h-8 w-8" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={language === 'ar' ? "start" : "end"} className="w-48 bg-secondary border-black">
                <Link href="/">
                  <DropdownMenuItem className="text-white font-display text-lg uppercase cursor-pointer focus:bg-primary focus:text-white">
                    {t('الرئيسية', 'Home')}
                  </DropdownMenuItem>
                </Link>
                <Link href="/menu">
                  <DropdownMenuItem className="text-white font-display text-lg uppercase cursor-pointer focus:bg-primary focus:text-white">
                    {t('القائمة', 'Menu')}
                  </DropdownMenuItem>
                </Link>
                <div className="p-2">
                  <Button className="w-full text-lg shadow-xl">
                    {t('اطلب الآن', 'Order Now')}
                  </Button>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

      </div>
    </header>
  );
}
