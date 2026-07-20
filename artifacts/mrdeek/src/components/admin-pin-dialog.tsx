import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { useAdminLogin, useGetAdminMe, getGetAdminMeQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { useLanguage } from '@/hooks/use-language';
import { Lock } from 'lucide-react';
import { useToast } from './ui/use-toast';

export function AdminPinDialog({ children }: { children: React.ReactNode }) {
  const [clickCount, setClickCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [pin, setPin] = useState('');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: adminMe, isError } = useGetAdminMe({ query: { retry: false, queryKey: getGetAdminMeQueryKey() } });
  const loginMutation = useAdminLogin();

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setClickCount((prev) => prev + 1);

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      setClickCount(0);
    }, 3000);
  };

  useEffect(() => {
    if (clickCount >= 7) {
      setClickCount(0);
      if (adminMe?.authenticated) {
        setLocation('/admin');
      } else {
        setIsOpen(true);
      }
    }
  }, [clickCount, adminMe, setLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(
      { data: { pin } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetAdminMeQueryKey() });
          setIsOpen(false);
          setPin('');
          setLocation('/admin');
          toast({
            title: t('تم تسجيل الدخول بنجاح', 'Login successful'),
          });
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: t('رمز PIN غير صحيح', 'Incorrect PIN'),
          });
          setPin('');
        }
      }
    );
  };

  return (
    <>
      <div onClick={handleLogoClick} className="cursor-pointer select-none" data-testid="logo-trigger">
        {children}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[320px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display uppercase tracking-wider text-xl justify-center">
              <Lock className="w-5 h-5 text-primary" />
              {t('تسجيل دخول الإدارة', 'Admin Login')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <Input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              autoFocus
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              className="text-center text-2xl tracking-[1em]"
              maxLength={4}
            />
            <Button type="submit" className="w-full" disabled={loginMutation.isPending || pin.length < 4}>
              {loginMutation.isPending ? '...' : t('دخول', 'Login')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
