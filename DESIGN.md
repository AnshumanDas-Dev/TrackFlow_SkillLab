# TrackFlow Design System (`DESIGN.md`)

## 1. CSS & Styling Audit
- **Current State**: `frontend/src/styles.css` and `frontend/src/app/app.component.css` use Bootstrap 5.3 utilities alongside custom CSS variables (`--tf-*`).
- **Findings**:
  - `app.component.css` contains a `linear-gradient` on `.tf-brand-mark` (to be replaced with a flat solid accent).
  - `confirm-dialog.component.ts` uses `shadow-lg` (heavy drop shadow, to be replaced with a crisp border and subtle `0 4px 12px` elevation).
  - Typography currently loads only `Inter`; adding a dedicated display font (`Plus Jakarta Sans`) will sharpen page titles and KPIs.

---

## 2. Strict Color Palette
| Role | Token | Hex | Usage |
|---|---|---|---|
| **Background** | `--tf-bg` | `#F6F7F9` | Main workspace canvas |
| **Surface** | `--tf-surface` | `#FFFFFF` | Cards, tables, modals, top bar |
| **Primary Accent** | `--tf-primary` | `#2563EB` | Primary buttons, active nav, links, focus rings |
| **Text (Primary)** | `--tf-text` | `#172033` | Headings, table values, labels |
| **Text (Secondary)** | `--tf-text-secondary` | `#68758A` | Subtitles, table headers, metadata |

*Semantic Status Tokens (badges & alerts only)*:
- Success: `#16865B` · Warning: `#D99A20` · Danger: `#DC454F` · Border: `#E3E8EF` · Sidebar: `#0B1428`

---

## 3. Typography (2 Google Fonts)
1. **Display Font**: `Plus Jakarta Sans` (weights `600`, `700`) — Page titles (`.tf-page-title`), section headings, KPI numbers.
2. **Body Font**: `Inter` (weights `400`, `500`, `600`) — Body copy, tables, form inputs, navigation, badges.

---

## 4. Spacing Scale (`4px` Base Unit)
| Token | Value | Usage |
|---|---|---|
| `--space-1` | `4px` | Inline icon gaps, badge padding |
| `--space-2` | `8px` | Compact button/input gaps |
| `--space-3` | `12px` | Form field spacing, table cell vertical padding |
| `--space-4` | `16px` | Card padding, grid gutters |
| `--space-6` | `24px` | Section spacing, page padding |
| `--space-8` | `32px` | Major layout separation |

---

## 5. Strict UI Rules
- **No generic AI gradients**: All surfaces, brand marks, and buttons must use flat, solid colors.
- **No emojis in headings**: Use Lucide vector icons (`lucide-angular`) or plain text only.
- **No heavy drop shadows**: Maximum allowed elevation is `0 1px 2px rgba(16, 27, 50, 0.04)` for cards and `0 4px 12px rgba(16, 27, 50, 0.08)` for modals/dropdowns. Prefer `1px solid #E3E8EF` borders over shadows.
