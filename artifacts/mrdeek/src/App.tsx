import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import Home from '@/pages/home';
import Menu from '@/pages/menu';
import Admin from '@/pages/admin';
import Location from '@/pages/location';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import FloatingSocials from '@/components/floating-socials';
import CartFloatingButton from '@/components/cart-floating-button';
import CartDrawer from '@/components/cart-drawer';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { useAppStore } from '@/store/app';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/menu" component={Menu} />
      <Route path="/admin" component={Admin} />
      <Route path="/location" component={Location} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { lang } = useAppStore();
  
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary selection:text-white">
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Navbar />
            <main className="flex-1 flex flex-col pt-16 pb-14">
              <Router />
            </main>
            <Footer />
            <FloatingSocials />
            <CartFloatingButton />
            <CartDrawer />
          </WouterRouter>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
