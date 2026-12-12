import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import NewsAlerts from '../components/NewsAlerts.jsx';

export default function MainLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Navbar />
      {/* key restarts the fade-in on every page change */}
      <main id="main" key={pathname} className="flex-1 animate-fade-up">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
      <NewsAlerts />
    </div>
  );
}
