import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useGetAdminMe, useAdminLogout, getGetAdminMeQueryKey, useGetMenuItems, useGetCategories, useGetSettings, useCreateMenuItem, useUpdateMenuItem, useDeleteMenuItem, useCreateCategory, useUpdateCategory, useDeleteCategory, useUpdateSettings, getGetMenuItemsQueryKey, getGetCategoriesQueryKey, getGetSettingsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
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
import { LogOut, Plus, Pencil, Trash2, Home } from 'lucide-react';
import { Link } from 'wouter';

export default function AdminDashboard() {
  const [location, setLocation] = useLocation();
  const { data: adminMe, isLoading: isAuthLoading } = useGetAdminMe({ query: { retry: false, queryKey: getGetAdminMeQueryKey() } });
  const logoutMutation = useAdminLogout();
  const queryClient = useQueryClient();
  const { t, language } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthLoading && !adminMe?.authenticated) {
      setLocation('/');
    }
  }, [adminMe, isAuthLoading, setLocation]);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAdminMeQueryKey() });
        setLocation('/');
      }
    });
  };

  if (isAuthLoading || !adminMe?.authenticated) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-primary font-display text-4xl uppercase">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-muted" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Admin Header */}
      <header className="bg-secondary text-white sticky top-0 z-50 border-b-4 border-primary">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="font-display font-black text-2xl uppercase tracking-tight flex items-center gap-4">
            <span className="text-primary">DEEK</span> ADMIN
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-white hover:text-primary">
                <Home className="h-5 w-5" />
              </Button>
            </Link>
            <Button variant="destructive" size="sm" onClick={handleLogout} className="font-display uppercase tracking-wider">
              <LogOut className="h-4 w-4 mr-2" />
              {t('خروج', 'Logout')}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-4xl">
        <Tabs defaultValue="items" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 h-12">
            <TabsTrigger value="items" className="text-lg">{t('العناصر', 'Items')}</TabsTrigger>
            <TabsTrigger value="categories" className="text-lg">{t('الفئات', 'Categories')}</TabsTrigger>
            <TabsTrigger value="settings" className="text-lg">{t('الإعدادات', 'Settings')}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="items">
            <MenuItemsAdmin />
          </TabsContent>
          
          <TabsContent value="categories">
            <CategoriesAdmin />
          </TabsContent>
          
          <TabsContent value="settings">
            <SettingsAdmin />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function MenuItemsAdmin() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: items } = useGetMenuItems();
  const { data: categories } = useGetCategories();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  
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
      imageUrl: formData.get('imageUrl') as string,
      categoryId: Number(formData.get('categoryId')),
      available: formData.get('available') === 'on',
      featured: formData.get('featured') === 'on',
    };

    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() });
          setIsDialogOpen(false);
          toast({ title: t('تم الحفظ', 'Saved') });
        }
      });
    } else {
      createMutation.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() });
          setIsDialogOpen(false);
          toast({ title: t('تمت الإضافة', 'Added') });
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm(t('هل أنت متأكد؟', 'Are you sure?'))) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() });
          toast({ title: t('تم الحذف', 'Deleted') });
        }
      });
    }
  };

  const openNew = () => {
    setEditingItem(null);
    setIsDialogOpen(true);
  };

  const openEdit = (item: any) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openNew} size="lg" className="w-full md:w-auto text-lg shadow-xl shadow-primary/20">
          <Plus className="h-5 w-5 mr-2" />
          {t('إضافة عنصر جديد', 'Add New Item')}
        </Button>
      </div>

      <div className="grid gap-4">
        {items?.map(item => (
          <div key={item.id} className="bg-card p-4 rounded-xl shadow-sm border flex items-center gap-4">
            <div className="w-16 h-16 bg-muted rounded overflow-hidden shrink-0">
              {item.imageUrl && <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-display uppercase text-lg truncate">{item.nameAr} / {item.nameEn}</h4>
              <p className="text-sm text-muted-foreground truncate">{item.categoryNameAr} • {item.price} LL</p>
              <div className="flex gap-2 mt-1">
                {!item.available && <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded font-bold">UNAVAILABLE</span>}
                {item.featured && <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded font-bold">FEATURED</span>}
              </div>
            </div>
            <div className="flex flex-col gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display uppercase text-2xl">
              {editingItem ? t('تعديل عنصر', 'Edit Item') : t('إضافة عنصر', 'Add Item')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name (AR)</Label>
                <Input name="nameAr" defaultValue={editingItem?.nameAr} required />
              </div>
              <div className="space-y-2">
                <Label>Name (EN)</Label>
                <Input name="nameEn" defaultValue={editingItem?.nameEn} required />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Category</Label>
              <Select name="categoryId" defaultValue={editingItem?.categoryId?.toString()}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map(c => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.nameAr} / {c.nameEn}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Price (LL)</Label>
              <Input type="number" name="price" defaultValue={editingItem?.price} required />
            </div>

            <div className="space-y-2">
              <Label>Image URL</Label>
              <Input type="url" name="imageUrl" defaultValue={editingItem?.imageUrl} />
            </div>

            <div className="space-y-2">
              <Label>Description (AR)</Label>
              <Textarea name="descriptionAr" defaultValue={editingItem?.descriptionAr} />
            </div>

            <div className="space-y-2">
              <Label>Description (EN)</Label>
              <Textarea name="descriptionEn" defaultValue={editingItem?.descriptionEn} />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
              <Label className="font-bold text-base cursor-pointer">Available</Label>
              <Switch name="available" defaultChecked={editingItem ? editingItem.available : true} />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
              <Label className="font-bold text-base cursor-pointer">Featured</Label>
              <Switch name="featured" defaultChecked={editingItem?.featured} />
            </div>

            <Button type="submit" className="w-full text-lg mt-4" disabled={createMutation.isPending || updateMutation.isPending}>
              {t('حفظ', 'Save')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}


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
    const data = {
      nameAr: formData.get('nameAr') as string,
      nameEn: formData.get('nameEn') as string,
      sortOrder: Number(formData.get('sortOrder') || 0),
    };

    if (editingCat) {
      updateMutation.mutate({ id: editingCat.id, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() });
          setIsDialogOpen(false);
          toast({ title: t('تم الحفظ', 'Saved') });
        }
      });
    } else {
      createMutation.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() });
          setIsDialogOpen(false);
          toast({ title: t('تمت الإضافة', 'Added') });
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm(t('هل أنت متأكد؟ سيتم حذف جميع العناصر التابعة لها أيضاً!', 'Are you sure? All items in this category will be deleted too!'))) {
      deleteMutation.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCategoriesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetMenuItemsQueryKey() });
          toast({ title: t('تم الحذف', 'Deleted') });
        }
      });
    }
  };

  const openNew = () => {
    setEditingCat(null);
    setIsDialogOpen(true);
  };

  const openEdit = (cat: any) => {
    setEditingCat(cat);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openNew} size="lg" className="w-full md:w-auto text-lg shadow-xl shadow-primary/20">
          <Plus className="h-5 w-5 mr-2" />
          {t('إضافة فئة جديدة', 'Add New Category')}
        </Button>
      </div>

      <div className="grid gap-3">
        {categories?.map(cat => (
          <div key={cat.id} className="bg-card p-4 rounded-xl shadow-sm border flex items-center justify-between">
            <div>
              <h4 className="font-display uppercase text-xl">{cat.nameAr} / {cat.nameEn}</h4>
              <p className="text-sm text-muted-foreground">Order: {cat.sortOrder}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => openEdit(cat)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="destructive" size="sm" onClick={() => handleDelete(cat.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display uppercase text-2xl">
              {editingCat ? t('تعديل فئة', 'Edit Category') : t('إضافة فئة', 'Add Category')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Name (AR)</Label>
              <Input name="nameAr" defaultValue={editingCat?.nameAr} required />
            </div>
            <div className="space-y-2">
              <Label>Name (EN)</Label>
              <Input name="nameEn" defaultValue={editingCat?.nameEn} required />
            </div>
            <div className="space-y-2">
              <Label>Sort Order</Label>
              <Input type="number" name="sortOrder" defaultValue={editingCat?.sortOrder || 0} required />
            </div>
            <Button type="submit" className="w-full text-lg mt-4" disabled={createMutation.isPending || updateMutation.isPending}>
              {t('حفظ', 'Save')}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}


function SettingsAdmin() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: settings } = useGetSettings();
  
  const updateMutation = useUpdateSettings();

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
    };

    updateMutation.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
        toast({ title: t('تم حفظ الإعدادات', 'Settings Saved') });
      }
    });
  };

  if (!settings) return null;

  return (
    <div className="bg-card p-6 rounded-xl shadow-sm border max-w-2xl mx-auto">
      <form onSubmit={handleSave} className="space-y-6">
        
        <div className="space-y-4 border-b pb-6">
          <h3 className="font-display text-2xl uppercase tracking-wider text-primary">Identity</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Restaurant Name (AR)</Label>
              <Input name="restaurantNameAr" defaultValue={settings.restaurantNameAr} required />
            </div>
            <div className="space-y-2">
              <Label>Restaurant Name (EN)</Label>
              <Input name="restaurantNameEn" defaultValue={settings.restaurantNameEn} required />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Branch Address</Label>
              <Input name="branchAddress" defaultValue={settings.branchAddress} required />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-b pb-6">
          <h3 className="font-display text-2xl uppercase tracking-wider text-primary">Social & Contact</h3>
          <div className="space-y-2">
            <Label>WhatsApp Number (e.g. 03123456)</Label>
            <Input name="whatsappNumber" defaultValue={settings.whatsappNumber} />
          </div>
          <div className="space-y-2">
            <Label>Instagram Handle (without @)</Label>
            <Input name="instagramHandle" defaultValue={settings.instagramHandle} />
          </div>
        </div>

        <div className="space-y-4 pb-2">
          <h3 className="font-display text-2xl uppercase tracking-wider text-destructive">Security</h3>
          <div className="space-y-2">
            <Label>Admin PIN (4 digits)</Label>
            <Input 
              name="adminPin" 
              defaultValue={settings.adminPin} 
              pattern="[0-9]{4}" 
              maxLength={4}
              required 
              className="font-mono text-xl tracking-[0.5em]"
            />
          </div>
        </div>

        <Button type="submit" size="xl" className="w-full shadow-xl" disabled={updateMutation.isPending}>
          {t('حفظ التغييرات', 'Save Changes')}
        </Button>
      </form>
    </div>
  );
}
