import React from 'react';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

export default function NotFound() {
  const { t, language } = useLanguage();

  return (
    <div 
      className="min-h-[100dvh] flex flex-col items-center justify-center bg-black text-white p-4 text-center"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <h1 className="text-[12rem] font-display text-primary leading-none tracking-tighter">404</h1>
      <h2 className="text-4xl md:text-6xl font-display uppercase mt-4 mb-8">
        {t('لم نجد الدجاجة', 'CHICKEN NOT FOUND')}
      </h2>
      <p className="text-xl text-gray-400 font-sans mb-12 max-w-md">
        {t('الصفحة التي تبحث عنها غير موجودة. ربما طارت بعيداً؟', 'The page you are looking for does not exist. Maybe it flew away?')}
      </p>
      <Link href="/">
        <Button size="xl" className="text-xl">
          {t('العودة للرئيسية', 'BACK TO HOME')}
        </Button>
      </Link>
    </div>
  );
}
