# ColorLab — Professional Color Studio

Aplicación web profesional para trabajar con colores, crear paletas y diseñar combinaciones cromáticas.

## Características

- **Selector avanzado de color** con espectro visual (HSV)
- **Conversión** HEX, RGB, HSL, HSV y CMYK
- **Generador de paletas**: complementarias, análogas, monocromáticas, triádicas, tetrádicas y complementaria dividida
- **Degradados** lineales y radiales personalizados
- **Extracción de paletas** desde imágenes
- **Comprobación de contraste** WCAG 2.1 (AA / AAA)
- **Simulación de daltonismo** (protanopia, deuteranopia, tritanopia, acromatopsia)
- **Explorador y comparación** de colores (ΔE, contraste, mezcla)
- **Favoritos** y almacenamiento local (IndexedDB)
- **Exportación** en CSS, SCSS, JSON, Tailwind y PNG
- **Generador de Design Tokens** y variables CSS
- Tema claro / oscuro / sistema
- Interfaz completamente en español
- 100% client-side, sin backend ni APIs externas

## Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 4
- chroma-js (manipulación de color)
- idb (IndexedDB)
- lucide-react (iconos)

## Desarrollo local

```bash
cd colorlab
npm install
npm run dev
```

Abre http://localhost:5173

## Build para producción

```bash
npm run build
```

El output se genera en la carpeta `dist/`.

### Despliegue en Vercel

1. Conecta el repo en [vercel.com](https://vercel.com).
2. Framework preset: **Vite**.
3. Build command: `npm run build` · Output: `dist`.
4. El archivo `vercel.json` ya incluye el rewrite SPA (`/*` → `/index.html`).

### Despliegue en Cloudflare Pages

1. Conecta el repo en Cloudflare Pages.
2. Build command: `npm run build` · Output: `dist`.
3. El archivo `public/_redirects` asegura el fallback SPA.

## Estructura del proyecto

```
src/
├── components/
│   ├── Sidebar.tsx
│   ├── ColorSwatch.tsx
│   └── tools/
│       ├── ColorPicker.tsx
│       ├── PaletteGenerator.tsx
│       ├── GradientTool.tsx
│       ├── ImageExtract.tsx
│       ├── ContrastChecker.tsx
│       ├── ColorBlindness.tsx
│       ├── Explorer.tsx
│       ├── Favorites.tsx
│       ├── ExportTool.tsx
│       └── DesignTokens.tsx
├── hooks/
│   └── useTheme.ts
├── lib/
│   ├── color.ts      # Utilidades de color (chroma-js)
│   ├── storage.ts    # IndexedDB
│   └── utils.ts
├── types/
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```

## Licencia

MIT — úsalo libremente en proyectos personales y comerciales.
