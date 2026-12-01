# WCAG Level A Source-Code Review

## Review scope and method

This is an AI-assisted review of the app source, not a claim of WCAG conformance. I inspected the React UI in `src/App.jsx`, styles in `src/styles.css`, the document shell in `index.html`, and the repository README. The review covered the sign-in portals and forms, student Reading Quest and practice screens, teacher and principal dashboards, Site Assistant, and their loading, success, and error states.

I checked buttons and links, form labels, images and icons, keyboard operation and focus styling, headings and landmarks, error/status messages, and whether meaning appears to depend on color alone. I did not run an outside accessibility scanner, browser automation, screen reader, or contrast analyzer. Findings that depend on actual browser focus behavior are marked as needing keyboard verification.

## Findings

Severity here describes the likely user impact: **High** means a task may be blocked; **Medium** means a user may lose context or face substantial navigation friction; **Low** means a smaller barrier or an improvement whose conformance impact is uncertain.

| # | Finding and evidence | WCAG Level A criterion | Severity / confidence |
|---|---|---|---|
| 1 | **Focus is not explicitly moved when a screen is replaced.** Portal selection changes `loginPortal`; Reading Quest world/level selection changes `selectedWorldId` / `selectedLevelId`; teacher and principal drill-down changes selected class/student state. These changes replace the clicked control and render a new screen or view. I found no focus ref or focus call for the newly rendered view. When the focused element is removed, browsers commonly drop focus to the document, so the next Tab can restart somewhere unexpected. Confirm with a keyboard-only check in the browser. | [2.4.3 Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html): sequential focus must preserve meaning and operability. | **Medium, likely; browser verification needed.** |
| 2 | **Fixed: the app now provides a “Skip to main content” link.** It appears first in the shared header and targets the current screen’s primary content. It is keyboard-visible on focus and the destination can receive focus. The student practice screen has the same link. | [2.4.1 Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks): provide a way to bypass repeated content. | **Fixed in source; verify in the browser with the keyboard.** |

## Areas checked with no clear Level A problem found in source

- **Buttons and controls:** Actions are generally native `<button>` elements, and forms use native inputs/selects. I did not find a custom clickable element that obviously lacks keyboard activation. This supports [2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard).
- **Form labels:** Sign-in, student-account, score, class/student creation, Site Assistant, and progress-coach fields have associated visible labels or screen-reader-only labels. This is positive evidence for [3.3.2 Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions).
- **Images and icons:** The UI primarily uses text and emoji rather than image files. Decorative emoji are commonly marked `aria-hidden="true"`; important actions also have text. I found no obvious unlabeled informative image in the inspected React source. This is positive evidence for [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content).
- **Focus appearance:** `src/styles.css` defines `:focus-visible` or `:focus` outlines for portal buttons, Reading Quest controls, inputs, assistant controls, teacher/principal navigation, and practice answers. This is useful support for keyboard use. The formal WCAG focus-visible criterion is Level AA, so it is not counted as a Level A finding here.
- **Headings and page structure:** The document declares `lang="en"` and a descriptive title. Main views use `<main>`, sections are often named with headings, and screen headings generally start at `<h1>`. No clear Level A heading/relationship failure was confirmed in the inspected source.
- **Errors and changing messages:** Form errors use `role="alert"`; success, progress, and answer feedback commonly use `role="status"` or `aria-live`. This helps expose messages to assistive technology. The completeness and timing of every state announcement still need browser/screen-reader verification.
- **Color-only meaning:** In inspected quiz states, correctness also appears in text feedback; completion and lock states have words or accessible labels in addition to colors/icons. I found no obvious case where color alone communicates the essential result. This is positive evidence for [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color).

## Best issue to fix first for the assignment

The easiest, clearest improvement to demonstrate was the **“Skip to main content”** link, now implemented for sign-in, student, teacher, and principal views. It can be tested with the keyboard alone and directly illustrates WCAG 2.4.1. Focus behavior after other screen transitions (finding 1) remains a separate, unverified concern and was not changed in this update.

## Suggested manual confirmation

Use only the keyboard: press Tab from the top of the page, activate each sign-in portal, move through login and back, enter the student game, open a world and level, and use the teacher/principal drill-down. After each screen change, check whether focus remains in a sensible place and whether Tab continues from that new view. This report does not make that browser observation on your behalf.
