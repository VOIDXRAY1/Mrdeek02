import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'wouter';
import { useGetAdminMe, getGetAdminMeQueryKey } from '@workspace/api-client-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Lock, Mail, CheckCircle } from 'lucide-react';
import { useToast } from './ui/use-toast';

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function AdminPinDialog({ children }: { children: React.ReactNode }) {
  const [clickCount, setClickCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: adminMe } = useGetAdminMe({ query: { retry: false, queryKey: getGetAdminMeQueryKey() } });

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();

    /* Single click → scroll to social section */
    const social = document.getElementById('social-section');
    if (social) {
      social.scrollIntoView({ behavior: 'smooth' });
    }

    /* Count rapid clicks for secret admin access */
    setClickCount((prev) => prev + 1);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setClickCount(0), 3000);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/send-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
        credentials: 'include',
      });
      if (res.ok) {
        setSent(true);
      } else {
        const data = await res.json().catch(() => ({}));
        toast({
          variant: 'destructive',
          title: data.error ?? 'هذا الإيميل غير مصرح له',
        });
      }
    } catch {
      toast({ variant: 'destructive', title: 'تعذّر الاتصال بالخادم' });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setSent(false);
    setEmail('');
  };

  return (
    <>
      <div onClick={handleLogoClick} className="cursor-pointer select-none">
        {children}
      </div>

      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[340px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display uppercase tracking-wider text-xl justify-center">
              <Lock className="w-5 h-5 text-primary" />
              Admin Login
            </DialogTitle>
          </DialogHeader>

          {sent ? (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <CheckCircle className="w-16 h-16 text-green-500" />
              <p className="font-bold text-lg">تم إرسال الرابط!</p>
              <p className="text-sm text-muted-foreground">
                تحقق من بريدك الإلكتروني وانقر على الرابط لتسجيل الدخول.
                <br />
                <span className="text-xs opacity-60">(الرابط صالح 15 دقيقة)</span>
              </p>
              <Button variant="outline" size="sm" onClick={handleClose}>إغلاق</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="flex items-center gap-2 rounded-lg border border-input bg-background px-3">
                <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <Input
                  type="email"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="البريد الإلكتروني"
                  className="border-0 shadow-none focus-visible:ring-0 px-0"
                  dir="ltr"
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={loading || !email.trim()}
              >
                {loading ? 'جاري الإرسال...' : 'إرسال رابط الدخول'}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
