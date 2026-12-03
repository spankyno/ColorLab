import {
  Pipette,
  Palette,
  Blend,
  Image,
  Contrast,
  Eye,
  Compass,
  Heart,
  Download,
  Variable,
  Moon,
  Sun,
  Monitor,
  Menu,
  X,
  Layers,
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { ToolId } from '../types';
import type { Theme } from '../hooks/useTheme';

interface SidebarProps {
  activeTool: ToolId;
  onSelect: (tool: ToolId) => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const tools: { id: ToolId; label: string; icon: React.ElementType; group?: string }[] = [
  { id: 'picker', label: 'Selector de color', icon: Pipette },
  { id: 'palettes', label: 'Paletas', icon: Palette },
  { id: 'gradients', label: 'Degradados', icon: Blend },
  { id: 'extract', label: 'Extraer de imagen', icon: Image },
  { id: 'contrast', label: 'Contraste WCAG', icon: Contrast },
  { id: 'blindness', label: 'Daltonismo', icon: Eye },
  { id: 'explorer', label: 'Explorador', icon: Compass },
  { id: 'favorites', label: 'Favoritos', icon: Heart },
  { id: 'export', label: 'Exportar', icon: Download },
  { id: 'tokens', label: 'Design Tokens', icon: Variable },
];

export function Sidebar({
  activeTool,
  onSelect,
  theme,
  onThemeChange,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={onMobileClose}
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-app bg-elevated transition-transform duration-300 ease-out lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-app px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-sm">
            <Layers className="h-5 w-5" strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold tracking-tight">ColorLab</h1>
            <p className="truncate text-[11px] text-muted">Professional Color Studio</p>
          </div>
          <button
            onClick={onMobileClose}
            className="rounded-lg p-1.5 text-muted hover:bg-app hover:text-app lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 scrollbar-thin">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-muted">
            Herramientas
          </p>
          <ul className="space-y-0.5">
            {tools.map((tool) => {
              const Icon = tool.icon;
              const isActive = activeTool === tool.id;
              return (
                <li key={tool.id}>
                  <button
                    onClick={() => {
                      onSelect(tool.id);
                      onMobileClose();
                    }}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all duration-150',
                      isActive
                        ? 'bg-accent/10 text-accent'
                        : 'text-muted hover:bg-app hover:text-app'
                    )}
                  >
                    <Icon
                      className={cn('h-4 w-4 shrink-0', isActive && 'text-accent')}
                      strokeWidth={isActive ? 2.25 : 2}
                    />
                    <span className="truncate">{tool.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Theme switcher */}
        <div className="shrink-0 border-t border-app p-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted">
            Tema
          </p>
          <div className="flex gap-1 rounded-lg bg-app p-1">
            {(
              [
                { id: 'light' as const, icon: Sun, label: 'Claro' },
                { id: 'dark' as const, icon: Moon, label: 'Oscuro' },
                { id: 'system' as const, icon: Monitor, label: 'Sistema' },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => onThemeChange(t.id)}
                  title={t.label}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-all',
                    theme === t.id
                      ? 'bg-elevated text-app shadow-sm'
                      : 'text-muted hover:text-app'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}

export function MobileHeader({
  title,
  onMenuOpen,
}: {
  title: string;
  onMenuOpen: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-app bg-elevated/80 px-4 backdrop-blur-md lg:hidden">
      <button
        onClick={onMenuOpen}
        className="rounded-lg p-2 text-muted transition-colors hover:bg-app hover:text-app"
      >
        <Menu className="h-5 w-5" />
      </button>
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
    </header>
  );
}
