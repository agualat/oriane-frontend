---
name: Oriane Core
colors:
  surface: '#faf8ff'
  surface-dim: '#d9d9e4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3fd'
  surface-container: '#ededf8'
  surface-container-high: '#e7e7f2'
  surface-container-highest: '#e1e2ec'
  on-surface: '#191b23'
  on-surface-variant: '#434654'
  inverse-surface: '#2e3038'
  inverse-on-surface: '#f0f0fb'
  outline: '#737685'
  outline-variant: '#c3c6d6'
  surface-tint: '#0c56d0'
  primary: '#003d9b'
  on-primary: '#ffffff'
  primary-container: '#0052cc'
  on-primary-container: '#c4d2ff'
  inverse-primary: '#b2c5ff'
  secondary: '#4c5e83'
  on-secondary: '#ffffff'
  secondary-container: '#bfd2fd'
  on-secondary-container: '#475a7e'
  tertiary: '#7b2600'
  on-tertiary: '#ffffff'
  tertiary-container: '#a33500'
  on-tertiary-container: '#ffc6b2'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2ff'
  primary-fixed-dim: '#b2c5ff'
  on-primary-fixed: '#001848'
  on-primary-fixed-variant: '#0040a2'
  secondary-fixed: '#d7e2ff'
  secondary-fixed-dim: '#b4c7f1'
  on-secondary-fixed: '#041b3c'
  on-secondary-fixed-variant: '#34476a'
  tertiary-fixed: '#ffdbcf'
  tertiary-fixed-dim: '#ffb59b'
  on-tertiary-fixed: '#380d00'
  on-tertiary-fixed-variant: '#812800'
  background: '#faf8ff'
  on-background: '#191b23'
  surface-variant: '#e1e2ec'
  deep-charcoal: '#252525'
  surface-gray: '#F4F5F7'
  border-subtle: '#DFE1E6'
  success-green: '#36B37E'
  error-red: '#FF5630'
typography:
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  table-data:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  sidebar-width: 260px
  sidebar-collapsed: 64px
  container-max: 1440px
  gutter: 24px
  row-height-dense: 40px
  row-height-standard: 56px
---

## Brand & Style

The design system is engineered for **Oriane**, a high-performance ERP environment. The brand personality is rooted in precision, reliability, and executive clarity. It is designed to minimize cognitive load for power users who manage complex financial, inventory, and human resource data daily.

The chosen aesthetic is **Minimalist / Corporate Modern**. It utilizes a "content-first" philosophy where the UI recedes to highlight critical data. The interface prioritizes functional elegance over decorative elements, employing a structured grid, ample whitespace, and a high-contrast color strategy to ensure maximum readability in data-dense scenarios.

### Design Principles
- **Efficiency over Flair:** Every interaction should reduce the time to task completion.
- **Visual Silence:** Use whitespace as a structural tool to separate complex data modules without adding borders.
- **Predictability:** Consistent placement of primary actions and navigation patterns across all modules (Accounting, CRM, HR).

## Colors

The palette is restricted to a professional triad designed for clarity and action.

- **Primary Action Color (Corporate Blue):** Used exclusively for interactive elements like primary buttons, active states, and focus indicators. 
- **Secondary / Typography (Deep Charcoal):** Provides high-contrast legibility for body text and headers.
- **Neutral / Background (Crisp White & Surface Gray):** White is used for the primary content canvas, while Surface Gray is reserved for the sidebar and background foundations to create subtle depth.
- **Status Colors:** Standardized semantic colors (Green, Red) are used sparingly to signal system status and financial health without cluttering the visual field.

## Typography

This design system uses **Inter** for its exceptional legibility in small sizes and technical contexts. 

The hierarchy is strictly enforced to help users scan large tables and complex forms. Use `table-data` for all grid-based information to maximize row density without sacrificing clarity. `label-caps` should be used for table headers and section grouping titles in the sidebar. 

Text color should primarily be `deep-charcoal` (#252525) for high readability, while secondary information can use a 60% opacity variant.

## Layout & Spacing

The system utilizes a **fixed-fluid hybrid grid**. 
- **Navigation:** A persistent left sidebar (260px) houses the hierarchical navigation. It is collapsible to an icon-only view (64px) for focused work.
- **Main Canvas:** Content sits within a fluid container with a maximum width of 1440px to prevent excessive line lengths on ultra-wide monitors.
- **Spacing Rhythm:** Based on an 8px base unit. 
- **Data Density:** Tables use a `row-height-dense` (40px) by default to display maximum information. Increase to `standard` (56px) for consumer-facing lists or mobile-responsive views.
- **Breakpoints:** 
  - Mobile: <768px (Sidebar hidden, accessible via hamburger).
  - Tablet: 768px - 1024px (Sidebar collapsed by default).
  - Desktop: >1024px (Sidebar expanded).

## Elevation & Depth

To maintain a clean ERP aesthetic, the system avoids heavy drop shadows. 

- **Level 0 (Floor):** Background (`surface-gray`).
- **Level 1 (Card):** Main content containers and table bodies. These use a 1px `border-subtle` and no shadow.
- **Level 2 (Overlay):** Dropdowns, tooltips, and floating action buttons. These use a subtle ambient shadow: `0 4px 12px rgba(0, 0, 0, 0.08)`.
- **Level 3 (Modal):** Centered dialogs. High-diffused shadow with a 40% dark overlay on the background: `0 12px 32px rgba(0, 0, 0, 0.12)`.

Interactive elements use **tonal layers** for hover states—backgrounds darken by 4% on hover rather than shifting elevation.

## Shapes

The design system employs a **Rounded** (8px) corner language. This balance provides a modern feel while remaining professional enough for an enterprise tool.

- **Standard Elements:** Buttons, input fields, and cards use 8px (`rounded-md`).
- **Small Elements:** Checkboxes and tags use 4px (`rounded-sm`).
- **Large Elements:** Modals and containers use 16px (`rounded-lg`).
- **Status Pills:** Badges (e.g., "Paid", "Pending") use a full pill shape for distinct visual differentiation from buttons.

## Components

### Buttons
- **Primary:** Solid `corporate-blue` with white text.
- **Secondary:** 1px `border-subtle` with `deep-charcoal` text.
- **Ghost:** No border/background, used for secondary actions in tables.

### Tables (The ERP Core)
- **Header:** `surface-gray` background, `label-caps` typography.
- **Rows:** Subtle highlighting on hover (`#F8F9FA`).
- **Borders:** Only horizontal dividers (1px `border-subtle`). No vertical lines between columns to reduce visual noise.

### Navigation Sidebar
- **Categories:** Collapsible headers in `label-caps`.
- **Active State:** A 4px vertical "primary blue" bar on the left edge of the active menu item.
- **Icons:** Minimalist 20px stroke icons.

### Input Fields
- **Default:** White background, 1px `border-subtle`. 
- **Focus:** 2px solid `corporate-blue` outline.
- **Validation:** Error text sits exactly 4px below the input in `error-red`.

### Cards
- Used for dashboard widgets and summary metrics.
- Should include a 16px internal padding and a subtle `border-subtle`.