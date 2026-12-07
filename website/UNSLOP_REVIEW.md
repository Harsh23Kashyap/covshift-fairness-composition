# Unslop review

Signs list: Unslop by Damir Sokolovsky, CC BY 4.0, commit 620163e. Screenshots looked at as images (3 of 3 allowed): qa/screenshots/desktop-home.png, qa/screenshots/tablet-text-200.png, qa/screenshots/phone-text-250.png, from the second QA run.

## Signs found and fixed

- Components, highlight on every cell: the current row of the value table drew a teal bar on each of the 5 cells. Now one bar on the first cell only.
- Layout under enlarged text: at 200% the "Three separate things" and method comparison lists kept two columns and squeezed the values into a strip a few words wide. Both lists now stack label above value at every width.
- Layout at 250% on a phone (first QA run): page padding and panel padding in rem pushed text into a column under 4 characters wide and the page 13 px past the viewport. Padding now uses px clamps.
- Layout shift (first QA run, CLS 0.26 mobile): the footer jumped when results loaded. The main area now reserves a full viewport height.

## Groups checked with no sign found

- Surfaces and color: one flat page, one panel step, hairline rules at 10 to 12% opacity, no gradient, glow or blob. The teal accent marks only the gap G line, its point and the current row.
- Type: headings at weight 500 in sentence case, no uppercase tracked labels, figures in Menlo with tabular numerals, one decimal format (3 places).
- Icons: none used.
- Copy: no greeting, no exclamation marks, no hype words, no trailing periods on buttons; every change carries its reference (from gamma 0 to 15).
- Charts: one chart, one accent series, grey bars for share, muted grid with mono labels.
- Hero: question as the headline, no badge, one primary action.
- Motion: no load animation; playback is user-started, finite, and off under reduced motion; buttons use a small press scale only.

## Left as is

- At 200% and 250% text the chart's axis labels stay at their drawn size because the SVG scales with its box. The table under the chart lists every plotted value as text.
