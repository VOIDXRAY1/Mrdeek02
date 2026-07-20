import { useState } from 'react';
import { Link } from 'wouter';
import { useAppStore } from '@/store/app';
import { useGetSettings } from '@workspace/api-client-react';
import { SiInstagram } from 'react-icons/si';
import { Plus, Minus } from 'lucide-react';
import chickenLogo from '@assets/mrdeek-logo-clean.png';

const ACCORDION_ITEMS = [
  { labelAr: 'القائمة', labelEn: 'Products', href: '/menu' },
  { labelAr: 'اوجد MR. DEEK', labelEn: 'Find MR. DEEK', href: '/location' },
  { labelAr: 'تواصل معنا', labelEn: 'Contact Us', href: '#' },
];

export default function Footer() {
  const { lang } = useAppStore();
  const isAr = lang === 'ar';
  const { data: settings } = useGetSettings();
  const [open, setOpen] = useState<number | null>(null);

  const tagline = isAr
    ? (settings?.footerTaglineAr ?? 'مقرمش. حار. لا يُقاوَم.')
    : (settings?.footerTaglineEn ?? 'CRISPY. SPICY. IRRESISTIBLE.');

  return (
    <footer className="border-t-4 pb-28" style={{ background: '#f4f4f4', borderColor: '#d2202d' }} dir={isAr ? 'rtl' : 'ltr'}>

      {/* Logo + tagline */}
      <div className="flex flex-col items-center pt-8 pb-6 border-b border-gray-100">
        <img
          src={chickenLogo}
          alt="MR. DEEK"
          className="w-16 h-16 rounded-full object-cover mb-3"
          style={{ border: '2px solid #d2202d' }}
        />
        <p className="text-xs font-black uppercase tracking-widest text-gray-400">
          {tagline}
        </p>
      </div>

      {/* Accordion links — KFC style */}
      <div className="divide-y divide-gray-100">
        {ACCORDION_ITEMS.map((item, i) => (
          <div key={i}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between px-5 py-4"
            >
              <span className="font-black text-gray-900 text-base uppercase tracking-wide">
                {isAr ? item.labelAr : item.labelEn}
              </span>
              {open === i
                ? <Minus className="w-4 h-4 text-gray-400 flex-shrink-0" />
                : <Plus className="w-4 h-4 text-gray-400 flex-shrink-0" />}
            </button>
            {open === i && (
              <div className="px-5 pb-4">
                <Link
                  href={item.href}
                  className="text-sm text-red-600 font-semibold"
                >
                  {isAr ? `اذهب إلى ${item.labelAr}` : `Go to ${item.labelEn}`} →
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* LET'S GET SOCIAL */}
      {settings?.instagramHandle && (
        <div className="px-5 pt-8 pb-4 text-center border-t border-gray-100">
          <p className="text-xs font-black uppercase tracking-widest text-gray-900 mb-5">
            {isAr ? 'تابعنا' : "Let's Get Social"}
          </p>
          <div className="flex justify-center gap-5">
            <a
              href={`https://instagram.com/${settings.instagramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-11 h-11 rounded-full flex items-center justify-center text-white shadow-md"
              style={{ background: 'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)' }}
            >
              <SiInstagram className="w-5 h-5" />
            </a>
          </div>
        </div>
      )}

      {/* Copyright */}
      <p className="text-center text-xs text-gray-300 font-medium pt-4">
        © {new Date().getFullYear()} MR. DEEK. {isAr ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
      </p>

    </footer>
  );
}
