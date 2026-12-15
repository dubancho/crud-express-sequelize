import { MotionConfig } from 'framer-motion';
import { useEffect } from 'react';
import { CrudConsole } from './components/console/CrudConsole';
import { LanguageSwitch } from './components/LanguageSwitch';
import { MusicToggle } from './components/MusicToggle';
import { ScrollProgress } from './components/ScrollProgress';
import { LanguageProvider } from './lib/i18n';
import { startSmoothScroll, stopSmoothScroll } from './lib/smoothScroll';
import { StudioProvider, useStudio } from './lib/studio';
import { About } from './sections/About';
import { Closing } from './sections/Closing';
import { Hero } from './sections/Hero';
import { Playground } from './sections/playground/Playground';
import { Stack } from './sections/stack';

function Page() {
  const { openConsole } = useStudio();

  useEffect(() => {
    startSmoothScroll();
    return stopSmoothScroll;
  }, []);

  return (
    <main className="bg-black">
      <ScrollProgress />
      <Hero onJoin={() => openConsole()} />
      <About />
      <Stack />
      <Playground />
      <Closing />
      <CrudConsole />
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 md:bottom-6 md:right-6">
        <MusicToggle />
        <LanguageSwitch />
      </div>
    </main>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <StudioProvider>
          <Page />
        </StudioProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
