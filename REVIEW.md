# Review instructions

Failure in this repo means a visitor can't become a lead (a broken form, button, phone or WhatsApp link), or a page claims something ToChat can't back up, which is a legal risk under Israeli consumer protection law. That is always Important.

- Pages are Hebrew and mobile first. Text that runs left to right, or a layout that breaks at 375px wide, is Important.
- Tracking (VWO, Microsoft Clarity, ad pixels) keeps firing on every page. Removing or breaking it is Important.
- `design-md/` is the upstream design library this repo started from and is never deployed: skip it.

- A claim about behavior needs a file and a line as evidence.
- If a bug is part of a pattern, say so, so every case gets fixed.
- Skip lockfiles, generated code, and anything CI already checks (types, lint, tests).
- Style and naming are a Nit. Report five of those at most.
