import mrdeekLogo from '@assets/mrdeek-logo.jpg';
import { useAppStore } from '@/store/app';
import { useGetSettings } from '@workspace/api-client-react';

export default function Footer() {
  const { lang } = useAppStore();
  const isAr = lang === 'ar';
  const { data: settings } = useGetSettings();

  const tagline = isAr
    ? (settings?.footerTaglineAr ?? 'مقرمش. حار. لا يُقاوَم.')
    : (settings?.footerTaglineEn ?? 'CRISPY. SPICY. IRRESISTIBLE.');

  return (
    <footer className="bg-black text-white py-16 border-t border-border mt-auto">
      <div className="container mx-auto px-4 flex flex-col items-center">
        <img src={mrdeekLogo} alt="MR. DEEK" className="h-20 mb-8 grayscale hover:grayscale-0 transition-all duration-500 cursor-pointer" />
        <p className="text-xl font-display uppercase tracking-widest text-muted-foreground/80 text-center mb-8">
          {tagline}
        </p>
        <p className="text-muted-foreground/40 text-sm font-medium">
          © {new Date().getFullYear()} MR. DEEK. {isAr ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
        </p>
      </div>
    </footer>
  );
}
