import chickenLogo from '@assets/mrdeek-logo-clean.png';
import { useAppStore } from '@/store/app';
import { MapPin, Phone } from 'lucide-react';
import { useGetSettings } from '@workspace/api-client-react';

export default function Location() {
  const { lang } = useAppStore();
  const isAr = lang === 'ar';
  const { data: settings } = useGetSettings();

  const address = settings?.branchAddress ?? 'Zefta, Nabatieh, Lebanon';
  const phone = settings?.whatsappNumber ?? '76610104';
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent('MR. DEEK ' + address)}`;

  return (
    <div className="bg-white min-h-screen pb-20" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="bg-red-600 px-5 pt-6 pb-8">
        <h1 className="text-white font-black text-2xl uppercase tracking-wide">
          {isAr ? 'اوجد MR. DEEK' : 'Find MR. DEEK'}
        </h1>
        <p className="text-red-100 text-sm mt-1">
          {isAr ? 'فرعنا في زفتا، الجنوب' : 'Our branch in Zefta, South Lebanon'}
        </p>
      </div>

      {/* Map embed */}
      <div className="w-full" style={{ height: 260 }}>
        <iframe
          title="MR. DEEK Location"
          src={`https://www.google.com/maps/embed/v1/search?key=AIzaSyD-placeholder&q=${encodeURIComponent('Zefta Lebanon')}`}
          className="w-full h-full border-0"
          loading="lazy"
          allowFullScreen
        />
      </div>

      {/* Branch card */}
      <div className="px-5 py-6">
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          {/* Branch header */}
          <div className="flex items-center gap-4 p-5 border-b border-gray-50">
            <div className="relative flex-shrink-0">
              <div className="w-14 h-14 rounded-full border-4 border-red-600 overflow-hidden">
                <img src={chickenLogo} alt="MR. DEEK" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-red-600" />
            </div>
            <div>
              <p className="font-black text-gray-900 text-lg">MR. DEEK</p>
              <p className="text-gray-500 text-sm">{isAr ? 'زفتا، النبطية' : 'Zefta, Nabatieh'}</p>
            </div>
          </div>

          {/* Info rows */}
          <div className="divide-y divide-gray-50">
            <div className="flex items-center gap-3 px-5 py-4">
              <MapPin className="w-5 h-5 text-red-600 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-0.5">
                  {isAr ? 'العنوان' : 'Address'}
                </p>
                <p className="font-semibold text-gray-900 text-sm">{address}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-5 py-4">
              <Phone className="w-5 h-5 text-red-600 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-0.5">
                  {isAr ? 'الهاتف' : 'Phone'}
                </p>
                <a
                  href={`tel:+961${phone}`}
                  className="font-semibold text-gray-900 text-sm hover:text-red-600 transition-colors"
                  dir="ltr"
                >
                  +961 {phone}
                </a>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="p-5">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-red-600 text-white font-black text-base py-3 rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <MapPin className="w-5 h-5" />
              {isAr ? 'افتح في خرائط Google' : 'Open in Google Maps'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
