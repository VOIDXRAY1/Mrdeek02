import { useGetSettings } from '@workspace/api-client-react';
import { MessageCircle, Instagram } from 'lucide-react';

export function FloatingSocials() {
  const { data: settings } = useGetSettings();

  if (!settings) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {settings.instagramHandle && (
        <a 
          href={`https://instagram.com/${settings.instagramHandle}`}
          target="_blank"
          rel="noreferrer"
          className="w-14 h-14 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 text-white flex items-center justify-center shadow-xl hover:scale-110 transition-transform"
        >
          <Instagram className="w-7 h-7" />
        </a>
      )}
      
      {settings.whatsappNumber && (
        <a 
          href={`https://wa.me/961${settings.whatsappNumber.replace(/^0+/, '')}`}
          target="_blank"
          rel="noreferrer"
          className="w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl hover:scale-110 transition-transform"
        >
          <MessageCircle className="w-7 h-7" />
        </a>
      )}
    </div>
  );
}
