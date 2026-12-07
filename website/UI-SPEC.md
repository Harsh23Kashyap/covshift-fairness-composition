# UI spec: fairness under covariate shift, one seed at a time

## Audience and job

A fairness or health-data researcher who knows equalized odds. In two minutes they should learn what the paper showed, what we reproduced, what the sealed extension found (inconclusive), and be able to open one held-out simulated target sample, see how the group mix and the two fairness numbers move across the shift grid, compare CausalDA with the Standard classifier on that sample, and export the record.

## Research object and visual direction

The object is a simulated flu clinic: each held-out seed draws a target sample whose share of the disadvantaged group grows as the shift strength gamma rises from 0 to 15. The page reads like an intake ledger: a plain sheet, ruled rows, one column of figures in a monospaced face, and one teal pencil used only for the between-group gap G, the quantity our extension tests. The reported violation V is drawn in ink, the group share as grey bars behind both.

## Type pairing

Seravek for headings, labels and controls (weight 500, sentence case); Iowan Old Style for running text; Menlo for every figure, with tabular numerals. All three ship with macOS; fallbacks are Gill Sans, Georgia and ui-monospace.

## Palette and contrast

Light: page #f7f6f2, ink #1b2426 (14.6:1), muted #4f5b5e (6.5:1), link ink #0b5f5f (6.9:1), accent #12a5a5 (the registered hue) drawn in light mode as its deep shade #0d8080 for the G line and focus ring, above 3:1 against the page and panel, grey bars #c9cdc8 as fill only. Dark: page #141a1b, ink #e8ecea, muted #a9b4b3, link #5fd0d0, accent #12a5a5. Every pair is declared in palette.json and checked by the QA runner.

## Spacing

4px base; steps 4, 8, 12, 16, 24, 32, 48. Section gap 48, inside a section 12 to 16. Reading measure about 68 characters.

## Layout archetype

Intake ledger split. First screen: the question and the paper's result on the left, our sealed result and its control on the right, a single action ("Open seed 100") under them. Below: the application (one view), then disclosures for the paper and reproduction, the extension, checks, methods and limits, sources and licenses. Under 200% and 250% text every split becomes one column through `.stack-grid`.

## Signature visualisation

Share-and-gap chart for one seed: x is gamma over the 10-point grid, grey bars are the disadvantaged share of the target sample (0 to 1), the teal line is G and the ink line is V for the chosen method. One measured chart only, drawn as inline SVG with a text table beside it so the numbers are readable without the picture.

## Control states

Seed select (40 options, 100 to 139), method radio pair (CausalDA, Standard), a step-through button (Play, Pause), Export record. Every control is at least 44px tall, has a 2px teal outline on focus, a disabled look only when it cannot act, and no hover scale.

## Motion

Playback is user-started, walks the 10 gamma points once at 600 ms a step, pauses on a hidden tab, and is replaced by a static view (the Play button hidden, the last point marked) under reduced motion. No load animation.

## Copy tone

Plain and specific. Each claim sits under a heading that names its own setting (development slice, sealed held-out cohort, unsealed secondary). The inconclusive verdict is stated in the first screen beside its margin. No hype, no exclamation marks.

## References and the decision each informed

1. The paper's Figure 3 (EO violation against gamma per method): chose gamma on the x axis and one line per fairness quantity.
2. Paper hospital intake forms and lab ledgers: ruled rows, a single pencil colour, figures in a fixed-width column.
3. Unslop signs list (Damir Sokolovsky, CC BY 4.0): one accent used once per screen, sentence-case labels, no gradient or glow, muted chart grid.
4. W3C WCAG 2.2 contrast and focus-visible rules: the 3:1 accent is never used for body text; link ink is a darker teal.
