# Oriane Design System

## Brand & Style

Sistema de diseño para **Oriane**, un ERP de alto rendimiento. La personalidad de la marca se basa en precisión, confiabilidad y claridad ejecutiva. Minimiza la carga cognitiva para usuarios que manejan datos financieros, de inventario y RRHH diariamente.

Estética: **Minimalista / Corporate Modern**. Filosofía "content-first" donde la UI se retira para destacar los datos críticos.

### Principios de Diseño
- **Eficiencia sobre Adorno:** Cada interacción debe reducir el tiempo para completar la tarea.
- **Silencio Visual:** El espacio en blanco separa módulos de datos complejos sin agregar bordes.
- **Predictibilidad:** Ubicación consistente de acciones primarias y patrones de navegación.

## Tokens de Diseño

### Colores

| Token | Hex | Uso |
|-------|-----|-----|
| `primary` | `#003d9b` | Botones primarios, enlaces, estados activos |
| `primary-container` | `#0052cc` | Fondos de elementos primarios |
| `on-primary` | `#ffffff` | Texto sobre primary |
| `surface` | `#faf8ff` | Fondo general |
| `surface-gray` | `#F4F5F7` | Sidebar, fondos secundarios |
| `surface-container-lowest` | `#ffffff` | Cards, contenedores principales |
| `deep-charcoal` | `#252525` | Títulos, texto principal |
| `on-surface-variant` | `#434654` | Texto secundario, metadatos |
| `border-subtle` | `#DFE1E6` | Bordes de componentes |
| `success-green` | `#36B37E` | Estados exitosos |
| `error-red` | `#FF5630` | Errores, alertas |
| `error` | `#ba1a1a` | Texto de error |
| `on-surface` | `#191b23` | Texto sobre surface |

Ver `tailwind.config.ts` para la paleta completa.

### Tipografía

| Token | Size | Weight | Line Height | Letter Spacing |
|-------|------|--------|-------------|----------------|
| `headline-lg` | 32px | 700 | 40px | -0.02em |
| `headline-md` | 20px | 600 | 28px | normal |
| `body-lg` | 16px | 400 | 24px | normal |
| `body-md` | 14px | 400 | 20px | normal |
| `table-data` | 13px | 400 | 18px | normal |
| `label-caps` | 12px | 600 | 16px | 0.05em |
| `label-sm` | 11px | 500 | 14px | normal |

Fuentes: **Inter** (texto), **JetBrains Mono** (monoespaciado, tabs, datos técnicos).

### Espaciado

| Token | Valor |
|-------|-------|
| `sidebar-width` | 260px |
| `sidebar-collapsed` | 64px |
| `container-max` | 1440px |
| `gutter` | 24px |
| `row-height-dense` | 40px |
| `row-height-standard` | 56px |

Unidad base: **8px**.

### Bordes Redondeados

| Token | Valor |
|-------|-------|
| `rounded-sm` | 4px |
| `rounded-md (DEFAULT)` | 8px |
| `rounded-xl` | 12px |
| `rounded-lg` | 16px |
| `rounded-full` | 9999px |

### Elevación y Sombras

- **Nivel 0 (Floor):** `surface-gray`
- **Nivel 1 (Card):** `border-subtle` (1px), sin sombra
- **Nivel 2 (Overlay):** `0 4px 12px rgba(0, 0, 0, 0.08)`
- **Nivel 3 (Modal):** `0 12px 32px rgba(0, 0, 0, 0.12)` + overlay 40% oscuro

## Componentes del Sistema

### Principio de Reuso

**TODO** componente nuevo debe construirse a partir de los componentes base existentes. NO se debe escribir CSS/Tailwind inline para patrones que ya tienen un componente.

### Button (`src/components/ui/Button.tsx`)
Botón reutilizable con variantes:

| Prop | Opciones | Default |
|------|----------|---------|
| `variant` | `primary` / `secondary` / `ghost` | `primary` |
| `size` | `sm` / `md` / `lg` | `md` |

- **Primary:** Fondo `primary`, texto `on-primary`. Hover: `primary-fixed-variant`.
- **Secondary:** Fondo translúcido, borde sutil, texto `deep-charcoal`.
- **Ghost:** Sin fondo ni borde, solo texto.

### Card (`src/components/ui/Card.tsx`)
Contenedor para secciones de contenido:

| Prop | Opciones | Default |
|------|----------|---------|
| `variant` | `default` / `primary` / `elevated` | `default` |
| `as` | `div` / `a` | `div` |

- **Default:** Fondo blanco, borde sutil, hover borde primary.
- **Primary:** Fondo `primary`, texto blanco heredado.
- **Elevated:** Sombra nivel 2.

### Badge (`src/components/ui/Badge.tsx`)
Etiqueta para estados:

| Prop | Opciones | Default |
|------|----------|---------|
| `variant` | `success` / `error` / `warning` / `info` / `neutral` | `neutral` |

### Input (`src/components/ui/Input.tsx`)
Campo de texto con icono opcional:

| Prop | Opciones | Default |
|------|----------|---------|
| `icon` | string (Material Symbol name) | - |

## Reglas de Estilo

1. **Siempre** usa los componentes de `src/components/ui/` antes de escribir clases Tailwind inline.
2. **Nunca** uses colores que no estén definidos en `tailwind.config.ts`.
3. **Tipografía:** Usa los tokens `text-*` definidos (ej: `text-headline-lg`, `text-body-md`, `text-label-caps`).
4. **Iconos:** Usa Material Symbols Outlined con clase `material-symbols-outlined`.
5. **Espaciado:** Usa `p-gutter`, `gap-6`, `space-y-4`, etc. basado en la escala 8px.
6. **Responsive:** Sidebar se oculta en mobile (<768px), colapsa en tablet (768-1024px).

## Layout

```
+------------------+------------------------------------------+
|                  |  Navbar (h-56, fixed top, right)          |
|  Sidebar (w-260) |                                          |
|  fixed left       +------------------------------------------+
|  h-100           |                                          |
|                  |  Main Content                             |
|  Logo            |  max-w-container-max, mx-auto, p-gutter   |
|  Navigation      |                                          |
|  ---             |  - Welcome Header                         |
|  New Transaction |  - Quick Actions Grid (3 cols)            |
|  Settings        |  - System Status Widget                   |
|  Help            |                                          |
+------------------+------------------------------------------+
```

## Convenciones de Nomenclatura

- **Componentes:** `PascalCase.tsx` (ej: `Button.tsx`, `Sidebar.tsx`)
- **Hooks:** `useCamelCase.ts`
- **Utilidades:** `camelCase.ts`
- **Archivos de página:** `page.tsx` (App Router)
- **Rutas:** `kebab-case` para segmentos de ruta
