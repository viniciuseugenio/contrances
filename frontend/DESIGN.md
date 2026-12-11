---
name: Contrances
description: A forward-looking personal finance ledger in warm paper neutrals.
colors:
  ink: "#1a1a1a"
  short-oxide: "#8a3324"
  mid-umber: "#545247"
  line-sand: "#d0c8b6"
  track-oat: "#e9e2d5"
  surface-cream: "#fbf8f3"
  page-linen: "#f6f1eb"
typography:
  display:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "\"tnum\", \"lnum\""
  headline:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.333
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
    fontFeature: "\"tnum\", \"lnum\""
  label:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  chip: "3px"
  sm: "4px"
spacing:
  xs: "12px"
  sm: "16px"
  md: "20px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.page-linen}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.mid-umber}"
    textColor: "{colors.page-linen}"
  button-secondary:
    backgroundColor: "{colors.surface-cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 20px"
    height: "48px"
  chip-status:
    backgroundColor: "{colors.mid-umber}"
    textColor: "{colors.page-linen}"
    rounded: "{rounded.chip}"
    padding: "2px 8px"
  card-month:
    backgroundColor: "{colors.surface-cream}"
    rounded: "{rounded.sm}"
    padding: "20px"
  panel-current:
    backgroundColor: "{colors.surface-cream}"
    rounded: "{rounded.sm}"
    padding: "32px"
  panel-entry:
    backgroundColor: "{colors.surface-cream}"
    width: "480px"
  input-field:
    backgroundColor: "{colors.page-linen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "48px"
  input-amount:
    backgroundColor: "{colors.page-linen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 16px 0 56px"
    height: "56px"
  segmented-option:
    backgroundColor: "{colors.page-linen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "40px"
  segmented-option-checked:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.page-linen}"
  preview-note:
    backgroundColor: "{colors.track-oat}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  toast:
    backgroundColor: "{colors.surface-cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "12px 16px"
---

# Design System: Contrances

## Overview

**Creative North Star: "The Household Ledger"**

Contrances reads like a well-kept paper ledger on a kitchen table: warm linen ground, cream sheets, soft sand rules, and dark ink figures. Nothing glows, floats, or competes. Hierarchy comes from size, weight, and the one border that is darker than the rest, never from color or shadow. The money is the content; the interface is the ruled paper it is written on.

Density is moderate and calm. Figures are set in tabular lining numerals so columns of BRL amounts align without effort. One workhorse grotesk carries every role, from the 60px available figure down to 13px captions. Color is almost entirely neutral and user-chosen; the single non-neutral is a burnt oxide that appears only when a month goes short, so its presence alone is the warning.

**Key Characteristics:**
- Warm neutral palette, user-chosen, with one reserved alarm color.
- Flat: no shadows anywhere; depth by border weight and tone.
- 2px soft sand borders and 4px corners on every container and button.
- One sans family, tabular lining figures globally.
- The current month outweighs the rest by size and a darker border, not by color.

## Colors

A user-chosen set of warm paper neutrals with exactly one non-neutral, held in reserve.

### Primary
- **Ledger Ink** (#1a1a1a): All primary text and figures, the filled primary button, and the focus ring. The darkest value on screen and the only "action" color.

### Tertiary
- **Short Oxide** (#8a3324): The only non-neutral. Used exclusively when a month's expenses exceed its income: the available figure and its "short" label, the spent-bar fill, and the "% spent · over" caption. Never decorative, never for links, buttons, or emphasis. Approved addition: the entry form's summary line "Leaves <month> short by …", for months the draft newly pushes short (months already short are reported in Mid Umber).

### Neutral
- **Mid Umber** (#545247): Secondary text (labels, captions, years, "available"), the spent-bar fill in a healthy month, the "This month" chip, the primary button's hover state, and the current-month panel's 2px border.
- **Line Sand** (#d0c8b6): The soft brown border on cards, the secondary button, the header rule, figure-row dividers, the bar outline, selection highlight, and scrollbar thumb.
- **Track Oat** (#e9e2d5): The empty track of the spent bar. Also a fill, not only a track: the preview notes on month cards and the current-month panel, the entry form's summary box, and the close button's hover background.
- **Surface Cream** (#fbf8f3): Panel, card, and secondary-button fill; one step lighter than the page.
- **Page Linen** (#f6f1eb): The page ground and the text color on dark fills (primary button, chip).

### Named Rules
**The Short Means Red Rule.** Short Oxide appears only when expenses exceed income for that month. If no month is short, the screen contains zero non-neutral pixels.

Form validation errors honor this rule: they are set in Ledger Ink, never Short Oxide, so red keeps meaning "short".

**The Pinned Palette Rule.** The four anchor values (Ledger Ink, Line Sand, Mid Umber, Page Linen) were chosen by the user. Do not shift, tint, or replace them; derived neutrals (Surface Cream, Track Oat) stay within the same warm family.

## Typography

**Display Font:** Hanken Grotesk Variable (with ui-sans-serif, system-ui, sans-serif), self-hosted
**Body Font:** Hanken Grotesk Variable
**Label/Mono Font:** none distinct; the same family at small sizes

**Character:** A plain, warm grotesk that stays legible at caption size and turns confident at display size with tight negative tracking. Tabular lining numerals are applied at the body level so every amount aligns.

### Hierarchy
- **Display** (600, 48px mobile / 60px from sm, line-height 1, -0.03em): The current month's available amount only. The "R$" prefix sits beside it at 24px / 30px, weight 500, raised by 0.45em with normal tracking.
- **Headline** (600, 24px, -0.025em): The current month's name and year.
- **Title** (600, 18-20px, -0.025em): Section headings ("Coming months"), month-card names, the wordmark (700, 20px). Month-card available figures use 20px mobile / 26px from sm at -0.02em.
- **Body** (400-600, 14-16px): Figure rows (label in Mid Umber at 400, amount in Ink at 600), button labels (600, 16px), the "available" / "short" label (500, 16px on the panel; 14px on cards).
- **Label** (400-500, 12-13px): Spent-bar captions, the sample-data note, the "This month" chip (600, 12px), card years on desktop.
- **Form** (400-600, 13-30px): field and fieldset labels (500, 13px, Mid Umber), input text (400, 16px, Ink), error messages (600, 13px, Ink), hints (400, 13px, Mid Umber). The amount input sets its figure at 600, 30px, -0.02em with a 20px weight-500 Mid Umber "R$" prefix; the entry panel title is Title (600, 20px).

### Named Rules
**The Tabular Figures Rule.** Every number renders with tabular lining numerals; amounts always use pt-BR BRL formatting (R$ 1.757,65), interface copy stays in English.

**The Absolute Short Rule.** A short month shows its deficit as an absolute figure with the word "short", never as a negative number with a minus sign.

## Layout

A single centered column, max 1440px, with responsive side gutters of 20px (mobile), 32px (sm), and 48px (lg). The header is a 64px bar with only the wordmark and a 2px Line Sand bottom rule.

The current month leads as one full-width panel. On desktop it splits into three columns (available figure, figures plus spent bar, stacked actions at min 208px); on tablet two columns with actions spanning beneath; on mobile it stacks, and the two action buttons move to a fixed bottom bar (Page Linen fill, 2px Line Sand top rule, 16px padding) so logging an expense is always one tap away.

Coming months follow as equal cards: five columns on desktop (each a vertical card ending in its available figure), full-width single rows on tablet (name, figures, bar, amount in a 4-column grid), and compact two-line cards on mobile. Gaps between cards are 12px (16px from sm); section spacing is 40px above "Coming months".

The home page reflows by container queries on the main column, not by viewport: from a 36rem (576px) container month cards become single rows and the current panel goes two-column; from a 64rem (1024px) container cards become five columns and the panel three. This is what lets the months reflow when the entry panel docks and narrows the page. While the panel is open the current panel's action buttons (and the mobile bottom bar) are hidden, since the panel holds the type switch. On desktop, the first month the draft newly pushes short scrolls into view (instantly under reduced motion).

The entry panel docks at the right from lg (1024px): 480px wide, sticky at full viewport height, separated by a 2px Line Sand left border; the page beside it stays live and is not dimmed. Below lg it covers the screen as a modal (the page behind is inert).

**The This-Month-First Rule.** The current month always carries more visual weight than any future month (larger type, darker border, the actions). Never lay out all months as equal tiles.

## Elevation & Depth

Fully flat. There are no box-shadows anywhere in the system. Depth and grouping are conveyed by a one-step tonal lift (Surface Cream sheets on Page Linen ground) and by border weight and tone: soft Line Sand for ordinary containers, darker Mid Umber for the one container that leads.

**The No-Shadow Rule.** Surfaces never cast shadows, at rest or on hover. Emphasis is a darker 2px border, not elevation.

## Shapes

Gently squared corners (4px) on panels, cards, and buttons; the status chip is slightly tighter (3px). Borders are 2px solid and soft brown (Line Sand) by default, which the user requested as "less rounded borders, softer and more elegant colors". Figure rows inside cards are separated by 1px Line Sand hairlines. The spent bar is a 10px-tall track with 4px corners and a thin Line Sand outline. The icon set is four glyphs, all drawn inline as SVG with round-capped strokes in currentColor: a 16px plus (2px stroke) on the add buttons, an 18px close X (2px) in the panel header, a 14px chevron (2px, round joins) on the select, and a 14px error mark (1.5px circle with an exclamation) before error messages.

## Components

### Buttons
Quiet and solid; the primary is the darkest thing on the page.
- **Shape:** gently squared (4px), 2px border, 48px tall, 20px horizontal padding, plus icon then label at 600 weight, 8px gap.
- **Primary (+ Expense):** Ledger Ink fill and border, Page Linen text. The frequent action.
- **Hover / Focus:** primary fill and border shift to Mid Umber over 150ms; secondary border shifts from Line Sand to Mid Umber. Active presses down 1px. Focus shows a 2px Ledger Ink outline offset 2px (global).
- **Secondary (+ Income):** Surface Cream fill, Line Sand border, Ink text.
- On desktop the two stack full-width; on mobile they share a fixed bottom bar at equal width.

### Chips
- **Style:** "This month" status chip: Mid Umber fill, Page Linen text, 12px semibold, 3px corners, 2px/8px padding. Sits inline after the current month's heading.

### Cards / Containers
- **Corner Style:** 4px.
- **Background:** Surface Cream on Page Linen.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 2px Line Sand for month cards; 2px Mid Umber for the current-month panel.
- **Internal Padding:** cards 16px mobile / 20px from sm; current panel 24px mobile / 32px from sm.

### Figure Rows
A two-row definition list (Income, Expense): label left in Mid Umber, BRL amount right in Ink at 600, each row underlined by a 1px Line Sand hairline. 12px vertical padding at 15px on the panel; 8px at 14px on cards.

### Spent Bar (signature)
The system's signature: a 10px track (Track Oat fill, thin Line Sand outline, 4px corners) filled from the left with Mid Umber to the percent of income spent, captioned below in 13px Mid Umber ("82% of income spent" / "72% spent"). When expenses exceed income the fill caps at 100%, turns Short Oxide, and the caption becomes "110% spent · over" in Short Oxide at 500. With no income it reads "No income this month".

### Entry Panel
A ruled sheet that docks beside the ledger rather than floating over it (see Layout for docking and modal behavior).
- **Surface:** Surface Cream, no shadow, no backdrop.
- **Header:** 64px, title left (600, 20px), close button right (40px square, 4px corners, Mid Umber X; hover fills Track Oat and turns the X Ink), 2px Line Sand bottom rule.
- **Body:** fields stacked with 20px gaps, 20px padding (32px horizontal from sm); category and date sit side by side from sm.
- **Footer:** sticky to the bottom, Surface Cream, 2px Line Sand top rule, 16px padding; the primary submit ("Add expense", flexible width) then secondary Cancel, using the standard button styles.

### Inputs / Fields
- **Style:** 48px tall, Page Linen fill on the Surface Cream panel, 2px Line Sand border, 4px corners, 16px horizontal padding; label above in 13px Mid Umber at 500 with a 6px gap.
- **Hover / Focus:** border shifts to Mid Umber on hover, to Ink on focus; keyboard focus adds the global 2px Ink outline.
- **Amount:** 56px tall with a 30px semibold figure, an "R$" prefix inside at left, and a Line Sand placeholder ("0,00").
- **Select:** native select with its arrow removed and a drawn 14px Mid Umber chevron at right. Date uses the native input; an end month ("Until") is a select of months with a "No end" option, never `<input type="month">`, which Firefox and Safari render as free text. Numeric fields are text inputs with a numeric keyboard, so they never show spinners.
- **Error:** the border turns Ink and a 13px Ink semibold message with the drawn error mark follows the field. Deliberately not Short Oxide (see The Short Means Red Rule).

### Segmented Control
A radio group drawn as tiles. Options are 40px tall, Page Linen fill, 2px Line Sand border, 4px corners, 14px semibold; hover shifts the border to Mid Umber. The checked option fills Ink with Page Linen text. Two columns, or three from sm when there are three options, with the third spanning the full row below sm. The legend matches field labels.

### Preview Note
Shows what the entry being drafted does to a month, on each affected month card and on the current-month panel: a Track Oat fill, 4px corners, 6px/10px padding, 13px text reading "Adds R$ 389,90 expense" in Ink semibold, followed by "· was R$ 3.484,90 available" in Mid Umber. The form's summary box uses the same Track Oat fill (12px/16px padding, 14px): the schedule in semibold, then "Leaves <month> short by …" in Short Oxide, or "No month goes short." in Mid Umber.

### Toast
A transient notice: Surface Cream, 2px Mid Umber border, 4px corners, 12px/16px padding, 14px at 500, centered near the bottom (above the mobile action bar; 24px from the bottom from sm). Announced via role=status and dismissed automatically after 6 seconds. No shadow.

### Navigation
Header only: the "Contrances" wordmark (700, 20px, tight tracking) in a 64px bar with a 2px Line Sand bottom rule. No nav links yet.

## Do's and Don'ts

### Do:
- **Do** use 2px Line Sand (#d0c8b6) borders and 4px corners on every new container and button.
- **Do** reserve Short Oxide (#8a3324) for a month whose expenses exceed income, applied to its figure, label, bar fill, and caption together.
- **Do** format money as pt-BR BRL (R$ 1.757,65) with tabular lining numerals; keep interface copy in English.
- **Do** give the current month more weight than future months through size and the darker Mid Umber border.
- **Do** keep secondary text in Mid Umber (#545247) and primary figures in Ledger Ink (#1a1a1a).
- **Do** set form inputs on Page Linen inside Surface Cream panels, with 2px Line Sand borders that go Mid Umber on hover and Ink on focus or error.
- **Do** use Short Oxide in the entry form only for the summary line naming months the draft newly pushes short.
- **Do** draw any icon as inline SVG with round-capped strokes in currentColor, matching the plus, close, chevron, and error marks.

### Don't:
- **Don't** add box-shadows or elevation; the system is flat.
- **Don't** use Short Oxide or any other hue for decoration, links, buttons, or category coding.
- **Don't** alter the user-pinned values #1A1A1A, #D0C8B6, #545247, #F6F1EB.
- **Don't** round corners beyond 4px or use harsh dark borders on ordinary cards.
- **Don't** show a short month as a negative number ("−R$ 810,40"); show the absolute amount labelled "short".
- **Don't** color form errors Short Oxide; errors are Ledger Ink with an Ink border and the drawn error mark.
- **Don't** dim or shadow the page behind the docked entry panel; it sits beside the ledger as another flat sheet.
