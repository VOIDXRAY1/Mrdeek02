import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { 
  useGetAdminMe, useAdminLogout, getGetAdminMeQueryKey, 
  useGetMenuItems, useGetCategories, useGetSettings, useGetOffers,
  useCreateMenuItem, useUpdateMenuItem, useDeleteMenuItem, 
  useCreateCategory, useUpdateCategory, useDeleteCategory, 
  useUpdateSettings, useCreateOffer, useUpdateOffer, useDeleteOffer,
  getGetMenuItemsQueryKey, getGetCategoriesQueryKey, getGetSettingsQueryKey, getGetOffersQueryKey 
} from '@workspace/api-client-react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useLanguage } from '@/hooks/use-language';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { LogOut, Plus, Pencil, Trash2, Home, Upload, Image as ImageIcon, TrendingUp, ShoppingBag, Users, DollarSign } from 'lucide-react';
import { Link } from 'wouter';
import { SiWhatsapp } from 'react-icons/si';

// ─── Image Upload Component ─────────────────────────────────────────────────
function ImageUpload({ value, onChange }: { value?: string; onChange: (url: string) => void }) {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload failed');
      const data = await res.json();
      if (data.url) onChange(data.url);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {value ? (
        <div className="relative aspect-video rounded-xl overflow-hidden border border-border">
          <img src={value} className="w-full h-full object-cover" alt="Preview" />
          <Button type="button" variant="destructive" size="sm" className="absolute top-2 right-2 shadow-lg" onClick={() => onChange('')}>
            إزالة
          </Button>
        </div>
      ) : (
        <div className="relative aspect-video rounded-xl border-2 border-dashed border-primary/50 bg-secondary flex flex-col items-center justify-center hover:bg-secondary/80 transition-colors cursor-pointer">
          <input
            type="file" accept="image/*" capture="environment"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            disabled={isUploading}
          />
          {isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="font-bold text-muted-foreground">جاري الرفع...</span>
            </div>
          ) : (
            <div className="text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mb-4">
                <Upload className="w-8 h-8" />
              </div>
              <span className="font-bold text-xl text-primary">اختر صورة من هاتفك</span>
              <span className="text-sm text-muted-foreground mt-2">انقر أو التقط صورة</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Order types ──────────────────────────────────────────────────────────────
interface OrderItem { nameAr: string; nameEn: string; quantity: number; price: number; subtotal: number; }
interface Order {
  id: number;
  customerName: string;
  customerPhone: string;
  orderType: string;
  deliveryAddress?: string;
  notes?: string;
  items: OrderItem[];
  totalPrice: number;
  status: string;
  createdAt: string;
}

const STATUS_LABELS: Record<string, { ar: string; color: string }> = {
  new:       { ar: 'جديد',         color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  confirmed: { ar: 'مؤكد',         color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  ready:     { ar: 'جاهز',         color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  delivered: { ar: 'تم التسليم',   color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  cancelled: { ar: 'ملغي',         color: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

// ─── Main Admin Page ──────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { data: adminMe, isLoading: isAuthLoading } = useGetAdminMe({ query: { retry: false, queryKey: getGetAdminMeQueryKey() } });
  const logoutMutation = useAdminLogout();
  const queryClient = useQueryClient();
  const { t, language } = useLanguage();

  useEffect(() => {
    if (!isAuthLoading && !adminMe?.authenticated) setLocation('/');
  }, [adminMe, isAuthLoading, setLocation]);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAdminMeQueryKey() });
        setLocation('/');
      },
    });
  };

  if (isAuthLoading || !adminMe?.authenticated) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-primary font-display text-4xl uppercase">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background pb-20" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <header className="bg-black text-white sticky top-0 z-50 border-b border-border shadow-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="font-display font-black text-2xl uppercase tracking-tight flex items-center gap-2">
            <span className="text-primary">DEEK</span> <span className="opacity-80">ADMIN</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/"><Button variant="ghost" size="icon" className="text-white hover:text-primary"><Home className="h-5 w-5" /></Button></Link>
            <Button variant="destructive" size="sm" onClick={handleLogout} className="font-bold uppercase">
              <LogOut className="h-4 w-4 mr-2" />{t('خروج', 'Logout')}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8 h-auto p-1 bg-secondary rounded-xl">
            <TabsTrigger value="orders"   className="py-3 text-base font-bold data-[state=active]:bg-primary data-[state=active]:text-white">الطلبات</TabsTrigger>
            <TabsTrigger value="items"    className="py-3 text-base font-bold data-[state=active]:bg-primary data-[state=active]:text-white">أصناف</TabsTrigger>
            <TabsTrigger value="offers"   className="py-3 text-base font-bold data-[state=active]:bg-primary data-[state=active]:text-white">عروض</TabsTrigger>
            <TabsTrigger value="categories" className="py-3 text-base font-bold data-[state=active]:bg-primary data-[state=active]:text-white">فئات</TabsTrigger>
            <TabsTrigger value="settings" className="py-3 text-base font-bold data-[state=active]:bg-primary data-[state=active]:text-white">إعدادات</TabsTrigger>
          </TabsList>

          <TabsContent value="orders"><OrdersAdmin /></TabsContent>
          <TabsContent value="items"><MenuItemsAdmin /></TabsContent>
          <TabsContent value="offers"><OffersAdmin /></TabsContent>
          <TabsContent value="categories"><CategoriesAdmin /></TabsContent>
          <TabsContent value="settings"><SettingsAdmin /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// ─── Orders Tab ───────────────────────────────────────────────────────────────
function OrdersAdmin() {
  const [filter, setFilter] = useState<'today' | 'all'>('today');

  const { data: orders = [], refetch } = useQuery<Order[]>({
    queryKey: ['orders', filter],
    queryFn: async () => {
      const url = filter === 'today' ? '/api/orders?todayOnly=true' : '/api/orders';
      const res = await fetch(url);
      return res.json();
    },
    refetchInterval: 30000, // auto-refresh every 30 seconds
  });

  const { data: stats } = useQuery<{ totalOrders: number; totalRevenue: number }>({
    queryKey: ['orders-stats'],
    queryFn: async () => (await fetch('/api/orders/stats')).json(),
    refetchInterval: 30000,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
    },
    onSuccess: () => refetch(),
  });

  const todayRevenue = filter === 'today'
    ? orders.reduce((sum, o) => sum + o.totalPrice, 0)
    : stats?.totalRevenue ?? 0;

  const todayCount = filter === 'today' ? orders.length : (stats?.totalOrders ?? 0);

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-secondary border border-border rounded-xl p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm font-bold">
            <ShoppingBag className="w-4 h-4" />
            طلبات اليوم
          </div>
          <span className="text-3xl font-black text-primary">{stats?.totalOrders ?? 0}</span>
        </div>
        <div className="bg-secondary border border-border rounded-xl p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm font-bold">
            <DollarSign className="w-4 h-4" />
            مدخول اليوم
          </div>
          <span className="text-2xl font-black text-green-400">{(stats?.totalRevenue ?? 0).toLocaleString()} LL</span>
        </div>
        <div className="bg-secondary border border-border rounded-xl p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm font-bold">
            <Users className="w-4 h-4" />
            عملاء جدد
          </div>
          <span className="text-3xl font-black text-blue-400">{stats?.totalOrders ?? 0}</span>
        </div>
        <div className="bg-secondary border border-border rounded-xl p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-muted-foreground text-sm font-bold">
            <TrendingUp className="w-4 h-4" />
            معدل الطلب
          </div>
          <span className="text-2xl font-black text-yellow-400">
            {stats?.totalOrders ? Math.round((stats.totalRevenue ?? 0) / stats.totalOrders).toLocaleString() : '0'} LL
          </span>
        </div>
      </div>

      {/* Filter toggle */}
      <div className="flex gap-2">
        <button
          className={`px-5 py-2 rounded-full font-bold text-sm transition-colors ${filter === 'today' ? 'bg-primary text-white' : 'bg-secondary text-muted-foreground hover:text-white border border-border'}`}
          onClick={() => setFilter('today')}
        >
          اليوم
        </button>
        <button
          className={`px-5 py-2 rounded-full font-bold text-sm transition-colors ${filter === 'all' ? 'bg-primary text-white' : 'bg-secondary text-muted-foreground hover:text-white border border-border'}`}
          onClick={() => setFilter('all')}
        >
          جميع الطلبات
        </button>
        <button
          className="mr-auto px-4 py-2 rounded-full font-bold text-sm bg-secondary border border-border hover:text-primary transition-colors"
          onClick={() => refetch()}
        >
          تحديث
        </button>
      </div>

      {/* Orders list */}
      {orders.length === 0 ? (
        <div className="bg-secondary border border-border rounded-xl p-12 flex flex-col items-center text-center">
          <ShoppingBag className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <p className="text-xl font-bold text-muted-foreground">لا توجد طلبات {filter === 'today' ? 'اليوم' : 'حتى الآن'}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusInfo = STATUS_LABELS[order.status] ?? STATUS_LABELS.new;
            const createdAt = new Date(order.createdAt);
            const timeStr = createdAt.toLocaleTimeString('ar-LB', { hour: '2-digit', minute: '2-digit' });
            const dateStr = createdAt.toLocaleDateString('ar-LB');

            return (
              <div key={order.id} className="bg-secondary border border-border rounded-xl overflow-hidden shadow-sm">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-border bg-black/30">
                  <div className="flex items-center gap-3">
                    <span className="text-primary font-black text-lg">#{order.id}</span>
                    <div>
                      <p className="font-bold text-lg leading-tight">{order.customerName}</p>
                      <a href={`tel:${order.customerPhone}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                        {order.customerPhone}
                      </a>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusInfo.color}`}>
                      {statusInfo.ar}
                    </span>
                    <span className="text-xs text-muted-foreground">{timeStr} — {dateStr}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${order.orderType === 'delivery' ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'}`}>
                      {order.orderType === 'delivery' ? 'توصيل' : 'استلام'}
                    </span>
                    {order.deliveryAddress && (
                      <span className="text-xs text-muted-foreground truncate">{order.deliveryAddress}</span>
                    )}
                  </div>

                  {(order.items as OrderItem[]).map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className="font-medium">{item.nameAr} <span className="text-muted-foreground">× {item.quantity}</span></span>
                      <span className="font-bold text-primary">{item.subtotal.toLocaleString()} LL</span>
                    </div>
                  ))}

                  {order.notes && (
                    <div className="mt-3 pt-3 border-t border-border/50">
                      <p className="text-xs text-muted-foreground"><span className="font-bold">ملاحظات: </span>{order.notes}</p>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-3 border-t border-border mt-3">
                    <span className="font-bold">المجموع</span>
                    <span className="text-xl font-black text-primary">{order.totalPrice.toLocaleString()} LL</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="p-4 border-t border-border bg-black/20 flex gap-2 flex-wrap">
                  {['new', 'confirmed', 'ready', 'delivered', 'cancelled'].map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatusMutation.mutate({ id: order.id, status: s })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                        order.status === s
                          ? (STATUS_LABELS[s]?.color ?? '')
                          : 'border-border text-muted-foreground hover:border-primary/50 hover:text-white'
                      }`}
                    >
                      {STATUS_LABELS[s]?.ar}
                    </button>
                  ))}
                  <a
                    href={`https://wa.me/${order.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`مرحباً ${order.customerName}، طلبك رقم #${order.id} جاهز!`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mr-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#25D366]/20 text-[#25D366] border border-[#25D366]/30 hover:bg-[#25D366]/30 transition-colors"
                  >
                    <SiWhatsapp className="w-3.5 h-3.5" />
                    واتساب
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Menu Items Tab ───────────────────────────────────────────────────────────
function MenuItemsAdmin() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: items } = useGetMenuItems();
  const { data: categories } = useGetCategories();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState<string>('');

  const createMutation = useCreateMenuItem();
  const updateMutation = useUpdateMenuItem();
  const deleteMutation = useDeleteMenuItem();

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      nameAr: formData.get('nameAr') as string,
      nameEn: formData.get('nameEn') as string,
      descriptionAr: formData.get('descriptionAr') as string,
      descriptionEn: formData.get('descriptionEn') as string,
      price: Number(formData.get('price')),
      imageUrl,
      categoryId: Number(formData.get('categoryId')),
      available: formData.get('available') === 'on',
      featured: formData.get('featured') === 'on',
      sortOrder: Number(formData.get('sortOrder') || 0),
    };
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() }); setIsDialogOpen(false); toast({ title: t('تم الحفظ', 'Saved') }); } });
    } else {
      createMutation.mutate({ data }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() }); setIsDialogOpen(false); toast({ title: t('تمت الإضافة', 'Added') }); } });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm(t('هل أنت متأكد؟', 'Are you sure?'))) {
      deleteMutation.mutate({ id }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() }); toast({ title: t('تم الحذف', 'Deleted') }); } });
    }
  };

  return (
    <div className="space-y-6">
      <Button onClick={() => { setEditingItem(null); setImageUrl(''); setIsDialogOpen(true); }} className="w-full h-14 text-xl font-bold bg-primary hover:bg-primary/90 rounded-xl shadow-lg">
        <Plus className="h-6 w-6 mr-2" />إضافة صنف جديد
      </Button>

      <div className="grid gap-4">
        {items?.map(item => (
          <div key={item.id} className="bg-secondary p-4 rounded-xl border border-border flex items-center gap-4 shadow-sm">
            <div className="w-20 h-20 bg-background rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
              {item.imageUrl ? <img src={item.imageUrl} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="w-8 h-8 text-muted-foreground/30" />}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-lg truncate">{item.nameAr}</h4>
              <p className="text-sm text-muted-foreground truncate mb-2">{item.categoryNameAr} • {item.price.toLocaleString()} LL</p>
              <div className="flex gap-2">
                {!item.available && <span className="text-xs bg-red-500/20 text-red-500 px-2 py-0.5 rounded font-bold">غير متوفر</span>}
                {item.featured && <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded font-bold">مميز</span>}
              </div>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Button variant="outline" size="icon" onClick={() => { setEditingItem(item); setImageUrl(item.imageUrl || ''); setIsDialogOpen(true); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="destructive" size="icon" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[95vw] max-w-lg max-h-[90vh] overflow-y-auto p-4 md:p-6 bg-background rounded-2xl">
          <DialogHeader className="mb-4"><DialogTitle className="text-2xl font-black">{editingItem ? 'تعديل صنف' : 'إضافة صنف'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-6">
            <ImageUpload value={imageUrl} onChange={setImageUrl} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-base">الاسم بالعربي</Label><Input name="nameAr" defaultValue={editingItem?.nameAr} required className="h-12 text-lg bg-secondary" /></div>
              <div className="space-y-2"><Label className="text-base">الاسم بالإنجليزي</Label><Input name="nameEn" defaultValue={editingItem?.nameEn} required className="h-12 text-lg bg-secondary" dir="ltr" /></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-base">الفئة</Label>
                <Select name="categoryId" defaultValue={editingItem?.categoryId?.toString()}>
                  <SelectTrigger className="h-12 text-lg bg-secondary"><SelectValue placeholder="اختر الفئة" /></SelectTrigger>
                  <SelectContent>{categories?.map(c => <SelectItem key={c.id} value={c.id.toString()} className="text-lg">{c.nameAr}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label className="text-base">السعر (LL)</Label><Input type="number" name="price" defaultValue={editingItem?.price} required className="h-12 text-lg bg-secondary" dir="ltr" /></div>
            </div>
            <div className="space-y-2"><Label className="text-base">الوصف بالعربي</Label><Textarea name="descriptionAr" defaultValue={editingItem?.descriptionAr} className="bg-secondary" /></div>
            <div className="space-y-2"><Label className="text-base">الوصف بالإنجليزي</Label><Textarea name="descriptionEn" defaultValue={editingItem?.descriptionEn} className="bg-secondary" dir="ltr" /></div>
            <div className="space-y-2"><Label className="text-base">الترتيب (اختياري)</Label><Input type="number" name="sortOrder" defaultValue={editingItem?.sortOrder || 0} className="h-12 text-lg bg-secondary" dir="ltr" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-4 border border-border rounded-xl bg-secondary"><Label className="font-bold text-lg cursor-pointer">متوفر</Label><Switch name="available" defaultChecked={editingItem ? editingItem.available : true} /></div>
              <div className="flex items-center justify-between p-4 border border-border rounded-xl bg-secondary"><Label className="font-bold text-lg cursor-pointer">مميز</Label><Switch name="featured" defaultChecked={editingItem?.featured} /></div>
            </div>
            <Button type="submit" className="w-full h-14 text-xl font-bold rounded-xl mt-6" disabled={createMutation.isPending || updateMutation.isPending}>حفظ الصنف</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Offers Tab ───────────────────────────────────────────────────────────────
function OffersAdmin() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: offers } = useGetOffers();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState<string>('');

  const createMutation = useCreateOffer();
  const updateMutation = useUpdateOffer();
  const deleteMutation = useDeleteOffer();

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      titleAr: formData.get('titleAr') as string,
      titleEn: formData.get('titleEn') as string,
      descriptionAr: formData.get('descriptionAr') as string,
      descriptionEn: formData.get('descriptionEn') as string,
      price: formData.get('price') ? Number(formData.get('price')) : undefined,
      badgeText: formData.get('badgeText') as string,
      imageUrl,
      active: formData.get('active') === 'on',
      sortOrder: Number(formData.get('sortOrder') || 0),
    };
    if (editingOffer) {
      updateMutation.mutate({ id: editingOffer.id, data }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetOffersQueryKey() }); setIsDialogOpen(false); toast({ title: t('تم الحفظ', 'Saved') }); } });
    } else {
      createMutation.mutate({ data }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetOffersQueryKey() }); setIsDialogOpen(false); toast({ title: t('تمت الإضافة', 'Added') }); } });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm(t('هل أنت متأكد؟', 'Are you sure?'))) {
      deleteMutation.mutate({ id }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetOffersQueryKey() }); toast({ title: t('تم الحذف', 'Deleted') }); } });
    }
  };

  return (
    <div className="space-y-6">
      <Button onClick={() => { setEditingOffer(null); setImageUrl(''); setIsDialogOpen(true); }} className="w-full h-14 text-xl font-bold bg-primary hover:bg-primary/90 rounded-xl shadow-lg">
        <Plus className="h-6 w-6 mr-2" />إضافة عرض جديد
      </Button>

      <div className="grid gap-4">
        {offers?.map(offer => (
          <div key={offer.id} className="bg-secondary p-4 rounded-xl border border-border flex items-center gap-4 shadow-sm">
            <div className="w-20 h-20 bg-background rounded-lg overflow-hidden shrink-0 flex items-center justify-center">
              {offer.imageUrl ? <img src={offer.imageUrl} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="w-8 h-8 text-muted-foreground/30" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-bold text-lg truncate">{offer.titleAr}</h4>
                {offer.badgeText && <span className="bg-accent text-accent-foreground text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap">{offer.badgeText}</span>}
              </div>
              <p className="text-sm text-muted-foreground truncate mb-2">{offer.price ? `${offer.price.toLocaleString()} LL` : 'بدون سعر محدد'}</p>
              {!offer.active && <span className="text-xs bg-red-500/20 text-red-500 px-2 py-0.5 rounded font-bold">غير فعّال</span>}
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Button variant="outline" size="icon" onClick={() => { setEditingOffer(offer); setImageUrl(offer.imageUrl || ''); setIsDialogOpen(true); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="destructive" size="icon" onClick={() => handleDelete(offer.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[95vw] max-w-lg max-h-[90vh] overflow-y-auto p-4 md:p-6 bg-background rounded-2xl">
          <DialogHeader className="mb-4"><DialogTitle className="text-2xl font-black">{editingOffer ? 'تعديل عرض' : 'إضافة عرض'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-6">
            <ImageUpload value={imageUrl} onChange={setImageUrl} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-base">عنوان العرض بالعربي</Label><Input name="titleAr" defaultValue={editingOffer?.titleAr} required className="h-12 text-lg bg-secondary" /></div>
              <div className="space-y-2"><Label className="text-base">عنوان العرض بالإنجليزي</Label><Input name="titleEn" defaultValue={editingOffer?.titleEn} required className="h-12 text-lg bg-secondary" dir="ltr" /></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-base">السعر (LL)</Label><Input type="number" name="price" defaultValue={editingOffer?.price} className="h-12 text-lg bg-secondary" dir="ltr" /></div>
              <div className="space-y-2"><Label className="text-base">نص الشارة</Label><Input name="badgeText" defaultValue={editingOffer?.badgeText} className="h-12 text-lg bg-secondary" /></div>
            </div>
            <div className="space-y-2"><Label className="text-base">الوصف بالعربي</Label><Textarea name="descriptionAr" defaultValue={editingOffer?.descriptionAr} className="bg-secondary" /></div>
            <div className="space-y-2"><Label className="text-base">الوصف بالإنجليزي</Label><Textarea name="descriptionEn" defaultValue={editingOffer?.descriptionEn} className="bg-secondary" dir="ltr" /></div>
            <div className="space-y-2"><Label className="text-base">الترتيب</Label><Input type="number" name="sortOrder" defaultValue={editingOffer?.sortOrder || 0} className="h-12 text-lg bg-secondary" dir="ltr" /></div>
            <div className="flex items-center justify-between p-4 border border-border rounded-xl bg-secondary"><Label className="font-bold text-lg cursor-pointer">فعّال ونشط</Label><Switch name="active" defaultChecked={editingOffer ? editingOffer.active : true} /></div>
            <Button type="submit" className="w-full h-14 text-xl font-bold rounded-xl mt-6" disabled={createMutation.isPending || updateMutation.isPending}>حفظ العرض</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Categories Tab ───────────────────────────────────────────────────────────
function CategoriesAdmin() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: categories } = useGetCategories();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<any>(null);

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = { nameAr: formData.get('nameAr') as string, nameEn: formData.get('nameEn') as string, sortOrder: Number(formData.get('sortOrder') || 0) };
    if (editingCat) {
      updateMutation.mutate({ id: editingCat.id, data }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() }); setIsDialogOpen(false); toast({ title: t('تم الحفظ', 'Saved') }); } });
    } else {
      createMutation.mutate({ data }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() }); setIsDialogOpen(false); toast({ title: t('تمت الإضافة', 'Added') }); } });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm(t('هل أنت متأكد؟ سيتم حذف جميع العناصر التابعة لها أيضاً!', 'Are you sure? All items in this category will be deleted too!'))) {
      deleteMutation.mutate({ id }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() }); queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() }); toast({ title: t('تم الحذف', 'Deleted') }); } });
    }
  };

  return (
    <div className="space-y-6">
      <Button onClick={() => { setEditingCat(null); setIsDialogOpen(true); }} className="w-full h-14 text-xl font-bold bg-primary hover:bg-primary/90 rounded-xl shadow-lg">
        <Plus className="h-6 w-6 mr-2" />إضافة فئة جديدة
      </Button>

      <div className="grid gap-4">
        {categories?.map(cat => (
          <div key={cat.id} className="bg-secondary p-4 rounded-xl border border-border flex items-center justify-between shadow-sm">
            <div><h4 className="font-bold text-xl">{cat.nameAr}</h4><p className="text-sm text-muted-foreground mt-1">الترتيب: {cat.sortOrder}</p></div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={() => { setEditingCat(cat); setIsDialogOpen(true); }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="destructive" size="icon" onClick={() => handleDelete(cat.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="w-[95vw] max-w-sm rounded-2xl bg-background p-6">
          <DialogHeader className="mb-4"><DialogTitle className="text-2xl font-black">{editingCat ? 'تعديل فئة' : 'إضافة فئة'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-2"><Label className="text-base">الاسم بالعربي</Label><Input name="nameAr" defaultValue={editingCat?.nameAr} required className="h-12 text-lg bg-secondary" /></div>
            <div className="space-y-2"><Label className="text-base">الاسم بالإنجليزي</Label><Input name="nameEn" defaultValue={editingCat?.nameEn} required className="h-12 text-lg bg-secondary" dir="ltr" /></div>
            <div className="space-y-2"><Label className="text-base">الترتيب</Label><Input type="number" name="sortOrder" defaultValue={editingCat?.sortOrder || 0} required className="h-12 text-lg bg-secondary" dir="ltr" /></div>
            <Button type="submit" className="w-full h-14 text-xl font-bold rounded-xl mt-4" disabled={createMutation.isPending || updateMutation.isPending}>حفظ</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Settings Tab ─────────────────────────────────────────────────────────────
function SettingsAdmin() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: settings } = useGetSettings();
  const updateMutation = useUpdateSettings();

  const [heroImageUrl, setHeroImageUrl] = useState(settings?.heroImageUrl ?? '');

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      restaurantNameAr: formData.get('restaurantNameAr') as string,
      restaurantNameEn: formData.get('restaurantNameEn') as string,
      whatsappNumber: formData.get('whatsappNumber') as string,
      instagramHandle: formData.get('instagramHandle') as string,
      branchAddress: formData.get('branchAddress') as string,
      adminPin: formData.get('adminPin') as string,
      heroImageUrl: heroImageUrl || undefined,
      heroTitleLine1Ar: formData.get('heroTitleLine1Ar') as string,
      heroTitleLine1En: formData.get('heroTitleLine1En') as string,
      heroTitleLine2Ar: formData.get('heroTitleLine2Ar') as string,
      heroTitleLine2En: formData.get('heroTitleLine2En') as string,
      heroTitleLine3Ar: formData.get('heroTitleLine3Ar') as string,
      heroTitleLine3En: formData.get('heroTitleLine3En') as string,
      heroSubtitleAr: formData.get('heroSubtitleAr') as string,
      heroSubtitleEn: formData.get('heroSubtitleEn') as string,
      heroCTATextAr: formData.get('heroCTATextAr') as string,
      heroCTATextEn: formData.get('heroCTATextEn') as string,
      marqueeTextAr: formData.get('marqueeTextAr') as string,
      marqueeTextEn: formData.get('marqueeTextEn') as string,
      offersSectionTitleAr: formData.get('offersSectionTitleAr') as string,
      offersSectionTitleEn: formData.get('offersSectionTitleEn') as string,
      footerTaglineAr: formData.get('footerTaglineAr') as string,
      footerTaglineEn: formData.get('footerTaglineEn') as string,
    };
    updateMutation.mutate({ data }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() }); toast({ title: t('تم حفظ الإعدادات', 'Settings Saved') }); } });
  };

  if (!settings) return null;

  return (
    <div className="bg-secondary p-6 rounded-2xl border border-border">
      <form onSubmit={handleSave} className="space-y-8">

        {/* Hero Image */}
        <div className="space-y-6 border-b border-border pb-8">
          <h3 className="font-black text-2xl text-primary">صورة الخلفية (الهيرو)</h3>
          <div className="space-y-3">
            <Label className="text-base">صورة الخلفية الرئيسية</Label>
            <ImageUpload value={heroImageUrl} onChange={setHeroImageUrl} />
            {heroImageUrl && (
              <div className="relative rounded-xl overflow-hidden h-40 border border-border">
                <img src={heroImageUrl} alt="hero preview" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setHeroImageUrl('')} className="absolute top-2 left-2 bg-black/70 text-white rounded-full w-7 h-7 flex items-center justify-center text-xs hover:bg-destructive transition-colors">✕</button>
              </div>
            )}
          </div>
        </div>

        {/* Hero Text */}
        <div className="space-y-6 border-b border-border pb-8">
          <h3 className="font-black text-2xl text-primary">نصوص الهيرو</h3>

          <div className="space-y-2">
            <Label className="text-base text-muted-foreground">السطر الأول (أبيض)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className="text-sm">عربي</Label><Input name="heroTitleLine1Ar" defaultValue={settings.heroTitleLine1Ar} className="h-12 text-lg bg-background" /></div>
              <div className="space-y-1"><Label className="text-sm">English</Label><Input name="heroTitleLine1En" defaultValue={settings.heroTitleLine1En} className="h-12 text-lg bg-background" dir="ltr" /></div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-base text-muted-foreground">السطر الثاني (أحمر)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className="text-sm">عربي</Label><Input name="heroTitleLine2Ar" defaultValue={settings.heroTitleLine2Ar} className="h-12 text-lg bg-background" /></div>
              <div className="space-y-1"><Label className="text-sm">English</Label><Input name="heroTitleLine2En" defaultValue={settings.heroTitleLine2En} className="h-12 text-lg bg-background" dir="ltr" /></div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-base text-muted-foreground">السطر الثالث (أبيض)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className="text-sm">عربي</Label><Input name="heroTitleLine3Ar" defaultValue={settings.heroTitleLine3Ar} className="h-12 text-lg bg-background" /></div>
              <div className="space-y-1"><Label className="text-sm">English</Label><Input name="heroTitleLine3En" defaultValue={settings.heroTitleLine3En} className="h-12 text-lg bg-background" dir="ltr" /></div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-base text-muted-foreground">النص الوصفي (تحت العنوان)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className="text-sm">عربي</Label><Textarea name="heroSubtitleAr" defaultValue={settings.heroSubtitleAr} className="bg-background resize-none" rows={2} /></div>
              <div className="space-y-1"><Label className="text-sm">English</Label><Textarea name="heroSubtitleEn" defaultValue={settings.heroSubtitleEn} className="bg-background resize-none" rows={2} dir="ltr" /></div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-base text-muted-foreground">نص زر الطلب</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className="text-sm">عربي</Label><Input name="heroCTATextAr" defaultValue={settings.heroCTATextAr} className="h-12 text-lg bg-background" /></div>
              <div className="space-y-1"><Label className="text-sm">English</Label><Input name="heroCTATextEn" defaultValue={settings.heroCTATextEn} className="h-12 text-lg bg-background" dir="ltr" /></div>
            </div>
          </div>
        </div>

        {/* Marquee + Offers + Footer */}
        <div className="space-y-6 border-b border-border pb-8">
          <h3 className="font-black text-2xl text-primary">شريط المتحرك والأقسام</h3>

          <div className="space-y-2">
            <Label className="text-base text-muted-foreground">الشريط المتحرك</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className="text-sm">عربي</Label><Input name="marqueeTextAr" defaultValue={settings.marqueeTextAr} className="h-12 bg-background" /></div>
              <div className="space-y-1"><Label className="text-sm">English</Label><Input name="marqueeTextEn" defaultValue={settings.marqueeTextEn} className="h-12 bg-background" dir="ltr" /></div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-base text-muted-foreground">عنوان قسم العروض</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className="text-sm">عربي</Label><Input name="offersSectionTitleAr" defaultValue={settings.offersSectionTitleAr} className="h-12 bg-background" /></div>
              <div className="space-y-1"><Label className="text-sm">English</Label><Input name="offersSectionTitleEn" defaultValue={settings.offersSectionTitleEn} className="h-12 bg-background" dir="ltr" /></div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-base text-muted-foreground">شعار الفوتر</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1"><Label className="text-sm">عربي</Label><Input name="footerTaglineAr" defaultValue={settings.footerTaglineAr} className="h-12 bg-background" /></div>
              <div className="space-y-1"><Label className="text-sm">English</Label><Input name="footerTaglineEn" defaultValue={settings.footerTaglineEn} className="h-12 bg-background" dir="ltr" /></div>
            </div>
          </div>
        </div>

        {/* Restaurant Info */}
        <div className="space-y-6 border-b border-border pb-8">
          <h3 className="font-black text-2xl text-primary">معلومات المطعم</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2"><Label className="text-base">اسم المطعم (عربي)</Label><Input name="restaurantNameAr" defaultValue={settings.restaurantNameAr} required className="h-12 text-lg bg-background" /></div>
            <div className="space-y-2"><Label className="text-base">اسم المطعم (إنجليزي)</Label><Input name="restaurantNameEn" defaultValue={settings.restaurantNameEn} required className="h-12 text-lg bg-background" dir="ltr" /></div>
            <div className="space-y-2 md:col-span-2"><Label className="text-base">العنوان (الفرع)</Label><Input name="branchAddress" defaultValue={settings.branchAddress} required className="h-12 text-lg bg-background" /></div>
          </div>
        </div>

        {/* Social */}
        <div className="space-y-6 border-b border-border pb-8">
          <h3 className="font-black text-2xl text-primary">تواصل اجتماعي</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-base">رقم الواتساب</Label>
              <div className="relative">
                <SiWhatsapp className="absolute right-4 top-1/2 -translate-y-1/2 text-[#25D366] w-5 h-5" />
                <Input name="whatsappNumber" defaultValue={settings.whatsappNumber} className="h-12 text-lg bg-background pr-12 text-left" dir="ltr" placeholder="76610104" />
              </div>
            </div>
            <div className="space-y-2"><Label className="text-base">حساب إنستغرام (بدون @)</Label><Input name="instagramHandle" defaultValue={settings.instagramHandle} className="h-12 text-lg bg-background text-left" dir="ltr" /></div>
          </div>
        </div>

        {/* Security */}
        <div className="space-y-6 pb-4">
          <h3 className="font-black text-2xl text-destructive">الأمان</h3>
          <div className="space-y-2 max-w-sm">
            <Label className="text-base">رمز PIN للإدارة (4 أرقام)</Label>
            <Input name="adminPin" defaultValue={settings.adminPin} pattern="[0-9]{4}" maxLength={4} required className="font-mono text-3xl tracking-[0.5em] text-center h-16 bg-background" />
          </div>
        </div>

        <Button type="submit" className="w-full h-16 text-2xl font-black rounded-xl" disabled={updateMutation.isPending}>حفظ جميع الإعدادات</Button>
      </form>
    </div>
  );
}
