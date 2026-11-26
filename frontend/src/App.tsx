import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Layout } from './components/Layout';
import { Lang } from './i18n/translations';
import { Home } from './pages/Home';
import { Workbench } from './pages/Workbench';
import { Compare } from './pages/Compare';
import { Benchmarks } from './pages/Benchmarks';
import { Analysis } from './pages/Analysis';
import { Theory } from './pages/Theory';

export function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Layout lang={lang} setLang={setLang} dark={dark} setDark={setDark}>
          <Routes>
            <Route path="/" element={<Home lang={lang} />} />
            <Route path="/algorithms/:algoId" element={<Workbench lang={lang} />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/benchmarks" element={<Benchmarks />} />
            <Route path="/analysis" element={<Analysis lang={lang} />} />
            <Route path="/theory" element={<Theory />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
