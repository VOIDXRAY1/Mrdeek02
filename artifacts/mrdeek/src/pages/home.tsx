import { motion } from 'framer-motion';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useGetOffers, useGetSettings } from '@workspace/api-client-react';
import { useAppStore } from '@/store/app';
import heroBg from '../assets/hero-bg.jpg';

export default function Home() {
  const { lang } = useAppStore();
  const isAr = lang === 'ar';
  
  const { data: offers } = useGetOffers({ params: { activeOnly: true } });
  const { data: settings } = useGetSettings();

  const heroImage = settings?.heroImageUrl || heroBg;

  const heroLine1 = isAr ? (settings?.heroTitleLine1Ar ?? 'مقرمش.') : (settings?.heroTitleLine1En ?? 'CRISPY.');
  const heroLine2 = isAr ? (settings?.heroTitleLine2Ar ?? 'حار.') : (settings?.heroTitleLine2En ?? 'SPICY.');
  const heroLine3 = isAr ? (settings?.heroTitleLine3Ar ?? 'لا يُقاوَم.') : (settings?.heroTitleLine3En ?? 'IRRESISTIBLE.');
  const heroSubtitle = isAr ? (settings?.heroSubtitleAr ?? 'أفضل دجاج مقلي في زفتا والجنوب.') : (settings?.heroSubtitleEn ?? 'The best fried chicken in Zefta and the South.');
  const heroCTA = isAr ? (settings?.heroCTATextAr ?? 'اكتشف القائمة') : (settings?.heroCTATextEn ?? 'Explore Menu');
  const marqueeText = isAr ? (settings?.marqueeTextAr ?? 'مقرمش × حار × لذيذ × MR. DEEK × زفتا ×') : (settings?.marqueeTextEn ?? 'CRISPY × SPICY × TASTY × MR. DEEK × ZEFTA ×');
  const offersSectionTitle = isAr ? (settings?.offersSectionTitleAr ?? 'عروض ناااار') : (settings?.offersSectionTitleEn ?? 'HOT OFFERS');

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/90 z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
          <img 
            src={heroImage} 
            alt="Fried Chicken" 
            className="w-full h-full object-cover scale-105"
          />
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 relative z-20 flex flex-col items-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, staggerChildren: 0.2 }}
            className="flex flex-col items-center"
          >
            <motion.h1 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-6xl md:text-8xl lg:text-[10rem] font-black uppercase italic tracking-tighter leading-none mb-6 text-shadow-strong"
            >
              <span className="text-white block">{heroLine1}</span>
              <span className="text-primary block">{heroLine2}</span>
              <span className="text-white block">{heroLine3}</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="text-xl md:text-2xl text-muted-foreground font-medium max-w-2xl mb-10"
            >
              {heroSubtitle}
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, type: 'spring' }}
            >
              <Link href="/menu">
                <Button className="h-16 px-12 text-2xl font-black uppercase rounded-sm bg-primary hover:bg-primary/90 text-white shadow-[0_0_40px_-10px_rgba(228,0,43,0.8)] hover:scale-105 transition-all">
                  {heroCTA}
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Marquee */}
      <div className="bg-primary overflow-hidden py-4 border-y border-red-800">
        <motion.div 
          className="whitespace-nowrap flex"
          animate={{ x: isAr ? ['100%', '-100%'] : ['-100%', '100%'] }}
          transition={{ repeat: Infinity, ease: 'linear', duration: 20 }}
        >
          {Array.from({ length: 20 }).map((_, i) => (
            <span key={i} className="text-2xl font-black uppercase mx-4 text-black">
              {marqueeText}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Offers Section */}
      {offers && offers.length > 0 && (
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-16 text-center"
            >
              <h2 className="text-5xl md:text-7xl font-black uppercase italic text-white mb-4">
                {offersSectionTitle}
              </h2>
              <div className="w-24 h-2 bg-primary mx-auto"></div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {offers.map((offer, index) => (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="group relative h-96 rounded-2xl overflow-hidden border border-border cursor-pointer"
                >
                  {offer.imageUrl ? (
                    <img 
                      src={offer.imageUrl} 
                      alt={isAr ? offer.titleAr : offer.titleEn} 
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-secondary flex items-center justify-center">
                      <div className="text-6xl font-black text-white/5 italic uppercase transform -rotate-12">MR. DEEK</div>
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                  
                  <div className="absolute inset-0 p-8 flex flex-col justify-end">
                    {offer.badgeText && (
                      <div className="absolute top-6 right-6 bg-accent text-accent-foreground font-black px-4 py-1.5 rounded-full text-sm uppercase transform rotate-3 shadow-lg">
                        {offer.badgeText}
                      </div>
                    )}
                    
                    <h3 className="text-3xl font-black text-white uppercase mb-2 leading-tight">
                      {isAr ? offer.titleAr : offer.titleEn}
                    </h3>
                    
                    {(offer.descriptionAr || offer.descriptionEn) && (
                      <p className="text-gray-300 font-medium mb-4 line-clamp-2">
                        {isAr ? offer.descriptionAr : offer.descriptionEn}
                      </p>
                    )}
                    
                    <div className="flex items-end justify-between mt-auto">
                      {offer.price && (
                        <div className="text-primary font-black text-3xl">
                          {offer.price.toLocaleString()} <span className="text-xl">LL</span>
                        </div>
                      )}
                      
                      <Link href={`/menu?offer=${offer.id}`}>
                        <Button className="bg-white text-black hover:bg-gray-200 font-bold px-6">
                          {isAr ? 'اطلب الآن' : 'Order Now'}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
