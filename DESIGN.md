---
name: "Lovea Admin (Liquid Glass)"
description: "Information-first, calm optical Liquid Glass design system in Daylight Studio Pearl with Dark Glass toggle for the 19-route admin portal."
colors:
  slate-primary: "#141b26"
  slate-primary-hover: "#243042"
  pearl-studio: "#eef2f7"
  pearl-top: "#f5f7fb"
  pearl-bottom: "#e8edf5"
  ink-primary: "#111827"
  slate-secondary: "#374151"
  slate-muted: "#4b5563"
  crimson-signal: "#be123c"
  deep-teal: "#0d685e"
  amber-ochre: "#8c3d09"
  cobalt-info: "#1e40af"
  obsidian-night: "#0a0e16"
  obsidian-pearl-text: "#f3f4f6"
typography:
  display:
    fontFamily: "\"Be Vietnam Pro\", system-ui, -apple-system, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "\"Be Vietnam Pro\", system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.02em"
  title:
    fontFamily: "\"Be Vietnam Pro\", system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body:
    fontFamily: "\"Be Vietnam Pro\", system-ui, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "\"Be Vietnam Pro\", system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "0em"
rounded:
  sm: "8px"
  md: "11px"
  lg: "16px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.slate-primary}"
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  button-primary-hover:
    backgroundColor: "{colors.slate-primary-hover}"
  button-secondary:
    backgroundColor: "rgba(255, 255, 255, 0.92)"
    textColor: "{colors.ink-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  glass-panel:
    backgroundColor: "rgba(255, 255, 255, 0.72)"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input-field:
    backgroundColor: "rgba(255, 255, 255, 0.92)"
    textColor: "{colors.ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  nav-item-active:
    backgroundColor: "rgba(255, 255, 255, 0.92)"
    textColor: "{colors.ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
---

# Design System: Lovea Admin (Liquid Glass)

## Overview

**Creative North Star: "The Quiet Optical Ledger"**

Lovea Admin uses a restrained, information-first **Liquid Glass** system designed for calm daily operations. An atmospheric soft daylight light field (`#eef2f7` with subtle warm pearl & mist caustics) lets refractive translucent glass sheets (`blur(28px) saturate(180%)`) catch crisp top-and-left specular edges without noisy colors, framing high-contrast operational tables, tabular currency figures, and single-click triage actions.

The default **Daylight Studio Pearl** theme pairs with an instant **Dark Glass** toggle (`#0a0e16`), keeping 95% of every screen neutral ink and optical frosted glass so the eye goes straight to numbers, couple names, and status dots.

**Key Characteristics:**
- Studio light-field background with refractive directional frosted glass fills (`--lg-glass-fill`), specular top/side highlights (`--lg-specular-top`, `--lg-specular-side`), and deep slate primary actions (`#141b26`).
- Unified `<GlassSegmented>` recessed pill tracks (`.glass-pill-track` / `.glass-pill-item`) with single-row mobile scrolling for filters and sub-route tabs.
- Dot-and-text semantic status indicators (`6px` dot + high-contrast text) without distracting colored background pills.
- Self-contained interactive `LiveInvitationStage` phone preview with dynamic contrast adaptation (`getReadableTextOnHex`) and cover-phase unmounting.

## Colors

### Primary
- **Slate Primary** (`#141b26`): Primary action buttons (`Lưu`, `Tạo mẫu mới`, `Thêm khoản chi`), form check/range accents (`.glass-check`, `.glass-range`), and active text selection.
- **Slate Primary Hover** (`#243042`): Hover state for primary buttons.

### Secondary
- **Deep Teal** (`#0d685e`): Published/paid indicator dot.
- **Amber Ochre** (`#8c3d09`): Pending VietQR payment indicator dot and warning text.
- **Crimson Signal** (`#be123c`) / **Danger Ink** (`#a31639`): Publish error indicator dot and validation errors.
- **Cobalt Info** (`#1e40af`): Refund request / capital injection indicator dot.

### Neutral
- **Pearl Studio** (`#eef2f7`), **Pearl Top** (`#f5f7fb`), **Pearl Bottom** (`#e8edf5`): Studio light field ground with soft ambient caustics.
- **Ink Primary** (`#111827`): Headings, active navigation, and primary data values.
- **Slate Secondary** (`#374151`) & **Slate Muted** (`#4b5563`): Secondary metadata and table column headers.
- **Obsidian Night** (`#0a0e16`) & **Obsidian Pearl Text** (`#f3f4f6`): Dark Glass ground and primary ink.

**The Information-First Restraint Rule.** Status colors appear strictly in `6px` semantic dots and error text—never as heavy colored pill fills or rainbow metric numbers.

## Typography

**Body & UI Font:** `Be Vietnam Pro` (weights 400, 500, 600, 700, fallback `system-ui, -apple-system, sans-serif`)  
**Code & Reference Font:** `JetBrains Mono` (weights 400, 500, fallback `ui-monospace, monospace`) — strictly for order codes (`ORD-...`), URL slugs, hex swatches, and bank transfer references.

### Hierarchy
- **Display** (700, `1.25rem` mobile → `1.75rem` desktop, line-height `1.25`, tracking `-0.02em`): Page `<h1>` titles (wraps cleanly on narrow mobile viewports without truncation).
- **Headline** (600, `1.125rem`, line-height `1.35`, tracking `-0.02em`): Glass sheet section headings (`<h2>`).
- **Title** (600, `1rem`, line-height `1.4`): Subsection headings (`<h3>`).
- **Body** (400, `0.9375rem`, line-height `1.55`): Table cells, forms, and descriptions. Mobile inputs enforce `16px` (`1rem`) below `640px` to prevent iOS auto-zoom.
- **Label** (500, `0.75rem`, line-height `1.35`): Status labels, table column headers, and timestamps (`≥12px` floor).

**The Tabular Ledger Rule.** Every currency amount, count, date, and order reference carries `font-variant-numeric: tabular-nums` and `whitespace-nowrap`.

## Layout

Desktop (`≥1024px`) anchors a compact `256px` (`w-64`) translucent left rail beside a centered `1360px` max-width workspace (`max-w-[1360px]`) with a slim topbar holding only global search (`Ctrl K`) and the Light/Dark theme switch. Below `1024px`, the rail collapses into a modal glass drawer (`role="dialog"`) and tables scroll horizontally inside their panel.

## Elevation & Depth

Base `.glass-panel` sheets sit lightly on the studio light field with `backdrop-filter: blur(28px) saturate(180%)`, `1px solid var(--lg-hairline-strong)`, and a crisp top specular inset (`inset 0 1.5px 0`) paired with directional `--lg-glass-fill` sheen — zero outer blurred drop-shadow under resting borders.

### Shadow Vocabulary
- **Specular Sheet Inset** (`inset 0 1.5px 0 0 rgba(255, 255, 255, 0.96)`): Top-edge optical glass highlight on resting glass panels.
- **Floating Glass Elevation** (`0 20px 44px -14px rgba(15, 23, 42, 0.18)`): Reserved strictly for elevated overlays (`.glass-float` command palette, toasts, mobile drawer, and phone preview bezel).

## Shapes

- **Glass Panels** (`16px` radius): Main data sheets and metric strips.
- **Controls & Inputs** (`11px` radius): Buttons, inputs, color swatches, and select controls; `999px` pill tracks for `<GlassSegmented>` and `<SubNavTabs>`.
- **Subtle Dividers**: `.glass-divide` (`1px solid rgba(15, 23, 42, 0.075)`).

## Components

### Owner authentication and session security

The real Owner entry at `/admin/login` keeps the Pearl/Dark Glass palette, Be Vietnam Pro
type and existing glass controls. A single centered form progresses through password,
Authenticator setup/challenge and one-time recovery-code saving. Visible labels, inline
errors, busy states and keyboard focus support each step. Setup/recovery secrets remain
in memory. The authenticated workspace reuses the original eight-section Liquid Glass
rail, command/search topbar, mobile drawer and glass sheet composition. A store-free
AdminShellFrame serves the real runtime, which passes its authenticated identity,
live counters and logout actions.
Security lives at `/admin/settings/security`, retaining `/admin/security` as an alias.
The separate design-preview mode and entry have been removed at the user's request.
Development and production both retain the designed frame for real data and sessions.

### Persistent operations

All nineteen route entries share the authenticated API workspace. Loading, empty,
network and conflict states retain the same glass composition; a failed request never
substitutes sample records. Evidence forms require a reason and server confirmation.
Sensitive operations that need a fresh OTP use a focused reauthentication dialog,
followed by an explicit retry. Template controls indicate protected imported sources;
generated templates support cover, image, section and motion configuration. List
exports use Excel-compatible CSV and pagination preserves the complete filtered set.
Long order codes and names wrap within mobile panels.

### Buttons & Controls
- **Shape:** Clean `11px` radius (`--lg-radius-control`), minimum `32px` (`h-8` / `min-h-8`) touch targets on icon buttons and pill items.
- **Primary:** Deep Slate gradient (`#243042` → `#141b26`) with specular inner highlight and `#ffffff` text (`#f3f4f6` fill / `#111827` text in dark mode).
- **Secondary & Soft Action:** Frosted translucent fill with `1px` hairline border (`--lg-hairline-strong`); `.glass-btn-soft` transitions to solid `--lg-primary-btn` on hover.

### Segmented Capsules (`<GlassSegmented>` & `<SubNavTabs>`)
- **Style:** Recessed pill track (`.glass-pill-track`) with horizontal overflow scroll on narrow mobile screens and elevated specular capsule active states (`.glass-pill-item[data-active="true"]`).

### Status Indicators
- **Style:** Minimal inline `6px` semantic dot paired with `12px` readable text (`StatusBadge`), unified across views via `getOrderStatusMeta` and `getInvitationStatusMeta`.

### Navigation
- **Style:** Left frosted glass rail (`256px`); active item uses luminous specular glass capsule (`.glass-nav-item[data-active="true"]`).

## Do's and Don'ts

### Do:
- **Do** keep one unified data sheet per list page with concise 1-line headers, calm neutral typography, and `<GlassSegmented>` capsule filters.
- **Do** use `.glass-divide` hairlines and `tabular-nums whitespace-nowrap` on every currency column.

### Don't:
- **Don't** place colored pill backgrounds on every status cell, or overwhelm the ground with loud gradients.
- **Don't** nest `.glass-panel` containers inside another `.glass-panel`.
