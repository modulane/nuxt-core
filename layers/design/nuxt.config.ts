import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

// Resolved from here, so a site finds the fonts wherever its package manager put
// them
const { resolve } = createRequire(import.meta.url)

// The design system: design tokens, global styles, and the styles that bind them to
// the primitives' hooks. Works on its own, with any components.
export default defineNuxtConfig({
  $meta: {
    // Registers the `#layers/nuxt-core-design` alias
    name: 'nuxt-core-design',
  },

  app: {
    head: {
      // Lets a page build itself (app/plugins/build.client.ts): set before the
      // first paint so its data-build parts start hidden, and only if the
      // visitor allows motion
      script: [
        {
          innerHTML:
            "matchMedia('(prefers-reduced-motion: no-preference)').matches&&document.documentElement.classList.add('nc-build')",
          tagPosition: 'head',
        },
      ],
    },
  },

  alias: {
    // The SCSS abstracts (variables, functions, mixins), for any stylesheet of the
    // site: `@use '#nuxt-core/scss' as *;`
    '#nuxt-core/scss': fileURLToPath(
      new URL('./app/assets/scss/abstracts/_index.scss', import.meta.url),
    ),
  },

  // The default fonts of the --font-family-* tokens, self-hosted, so no request
  // goes to a third party. Each file downloads only once a page uses its family
  // and characters
  css: [
    resolve('@fontsource-variable/inter'),
    resolve('@fontsource-variable/space-grotesk'),
    resolve('@fontsource-variable/red-hat-mono'),
    fileURLToPath(new URL('./app/assets/scss/main.scss', import.meta.url)),
  ],

  vite: {
    build: {
      // The browsers the design system supports: Baseline widely available, see
      // docs/styling.md#browser-support. The CSS minifier lowers newer syntax for them.
      cssTarget: [
        'chrome111',
        'edge111',
        'firefox114',
        'safari16.4',
        'ios16.4',
      ],
    },
  },
})
