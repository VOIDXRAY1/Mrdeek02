import React from 'react';
import { useCartStore } from '@/store/cart';
import { useAppStore } from '@/store/app';
import { ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CartFloatingButton() {
  const { items, totalPrice, totalItems, setIsOpen } = useCartStore();
  const { lang } = useAppStore();
  
  if (items.length === 0) return null;

  const isAr = lang === 'ar';
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-0 left-0 right-0 p-4 md:p-6 z-40 pointer-events-none"
      >
        <div className="container mx-auto max-w-4xl relative">
          <button
            onClick={() => setIsOpen(true)}
            className="w-full bg-primary/95 backdrop-blur-md text-primary-foreground shadow-2xl rounded-xl p-4 flex items-center justify-between pointer-events-auto hover:bg-primary transition-colors border border-primary-foreground/20"
            style={{ 
              boxShadow: '0 8px 32px rgba(228, 0, 43, 0.4)' 
            }}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingBag className="w-6 h-6" />
                <span className="absolute -top-2 -right-2 bg-white text-primary text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                  {totalItems()}
                </span>
              </div>
              <span className="font-bold text-lg hidden sm:inline">
                {isAr ? 'عرض السلة' : 'View Cart'}
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="font-bold text-lg hidden sm:inline">
                {isAr ? 'المجموع:' : 'Total:'}
              </span>
              <span className="font-black text-xl bg-black/20 px-4 py-1 rounded-lg">
                {totalPrice().toLocaleString()} LL
              </span>
            </div>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
