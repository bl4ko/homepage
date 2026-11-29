# 2. Set the theme before first paint and keep light accents at WCAG AA

## Status

Accepted

## Context

The site defaults to the dark theme and stores the visitor's choice in `localStorage` (`theme`). React applies the theme only after hydration, so the first paint shows the wrong background (a flash) for visitors with the light theme. The light palette must also stay readable: the dark accents are too bright on light backgrounds.

## Decision

- `src/app/layout.tsx` renders `themeInitScript` inline in `<head>`. It reads `localStorage` and sets `html[data-theme]` before first paint, falling back to `dark`.
- `<html>` has `suppressHydrationWarning`, because the script changes `data-theme` before React hydrates and the server markup does not match.
- `html[data-theme="light"]` in `src/app/globals.css` keeps the dark-theme hues but darkens each accent until it reaches WCAG AA contrast (at least 4.5:1) against the light backgrounds.

## Consequences

The inline script needs `dangerouslySetInnerHTML`, and a strict CSP needs a hash or nonce for it. Hydration warnings on `<html>` are hidden. A new or changed light accent must be checked for 4.5:1 contrast.
