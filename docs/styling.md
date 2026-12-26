# Styling

The design system is the [design layer](architecture.md#the-parts), `@modulane/nuxt-core/design`. It is written in [Sass](https://sass-lang.com/) (SCSS) and CSS custom properties, without a UI library, and works with the Nuxt Core primitives or with any other components. Custom properties hold the design values, so they can change at runtime (for [themes](theming.md)); Sass provides the structure and the helpers.

## SCSS architecture

```text
layers/design/app/assets/scss/
├── main.scss              Entry point, loaded on every page
├── abstracts/             Sass helpers; they emit no CSS
│   ├── _index.scss        Loads the three below; the #nuxt-core/scss alias
│   ├── _variables.scss    Breakpoints and the root font size
│   ├── _functions.scss    rem(), fluid(), translucent() and more
│   └── _mixins.scss       respond-to(), focus-ring, visually-hidden and more
├── base/
│   ├── _root.scss         Design tokens shared by every colour scheme, on :root
│   ├── _reset.scss        Browser style reset
│   ├── _typography.scss   Page colours, text, headings, links, code
│   └── _build.scss        The page building itself, in the utilities layer
├── schemes/               Colour and shadow tokens of each colour scheme
│   ├── _dark.scss         Dark, the default
│   └── _light.scss        Light, with data-color-scheme="light"
├── layout/
│   ├── _container.scss    .nc-container
│   ├── _grid.scss         .nc-grid
│   ├── _stack.scss        .nc-stack
│   ├── _cluster.scss      .nc-cluster
│   └── _page.scss         .nc-layout, the page layouts; .nc-skip-link
├── components/            The styles of each primitive, one partial per component
│   ├── _alert.scss        .nc-alert
│   ├── _avatar.scss       .nc-avatar
│   ├── _badge.scss        .nc-badge
│   ├── _button.scss       .nc-button
│   ├── _card.scss         .nc-card
│   ├── _checkbox.scss     .nc-checkbox
│   ├── _divider.scss      .nc-divider
│   ├── _field.scss        .nc-field, around every form control
│   ├── _icon.scss         .nc-icon
│   ├── _image.scss        .nc-image
│   ├── _input.scss        .nc-input; the flag font of its country picker
│   ├── _link.scss         .nc-link
│   ├── _radio-group.scss  .nc-radio-group
│   ├── _select.scss       .nc-select
│   ├── _spinner.scss      .nc-spinner
│   ├── _switch.scss       .nc-switch, and its field
│   └── _textarea.scss     .nc-textarea
├── patterns/
│   └── _patterns.scss     .nc-eyebrow, .nc-page-title and other page patterns
└── utilities/
    └── _utilities.scss    .nc-flow, .nc-visually-hidden
```

Beside `scss/`, `assets/fonts/` holds the one font the layer ships: `TwemojiCountryFlags.woff2`, the flags of `<FormInput type="tel">`, for Windows, which has no flag emoji. It holds only the flags, so the browser downloads it only when one is on screen. The art is [Twemoji](https://github.com/twitter/twemoji), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); its licence sits next to it.

The design layer's [`nuxt.config.ts`](../layers/design/nuxt.config.ts) loads `main.scss` on every page of every site through its `css` option. `main.scss` loads each partial that emits CSS into its [cascade layer](#the-cascade). The abstracts are not loaded globally; each stylesheet that needs them loads them itself (see [Sass helpers](#sass-helpers)).

**The primitives have no styles of their own.** The styles of a primitive live here, in `components/_<name>.scss`, and target only its [hooks](architecture.md#the-styling-hooks): the `nc-<name>` class, its `data-*` attributes and its HTML and ARIA states. That keeps the primitives usable with any styling, and the design system usable with any components.

## The cascade

Every rule sits in a `nuxt-core` [cascade layer](https://developer.mozilla.org/docs/Web/CSS/@layer), declared in this order, lowest priority first:

| Layer                  | Contents                                                                   |
| ---------------------- | -------------------------------------------------------------------------- |
| `nuxt-core.tokens`     | The design tokens and schemes                                              |
| `nuxt-core.reset`      | The browser reset                                                          |
| `nuxt-core.base`       | Page colours and typography                                                |
| `nuxt-core.layout`     | `.nc-container`, the grid, `.nc-stack`, `.nc-cluster` and the page layouts |
| `nuxt-core.components` | The styles of the primitives                                               |
| `nuxt-core.utilities`  | Single-purpose helper classes                                              |

A later layer wins over an earlier one, and CSS outside any layer wins over all of them, whatever its specificity or load order. A site overrides the design system by writing plain CSS, without `!important` or longer selectors.

## Design tokens

Defined in [`base/_root.scss`](../layers/design/app/assets/scss/base/_root.scss) and, for the colours and shadows, in each [colour scheme](#colour-schemes). Available everywhere as `var(--name)`.

### Colour schemes

The design system has two colour schemes, which give the colour and shadow tokens their values. **Dark is the default.** Light is applied by a `data-color-scheme` attribute:

```html
<html data-color-scheme="light"></html>
```

The design layer sets the attribute on `<html>` from [`useTheme()`](composables.md#usetheme), which remembers the visitor's choice in a cookie; a switch is one line, `<FormSwitch v-model="isDark">Dark mode</FormSwitch>`. The attribute also works on any element, to show one area in the other scheme, and `data-color-scheme="dark"` forces dark inside a light page. Each scheme also sets [`color-scheme`](https://developer.mozilla.org/docs/Web/CSS/color-scheme), so form controls and scrollbars match.

The design system does not follow the visitor's system preference (`prefers-color-scheme`) yet.

### Colours

| Token                        | Dark              | Light             | Use                         |
| ---------------------------- | ----------------- | ----------------- | --------------------------- |
| `--color-primary`            | `#818cf8`         | `#4f46e5`         | Primary actions and accents |
| `--color-primary-contrast`   | `#0f172a`         | `#ffffff`         | Text on `--color-primary`   |
| `--color-secondary`          | `--color-surface` | `--color-surface` | Secondary actions           |
| `--color-secondary-contrast` | `--color-heading` | `--color-heading` | Text on `--color-secondary` |
| `--color-heading`            | `#f8fafc`         | `#020617`         | Headings and labels         |
| `--color-chip`               | `#273449`         | `#eef2f7`         | Behind a tag                |
| `--color-background`         | `#0f172a`         | `#ffffff`         | Page background             |
| `--color-surface`            | `#1e293b`         | `#f8fafc`         | Cards and raised areas      |
| `--color-text`               | `#f1f5f9`         | `#0f172a`         | Body text                   |
| `--color-text-muted`         | `#94a3b8`         | `#64748b`         | Secondary text              |
| `--color-border`             | `#334155`         | `#e2e8f0`         | Borders and dividers        |
| `--color-border-strong`      | `#718096`         | `#7c8aa0`         | Outline of form controls    |

Both schemes pair a slate neutral scale with an indigo accent. In each, every text colour meets WCAG AA (4.5:1) on `--color-background` and `--color-surface`, and each `-contrast` colour meets it on its pair.

`--color-border` is for decoration only: dividers, and edges of cards that are already set apart by their background. A boundary the visitor needs to see to use a control (an input, a checkbox, a switch's track) uses `--color-border-strong`, which meets the 3:1 that [WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) asks for on `--color-background` and `--color-surface`.

#### Status colours

For messages and feedback: a form error, a saved notice, a warning. Each has a `-contrast` colour for text on it.

| Token                      | Dark      | Light     | Use                            |
| -------------------------- | --------- | --------- | ------------------------------ |
| `--color-success`          | `#4ade80` | `#15803d` | Something worked               |
| `--color-success-contrast` | `#0f172a` | `#ffffff` | Text on `--color-success`      |
| `--color-warning`          | `#fbbf24` | `#b45309` | Something needs attention      |
| `--color-warning-contrast` | `#0f172a` | `#ffffff` | Text on `--color-warning`      |
| `--color-danger`           | `#f87171` | `#dc2626` | Errors and destructive actions |
| `--color-danger-contrast`  | `#0f172a` | `#ffffff` | Text on `--color-danger`       |
| `--color-info`             | `#38bdf8` | `#0369a1` | Neutral information            |
| `--color-info-contrast`    | `#0f172a` | `#ffffff` | Text on `--color-info`         |

Each status colour also meets WCAG AA as text on `--color-background` and `--color-surface`, so an error message can use it directly. Colour alone does not carry the meaning: a component that shows a status also says it in text or with an icon.

#### Interaction states

Hover and active shades of the action colours. Their `-contrast` colour stays the same.

| Token                      | Dark                 | Light                | Use                                   |
| -------------------------- | -------------------- | -------------------- | ------------------------------------- |
| `--color-primary-hover`    | `#a5b4fc`            | `#4338ca`            | `--color-primary` under the pointer   |
| `--color-primary-active`   | `#c7d2fe`            | `#3730a3`            | `--color-primary` while pressed       |
| `--color-secondary-hover`  | `--color-surface`    | `--color-surface`    | `--color-secondary` under the pointer |
| `--color-secondary-active` | `--color-background` | `--color-background` | `--color-secondary` while pressed     |
| `--opacity-disabled`       | 0.5                  | 0.5                  | Opacity of a disabled control         |

Each step moves away from the background: lighter in the dark scheme, darker in the light one. Contrast with the `-contrast` text therefore only grows. A disabled control is faded with `--opacity-disabled` and shows a `not-allowed` cursor; it keeps its colours, so it works for any colour and in both schemes.

### Spacing

`--space-1` to `--space-20`, on a 0.25rem (4px) scale: the number is the multiple of 4px.

| Token       | Value   | Token        | Value  |
| ----------- | ------- | ------------ | ------ |
| `--space-1` | 0.25rem | `--space-8`  | 2rem   |
| `--space-2` | 0.5rem  | `--space-10` | 2.5rem |
| `--space-3` | 0.75rem | `--space-12` | 3rem   |
| `--space-4` | 1rem    | `--space-16` | 4rem   |
| `--space-5` | 1.25rem | `--space-20` | 5rem   |
| `--space-6` | 1.5rem  |              |        |

### Typography

| Token                    | Value                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `--font-family-body`     | `'Inter Variable', system-ui, sans-serif`                                            |
| `--font-family-heading`  | `'Space Grotesk Variable', system-ui, sans-serif`                                    |
| `--font-family-mono`     | `'Red Hat Mono Variable', ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace` |
| `--font-size-2xs`        | 0.75rem                                                                              |
| `--font-size-xs`         | 0.8125rem                                                                            |
| `--font-size-sm`         | 0.875rem                                                                             |
| `--font-size-md`         | 1rem                                                                                 |
| `--font-size-lg`         | 1.125rem                                                                             |
| `--font-size-xl`         | 1.25rem                                                                              |
| `--font-size-2xl`        | 1.5rem                                                                               |
| `--font-size-3xl`        | 2.25rem                                                                              |
| `--font-size-4xl`        | 3rem                                                                                 |
| `--font-weight-normal`   | 400                                                                                  |
| `--font-weight-medium`   | 500                                                                                  |
| `--font-weight-semibold` | 600                                                                                  |
| `--font-weight-bold`     | 700, the two largest headings                                                        |
| `--line-height-tight`    | 1.2, for headings and code blocks                                                    |
| `--line-height-normal`   | 1.6, for running text                                                                |

The design layer ships the three default fonts, from the [Fontsource](https://fontsource.org) packages (SIL Open Font License), so no request goes to a third party. A browser downloads a font only once the page shows text in its family. Change any of them by setting its token in the site's own CSS, with the site's font or a system one:

```css
:root {
  --font-family-heading: system-ui, sans-serif;
}
```

### Radius, shadows and motion

| Token                               | Value                                                             |
| ----------------------------------- | ----------------------------------------------------------------- |
| `--radius-sm`                       | 0.3125rem                                                         |
| `--radius-md`                       | 0.625rem                                                          |
| `--radius-lg`                       | 0.75rem                                                           |
| `--radius-full`                     | 9999px                                                            |
| `--radius-chip`                     | 0.3125rem, tags                                                   |
| `--shadow-sm`                       | Set by the colour scheme, see below                               |
| `--shadow-md`                       | Set by the colour scheme, see below                               |
| `--shadow-lg`                       | Set by the colour scheme, see below                               |
| `--shadow-card`, `-card-raised`     | A card on the page, and under the pointer                         |
| `--shadow-control`                  | A control a little above its surface                              |
| `--shadow-well`                     | A switch's track, sunk into its surface, set by the colour scheme |
| `--shadow-accent`, `-accent-raised` | The fill of `--color-primary`, which casts its own colour         |
| `--duration-fast`                   | 150ms                                                             |
| `--duration-normal`                 | 200ms                                                             |
| `--duration-slow`                   | 350ms                                                             |
| `--duration-spin`                   | 1s, one turn of a loading spinner                                 |
| `--ease-standard`                   | `cubic-bezier(0.2, 0, 0, 1)`                                      |

| Token           | Dark                                                         | Light                                                           |
| --------------- | ------------------------------------------------------------ | --------------------------------------------------------------- |
| `--shadow-sm`   | `0 1px 2px rgb(2 6 23 / 60%), 0 2px 6px rgb(2 6 23 / 35%)`   | `0 1px 2px rgb(15 23 42 / 8%)`                                  |
| `--shadow-md`   | `0 2px 4px rgb(2 6 23 / 50%), 0 10px 28px rgb(2 6 23 / 55%)` | `0 1px 3px rgb(15 23 42 / 8%), 0 4px 14px rgb(15 23 42 / 10%)`  |
| `--shadow-lg`   | `0 4px 8px rgb(2 6 23 / 50%), 0 24px 56px rgb(2 6 23 / 70%)` | `0 4px 6px rgb(15 23 42 / 6%), 0 14px 36px rgb(15 23 42 / 15%)` |
| `--shadow-edge` | `inset 0 1px 0 rgb(255 255 255 / 8%)`                        | None                                                            |
| `--shadow-well` | `inset 0 2px 5px rgb(2 6 23 / 65%)`                          | `inset 0 1px 2px rgb(15 23 42 / 10%)`                           |

The dark shadows are much stronger, or they would not show on a dark background. The light ones are tinted with the hue of `--color-text` rather than pure black, so they belong to the palette.

### Layout tokens

| Token                     | Value                            | Use                                                         |
| ------------------------- | -------------------------------- | ----------------------------------------------------------- |
| `--container-max-width`   | `max(1112px, min(88vw, 1440px))` | Maximum width of [`.nc-container`](#nc-container)           |
| `--container-gutter`      | 1.5rem                           | Room on each side of the container                          |
| `--control-height`        | 3rem                             | Height of a medium button, a field and a radio card         |
| `--control-height-sm`     | 2.25rem                          | Height of a small button                                    |
| `--control-height-lg`     | 3.5rem                           | Height of a large button                                    |
| `--control-font-size`     | 0.9375rem                        | Text of a medium button and of a radio card                 |
| `--grid-min-column-width` | 16rem                            | Default minimum column width of [`.nc-grid--fit`](#nc-grid) |
| `--auth-max-width`        | 28rem                            | Maximum width of the [auth layout](#page-layouts)'s column  |

### Borders and focus ring

| Token                  | Value                              | Use                                     |
| ---------------------- | ---------------------------------- | --------------------------------------- |
| `--border-width-thin`  | 1px                                | Borders and dividers                    |
| `--border-width-thick` | 3px                                | Accent rules, such as a blockquote's    |
| `--focus-ring-width`   | 2px                                | Width of the keyboard focus outline     |
| `--focus-ring-offset`  | 2px                                | Gap between the element and its outline |
| `--focus-ring-color`   | `var(--color-primary)`, per scheme | Colour of the keyboard focus outline    |

`--focus-ring-color` is set in each colour scheme rather than on `:root`. A custom property that refers to another is resolved where it is declared, so a ring defined once on `:root` would keep the page's primary inside an area with `data-color-scheme` set.

### Scrollbar

| Token                           | Value                                    | Use                                      |
| ------------------------------- | ---------------------------------------- | ---------------------------------------- |
| `--scrollbar-thumb-color`       | `var(--color-border-strong)`, per scheme | The part the visitor drags               |
| `--scrollbar-thumb-hover-color` | `var(--color-text-muted)`, per scheme    | The thumb under the pointer, Safari only |
| `--scrollbar-track-color`       | `transparent`, per scheme                | The groove behind the thumb              |
| `--scrollbar-size`              | 0.75rem                                  | Thickness of the scrollbar, Safari only  |

The colours are set in each colour scheme, like `--focus-ring-color`, so an area with `data-color-scheme` set gets its own. The thumb meets 3:1 on `--color-background` and `--color-surface`, and the transparent track shows whichever is behind it. See [Scrollbars](#scrollbars) for how they are applied.

### Layering

`z-index` values for the parts of a page that overlap others, lowest first:

| Token              | Value | Use                                         |
| ------------------ | ----- | ------------------------------------------- |
| `--z-dropdown`     | 100   | Dropdowns, popovers, tooltips               |
| `--z-sticky`       | 200   | Sticky and fixed headers                    |
| `--z-modal`        | 300   | Modal dialogs and their backdrop            |
| `--z-notification` | 400   | Notifications, which must show over a modal |

A dropdown opened in the page scrolls under the sticky header. A dropdown inside the header is in the header's stacking context, so it still shows over the page. A dialog opened with `showModal()` goes to the browser's top layer and needs none of these.

## Sass helpers

The abstracts give Sass variables, functions and mixins to any stylesheet: the design layer's own, and the site's. They exist only while Sass compiles. **What reaches the browser is plain CSS**: a site gets the compiled rules and the [design tokens](#design-tokens), and none of the helpers.

The design layer is shipped as source, so the site's build compiles its SCSS and can compile the site's own with the same helpers. Load them through the `#nuxt-core/scss` alias, which the design layer registers:

```vue
<style lang="scss">
@use '#nuxt-core/scss' as *;

.card {
  padding: var(--space-4);

  @include respond-to(md) {
    padding: var(--space-8);
  }
}
</style>
```

`as *` makes the names global in that file. If one clashes with the site's own, load them with a namespace instead: `@use '#nuxt-core/scss' as nc;`, then `nc.rem(24px)` and `@include nc.respond-to(md)`. Nothing is injected into the site's stylesheets: each file that uses the helpers says so with its `@use`. The helpers emit no CSS, so loading them in many files costs nothing.

Inside the design layer, partials load them with a relative path: `@use '../abstracts' as *;`.

The helpers write CSS that reads the tokens, such as `var(--focus-ring-color)`, rather than fixed values, so the result follows the colour scheme and a site's token overrides like any other rule.

### Breakpoints

Breakpoints are Sass variables, because CSS custom properties cannot be used in media queries.

| Name  | Variable          | Value  |
| ----- | ----------------- | ------ |
| `sm`  | `$breakpoint-sm`  | 640px  |
| `md`  | `$breakpoint-md`  | 768px  |
| `lg`  | `$breakpoint-lg`  | 1024px |
| `xl`  | `$breakpoint-xl`  | 1280px |
| `2xl` | `$breakpoint-2xl` | 1536px |

The `$breakpoints` map holds them by name. Every helper that takes a breakpoint takes its name (`md`) or any length (`$breakpoint-md`, `900px`). Styles are mobile-first: write the small-screen version first, then add to it with `respond-to()`. For a decision CSS cannot make, the [`useBreakpoints()`](composables.md#usebreakpoints) composable reads the same breakpoints from JavaScript.

### Functions

| Function                        | Returns                                                           | Example                                                       |
| ------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------- |
| `breakpoint($name)`             | The width of a breakpoint                                         | `breakpoint(md)` is `768px`                                   |
| `rem($px)`                      | Pixels in rem, so the size follows the visitor's font size        | `rem(24px)` and `rem(24)` are `1.5rem`                        |
| `em($px, $context: 16px)`       | Pixels in em, relative to the element's font size                 | `em(24px, 12px)` is `2em`                                     |
| `strip-unit($number)`           | The number without its unit                                       | `strip-unit(12px)` is `12`                                    |
| `fluid($min, $max, $from, $to)` | A size that grows with the viewport, by default from `sm` to `xl` | `fluid(16px, 24px)` is `clamp(1rem, 0.5rem + 1.25vw, 1.5rem)` |
| `translucent($color, $opacity)` | A colour, including a token, made partly transparent              | `translucent(var(--color-primary), 30%)`                      |

`rem()`, `em()` and `fluid()` take pixels, as designs give them, and refuse other units. They convert from 16px, the browser's default font size, held in `$font-size-root`. The design system never changes the root font size, so text follows the visitor's setting.

`fluid()` keeps a rem term in its result, so the size still grows when the visitor zooms. Keep `$max` within about twice `$min`: a larger range can stop zoomed text from growing enough for [WCAG 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html).

`translucent()` writes a CSS `color-mix()`, so the browser mixes the colour and it follows the colour scheme. Sass colour functions cannot do that, because a token's value is not known when Sass compiles.

In a file that loads the helpers with `as *`, `rem()` hides the CSS `rem()` remainder function. A file that needs the CSS one loads the helpers with a namespace.

### Mixins

| Mixin                                | What it does                                                                              |
| ------------------------------------ | ----------------------------------------------------------------------------------------- |
| `respond-to($breakpoint)`            | Applies its content from a breakpoint up: `@media (width >= 768px)`                       |
| `respond-below($breakpoint)`         | Applies its content below a breakpoint: `@media (width < 768px)`                          |
| `respond-between($from, $to)`        | Applies its content from one breakpoint up to, but not including, another                 |
| `hover`                              | Applies its content on `:hover`, only on devices that can hover                           |
| `focus-ring`                         | Draws the keyboard focus outline with the [focus ring tokens](#borders-and-focus-ring)    |
| `disabled`                           | Fades the element with `--opacity-disabled` and shows a `not-allowed` cursor              |
| `transition($properties, $duration)` | Transitions properties with `--duration-*` and `--ease-standard`; none for reduced motion |
| `reduced-motion`                     | Applies its content for visitors who ask for less motion                                  |
| `motion-safe`                        | Applies its content only for visitors who have not asked for less motion                  |
| `visually-hidden`                    | Hides the element visually and keeps it for screen readers                                |
| `visually-hidden-focusable`          | Hides the element visually until it, or something inside it, has focus                    |
| `forced-colors`                      | Applies its content in [forced colours](#forced-colours), such as Windows high contrast   |
| `truncate`                           | Cuts a single line of text with an ellipsis                                               |
| `line-clamp($lines)`                 | Cuts text after a number of lines, with an ellipsis                                       |
| `reset-button`                       | Removes the browser look of a `<button>`, to style it from scratch                        |
| `reset-list`                         | Removes the bullets, margin and padding of a list                                         |

```scss
@use '#nuxt-core/scss' as *;

.button {
  @include reset-button;

  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);

  &:disabled {
    @include disabled;
  }

  @include hover {
    background: var(--color-primary-hover);
  }

  @include transition(background-color, $duration: fast);
}
```

Some notes on using them:

- **Put a mixin that nests a rule last.** `respond-to()`, `hover`, `transition()` and the motion mixins write a nested rule or media query. A declaration after one makes Sass split the rule in two.
- **`hover` is for decoration only.** Touch screens never see it, so nothing a visitor needs may depend on it.
- **`transition()` takes a space-separated list** of properties, and `$duration` as `fast`, `normal` (the default) or `slow`.
- **A list styled with `reset-list` needs `role="list"`.** Safari stops announcing a list once its bullets are gone.
- **`visually-hidden` is for text a screen reader needs**, such as the name of an icon-only button. To hide content from everyone, use the `hidden` attribute. The same styles exist as [utility classes](#nc-visually-hidden).

## Base styles

Every page gets them, in the `nuxt-core.reset` and `nuxt-core.base` [cascade layers](#the-cascade), so a site's own CSS overrides any of them.

### Reset

[`base/_reset.scss`](../layers/design/app/assets/scss/base/_reset.scss) removes the browser defaults that get in the way, and nothing else:

- Every element uses `box-sizing: border-box`.
- Headings, paragraphs, lists, `figure`, `blockquote`, `dl` and `dd` have no margin, and `body` has none either. Spacing is set where it is wanted: by [`.nc-flow`](#nc-flow) for running text, and by each component for its own.
- Images, videos, canvases and SVGs are blocks that never overflow their container.
- Form controls inherit the page's font and colour.
- Long words and URLs wrap instead of overflowing.
- `body` fills at least the viewport, and tables collapse their borders.

Lists keep their bullets and padding, only their margins go: removing the bullets is a choice for each list, and some screen readers stop announcing a list without its bullets.

### Typography

[`base/_typography.scss`](../layers/design/app/assets/scss/base/_typography.scss) styles plain HTML with the tokens, so content looks right without classes:

| Element                         | Style                                                                                                                                                     |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `body`                          | `--font-family-body`, `--font-size-md`, `--line-height-normal`, the scheme's colours                                                                      |
| `h1`–`h6`                       | `--font-family-heading`, `--color-heading`, `--font-weight-semibold`, `--line-height-tight`, balanced lines                                               |
| `h1`                            | From 2.5rem to 4rem with the screen ([`fluid()`](#functions)), `--font-weight-bold`, tight lines and letters                                              |
| `h2`                            | `--font-size-3xl` from `$breakpoint-md`, `-2xl` below it, `--font-weight-bold`                                                                            |
| `h3` to `h6`                    | `--font-size-2xl`, `-xl`, `-lg` and `-md`                                                                                                                 |
| `a`                             | `--color-primary`, underlined on hover; always underlined in running text (`p`, `dd`, `td`, `figcaption`, `blockquote`, `.nc-flow` lists)                 |
| `code`, `kbd`, `samp`, `pre`    | `--font-family-mono`. Inline `code` and `kbd` sit on `--color-surface`; `pre` is a scrolling block                                                        |
| List markers                    | `--color-text-muted`                                                                                                                                      |
| `blockquote`                    | `--color-text-muted`, with a `--color-primary` rule on its start side                                                                                     |
| `strong`, `small`, `hr`, `mark` | Semibold; `--font-size-sm`; a `--color-border` line; a `--color-primary` tint                                                                             |
| `table`, `th`, `td`             | Cells padded with `--space-2` and `--space-3`, a `--color-border` line under each; aligned to the start and top; semibold headers; numbers of equal width |
| `caption`, `figcaption`         | `--color-text-muted`, `--font-size-sm`, `--space-2` from the table or figure                                                                              |
| `dl`, `dt`, `dd`                | Semibold terms; descriptions indented by `--space-4`; `--space-3` between groups, with or without a `<div>` around each                                   |

A table's width is left to its content. A table wider than a small screen goes in a scrolling container, such as `<div style="overflow-x: auto">`: turning the table itself into a scrolling block would make some screen readers stop announcing it as a table.

Text selection is tinted with `--color-primary`, and every focusable element shows the [focus ring](#borders-and-focus-ring) when it is focused with the keyboard. A component that draws its own focus indicator overrides that outline.

### Scrollbars

[`base/_scrollbar.scss`](../layers/design/app/assets/scss/base/_scrollbar.scss) colours every scrollbar of the page, and of any scrolling element inside it, with the [scrollbar tokens](#scrollbar). It is style only: no component and no JavaScript, and the scrollbar stays the browser's own, so it keeps its behaviour and its accessibility. The page's own scrollbar is thin (`scrollbar-width: thin`), and its room is kept on a page too short to scroll (`scrollbar-gutter: stable`), so pages line up; other scrolling elements keep their width.

- **Chrome, Edge and Firefox** use the standard [`scrollbar-color`](https://developer.mozilla.org/docs/Web/CSS/scrollbar-color), set on `:root` and on every element with `data-color-scheme`. It is inherited, so a scrolling element needs nothing.
- **Safari**, which has no `scrollbar-color`, gets the same colours through the `::-webkit-scrollbar` pseudo-elements, with a rounded thumb `--scrollbar-size` thick that darkens or lightens under the pointer. These rules sit in `@supports not (scrollbar-color: auto)`, so other browsers never see them.
- **Forced colours** need nothing: browsers draw system scrollbars in that mode.

**Scrollable fields** (a textarea, the country list of the phone field) go further: in Chrome, Edge and Safari their scrollbar has a rounded thumb without arrow buttons, `--scrollbar-size` thick and kept clear of the field's round corners (the `field-scrollbar` mixin). Firefox gives them the colours only.

A site changes the colours by overriding the tokens, and goes back to the browser's scrollbar on one element with `scrollbar-color: auto`. A thin scrollbar is harder to grab: a site gives the page the normal one back with `:root { scrollbar-width: auto; }`.

### `.nc-flow`

Spaces the children of running text, such as an article or the HTML of a rich-text field, whose margins the reset removes. Each child gets `--space-4` above it; a heading gets `--space-8` above and `--space-3` below, so it groups with the text that follows; list items get `--space-2` between them, so a list still reads as one block. Set `--flow-space` on the element to use one gap for every child instead.

```html
<article class="nc-flow">
  <h2>Title</h2>
  <p>First paragraph.</p>
  <p>Second paragraph.</p>
</article>
```

The class is in the `nuxt-core.utilities` layer and, like every class of the design system, prefixed with `nc-`.

### `.nc-visually-hidden`

Hides an element visually and keeps it for screen readers, such as the text of an icon-only link. `.nc-visually-hidden-focusable` does the same until the element, or something inside it, has focus: the class for a "Skip to content" link, which appears when a keyboard user tabs to it.

```html
<a href="#content" class="nc-visually-hidden-focusable">Skip to content</a>
```

Both are in the `nuxt-core.utilities` layer, and use the [`visually-hidden` mixins](#mixins). The page layouts already render a styled skip link, [`.nc-skip-link`](#nc-skip-link).

## Page patterns

[`patterns/_patterns.scss`](../layers/design/app/assets/scss/patterns/_patterns.scss) has classes for what pages repeat. They work on plain markup.

| Class                 | What it is                                                               |
| --------------------- | ------------------------------------------------------------------------ |
| `.nc-eyebrow`         | The line above a page title: accent mono capitals, a short rule after it |
| `.nc-page-title`      | A page's large title, on a heading of any level                          |
| `.nc-lead`            | The muted paragraph under it                                             |
| `.nc-section-heading` | A section's title, with a rule to the end of the line                    |
| `.nc-chips`           | A list of tags, such as neutral [badges](components.md#basebadge)        |
| `.nc-more-link`       | A small accent link, such as "All projects →"                            |
| `.nc-status-dot`      | A line led by an accent dot                                              |
| `.nc-pill`            | A filter button; `aria-pressed="true"` fills it                          |

```html
<p class="nc-eyebrow">Projects</p>
<h1 class="nc-page-title">What I build</h1>
<p class="nc-lead">A sentence or two about the page.</p>

<h2 class="nc-section-heading">
  Latest releases
  <span class="nc-section-heading__aside"><a href="/releases">All</a></span>
</h2>
```

A list with `nc-chips` loses its bullets, so give it `role="list"`, which keeps it a list in Safari.

## The page building itself

Mark an element with `data-build` and it stays hidden until it comes up the screen, then rises into place; parts that arrive together follow each other in reading order. It fades out again near the top or bottom edge, and comes back quicker.

```html
<h1 data-build="type">A title typed out</h1>
<hr data-build="draw" />

<BaseCard data-build>
  <p data-build-in>One of the card's own parts</p>
  <p><span data-count>42</span> releases</p>
</BaseCard>
```

| Attribute           | Effect                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------- |
| `data-build`        | Rises into place; a [card](components.md#basecard) slides in from its side                |
| `data-build="type"` | Its text is typed out, behind a caret                                                     |
| `data-build="draw"` | Drawn across, for a rule                                                                  |
| `data-build-in`     | A part of a card, which follows once the card lands. `"4"` makes the next one wait longer |
| `data-count`        | Inside such a card, a whole number counts up from 0                                       |
| `data-build-once`   | Never fades out again                                                                     |

While parts wait further down, a chevron and "Scroll" show at the bottom of the window. Change the word, per language if need be, with `nuxtCore.scrollHint` in `app.config.ts`.

It is only an effect. A visitor who asks for [reduced motion](https://developer.mozilla.org/docs/Web/CSS/@media/prefers-reduced-motion) gets the page at once, the text is whole in the page for screen readers from the start, a part that takes keyboard focus shows straight away, and every part shows after 3 seconds if the script never runs. A page without `data-build` is left alone. The design layer adds a one-line script to the `<head>` for this, which a Content Security Policy has to allow.

## Forced colours

In [forced colours](https://developer.mozilla.org/docs/Web/CSS/@media/forced-colors), such as Windows high contrast, the system replaces the page's colours with the visitor's own and drops background colours. Most of the design system needs nothing for it: text, borders and the focus ring take the system colours and stay visible. What is drawn with a background alone would disappear, so the design system draws it with [system colours](https://developer.mozilla.org/docs/Web/CSS/system-color) instead:

| Element           | In forced colours                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| `.nc-switch`      | A `CanvasText` thumb on a `Canvas` track; `Highlight` and `HighlightText` when on; `GrayText` when disabled |
| `.nc-checkbox`    | A `HighlightText` mark on `Highlight` when checked or indeterminate; `GrayText` when disabled               |
| `.nc-radio-group` | The system's own radio buttons                                                                              |
| `mark`            | The system's `Mark` and `MarkText`                                                                          |
| `.nc-button`      | Its transparent border outlines it; `GrayText` when disabled                                                |
| `.nc-input`       | Its border outlines the field; `GrayText` when disabled                                                     |
| `.nc-select`      | Its border outlines it, and draws its chevron; `GrayText` when disabled                                     |
| `.nc-textarea`    | Its border outlines the field; `GrayText` when disabled                                                     |
| `.nc-badge`       | Its transparent border outlines it                                                                          |
| `.nc-alert`       | The tint goes; its thick start border still marks it                                                        |

The same rules apply to every component and to a site's own styles:

- **Draw state with more than a background.** A component that shows a state (on, selected, current) with a background colour alone draws it with system colours in the [`forced-colors` mixin](#mixins), after `forced-color-adjust: none` on that element. Its position, shape or text should show the state too.
- **Give a button a transparent border** rather than `border: 0` when its shape comes from its background: forced colours draw the border, so the button keeps its outline.
- **Keep the focus outline.** Hide it with `outline-color: transparent`, never `outline: none`, and never draw focus with `box-shadow` alone: forced colours remove shadows.

To check a page, emulate forced colours in the browser's developer tools: in Chrome, the Rendering panel, then `forced-colors: active`.

## Browser support

The design system supports the browsers in [Baseline widely available](https://web.dev/baseline): the features every major browser has shipped for at least 30 months. Today, that is:

| Browser                  | From version |
| ------------------------ | ------------ |
| Chrome and Edge          | 111          |
| Firefox                  | 114          |
| Safari, on macOS and iOS | 16.4         |

The CSS relies on what those versions support: cascade layers, `color-mix()`, range media queries (`width >= 768px`), `:focus-visible`, logical properties and `dvh`. A few newer features are enhancements that older browsers ignore, such as balanced headings (`text-wrap`).

The list is the CSS build target. The design layer sets it as Vite's [`build.cssTarget`](https://vite.dev/config/build-options#build-csstarget) in its [`nuxt.config.ts`](../layers/design/nuxt.config.ts), so a site's build minifies the CSS for those browsers and rewrites any newer syntax they lack. A site that supports other browsers sets its own `vite.build.cssTarget`, which wins over the layer's.

The versions move only by a deliberate change: raising them is a `feat:` that updates this table, the `cssTarget` and the release notes, so sites know which browsers they lose.

## Layout

### `.nc-container`

Centres content and limits its width to `--container-max-width` (1112px, then 88% of a larger screen up to 1440px), keeping `--container-gutter` (1.5rem) on each side on small screens. The [`BaseContainer`](components.md) component renders a `<div class="nc-container">`. The class is prefixed so that it does not clash with the `.container` of Tailwind or Bootstrap.

### `.nc-grid`

Lays content out in columns of equal width, one column on the smallest screens. It is set with custom properties on the element, which the [`BaseGrid`](components.md#basegrid) component sets from its props:

| Property                                                                                                 | Default                   | Sets                                                          |
| -------------------------------------------------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------- |
| `--grid-columns`                                                                                         | 1                         | The number of columns on every screen                         |
| `--grid-columns-sm`, `--grid-columns-md`, `--grid-columns-lg`, `--grid-columns-xl`, `--grid-columns-2xl` | The breakpoint below      | The number of columns from that [breakpoint](#breakpoints) up |
| `--grid-gap`                                                                                             | `var(--space-6)`          | The space between rows and columns                            |
| `--grid-min`                                                                                             | `--grid-min-column-width` | The minimum column width, with `.nc-grid--fit`                |

Each breakpoint keeps the column count of the one below it until it sets its own, so the grid below has one column on phones, two from `md` and three from `lg`:

```html
<div
  class="nc-grid"
  style="--grid-columns-md: 2; --grid-columns-lg: 3; --grid-gap: var(--space-8)"
>
  …
</div>
```

`.nc-grid--fit` ignores the column counts and fits as many columns as the width allows, each at least `--grid-min` wide (`--grid-min-column-width`, 16rem, by default), without media queries: the grid for a list of cards. The columns keep that width when a row is not full, so cards line up from one row to the next. A column never grows wider than the grid, so a small screen gets one full-width column.

A grid's settings apply to it alone: a grid inside another one starts from the defaults. The items flow in reading order, from the inline start (right to left in Arabic or Hebrew), and the grid never reorders them, so the visual order matches the order of the keyboard and screen readers. A site that needs other columns, such as a wide main column beside a sidebar, writes its own `grid-template-columns` on the element: its CSS wins over the [cascade layer](#the-cascade).

### `.nc-stack`

Spaces its children vertically, `--space-4` apart, so they need no margins of their own: the blocks of a page section, the fields of a form. It is a flex column, so each child takes the full width. The [`BaseStack`](components.md#basestack) component renders it. For running text, such as the HTML of a rich-text field, use [`.nc-flow`](#nc-flow): it spaces headings differently from paragraphs.

### `.nc-cluster`

Lays its children out in a row, `--space-3` apart, that wraps onto more lines when it runs out of room: tags, the buttons of a form, the links of a footer. The items are centred on each line's height. The [`BaseCluster`](components.md#basecluster) component renders it.

### Gaps

A stack and a cluster are set with custom properties on the element, which their components set from their props:

| Property                                          | Default                            | Sets                                                                             |
| ------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------- |
| `--stack-gap`, `--cluster-gap`                    | `var(--space-4)`, `var(--space-3)` | The space between the children on every screen                                   |
| `--stack-gap-md`, `--cluster-gap-md` and the like | The breakpoint below               | The space from that [breakpoint](#breakpoints) up: `sm`, `md`, `lg`, `xl`, `2xl` |
| `--cluster-justify`                               | `flex-start`                       | Where the items sit on each line, as a `justify-content` value                   |

Each breakpoint keeps the gap of the one below it until it sets its own, so this stack's children are `--space-4` apart on phones and `--space-8` from `md`:

```html
<div class="nc-stack" style="--stack-gap-md: var(--space-8)">…</div>
```

The settings apply to one element alone: a stack inside another one starts from the defaults. A cluster runs from the inline start, so from the right in Arabic or Hebrew. Neither reorders its children, so the visual order matches the order of the keyboard and screen readers.

### Page layouts

The styles of the [`default` and `auth` layouts](components.md#layouts):

- **`.nc-layout`** fills at least the window's height, and its main area (`.nc-layout__main`) takes the height left, so the footer of a short page sits at the bottom of the window.
- **`.nc-layout__header`** has a `--space-3` padding above and below, a thin border below and the page background. With `data-sticky-header` on `.nc-layout`, it stays at the top of the window on the `--z-sticky` [layer](#layering), and anchored targets land below it (`scroll-padding-block-start: 6rem` on the root), so they need no `scroll-margin` of their own, which would add to it.
- **`.nc-layout__footer`** has a `--space-6` padding above and below, a thin border above, and muted, smaller text.
- **`.nc-layout--auth`** centres one column in the main area, both ways, at most `--auth-max-width` (28rem) wide: the layout for sign-in and sign-up forms.

The header and footer have no side padding: put a [`BaseContainer`](components.md#basecontainer) in them, as in the page, so their content lines up with it.

### `.nc-skip-link`

The layouts' "Skip to content" link, the first stop of the keyboard on every page. It stays [visually hidden](#nc-visually-hidden) until it has focus, then appears in the top corner, in `--color-primary`, above everything else on the `--z-notification` layer.
