import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './i18n';
import { TopBar } from './components/Nav';
import { useSmoothScroll } from './lib/useSmoothScroll';
import { Home } from './home/Home';
import { ContactSheet } from './sections/Contact';
import { Footer } from './sections/Footer';
import { LegalPage } from './sections/LegalPage';
import { ServicePage } from './home/ServicePage';
import { HomePixel } from './home/HomePixel';
import { WorldPage } from './world/WorldPage';
import { WorldLegalPage, WorldServicePage } from './world/WorldSubPage';
import { pageFor, serviceFor } from './lib/route';

// the page is chosen once from the address: links between pages are ordinary page loads
const PAGE = pageFor(location.pathname);
const SERVICE = serviceFor(location.pathname);
// design proposal, previewed at /?design=pixel; the live home page is unchanged
const DESIGN = new URLSearchParams(location.search).get('design');
const PIXEL = DESIGN === 'pixel';
// the isometric world, previewed at /?design=world (its inner pages too, as long as the address keeps it)
const WORLD = DESIGN === 'world';

function Shell() {
  const { t } = useApp();
  useSmoothScroll();
  const [sheet, setSheet] = useState(false);
  const open = useCallback(() => setSheet(true), []);
  const close = useCallback(() => setSheet(false), []);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-white">{t.a11y.skip}</a>
      {PAGE === 'home' && WORLD ? (
        <WorldPage onStart={open} />
      ) : PAGE === 'home' && PIXEL ? (
        <HomePixel onStart={open} />
      ) : PAGE === 'home' ? (
        <Home onStart={open} />
      ) : WORLD && PAGE === 'service' ? (
        SERVICE && <WorldServicePage id={SERVICE} onStart={open} />
      ) : WORLD ? (
        <WorldLegalPage page={PAGE as 'legal' | 'privacy'} onStart={open} />
      ) : PAGE === 'service' ? (
        SERVICE && <ServicePage id={SERVICE} onStart={open} />
      ) : (
        <>
          <TopBar onStart={open} base="/" />
          <LegalPage page={PAGE} />
          <Footer base="/" />
        </>
      )}
      <ContactSheet open={sheet} onClose={close} />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MotionConfig reducedMotion="user">
        <Shell />
      </MotionConfig>
    </AppProvider>
  );
}
