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
  Shield,
  Zap,
  Globe,
  Code2,
  ArrowLeft,
} from 'lucide-react';

interface AboutPageProps {
  onBack: () => void;
  onPrivacy: () => void;
}

const FEATURES = [
  {
    icon: Pipette,
    title: 'Selector avanzado',
    desc: 'Espectro HSV amplio, conversiones HEX, RGB, HSL, HSV y CMYK, sliders precisos y copia al instante.',
  },
  {
    icon: Palette,
    title: 'Paletas armónicas',
    desc: 'Complementarias, análogas, monocromáticas, triádicas, tetrádicas y complementaria dividida. Bloqueo de colores y guardado local.',
  },
  {
    icon: Blend,
    title: 'Degradados',
    desc: 'Editor lineal y radial con paradas editables, ángulo y exportación CSS.',
  },
  {
    icon: Image,
    title: 'Extracción de imagen',
    desc: 'Arrastra una foto y obtén los colores dominantes procesados en el navegador.',
  },
  {
    icon: Contrast,
    title: 'Contraste WCAG',
    desc: 'Ratio en tiempo real y cumplimiento AA / AAA para texto normal y grande.',
  },
  {
    icon: Eye,
    title: 'Daltonismo',
    desc: 'Simulación de protanopia, deuteranopia, tritanopia y acromatopsia.',
  },
  {
    icon: Compass,
    title: 'Explorador',
    desc: 'ΔE perceptual, contraste entre pares, mezcla LAB y escalas intermedias.',
  },
  {
    icon: Variable,
    title: 'Design Tokens',
    desc: 'Escalas 50–950 en LCH listas para sistemas de diseño (CSS y JSON).',
  },
  {
    icon: Download,
    title: 'Exportación',
    desc: 'CSS, SCSS, JSON, Tailwind y PNG de paletas.',
  },
  {
    icon: Heart,
    title: 'Favoritos',
    desc: 'Guarda colores y recupéralos cuando los necesites. Todo en IndexedDB.',
  },
];

const STACK = [
  { name: 'React 19', role: 'UI' },
  { name: 'TypeScript', role: 'Tipado' },
  { name: 'Vite 6', role: 'Build' },
  { name: 'Tailwind CSS 4', role: 'Estilos' },
  { name: 'chroma-js', role: 'Color' },
  { name: 'idb', role: 'IndexedDB' },
  { name: 'lucide-react', role: 'Iconos' },
];

export function AboutPage({ onBack, onPrivacy }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-10 pb-4">
      {/* Top bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex h-9 items-center gap-2 rounded-lg border border-app bg-elevated px-3 text-sm font-medium transition-colors hover:text-app"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al estudio
        </button>
      </div>

      {/* Hero bento */}
      <div className="grid gap-4 md:grid-cols-12 md:grid-rows-[auto_auto]">
        {/* Main title card */}
        <div className="relative overflow-hidden rounded-3xl border border-app bg-elevated p-8 shadow-card md:col-span-7 md:row-span-2 md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-purple-500/10 blur-3xl" />
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            ColorLab
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Un laboratorio profesional
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-violet-400 to-amber-400 bg-clip-text text-transparent">
              para el color
            </span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            Herramienta local-first para crear paletas, comprobar accesibilidad,
            simular daltonismo y exportar design tokens. Sin cuentas, sin
            backend y sin enviar tus datos a terceros.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
              <Zap className="h-3.5 w-3.5" />
              100 % en el navegador
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-app px-3 py-1 text-xs font-medium text-muted">
              <Shield className="h-3.5 w-3.5" />
              Privacidad por diseño
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-app px-3 py-1 text-xs font-medium text-muted">
              <Globe className="h-3.5 w-3.5" />
              Interfaz en español
            </span>
          </div>
        </div>

        {/* OG image card */}
        <div className="overflow-hidden rounded-3xl border border-app bg-elevated shadow-card md:col-span-5">
          <img
            src="/og-image.png"
            alt="ColorLab — A laboratory for color, palettes and design harmony"
            width={1200}
            height={630}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Author card */}
        <div className="rounded-3xl border border-app bg-elevated p-6 shadow-card md:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">
            Autor
          </p>
          <h2 className="mt-2 text-lg font-semibold">Aitor Sánchez Gutiérrez</h2>
          <p className="mt-2 text-sm text-muted">
            Desarrollador y creador de herramientas web centradas en privacidad,
            rendimiento y diseño limpio.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <a
              href="https://aitorsanchez.pages.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:underline"
            >
              Blog
            </a>
            <a
              href="https://aitorhub.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:underline"
            >
              Aitor Hub
            </a>
            <a
              href="https://aitorsanchez.pages.dev/contacto/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-accent hover:underline"
            >
              Contacto
            </a>
            <button
              type="button"
              onClick={onPrivacy}
              className="font-medium text-accent hover:underline"
            >
              Privacidad
            </button>
          </div>
        </div>
      </div>

      {/* Features bento */}
      <section>
        <h2 className="mb-4 text-lg font-semibold tracking-tight">
          Características
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-app bg-elevated p-5 shadow-card transition-colors hover:border-accent/30"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <f.icon className="h-4 w-4" strokeWidth={2} />
              </div>
              <h3 className="text-sm font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stack */}
      <section className="rounded-3xl border border-app bg-elevated p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold tracking-tight">
            Stack tecnológico
          </h2>
        </div>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Procesamiento íntegramente en el cliente. Sin backend propio ni APIs
          de inteligencia artificial.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {STACK.map((s) => (
            <div
              key={s.name}
              className="rounded-xl border border-app bg-app px-3.5 py-2"
            >
              <p className="text-sm font-medium">{s.name}</p>
              <p className="text-[11px] text-muted">{s.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy note */}
      <section className="rounded-3xl border border-app bg-elevated p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold tracking-tight">Privacidad</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          ColorLab guarda proyectos, paletas y favoritos en tu navegador
          (IndexedDB / LocalStorage). No requiere cuenta. La analítica de
          visitas, si está activa, se describe en la{' '}
          <button
            type="button"
            onClick={onPrivacy}
            className="font-medium text-accent hover:underline"
          >
            política de privacidad
          </button>
          .
        </p>
      </section>
    </div>
  );
}
