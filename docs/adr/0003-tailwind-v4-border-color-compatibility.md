# 3. Keep the Tailwind CSS v3 default border color

## Status

Accepted

## Context

Tailwind CSS v4 changed the default border color to `currentcolor`. Under v3 it was `gray-200`, and elements here use `border` utilities without an explicit color.

## Decision

`src/app/globals.css` keeps a `@layer base` rule that sets `border-color: var(--color-gray-200, currentcolor)` on all elements and pseudo-elements, so the site looks as it did with Tailwind CSS v3.

## Consequences

To remove the rule, first add an explicit border color utility to every element that depends on the default.
