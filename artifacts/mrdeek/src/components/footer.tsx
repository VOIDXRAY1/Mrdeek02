import React from 'react';
import { useLanguage } from '@/hooks/use-language';
import { useGetSettings } from '@workspace/api-client-react';

export function Footer() {
  const { t } = useLanguage();
  const { data: settings } = useGetSettings();

  return (
    <footer className="bg-secondary text-secondary-foreground py-12 border-t-8 border-primary">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <h2 className="font-display text-4xl uppercase tracking-tighter mb-2">
            <span className="text-primary">MR.</span> DEEK
          </h2>
          <p className="text-muted-foreground font-sans font-medium">
            {settings ? t(settings.restaurantNameAr, settings.restaurantNameEn) : 'Mr. Deek'}
          </p>
          <p className="text-muted-foreground font-sans text-sm mt-1">
            {settings ? settings.branchAddress : 'Zefta, South Lebanon'}
          </p>
        </div>

        <div className="flex gap-4 opacity-80 text-sm font-sans">
          <span>&copy; {new Date().getFullYear()} Mr. Deek.</span>
          <span>{t('جميع الحقوق محفوظة', 'All rights reserved')}</span>
        </div>
      </div>
    </footer>
  );
}
