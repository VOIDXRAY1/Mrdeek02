import React, { useState, useEffect } from 'react';
import { useCartStore } from '@/store/cart';
import { useAppStore } from '@/store/app';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Trash2, Plus, Minus, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useGetSettings } from '@workspace/api-client-react';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, totalPrice, clearCart } = useCartStore();
  const { lang } = useAppStore();
  const isAr = lang === 'ar';

  const [view, setView] = useState<'cart' | 'checkout' | 'success'>('cart');
  const { data: settings } = useGetSettings();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>('delivery');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => setView('cart'), 300);
    }
  }, [isOpen]);

  const submitOrder = async () => {
    if (!name || !phone || (orderType === 'delivery' && !address)) return;

    setIsSubmitting(true);

    const orderItems = items.map(ci => ({
      nameAr: ci.item.nameAr,
      nameEn: ci.item.nameEn,
      quantity: ci.quantity,
      price: ci.item.price,
      subtotal: ci.item.price * ci.quantity,
    }));

    // Save order to DB
    try {
      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name,
          customerPhone: phone,
          orderType,
          deliveryAddress: orderType === 'delivery' ? address : null,
          notes: notes || null,
          items: orderItems,
          totalPrice: totalPrice(),
        }),
      });
    } catch {
      // Non-blocking — still send WhatsApp even if DB save fails
    }

    // Build WhatsApp message
    let message = `🍗 طلب جديد - MR. DEEK\n\n`;
    message += `👤 الاسم: ${name}\n`;
    message += `📞 الهاتف: ${phone}\n`;
    message += `📍 نوع الطلب: ${orderType === 'delivery' ? 'توصيل للمنزل' : 'استلام من المطعم'}\n`;
    if (orderType === 'delivery') {
      message += `🏠 العنوان: ${address}\n`;
    }
    message += `\n🛒 الطلبات:\n`;
    items.forEach(ci => {
      message += `- ${ci.item.nameAr} × ${ci.quantity} = ${(ci.item.price * ci.quantity).toLocaleString()} LL\n`;
    });
    message += `\n💰 المجموع: ${totalPrice().toLocaleString()} LL\n`;
    if (notes) {
      message += `\n📝 ملاحظات: ${notes}\n`;
    }

    const whatsappNumber = settings?.whatsappNumber ?? '76610104';
    const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
    const waNumber = cleanNumber.startsWith('961') ? cleanNumber : `961${cleanNumber}`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank');

    clearCart();
    setView('success');
    setIsSubmitting(false);
  };

  const isFormValid = name && phone && (orderType === 'pickup' || address);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetContent
        side={isAr ? 'left' : 'right'}
        className="w-full sm:max-w-md bg-secondary border-l-border flex flex-col p-0"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        <SheetHeader className="p-6 border-b border-border bg-black/50">
          <SheetTitle className="text-2xl font-black uppercase text-white flex items-center gap-4">
            {view !== 'cart' && view !== 'success' && (
              <button onClick={() => setView('cart')} className="hover:text-primary transition-colors">
                {isAr ? <ArrowRight className="w-6 h-6" /> : <ArrowLeft className="w-6 h-6" />}
              </button>
            )}
            {view === 'cart'
              ? (isAr ? 'سلة الطلبات' : 'Your Cart')
              : view === 'checkout'
              ? (isAr ? 'اتمام الطلب' : 'Checkout')
              : (isAr ? 'تم بنجاح' : 'Success')}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto">
          {view === 'cart' && (
            <div className="p-6 flex flex-col gap-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                  <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Trash2 className="w-10 h-10 opacity-50" />
                  </div>
                  <p className="text-xl font-bold">{isAr ? 'السلة فارغة' : 'Cart is empty'}</p>
                </div>
              ) : (
                items.map((cartItem) => (
                  <div key={cartItem.item.id} className="flex gap-4 bg-background p-4 rounded-xl border border-border shadow-sm">
                    {cartItem.item.imageUrl ? (
                      <div
                        className="w-20 h-20 rounded-lg bg-cover bg-center shrink-0"
                        style={{ backgroundImage: `url(${cartItem.item.imageUrl})` }}
                      />
                    ) : (
                      <div className="w-20 h-20 bg-muted rounded-lg shrink-0 flex items-center justify-center text-muted-foreground text-xs">
                        No Image
                      </div>
                    )}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-lg leading-tight line-clamp-2">
                          {isAr ? cartItem.item.nameAr : cartItem.item.nameEn}
                        </h4>
                        <div className="text-primary font-black mt-1">
                          {(cartItem.item.price * cartItem.quantity).toLocaleString()} LL
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-3 bg-secondary rounded-full p-1 border border-border">
                          <button
                            className="w-8 h-8 flex items-center justify-center bg-background rounded-full hover:text-primary transition-colors"
                            onClick={() => updateQuantity(cartItem.item.id, cartItem.quantity - 1)}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="font-bold w-4 text-center">{cartItem.quantity}</span>
                          <button
                            className="w-8 h-8 flex items-center justify-center bg-background rounded-full hover:text-primary transition-colors"
                            onClick={() => updateQuantity(cartItem.item.id, cartItem.quantity + 1)}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(cartItem.item.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors p-2"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {view === 'checkout' && (
            <div className="p-6 flex flex-col gap-6">
              <div className="bg-background rounded-xl border border-border p-1 flex">
                <button
                  className={`flex-1 py-3 text-lg font-bold rounded-lg transition-colors ${orderType === 'delivery' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'}`}
                  onClick={() => setOrderType('delivery')}
                >
                  {isAr ? 'توصيل للمنزل' : 'Delivery'}
                </button>
                <button
                  className={`flex-1 py-3 text-lg font-bold rounded-lg transition-colors ${orderType === 'pickup' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'}`}
                  onClick={() => setOrderType('pickup')}
                >
                  {isAr ? 'استلام من المطعم' : 'Pickup'}
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-base">{isAr ? 'الاسم' : 'Name'} *</Label>
                  <Input
                    value={name} onChange={(e) => setName(e.target.value)}
                    className="h-12 text-lg bg-background"
                    placeholder={isAr ? 'اسمك الكريم' : 'Your name'}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-base">{isAr ? 'رقم الهاتف' : 'Phone'} *</Label>
                  <Input
                    type="tel"
                    value={phone} onChange={(e) => setPhone(e.target.value)}
                    className="h-12 text-lg bg-background"
                    placeholder="e.g. 70 123 456"
                    dir="ltr"
                  />
                </div>

                {orderType === 'delivery' && (
                  <div className="space-y-2">
                    <Label className="text-base">{isAr ? 'عنوان التوصيل' : 'Address'} *</Label>
                    <Textarea
                      value={address} onChange={(e) => setAddress(e.target.value)}
                      className="min-h-24 text-lg bg-background resize-none"
                      placeholder={isAr ? 'المنطقة، الشارع، المبنى...' : 'Area, street, building...'}
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label className="text-base">{isAr ? 'ملاحظات (اختياري)' : 'Notes (Optional)'}</Label>
                  <Textarea
                    value={notes} onChange={(e) => setNotes(e.target.value)}
                    className="min-h-20 text-lg bg-background resize-none"
                    placeholder={isAr ? 'بدون حار، كاتشب زيادة...' : 'No spicy, extra ketchup...'}
                  />
                </div>
              </div>
            </div>
          )}

          {view === 'success' && (
            <div className="p-6 h-full flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <h3 className="text-3xl font-black mb-4">
                {isAr ? 'تم تجهيز طلبك' : 'Order Ready'}
              </h3>
              <p className="text-muted-foreground text-lg mb-8">
                {isAr
                  ? 'تم إرسال طلبك عبر الواتساب. سنقوم بتأكيد الطلب معك قريباً.'
                  : 'Your order was sent via WhatsApp. We will confirm with you shortly.'}
              </p>
              <Button
                onClick={() => setIsOpen(false)}
                className="w-full h-14 text-xl font-bold rounded-xl"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </Button>
            </div>
          )}
        </div>

        {view === 'cart' && items.length > 0 && (
          <div className="p-6 border-t border-border bg-black/50 backdrop-blur-sm">
            <div className="flex justify-between items-center mb-6">
              <span className="text-xl font-bold">{isAr ? 'المجموع' : 'Total'}</span>
              <span className="text-2xl font-black text-primary">{totalPrice().toLocaleString()} LL</span>
            </div>
            <Button
              onClick={() => setView('checkout')}
              className="w-full h-14 text-xl font-black uppercase rounded-xl shadow-lg hover:shadow-primary/25 transition-all"
            >
              {isAr ? 'اتمام الطلب' : 'Checkout'}
            </Button>
          </div>
        )}

        {view === 'checkout' && (
          <div className="p-6 border-t border-border bg-black/50 backdrop-blur-sm">
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-bold">{isAr ? 'المجموع' : 'Total'}</span>
              <span className="text-xl font-black text-primary">{totalPrice().toLocaleString()} LL</span>
            </div>
            <Button
              onClick={submitOrder}
              disabled={!isFormValid || isSubmitting}
              className="w-full h-14 text-xl font-black uppercase rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-3"
            >
              {isSubmitting
                ? (isAr ? 'جاري الإرسال...' : 'Sending...')
                : (isAr ? 'إرسال الطلب على واتساب' : 'Send via WhatsApp')}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
