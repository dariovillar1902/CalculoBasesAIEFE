# Product

<!-- impeccable:product-schema 1 -->

> Written without a live interview (the owner could not be asked during this run). Facts read from the repository are stated plainly; anything marked [inferred] is a hypothesis to confirm.

## Platform

web

## Users

Structural and civil engineers, project designers and engineering students who need to size an isolated reinforced-concrete footing ("base aislada") from column loads and soil data (README). [inferred] The primary user is an engineering student or young engineer working at a desk with a laptop, checking a footing for a course assignment or a small project, often comparing the result against hand calculations.

## Product Purpose

Cálculo Bases AIE turns the loads on a column (axial force, shears and moments in X and Y) and the soil's allowable pressure into a complete footing design: plan dimensions and height, stresses on the soil, overturning and settlement checks, punching and shear checks, reinforcement quantity and spacing, a quantity take-off with cost, and plan and section drawings. Every step shows its formula, the formula with the values substituted, and the result, so the calculation can be audited. Success is a design the engineer trusts because every number can be traced.

## Positioning

Transparent calculation: the app does not just output a footing, it writes out the calculation like a hand-made calculation report, step by step, against CIRSOC 201-05 (with EHE-08 and ACI 318 as references). [inferred] The AIE logo (Asociación de Ingenieros Estructurales, Argentina) is shown in the header; the nature of the association's endorsement is not documented and must not be overstated.

## Operating Context

- Routes: `/` list of saved footings (table with input values and actions: view results, edit, delete); `/new` create or edit a footing (name, 7 basic inputs with unit selectors, 18 advanced inputs behind a toggle, Excel/CSV template download and import); `/resultados` calculation run for one footing (reached with the footing id in navigation state).
- The results run is staged: a progress bar and status line walk through dimensions, forces, checks, steel ratio, punching, shear, reinforcement, take-off, summary and drawings; in manual mode the user advances step by step. Bar diameters in X and Y can be changed to recompute reinforcement. Results export to Excel, CSV and PDF.
- Settings dialog: automatic processing on/off, reverse result order, show/hide formulas, links to CIRSOC 201-05, EHE-08 and ACI 318.
- All calculation happens in a remote API (`https://calculobasesaie.onrender.com/api/`); the front end renders inputs, formulas (KaTeX) and diagrams (react-konva). The free host can take tens of seconds to wake up, so loading states are real and frequent.
- Units are selectable per field (N, kN, tf; Pa, kPa, MPa, kg/cm²; mm, cm, m; etc.). Cost defaults are November 2025 Argentine peso reference prices.

## Capabilities and Constraints

- Vite, React 19, TypeScript, Redux Toolkit, Tailwind CSS 4 (imported), Sass component styles, Font Awesome, react-katex, react-konva, axios.
- Calculations, field set, defaults, units, API calls, routes and copy meaning must not change in a visual pass.
- Spanish only.

## Brand Commitments

- Name: "Cálculo Bases AIE".
- AIE logo (`src/assets/Logo-AIE.png`, `public/AIELogo.png`), red, white and grey, shown in the header and as favicon. Keep it and keep it legible.

## Evidence on Hand

Real footings stored in the API, the load diagram `public/fotoCargas.png`, the import template `public/BaseHormigon.xlsx`. No user counts, testimonials or certifications; do not invent any.

## Product Principles

1. Every number is traceable: formula, substitution, result, reference.
2. Inputs carry their units; a value without a unit is a bug.
3. The calculation reads in order, like a calculation report, and can be audited by someone else.
4. Waiting is honest: the remote engine is slow to wake, and the interface says what it is doing.

## Accessibility & Inclusion

Dense numeric work on a laptop: tabular figures, clear field labels with help text, visible focus, and pass/fail never carried by colour alone (the check results already pair "Sí"/"No" with an icon). [inferred]
