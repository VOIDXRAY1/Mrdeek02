import { useGetSettings } from '@workspace/api-client-react';
import { SiWhatsapp, SiInstagram } from 'react-icons/si';

export default function FloatingSocials() {
  const { data: settings } = useGetSettings();

  return (
    <div className="fixed bottom-24 right-4 z-30 flex flex-col gap-3">
      {settings?.instagramHandle && (
        <a 
          href={`https://instagram.com/${settings.instagramHandle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-12 h-12 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform"
        >
          <SiInstagram className="w-6 h-6" />
        </a>
      )}
      {settings?.whatsappNumber && (
        <a 
          href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-12 h-12 rounded-full bg-[#25D366] flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform"
        >
          <SiWhatsapp className="w-7 h-7" />
        </a>
      )}
    </div>
  );
}
