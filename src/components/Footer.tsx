import { cn } from '../lib/utils';

interface FooterProps {
  onNavigate?: (page: 'about' | 'privacy') => void;
  className?: string;
}

export function Footer({ onNavigate, className }: FooterProps) {
  return (
    <footer
      className={cn(
        'border-t border-app bg-elevated/80 px-4 py-6 text-sm text-muted sm:px-6 lg:px-8',
        className
      )}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => onNavigate?.('about')}
            className="transition-colors hover:text-app"
          >
            Acerca de
          </button>
          <a
            href="https://aitorsanchez.pages.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-app"
          >
            Blog
          </a>
          <a
            href="https://aitorhub.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-app"
          >
            Aitor Hub
          </a>
          <a
            href="https://aitorsanchez.pages.dev/contacto/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-app"
          >
            Contacto
          </a>
          <button
            type="button"
            onClick={() => onNavigate?.('privacy')}
            className="transition-colors hover:text-app"
          >
            Privacidad
          </button>
        </nav>
        <p className="text-xs leading-relaxed sm:text-right">
          Autor: Aitor Sánchez Gutiérrez.{' '}
          <span className="whitespace-nowrap">© 2026 — Todos los derechos reservados.</span>
        </p>
      </div>
    </footer>
  );
}
