# Fanlyft — Design System

**Status:** Entwurf — Farben & Typografie zur Freigabe

---

## 1. Design-Prinzipien

1. **Klarheit vor Schönheit** — Jede Komponente muss sofort verständlich sein
2. **Struktur sichtbar machen** — Hierarchie durch Whitespace, nicht durch Linien
3. **Professionell, nicht verspielt** — SaaS-Tool, nicht Lifestyle-App
4. **Dark-Mode-First** — Die meisten Nutzer arbeiten abends; Dark ist Default

---

## 2. Farbpalette

### 2.1 Primärfarben

| Name | Hex | Verwendung |
|---|---|---|
| **Brand Primary** | `#6366F1` | CTAs, Links, Akzente, Primary Buttons |
| **Brand Primary Hover** | `#4F46E5` | Hover-States, aktive Elemente |
| **Brand Primary Light** | `#E0E7FF` | Subtile Hintergründe, Badges |

### 2.2 Neutrale Farben (Dark Mode)

| Name | Hex | Verwendung |
|---|---|---|
| **Background** | `#0F0F12` | App-Hintergrund |
| **Surface** | `#18181B` | Cards, Modals, Panels |
| **Surface Elevated** | `#27272A` | Hover auf Cards, Dropdowns |
| **Border** | `#3F3F46` | Trennlinien, Input-Borders |
| **Text Primary** | `#FAFAFA` | Überschriften, primärer Text |
| **Text Secondary** | `#A1A1AA` | Labels, Beschreibungen, Meta-Info |
| **Text Muted** | `#71717A` | Platzhalter, disabled Text |

### 2.3 Semantische Farben

| Name | Hex | Verwendung |
|---|---|---|
| **Success** | `#22C55E` | Erfolgsmeldungen, positive Trends |
| **Warning** | `#F59E0B` | Warnungen, Pending-Status |
| **Error** | `#EF4444` | Fehler, negative Trends, Löschen |
| **Info** | `#3B82F6` | Hinweise, Tipps, neutrale Status |

### 2.4 Farben (Light Mode — Optional)

| Name | Hex |
|---|---|
| **Background** | `#FFFFFF` |
| **Surface** | `#F4F4F5` |
| **Text Primary** | `#18181B` |
| **Text Secondary** | `#52525B` |

---

## 3. Typografie

### 3.1 Font-Familie

**Primär:** Inter (Google Fonts)  
**Fallback:** system-ui, -apple-system, sans-serif

Inter ist optimiert für UI-Density und Lesbarkeit auf Bildschirmen — perfekt für ein Dashboard-Tool.

### 3.2 Schriftgrößen

| Token | Größe | Gewicht | Verwendung |
|---|---|---|---|
| **Display** | 48px / 3rem | 700 | Hero-Headlines |
| **H1** | 32px / 2rem | 700 | Seitenüberschriften |
| **H2** | 24px / 1.5rem | 600 | Section-Headlines |
| **H3** | 18px / 1.125rem | 600 | Card-Titles |
| **Body** | 14px / 0.875rem | 400 | Fließtext, Tabellen |
| **Body Small** | 12px / 0.75rem | 400 | Meta, Timestamps, Badges |
| **Label** | 12px / 0.75rem | 500 | Form-Labels (uppercase optional) |
| **Button** | 14px / 0.875rem | 500 | Button-Text |

### 3.3 Zeilenabstände

- **Headlines:** 1.2
- **Body:** 1.5
- **Dense (Tabellen):** 1.25

---

## 4. Spacing & Layout

### 4.1 Spacing-Scale

| Token | Wert |
|---|---|
| **xs** | 4px |
| **sm** | 8px |
| **md** | 16px |
| **lg** | 24px |
| **xl** | 32px |
| **2xl** | 48px |
| **3xl** | 64px |

### 4.2 Border-Radius

| Token | Wert | Verwendung |
|---|---|---|
| **sm** | 4px | Buttons, Badges |
| **md** | 8px | Inputs, kleine Cards |
| **lg** | 12px | Modals, Panels |
| **xl** | 16px | große Cards, Hero-Elemente |
| **full** | 9999px | Avatars, Pills |

### 4.3 Shadows (Dark Mode)

| Token | Wert |
|---|---|
| **sm** | `0 1px 2px rgba(0,0,0,0.3)` |
| **md** | `0 4px 6px rgba(0,0,0,0.4)` |
| **lg** | `0 10px 15px rgba(0,0,0,0.5)` |
| **glow** | `0 0 20px rgba(99,102,241,0.3)` |

---

## 5. Komponenten-Grundlagen

### 5.1 Buttons

| Variante | Hintergrund | Text | Border |
|---|---|---|---|
| **Primary** | `#6366F1` | `#FFFFFF` | none |
| **Secondary** | transparent | `#6366F1` | `1px solid #6366F1` |
| **Ghost** | transparent | `#A1A1AA` | none |
| **Danger** | `#EF4444` | `#FFFFFF` | none |

### 5.2 Inputs

- Hintergrund: `#18181B`
- Border: `1px solid #3F3F46`
- Border Focus: `#6366F1`
- Placeholder: `#71717A`
- Padding: `8px 12px`
- Border-Radius: `8px`

### 5.3 Cards

- Hintergrund: `#18181B`
- Border: `1px solid #27272A`
- Border-Radius: `12px`
- Padding: `16px` oder `24px`
- Kein Shadow im Default, `sm` bei Hover

---

## 6. Logo

### 6.1 Konzept

**Abstrakt:** Pfeil nach oben / Lift-Symbol — minimalistisch, geometrisch. Verbindet "Fan" (Kreis/Node) mit "Lift" (Pfeil nach oben).
**Typo:** Inter Bold, Tracking leicht angezogen (+0.02em).

### 6.2 Varianten

| Variante | Verwendung |
|---|---|
| **Logo + Wordmark** | Header, Landingpage, Marketing |
| **Icon only** | Favicon, App-Icon, Avatars |
| **Wordmark only** | Dokumente, E-Mail-Signaturen |

### 6.3 Clear Space

Mindestens die Höhe des Buchstabens "F" als Abstand rund um das Logo.

### 6.4 Farbvarianten

| Hintergrund | Logo-Farbe |
|---|---|
| Dunkel (`#0F0F12`) | `#6366F1` (Primary) |
| Hell (`#FFFFFF`) | `#4F46E5` (Primary Hover) |
| Primary (`#6366F1`) | `#FFFFFF` |

---

*Dokument erstellt: 14. Dezember 2026*
