---
name: Cartel de obra
description: White enamel sign panels bolted to a phenolic plywood site fence; heavy condensed lettering; every number traceable.
mode: operate
---

# Design: Cartel de obra

The app is the mandatory construction-site sign of an Argentine building site: white sign panels on dark phenolic plywood ("fenólico"), heavy condensed caps, "FIELD: value" rows readable at a glance. Work happens on the panels; the plywood carries the shell. Decided without the owner in an unattended run; the direction contract is in `.impeccable/surfaces/src-app-tsx.md`.

Tokens live in `src/index.css` (`:root`); component styles in each component's `.scss` use them. Tailwind 4 stays imported for its reset and the few utilities still in markup.

## Colour

Strategy: committed. The plywood owns the page frame (30–50% of the viewport); panels are white; colour beyond that is state.

| Token | Value | Use |
|---|---|---|
| `--fenolico` | #4f2419 | page ground |
| `--fenolico-oscuro` | #3a1911 | header band, panel drop edge |
| `--fenolico-claro` | #6a3324 | hover on solid buttons and header controls |
| `--chapa` | #fbfbf9 | sign panels, dialog |
| `--chapa-2` | #f0efeb | table head, unit selects, row hover |
| `--linea` | #d6d4cd | inner rules |
| `--tinta` | #16171b | text, 2px panel frames, solid buttons, section bands |
| `--tinta-2` | #4a4b52 | secondary text, field labels in the cartel |
| `--verifica` | #1b6e3a | "Sí" checks, progress fill |
| `--no-verifica` | #c4161c | "No" checks, errors, delete hover (AIE red) |
| focus | #f0b429 | 3px focus outline (safety yellow) |

Rules: a solid black fill means "pressable"; nothing else is filled solid. Formulas stay black on white; colour lives only in the drawings (Konva plates) and state marks. Pass/fail always pairs colour with "Sí"/"No" and an icon.

## Type

Archivo variable (Google Fonts, `wdth` 62–125, `wght` 400–800), one family:

- Sign lettering: `wdth` 72, weight 800, uppercase (`.letra-cartel`, `.titulo-panel`, section titles, cartel labels, header title).
- Body, labels, inputs and table: `wdth` 100, 400–700. Units keep their case (kN, kPa, kN·m), so table heads are not uppercased.
- Tabular figures on body. Results set large (1.5rem, 800) against 1rem labels.

## Components

- **Header (`Navbar`)**: dark plywood band, AIE logo on a white plate with a black frame, "CÁLCULO BASES AIE" in sign lettering, settings icon button (aria-label) and a white "Nueva Base" button.
- **Panel (`.panel`)**: `--chapa`, 2px `--tinta` frame, 4px radius, a 2px dark drop edge plus a soft shadow, as a sign standing off the fence.
- **Bases table**: panel with "Bases de hormigón" title and count, empty state, numeric columns right-aligned, name as row header, outlined 40px icon buttons with per-row aria-labels (delete turns red on hover).
- **Form**: panel titled "Crear Nueva Base", load diagram on a white plate, 2-column grid (1 column under 640px), value input joined to its unit select, info tooltips that open on hover and keyboard focus. Advanced toggle is outlined with `aria-expanded`; submit is solid black.
- **Results (`ResultadosBase`)**: the signature cartel: black band with the footing name, sign rows for axial load, allowable pressure, shears and moments with units, then export buttons (Excel, CSV, PDF, labelled), bar-diameter selects, and a stationed progress bar (one tick per calculation step, `role="progressbar"`) with a live status line. Each calculation block is a panel with a ruled sign title; each formula row puts title, symbolic and substituted formulas full width, and the result large on the right.
- **Settings dialog**: sign panel with a black title band, 44px checkbox rows, reference links, solid "Cerrar"; `role="dialog"`, Escape closes.

## Motion

One authored moment: each calculation block enters (300ms, translate 8px and fade, expo-out) as its step completes. Otherwise 150ms colour transitions and the progress fill. `prefers-reduced-motion` collapses all of it.

## States

Loading text explains the remote engine's wake-up delay; API errors render as a sign panel in red text with a retry hint; results start with a labelled spinner.
