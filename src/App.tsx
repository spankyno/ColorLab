import { useState, useEffect, useCallback } from 'react';
import { Sidebar, MobileHeader } from './components/Sidebar';
import { ToastContainer } from './components/Toast';
import { Footer } from './components/Footer';
import { AboutPage } from './components/pages/AboutPage';
import { PrivacyPage } from './components/pages/PrivacyPage';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';
import type { ToolId } from './types';
import { ColorPicker } from './components/tools/ColorPicker';
import { PaletteGenerator } from './components/tools/PaletteGenerator';
import { ContrastChecker } from './components/tools/ContrastChecker';
import { ImageExtract } from './components/tools/ImageExtract';
import { Favorites } from './components/tools/Favorites';
import { ExportTool } from './components/tools/ExportTool';
import { GradientTool } from './components/tools/GradientTool';
import { ColorBlindness } from './components/tools/ColorBlindness';
import { Explorer } from './components/tools/Explorer';
import { DesignTokens } from './components/tools/DesignTokens';

type PageId = 'app' | 'about' | 'privacy';

const TITLES: Record<ToolId, string> = {
  picker: 'Selector de color',
  palettes: 'Paletas',
  gradients: 'Degradados',
  extract: 'Extraer de imagen',
  contrast: 'Contraste WCAG',
  blindness: 'Daltonismo',
  explorer: 'Explorador',
  favorites: 'Favoritos',
  export: 'Exportar',
  tokens: 'Design Tokens',
};

function pathToPage(pathname: string): PageId {
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/about' || p === '/acerca') return 'about';
  if (p === '/privacy' || p === '/privacidad') return 'privacy';
  return 'app';
}

function pageToPath(page: PageId): string {
  if (page === 'about') return '/about';
  if (page === 'privacy') return '/privacy';
  return '/';
}

export default function App() {
  const [page, setPage] = useState<PageId>(() =>
    typeof window !== 'undefined' ? pathToPage(window.location.pathname) : 'app'
  );
  const [activeTool, setActiveTool] = useState<ToolId>('picker');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { toasts, addToast, removeToast } = useToast();

  const navigate = useCallback((next: PageId) => {
    const path = pageToPath(next);
    if (window.location.pathname !== path) {
      window.history.pushState({ page: next }, '', path);
    }
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => setPage(pathToPage(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (page === 'about') {
      document.title = 'Acerca de — ColorLab';
    } else if (page === 'privacy') {
      document.title = 'Privacidad — ColorLab';
    } else {
      document.title = `${TITLES[activeTool]} — ColorLab`;
    }
  }, [page, activeTool]);

  const renderTool = () => {
    switch (activeTool) {
      case 'picker':
        return <ColorPicker onCopy={(msg) => addToast(msg)} />;
      case 'palettes':
        return (
          <PaletteGenerator
            onCopy={(msg) => addToast(msg)}
            onToast={(msg, type) => addToast(msg, type)}
          />
        );
      case 'gradients':
        return <GradientTool onToast={(msg, type) => addToast(msg, type)} />;
      case 'extract':
        return (
          <ImageExtract
            onCopy={(msg) => addToast(msg)}
            onToast={(msg, type) => addToast(msg, type)}
          />
        );
      case 'contrast':
        return <ContrastChecker onToast={(msg, type) => addToast(msg, type)} />;
      case 'blindness':
        return <ColorBlindness />;
      case 'explorer':
        return <Explorer onCopy={(msg) => addToast(msg)} />;
      case 'favorites':
        return (
          <Favorites
            onCopy={(msg) => addToast(msg)}
            onToast={(msg, type) => addToast(msg, type)}
          />
        );
      case 'export':
        return <ExportTool onToast={(msg, type) => addToast(msg, type)} />;
      case 'tokens':
        return <DesignTokens onToast={(msg, type) => addToast(msg, type)} />;
      default:
        return <ColorPicker onCopy={(msg) => addToast(msg)} />;
    }
  };

  if (page === 'about' || page === 'privacy') {
    return (
      <div className="flex min-h-screen flex-col bg-app">
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scrollbar-thin">
          {page === 'about' ? (
            <AboutPage
              onBack={() => navigate('app')}
              onPrivacy={() => navigate('privacy')}
            />
          ) : (
            <PrivacyPage onBack={() => navigate('about')} />
          )}
        </main>
        <Footer
          onNavigate={(p) => navigate(p)}
        />
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-app">
      <Sidebar
        activeTool={activeTool}
        onSelect={setActiveTool}
        theme={theme}
        onThemeChange={setTheme}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <MobileHeader
          title={TITLES[activeTool]}
          onMenuOpen={() => setMobileOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scrollbar-thin">
          {renderTool()}
        </main>

        <Footer onNavigate={(p) => navigate(p)} />
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
