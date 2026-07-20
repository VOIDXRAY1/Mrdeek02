import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/use-language';
import { useGetCategories, useGetMenuItems } from '@workspace/api-client-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { FloatingSocials } from '@/components/floating-socials';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/format';
import { useLocation } from 'wouter';

export default function MenuPage() {
  const { t, language } = useLanguage();
  const [location] = useLocation();
  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  // Parse category from URL query if present
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const catId = searchParams.get('category');
    if (catId) {
      setActiveCategory(Number(catId));
    }
  }, [location]);

  const { data: categories } = useGetCategories();
  const { data: items } = useGetMenuItems({ available: true, categoryId: activeCategory || undefined });

  return (
    <div className={`min-h-[100dvh] flex flex-col bg-background`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <Navbar />

      {/* HEADER */}
      <div className="bg-secondary py-16 border-b-8 border-primary">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-6xl md:text-8xl font-display text-white uppercase tracking-tighter">
            {t('قائمة الطعام', 'OUR MENU')}
          </h1>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12 flex flex-col md:flex-row gap-8">
        
        {/* SIDEBAR CATEGORIES */}
        <aside className="w-full md:w-64 shrink-0">
          <div className="sticky top-28 bg-card border-2 border-black rounded-xl p-4 shadow-xl">
            <h3 className="font-display text-2xl uppercase mb-6 border-b-2 border-black pb-2">
              {t('الفئات', 'CATEGORIES')}
            </h3>
            <div className="flex flex-row md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-4 md:pb-0">
              <Button
                variant={activeCategory === null ? "default" : "ghost"}
                className={`justify-start text-lg shrink-0 ${activeCategory === null ? 'shadow-md' : 'hover:bg-muted'}`}
                onClick={() => setActiveCategory(null)}
              >
                {t('الكل', 'All Items')}
              </Button>
              {categories?.map((cat) => (
                <Button
                  key={cat.id}
                  variant={activeCategory === cat.id ? "default" : "ghost"}
                  className={`justify-start text-lg shrink-0 ${activeCategory === cat.id ? 'shadow-md' : 'hover:bg-muted'}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {t(cat.nameAr, cat.nameEn)}
                </Button>
              ))}
            </div>
          </div>
        </aside>

        {/* MENU GRID */}
        <div className="flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items?.map((item) => (
              <div key={item.id} className="bg-card rounded-xl overflow-hidden shadow-lg border-2 border-transparent hover:border-primary transition-all group flex flex-col">
                <div className="aspect-video bg-black relative overflow-hidden">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={t(item.nameAr, item.nameEn)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground font-display text-4xl opacity-20">DEEK</div>
                  )}
                  {item.featured && (
                    <div className="absolute top-3 left-3 bg-yellow-400 text-black font-display text-sm px-2 py-1 rounded uppercase">
                      {t('مميز', 'Featured')}
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2 gap-4">
                    <h3 className="text-2xl font-display uppercase leading-tight">{t(item.nameAr, item.nameEn)}</h3>
                    <span className="bg-primary text-white font-display text-lg px-3 py-1 rounded shrink-0 -skew-x-6">
                      <span className="block skew-x-6">{formatPrice(item.price)}</span>
                    </span>
                  </div>
                  
                  <p className="text-muted-foreground text-sm font-sans font-medium mt-2 flex-1">
                    {t(item.descriptionAr || '', item.descriptionEn || '')}
                  </p>
                </div>
              </div>
            ))}

            {items?.length === 0 && (
              <div className="col-span-full py-20 text-center text-muted-foreground font-display text-3xl">
                {t('لا توجد عناصر', 'No items found.')}
              </div>
            )}
          </div>
        </div>

      </main>

      <Footer />
      <FloatingSocials />
    </div>
  );
}
