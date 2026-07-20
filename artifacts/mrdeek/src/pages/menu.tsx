import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGetCategories, useGetMenuItems } from '@workspace/api-client-react';
import { useAppStore } from '@/store/app';
import { useCartStore } from '@/store/cart';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function Menu() {
  const { lang } = useAppStore();
  const isAr = lang === 'ar';
  const { addItem } = useCartStore();
  
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [addingId, setAddingId] = useState<number | null>(null);

  const { data: categories, isLoading: isCategoriesLoading } = useGetCategories();
  const { data: items, isLoading: isItemsLoading } = useGetMenuItems({ 
    params: { available: true } 
  });

  const filteredItems = useMemo(() => {
    if (!items) return [];
    let filtered = items;
    
    if (activeCategoryId) {
      filtered = filtered.filter(item => item.categoryId === activeCategoryId);
    }
    
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.nameAr.toLowerCase().includes(q) || 
        item.nameEn.toLowerCase().includes(q) ||
        item.descriptionAr?.toLowerCase().includes(q) ||
        item.descriptionEn?.toLowerCase().includes(q)
      );
    }
    
    return filtered;
  }, [items, activeCategoryId, searchQuery]);

  const handleAddToCart = (item: any) => {
    setAddingId(item.id);
    addItem(item);
    setTimeout(() => setAddingId(null), 500);
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <div className="bg-secondary/50 border-b border-border py-8 md:py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-black uppercase italic text-white mb-6 text-center">
            {isAr ? 'القائمة' : 'OUR MENU'}
          </h1>
          
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input 
              type="text" 
              placeholder={isAr ? 'ابحث عن وجبتك المفضلة...' : 'Search your favorite meal...'} 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-14 text-lg bg-black/50 border-border rounded-full"
              dir={isAr ? 'rtl' : 'ltr'}
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Categories Tabs */}
        <div className="flex overflow-x-auto hide-scrollbar gap-3 mb-12 pb-2">
          <button
            onClick={() => setActiveCategoryId(null)}
            className={`shrink-0 px-6 py-3 rounded-full font-bold text-lg transition-all ${
              activeCategoryId === null 
                ? 'bg-primary text-white shadow-[0_0_15px_rgba(228,0,43,0.5)]' 
                : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
            }`}
          >
            {isAr ? 'الكل' : 'All'}
          </button>
          
          {isCategoriesLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="shrink-0 w-32 h-12 rounded-full" />
            ))
          ) : (
            categories?.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategoryId(cat.id)}
                className={`shrink-0 px-6 py-3 rounded-full font-bold text-lg transition-all ${
                  activeCategoryId === cat.id 
                    ? 'bg-primary text-white shadow-[0_0_15px_rgba(228,0,43,0.5)]' 
                    : 'bg-secondary text-muted-foreground hover:bg-secondary/80'
                }`}
              >
                {isAr ? cat.nameAr : cat.nameEn}
              </button>
            ))
          )}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isItemsLoading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-secondary rounded-2xl overflow-hidden border border-border">
                <Skeleton className="w-full aspect-[4/3]" />
                <div className="p-5">
                  <Skeleton className="h-6 w-3/4 mb-3" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-6" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-10 w-10 rounded-full" />
                  </div>
                </div>
              </div>
            ))
          ) : filteredItems.length === 0 ? (
            <div className="col-span-full py-20 text-center text-muted-foreground">
              <h3 className="text-2xl font-bold mb-2">{isAr ? 'لم نجد ما تبحث عنه' : 'No items found'}</h3>
              <p>{isAr ? 'جرب البحث بكلمات أخرى أو تصفح فئات أخرى.' : 'Try searching with different keywords or browse other categories.'}</p>
            </div>
          ) : (
            <AnimatePresence>
              {filteredItems.map((item, index) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  key={item.id}
                  className="bg-card group rounded-2xl overflow-hidden border border-border hover:border-primary/50 transition-colors flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-muted overflow-hidden">
                    {item.imageUrl ? (
                      <img 
                        src={item.imageUrl} 
                        alt={isAr ? item.nameAr : item.nameEn} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground font-display text-4xl opacity-10 italic">
                        MR. DEEK
                      </div>
                    )}
                    
                    {item.featured && (
                      <div className="absolute top-4 right-4 bg-accent text-accent-foreground font-black px-3 py-1 rounded-full text-sm uppercase transform rotate-3 shadow-lg z-10">
                        {isAr ? 'مميز' : 'Featured'}
                      </div>
                    )}
                  </div>
                  
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-xl font-bold text-white mb-2 leading-tight">
                      {isAr ? item.nameAr : item.nameEn}
                    </h3>
                    
                    <p className="text-muted-foreground text-sm mb-6 flex-1 line-clamp-2">
                      {isAr ? item.descriptionAr : item.descriptionEn}
                    </p>
                    
                    <div className="flex items-end justify-between mt-auto">
                      <div className="text-primary font-black text-2xl">
                        {item.price.toLocaleString()} <span className="text-base font-bold">LL</span>
                      </div>
                      
                      <button
                        onClick={() => handleAddToCart(item)}
                        disabled={addingId === item.id}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                          addingId === item.id 
                            ? 'bg-green-500 text-white scale-110' 
                            : 'bg-secondary text-white hover:bg-primary hover:scale-105'
                        }`}
                      >
                        <Plus className={`w-6 h-6 transition-transform ${addingId === item.id ? 'rotate-90' : ''}`} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
