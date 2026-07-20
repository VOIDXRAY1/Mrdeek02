import { useGetSettings } from '@workspace/api-client-react';
import { SiWhatsapp } from 'react-icons/si';

/* WhatsApp only — fixed bottom-right like KFC accessibility icon */
export default function FloatingSocials() {
  const { data: settings } = useGetSettings();

  if (!settings?.whatsappNumber) return null;

  return (
    <a
      href={`https://wa.me/961${settings.whatsappNumber.replace(/[^0-9]/g, '')}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-16 right-4 z-40 w-13 h-13 rounded-full flex items-center justify-center text-white shadow-xl"
      style={{
        width: 52,
        height: 52,
        background: '#25D366',
        boxShadow: '0 4px 16px rgba(37,211,102,0.4)',
      }}
    >
      <SiWhatsapp className="w-7 h-7" />
    </a>
  );
}
