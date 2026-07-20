import React from 'react';
import { useLanguage } from '@/hooks/use-language';
import { useGetCategories, useGetMenuItems } from '@workspace/api-client-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { FloatingSocials } from '@/components/floating-socials';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import { formatPrice } from '@/lib/format';
import heroBucketPath from '@assets/generated_images/hero-bucket.jpg';
import dealWrapPath from '@assets/generated_images/deal-wrap.jpg';
import dealBoxPath from '@assets/generated_images/deal-box.jpg';
import dealWingsPath from '@assets/generated_images/deal-wings.jpg';
import { motion } from 'framer-motion';

export default function Home() {
  const { t, language } = useLanguage();
  const { data: categories } = useGetCategories();
  const { data: featuredItems } = useGetMenuItems({ available: true });

  const featured = featuredItems?.filter(i => i.featured).slice(0, 4) || [];

  return (
    <div className={`min-h-[100dvh] flex flex-col bg-background`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION - Massive, bold, KFC energy */}
        <section className="relative h-[85vh] md:h-[90vh] bg-black overflow-hidden flex items-center">
          <div className="absolute inset-0 z-0">
            <img 
              src={heroBucketPath} 
              alt="Crispy Fried Chicken" 
              className="w-full h-full object-cover opacity-60 mix-blend-luminosity scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent md:w-2/3"></div>
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-4xl"
            >
              <h1 className="text-white text-7xl md:text-9xl lg:text-[10rem] font-display uppercase leading-[0.85] tracking-tighter drop-shadow-2xl">
                {t('مقرمش.', 'CRISPY.')}<br />
                <span className="text-primary">{t('حار.', 'SPICY.')}</span><br />
                {t('لذيذ.', 'TASTY.')}
              </h1>
              <p className="mt-8 text-xl md:text-3xl text-gray-300 font-sans font-bold max-w-2xl">
                {t('أفضل دجاج مقلي في زفتا. طعم لا يقاوم، قرمشة تسحر الحواس.', 'The best fried chicken in Zefta. Irresistible taste, mind-blowing crunch.')}
              </p>
              
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/menu">
                  <Button size="xl" className="text-2xl shadow-primary/50 shadow-2xl hover:scale-105 transition-transform">
                    {t('شاهد القائمة', 'VIEW MENU')}
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* PROMO CARDS - 3 Up Grid */}
        <section className="py-20 bg-secondary relative z-20 -mt-10 mx-4 md:mx-10 rounded-2xl shadow-2xl overflow-hidden border-4 border-primary">
          <div className="container mx-auto px-4">
            <h2 className="text-white text-5xl md:text-7xl font-display uppercase tracking-tight mb-12 text-center">
              {t('عروض نار', 'HOT DEALS')}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { img: dealWrapPath, titleAr: 'وجبة راب التوفير', titleEn: 'WRAP SAVER MEAL', price: 450000 },
                { img: dealBoxPath, titleAr: 'بوكس الديك', titleEn: 'DEEK BOX', price: 850000 },
                { img: dealWingsPath, titleAr: 'أجنحة نار', titleEn: 'FIRE WINGS', price: 550000 },
              ].map((deal, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group relative h-96 rounded-xl overflow-hidden cursor-pointer"
                >
                  <img src={deal.img} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={t(deal.titleAr, deal.titleEn)} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                  
                  <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end">
                    <div className="bg-primary text-white text-xl font-display px-4 py-1 inline-block w-fit mb-3 -skew-x-12">
                      <span className="block skew-x-12">{formatPrice(deal.price)}</span>
                    </div>
                    <h3 className="text-white text-3xl font-display uppercase tracking-wider">{t(deal.titleAr, deal.titleEn)}</h3>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CATEGORY PILLS */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex overflow-x-auto gap-4 pb-4 snap-x hide-scrollbar">
              {categories?.map((cat) => (
                <Link key={cat.id} href={`/menu?category=${cat.id}`}>
                  <div className="snap-center shrink-0">
                    <Button 
                      variant="outline" 
                      size="xl" 
                      className="border-2 border-black rounded-full hover:bg-primary hover:text-white hover:border-primary text-xl font-display px-8"
                    >
                      {t(cat.nameAr, cat.nameEn)}
                    </Button>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED ITEMS */}
        {featured.length > 0 && (
          <section className="py-20 bg-muted border-t border-border">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between mb-12">
                <h2 className="text-5xl font-display uppercase tracking-tight text-secondary">
                  {t('الأكثر مبيعاً', 'TOP SELLERS')}
                </h2>
                <Link href="/menu">
                  <Button variant="link" className="text-xl text-primary font-display">
                    {t('عرض الكل', 'VIEW ALL')} &rarr;
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featured.map((item) => (
                  <div key={item.id} className="bg-card rounded-xl overflow-hidden shadow-lg border border-border group hover:border-primary transition-colors">
                    <div className="aspect-[4/3] bg-black relative overflow-hidden">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={t(item.nameAr, item.nameEn)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground font-display text-4xl opacity-20">MR. DEEK</div>
                      )}
                      <div className="absolute top-4 right-4 bg-primary text-white font-display text-lg px-3 py-1 rounded shadow-lg">
                        {formatPrice(item.price)}
                      </div>
                    </div>
                    <div className="p-5">
                      <p className="text-xs text-primary font-bold tracking-widest uppercase mb-1">{t(item.categoryNameAr, item.categoryNameEn)}</p>
                      <h3 className="text-2xl font-display uppercase leading-tight mb-2">{t(item.nameAr, item.nameEn)}</h3>
                      {(item.descriptionAr || item.descriptionEn) && (
                        <p className="text-muted-foreground text-sm line-clamp-2 mb-4 font-sans font-medium">
                          {t(item.descriptionAr || '', item.descriptionEn || '')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

      </main>

      <Footer />
      <FloatingSocials />
    </div>
  );
}
