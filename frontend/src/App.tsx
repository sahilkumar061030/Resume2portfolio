import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';

import { PortfolioProvider } from './context/PortfolioContext';
import { LandingPage } from './pages/LandingPage';
import { PortfolioPage } from './pages/PortfolioPage';

export function App() {
  return (
    <PortfolioProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
        </Routes>
      </BrowserRouter>
    </PortfolioProvider>
  );
}

export default App;
