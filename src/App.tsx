import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { FloatingWhatsApp } from './components/ui/FloatingWhatsApp';
import { CustomCursor } from './components/layout/CustomCursor';
import { PageLoader } from './components/layout/PageLoader';
import { Home } from './views/Home';
import { Products } from './views/Products';
import { ProductDetail } from './views/ProductDetail';
import { BrochureViewerPage } from './views/BrochureViewerPage';
import { Industries } from './views/Industries';
import { Applications } from './views/Applications';
import { Quality } from './views/Quality';
import { About } from './views/About';
import { Contact } from './views/Contact';
import { Blog } from './views/Blog';
import { BlogArticle } from './views/BlogArticle';
import { Careers } from './views/Careers';
import { Catalogue } from './views/Catalogue';
import { CatalogueDetail } from './views/CatalogueDetail';
import { NotFound } from './views/NotFound';
import { OurBrands } from './views/OurBrands';
import { BrandPage } from './views/BrandPage';
import { BearingSearchPage } from './views/BearingSearchPage';
import { AdminPanel } from './views/AdminPanel';
import { useSmoothScroll } from './hooks/useSmoothScroll';

import { LoaderProvider, useLoader } from './context/LoaderContext';
import { GlobalPageAmbiance } from './components/ui/GlobalPageAmbiance';

export interface AppProps {
  /** Play the cinematic bearing loader before the site appears. */
  showIntroLoader?: boolean;
  /** Desktop precision cursor. */
  customCursor?: boolean;
}

const INTRO_SEEN_KEY = 'khs_lg_intro_seen';

export function App({ showIntroLoader = true, customCursor = true }: AppProps) {
  const isStandaloneViewer =
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/brochure-viewer') ||
      window.location.pathname.startsWith('/admin') ||
      window.location.pathname.startsWith('/bearing-search'));
  const hasSeenIntro =
    typeof window !== 'undefined' && sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
  const effectiveLoader = showIntroLoader && !isStandaloneViewer && !hasSeenIntro;

  return (
    <BrowserRouter>
      <LoaderProvider initialPhase={effectiveLoader ? 'loading' : 'done'}>
        <AppShell showIntroLoader={effectiveLoader} customCursor={customCursor} />
      </LoaderProvider>
    </BrowserRouter>
  );
}

function AppShell({ showIntroLoader = true, customCursor = true }: AppProps) {
  const [siteReady, setSiteReady] = useState(!showIntroLoader);
  const [loaderMounted, setLoaderMounted] = useState(showIntroLoader);
  const { markDone } = useLoader();
  const markSiteReady = useCallback(() => setSiteReady(true), []);

  const handleFinish = useCallback(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    }
    setLoaderMounted(false);
    markDone();
  }, [markDone]);

  return (
    <>
      {loaderMounted && (
        <PageLoader
          isReady={siteReady}
          onFinish={handleFinish}
        />
      )}

      <div className="min-h-screen w-full bg-[#05070B] animate-[fadeIn_400ms_ease-out]">
        {customCursor && <CustomCursor />}
        <Site onReady={markSiteReady} />
      </div>
    </>
  );
}

function Site({ onReady }: { onReady: () => void }) {
  useSmoothScroll();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isBrochureViewer = location.pathname.startsWith('/brochure-viewer');
  const isAdmin = location.pathname.startsWith('/admin');
  const hideChrome = isBrochureViewer || isAdmin;
  const useGlobalAmbiance = !isHome && !hideChrome;

  useEffect(() => {
    const frameId = requestAnimationFrame(onReady);
    return () => cancelAnimationFrame(frameId);
  }, [onReady]);

  return (
    <>
      {!hideChrome && (
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-skip-link focus:bg-signal focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:uppercase focus:text-ink-950">
          
          Skip to content
        </a>
      )}
      {!hideChrome && <Navbar />}
      <div
        id="main-content"
        data-ambient-page={useGlobalAmbiance ? 'true' : undefined}
        className="relative overflow-x-clip"
      >
        {useGlobalAmbiance && <GlobalPageAmbiance />}
        <div className="relative">
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/bearing-search" element={<BearingSearchPage />} />
          <Route path="/search" element={<BearingSearchPage />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/brochure-viewer/:slug" element={<BrochureViewerPage />} />
          <Route path="/industries" element={<Industries />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/quality" element={<Quality />} />
          <Route path="/our-brands" element={<OurBrands />} />
          <Route path="/our-brands/:slug" element={<BrandPage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogArticle />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/downloads" element={<Catalogue />} />
          <Route path="/downloads/catalogue" element={<Catalogue />} />
          <Route path="/downloads/catalogue/bearings" element={<Catalogue />} />
          <Route path="/downloads/catalogue/bearings/:slug" element={<CatalogueDetail />} />
          <Route path="/downloads/catalogue/v-belts" element={<Catalogue />} />
          <Route path="/downloads/catalogue/v-belts/:slug" element={<CatalogueDetail />} />
          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/catalogue/bearings" element={<Catalogue />} />
          <Route path="/catalogue/v-belts" element={<Catalogue />} />
          <Route path="/catalogue/:slug" element={<CatalogueDetail />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </div>
      </div>
      {!hideChrome && <FloatingWhatsApp />}
      {!hideChrome && <Footer />}
    </>);

}