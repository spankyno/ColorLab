import { useState } from 'react';
import { Sidebar, MobileHeader } from './components/Sidebar';
import { ToastContainer } from './components/Toast';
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

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>('picker');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const { toasts, addToast, removeToast } = useToast();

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
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
