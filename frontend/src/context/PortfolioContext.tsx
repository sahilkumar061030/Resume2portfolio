import { createContext, useContext, useState, type ReactNode } from 'react';
import type { ResumeProfile } from '../types/profile';

interface PortfolioContextValue {
  profile: ResumeProfile | null;
  sourceFileName: string | null;
  setPortfolioData: (profile: ResumeProfile, fileName: string) => void;
  clearPortfolio: () => void;
}

const STORAGE_KEY_PROFILE = 'r2p_profile';
const STORAGE_KEY_FILENAME = 'r2p_filename';

const PortfolioContext = createContext<PortfolioContextValue | undefined>(
  undefined
);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ResumeProfile | null>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY_PROFILE);
      return saved ? (JSON.parse(saved) as ResumeProfile) : null;
    } catch {
      return null;
    }
  });

  const [sourceFileName, setSourceFileName] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY_FILENAME);
    } catch {
      return null;
    }
  });

  const setPortfolioData = (nextProfile: ResumeProfile, fileName: string) => {
    setProfile(nextProfile);
    setSourceFileName(fileName);
    try {
      sessionStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(nextProfile));
      sessionStorage.setItem(STORAGE_KEY_FILENAME, fileName);
    } catch {
      // Ignore storage quota errors
    }
  };

  const clearPortfolio = () => {
    setProfile(null);
    setSourceFileName(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY_PROFILE);
      sessionStorage.removeItem(STORAGE_KEY_FILENAME);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <PortfolioContext.Provider
      value={{ profile, sourceFileName, setPortfolioData, clearPortfolio }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return ctx;
}
