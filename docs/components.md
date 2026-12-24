# Components

Every component, and how to document a new one.

The components are the [primitives layer](architecture.md#the-parts), `@modulane/nuxt-core/primitives`: they provide markup, behaviour and accessibility, and no CSS. Each one exposes [styling hooks](architecture.md#the-styling-hooks), listed in its section. The design system styles those hooks; a site that uses only the primitives styles them itself, as [usage.md](usage.md#primitives-with-your-own-styling) shows.

## Inventory

Nuxt registers components with their folder as a prefix, so the name to use in templates is the one in the first column.

| Component               | File                                                        | Status | Purpose                         |
| ----------------------- | ----------------------------------------------------------- | ------ | ------------------------------- |
| `<BaseContainer>`       | `layers/primitives/app/components/base/Container.vue`       | Ready  | Centres content, limits width   |
| `<BaseGrid>`            | `layers/primitives/app/components/base/Grid.vue`            | Ready  | Lays content out in columns     |
| `<BaseStack>`           | `layers/primitives/app/components/base/Stack.vue`           | Ready  | Spaces content vertically       |
| `<BaseCluster>`         | `layers/primitives/app/components/base/Cluster.vue`         | Ready  | Lays content out in a row       |
| `<BaseButton>`          | `layers/primitives/app/components/base/Button.vue`          | Ready  | Triggers an action              |
| `<BaseLink>`            | `layers/primitives/app/components/base/Link.vue`            | Ready  | Goes to another page            |
| `<BaseCard>`            | `layers/primitives/app/components/base/Card.vue`            | Ready  | Groups one piece of content     |
| `<BaseBadge>`           | `layers/primitives/app/components/base/Badge.vue`           | Ready  | A short status or count label   |
| `<BaseIcon>`            | `layers/primitives/app/components/base/Icon.vue`            | Ready  | Sizes and labels an SVG icon    |
| `<BaseDivider>`         | `layers/primitives/app/components/base/Divider.vue`         | Ready  | Separates content               |
| `<BaseAvatar>`          | `layers/primitives/app/components/base/Avatar.vue`          | Ready  | A person's picture or initials  |
| `<BaseSpinner>`         | `layers/primitives/app/components/base/Spinner.vue`         | Ready  | Shows that something is loading |
| `<BaseAlert>`           | `layers/primitives/app/components/base/Alert.vue`           | Ready  | A static message in a status    |
| `<BaseImage>`           | `layers/primitives/app/components/base/Image.vue`           | Ready  | An image that does not shift    |
| `<FormField>`           | `layers/primitives/app/components/form/Field.vue`           | Ready  | Label, hint, error on a control |
| `<FormInput>`           | `layers/primitives/app/components/form/Input.vue`           | Ready  | A labelled single-line field    |
| `<FormTextarea>`        | `layers/primitives/app/components/form/Textarea.vue`        | Ready  | A labelled text of many lines   |
| `<FormCheckbox>`        | `layers/primitives/app/components/form/Checkbox.vue`        | Ready  | A yes-or-no choice in a form    |
| `<FormSelect>`          | `layers/primitives/app/components/form/Select.vue`          | Ready  | One choice from a list          |
| `<FormSwitch>`          | `layers/primitives/app/components/form/Switch.vue`          | Ready  | On/off toggle                   |
| `<FormRadioGroup>`      | `layers/primitives/app/components/form/RadioGroup.vue`      | Ready  | One choice among a few          |
| `<NavigationAppHeader>` | `layers/primitives/app/components/navigation/AppHeader.vue` | Stub   | Site header (roadmap phase 7)   |
| `<NavigationAppFooter>` | `layers/primitives/app/components/navigation/AppFooter.vue` | Stub   | Site footer (roadmap phase 7)   |

**Ready** components have an API documented below. **Stubs** are placeholders that reserve the structure: they render an empty `<div>` and must not be used yet.

## BaseContainer

Centres its content and limits its width, once styled. The design system's rules are in [`.nc-container`](styling.md#nc-container).

```vue
<BaseContainer>
  <h1>Page title</h1>
</BaseContainer>
```

| Slot      | Content               |
| --------- | --------------------- |
| `default` | The content to centre |

No props, no events.

**Hooks:** the root `<div>` has the class `nc-container`.

## BaseGrid

Lays its content out in columns of equal width, one column on the smallest screens. The design system's rules are in [`.nc-grid`](styling.md#nc-grid).

```vue
<BaseGrid as="ul" :columns="{ md: 2, lg: 3 }" role="list">
  <li v-for="post in posts" :key="post.id">…</li>
</BaseGrid>

<BaseGrid fit min-column-width="12rem" :gap="4">…</BaseGrid>
```

| Prop             | Type                                                      | Default | Description                                                                              |
| ---------------- | --------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------- |
| `as`             | `string`                                                  | `'div'` | The element to render, such as `'ul'` for a list of cards                                |
| `columns`        | `number \| { base?, sm?, md?, lg?, xl?, '2xl'?: number }` | 1       | The number of columns on every screen, or from each breakpoint up                        |
| `fit`            | `boolean`                                                 | `false` | Fits as many columns as the width allows instead; ignores `columns`                      |
| `minColumnWidth` | `string`                                                  | 16rem   | The minimum column width with `fit`, as a CSS length                                     |
| `gap`            | `1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 8 \| 10 \| 12 \| 16 \| 20` | 6       | The space between rows and columns, as a step of the [spacing scale](styling.md#spacing) |

| Slot      | Content          |
| --------- | ---------------- |
| `default` | The grid's items |

No events.

**Hooks:** the root element has the class `nc-grid`, and `nc-grid--fit` with `fit`. The props set the custom properties `--grid-columns`, `--grid-columns-<breakpoint>`, `--grid-min` and `--grid-gap` on it, inline; a prop that is not set leaves its property unset.

**Accessibility:** the grid changes only the layout, never the order: keyboard and screen reader users meet the items in the order of the markup. A `<ul>` grid needs `role="list"`, since the design system removes its bullets and Safari stops announcing a list without them.

## BaseStack

Spaces its children vertically, with no margins on them. The design system's rules are in [`.nc-stack`](styling.md#nc-stack). For running text, such as the HTML of a rich-text field, use [`.nc-flow`](styling.md#nc-flow) instead.

```vue
<BaseStack :gap="{ base: 4, md: 8 }">
  <h2>Section title</h2>
  <p>…</p>
</BaseStack>
```

| Prop  | Type                                                   | Default | Description                                                                                    |
| ----- | ------------------------------------------------------ | ------- | ---------------------------------------------------------------------------------------------- |
| `as`  | `string`                                               | `'div'` | The element to render, such as `'ul'` for a list                                               |
| `gap` | step, or `{ base?, sm?, md?, lg?, xl?, '2xl'?: step }` | 4       | The space between the children, as a step of the [spacing scale](styling.md#spacing) (1 to 20) |

| Slot      | Content               |
| --------- | --------------------- |
| `default` | The children to space |

No events.

**Hooks:** the root element has the class `nc-stack`. `gap` sets `--stack-gap` and `--stack-gap-<breakpoint>` on it, inline.

**Accessibility:** a `<ul>` stack needs `role="list"`, since the design system removes its bullets and Safari stops announcing a list without them.

## BaseCluster

Lays its children out in a row that wraps onto more lines when it runs out of room: tags, buttons, footer links. The design system's rules are in [`.nc-cluster`](styling.md#nc-cluster).

```vue
<BaseCluster as="ul" :gap="2" role="list" aria-label="Tags">
  <li v-for="tag in tags" :key="tag">{{ tag }}</li>
</BaseCluster>

<BaseCluster justify="between">
  <p>© 2026</p>
  <a href="/privacy">Privacy</a>
</BaseCluster>
```

| Prop      | Type                                                   | Default   | Description                                                                                    |
| --------- | ------------------------------------------------------ | --------- | ---------------------------------------------------------------------------------------------- |
| `as`      | `string`                                               | `'div'`   | The element to render, such as `'ul'` for a list of tags                                       |
| `gap`     | step, or `{ base?, sm?, md?, lg?, xl?, '2xl'?: step }` | 3         | The space between the children, as a step of the [spacing scale](styling.md#spacing) (1 to 20) |
| `justify` | `'start' \| 'center' \| 'end' \| 'between'`            | `'start'` | Where the items sit on each line; `between` spreads them to both ends                          |

| Slot      | Content                 |
| --------- | ----------------------- |
| `default` | The children to lay out |

No events.

**Hooks:** the root element has the class `nc-cluster`. `gap` sets `--cluster-gap` and `--cluster-gap-<breakpoint>` on it, and `justify` sets `--cluster-justify`, inline.

**Accessibility:** as for `BaseStack`, a `<ul>` cluster needs `role="list"`.

## BaseButton

A `<button>` that triggers an action: submit a form, open a menu, save. To go to another page, use [`BaseLink`](#baselink) instead.

```vue
<BaseButton type="submit" :loading="sending">Send</BaseButton>

<BaseButton variant="secondary" size="sm" @click="cancel">
  <template #start><BaseIcon><svg>…</svg></BaseIcon></template>
  Cancel
</BaseButton>
```

| Prop      | Type                                    | Default     | Description                                                                     |
| --------- | --------------------------------------- | ----------- | ------------------------------------------------------------------------------- |
| `type`    | `'button' \| 'submit' \| 'reset'`       | `'button'`  | The button's type; `button`, so it never submits by accident                    |
| `variant` | `'primary' \| 'secondary' \| 'outline'` | `'primary'` | `primary`: the accent fill; `secondary`: a surface; `outline`: an accent border |
| `size`    | `'sm' \| 'md' \| 'lg'`                  | `'md'`      | The size                                                                        |
| `loading` | `boolean`                               | `false`     | Blocks clicks and shows a spinner, while the button keeps focus                 |

| Event   | Payload      | When                                  |
| ------- | ------------ | ------------------------------------- |
| `click` | `MouseEvent` | The user activates it, unless loading |

| Slot      | Content                  |
| --------- | ------------------------ |
| `default` | The label                |
| `start`   | An icon before the label |
| `end`     | An icon after the label  |

**Hooks:** the root `<button>` has the class `nc-button`, `data-variant` (`primary`, `secondary`, `outline`), `data-size` (`sm`, `md`, `lg`) and `data-loading` while loading. Its parts are `nc-button__label`, `nc-button__start`, `nc-button__end` and `nc-button__spinner`. `disabled` falls through to the button.

**Accessibility:** a real `<button>`, so Tab focuses it and Enter or Space activates it. Its accessible name is the label; a button with only an icon needs an `aria-label`. While loading it has `aria-disabled="true"` rather than `disabled`, so it keeps keyboard focus, and its decorative spinner leaves the name unchanged.

## BaseLink

A link to another page, through [`<NuxtLink>`](https://nuxt.com/docs/api/components/nuxt-link): internal routes load without a full page load. Links to other websites are marked with `data-external`. For an action, use [`BaseButton`](#basebutton) instead.

```vue
<BaseLink to="/about">About us</BaseLink>

<BaseLink
  to="https://nuxt.com"
  new-tab
  new-tab-label="s'ouvre dans un nouvel onglet"
>
  Nuxt
</BaseLink>
```

| Prop          | Type               | Default                | Description                                               |
| ------------- | ------------------ | ---------------------- | --------------------------------------------------------- |
| `to`          | `RouteLocationRaw` | Required               | A path, a full URL or a route object, as `NuxtLink` takes |
| `newTab`      | `boolean`          | `false`                | Opens the link in a new tab                               |
| `newTabLabel` | `string`           | `'opens in a new tab'` | What screen readers hear after a new-tab link's text      |

| Slot      | Content       |
| --------- | ------------- |
| `default` | The link text |

No events.

**Hooks:** the root `<a>` has the class `nc-link`, and `data-external` when `to` is an `http(s)://` or `//` URL. A new-tab link has the part `nc-link__new-tab`, the warning in brackets.

**Accessibility:** a real `<a>`; its text is its accessible name, and must make sense on its own (not "click here"). A new tab is opt-in, since opening one unannounced disorients visitors; `newTab` warns screen readers, and the design system hides the warning visually. `NuxtLink` adds `rel="noopener noreferrer"` to external and new-tab links, so the opened page cannot reach back to yours.

## BaseCard

Groups one piece of content, such as a blog post preview or a team member, with optional media, header, body and footer. With `to`, the whole card is one link.

```vue
<BaseGrid as="ul" :columns="{ md: 3 }" role="list">
  <BaseCard v-for="post in posts" :key="post.id" as="li" :to="post.path">
    <template #media><BaseImage v-bind="post.image" ratio="16 / 9" /></template>
    <template #header><h3>{{ post.title }}</h3></template>
    <p>{{ post.summary }}</p>
  </BaseCard>
</BaseGrid>
```

| Prop | Type               | Default | Description                                                     |
| ---- | ------------------ | ------- | --------------------------------------------------------------- |
| `as` | `string`           | `'div'` | The element to render: `'article'` on its own, `'li'` in a list |
| `to` | `RouteLocationRaw` | None    | Makes the whole card one link, named by the header              |

| Slot      | Content                                  |
| --------- | ---------------------------------------- |
| `media`   | An image or video, shown on top          |
| `header`  | The title, with the page's heading level |
| `default` | The body                                 |
| `footer`  | Actions or details                       |

No events.

**Hooks:** the root element has the class `nc-card`, and `data-linked` with `to`. Its parts are `nc-card__header`, `nc-card__media`, `nc-card__body` and `nc-card__footer`, each only when its slot is used, and `nc-card__link`, the [`BaseLink`](#baselink) around the header of a linked card.

The design system stands a card on the page with a shadow, raises a linked one under the pointer, and lights its border where a mouse or a trackpad points: a small client plugin gives the card `--pointer-x` and `--pointer-y`, from 0 to 1 across it. Forced colours drop the glow.

**Accessibility:** the header comes before the media in the markup, so screen readers meet the title first; the design system shows the media on top. The card renders no heading itself: put the heading level that fits the page in the header slot. A linked card's link is its header, so its accessible name is the title, not the whole card; the design system stretches it over the card. A linked card holds no other link or button, except in the footer.

## BaseBadge

A short label beside other content, such as "New", "Draft" or "3 unread", neutral or in a [status colour](styling.md#status-colours). It is not interactive. The design system shows a neutral one as a tag on `--color-chip`, and a status as a pill, both in the mono font.

```vue
<BaseBadge status="success">In stock</BaseBadge>
```

| Prop     | Type                                                        | Default     | Description |
| -------- | ----------------------------------------------------------- | ----------- | ----------- |
| `status` | `'neutral' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'neutral'` | Its colour  |

| Slot      | Content   |
| --------- | --------- |
| `default` | The label |

No events.

**Hooks:** the root `<span>` has the class `nc-badge` and `data-status` (`neutral`, `success`, `warning`, `danger`, `info`).

**Accessibility:** colour alone carries no meaning, so the text must: "Sold out", not a red dot. A bare number means nothing to a screen reader: write "3 unread", or place the badge beside text that explains it.

## BaseIcon

Sizes an icon to the text around it and handles screen readers. The icon itself is an SVG in the slot: the site's own, or one from any icon library, such as `@nuxt/icon`'s `<Icon>`. Nuxt Core adds no icon dependency.

```vue
<BaseIcon><svg viewBox="0 0 24 24" fill="currentColor">…</svg></BaseIcon>

<BaseIcon label="Next page" flip-rtl><Icon name="mdi:arrow-right" /></BaseIcon>
```

| Prop      | Type      | Default | Description                                                           |
| --------- | --------- | ------- | --------------------------------------------------------------------- |
| `label`   | `string`  | None    | The icon's meaning when no text says it; unset, it is decorative      |
| `flipRtl` | `boolean` | `false` | Mirrors it in right-to-left languages, for icons that point somewhere |

| Slot      | Content          |
| --------- | ---------------- |
| `default` | The icon, an SVG |

No events.

**Hooks:** the root `<span>` has the class `nc-icon`, and `data-flip-rtl` with `flipRtl`. The design system sizes it to `1em` and its `svg` to fill it: draw icons with `fill="currentColor"` or `stroke="currentColor"` so they take the text colour, in both schemes and in forced colours.

**Accessibility:** decorative by default: `aria-hidden="true"`, for an icon beside text that already says it. With `label`, it is `role="img"` named by the label. In a button with only an icon, give the `aria-label` to the button and keep the icon decorative.

## BaseDivider

A line between two pieces of content, horizontal or vertical.

```vue
<BaseDivider />

<BaseCluster>
  <span>Share</span>
  <BaseDivider orientation="vertical" decorative />
  <span>Print</span>
</BaseCluster>
```

| Prop          | Type                         | Default        | Description                                        |
| ------------- | ---------------------------- | -------------- | -------------------------------------------------- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Its direction                                      |
| `decorative`  | `boolean`                    | `false`        | A line for the eye only, which screen readers skip |

No events, no slots.

**Hooks:** the root has the class `nc-divider` and `data-orientation` (`horizontal`, `vertical`). It has no margins: its spacing comes from its parent, such as a stack or a cluster.

**Accessibility:** an `<hr>`, which screen readers announce as a separator, with `aria-orientation="vertical"` when vertical. Use it for a change of topic. With `decorative`, it is a `<div>` with `aria-hidden="true"`.

## BaseAvatar

A person's picture in a circle, with their initials when there is no picture or it fails to load.

```vue
<BaseAvatar name="Ada Lovelace" src="/team/ada.jpg" size="lg" />
```

| Prop         | Type                   | Default  | Description                                                      |
| ------------ | ---------------------- | -------- | ---------------------------------------------------------------- |
| `name`       | `string`               | Required | The person's name: the accessible name and the initials          |
| `src`        | `string`               | None     | The picture's URL                                                |
| `size`       | `'sm' \| 'md' \| 'lg'` | `'md'`   | The size                                                         |
| `decorative` | `boolean`              | `false`  | Hides it from screen readers, when the name is written beside it |

No events, no slots.

**Hooks:** the root `<span>` has the class `nc-avatar` and `data-size` (`sm`, `md`, `lg`). It holds either `nc-avatar__image`, the `<img>`, or `nc-avatar__initials`.

**Accessibility:** the root is `role="img"`, named by `name`, whether it shows the picture or the initials, so screen readers always hear the name, never "AL". With `decorative`, as in a byline that already shows the name, it is hidden from them.

## BaseSpinner

Shows that something is loading. Screen readers announce it, and it stops spinning for visitors who ask for reduced motion. It sizes itself to the text around it.

```vue
<BaseSpinner v-if="pending" label="Chargement des articles" />
```

| Prop         | Type      | Default     | Description                                                       |
| ------------ | --------- | ----------- | ----------------------------------------------------------------- |
| `label`      | `string`  | `'Loading'` | What screen readers announce, for the site's language             |
| `decorative` | `boolean` | `false`     | Hides it from screen readers, when something else says it is busy |

No events, no slots.

**Hooks:** the root `<span>` has the class `nc-spinner`. Its parts are `nc-spinner__circle`, the ring, and `nc-spinner__label`, which the design system hides visually. Its turn lasts [`--duration-spin`](styling.md#radius-shadows-and-motion).

**Accessibility:** `role="status"`, a polite live region that reads its label. Some screen readers skip a live region that appears already filled, so render the spinner where the content will appear and replace it when the content is ready. [`BaseButton`](#basebutton) uses it with `decorative`.

## BaseAlert

A message in a [status colour](styling.md#status-colours) that stays in the page: opening hours, a sent form, form errors. Messages that float and disappear are the notifications of [roadmap phase 6](../ROADMAP.md#phase-6--interactive-components).

```vue
<BaseAlert v-if="sent" status="success" announce>
  <template #title>Message sent</template>
  We will reply within two days.
</BaseAlert>
```

| Prop       | Type                                           | Default  | Description                                         |
| ---------- | ---------------------------------------------- | -------- | --------------------------------------------------- |
| `status`   | `'info' \| 'success' \| 'warning' \| 'danger'` | `'info'` | Its colour                                          |
| `announce` | `boolean`                                      | `false`  | Reads it out as soon as it appears (`role="alert"`) |

| Slot      | Content            |
| --------- | ------------------ |
| `title`   | A short first line |
| `default` | The message        |

No events.

**Hooks:** the root `<div>` has the class `nc-alert` and `data-status` (`info`, `success`, `warning`, `danger`). Its parts are `nc-alert__title`, only with the title slot, and `nc-alert__body`.

**Accessibility:** use `announce` for a message that appears after something the visitor did, such as a submitted form: `role="alert"` interrupts the screen reader to read it. A message that is part of the page from the start needs no `announce`, or it would be read out on every page load. Colour alone carries no meaning: the title or the text must say what kind of message it is. The title is not a heading; put one in the slot if the page needs it.

## BaseImage

An image that reserves its space before it loads, so the page does not shift, loads lazily, and can be cropped to a fixed ratio. It renders an `<img>`, or the component given in `as`, such as `@nuxt/image`'s `<NuxtImg>`. Nuxt Core does not depend on `@nuxt/image`.

```vue
<BaseImage
  src="/team.jpg"
  alt="The team at the office"
  width="1200"
  height="800"
  ratio="16 / 9"
/>
```

With [`@nuxt/image`](https://image.nuxt.com/) installed in the site, import `NuxtImg` from `#components` in the page's script and pass it:

```vue
<BaseImage
  :as="NuxtImg"
  src="/team.jpg"
  alt="The team"
  width="1200"
  height="800"
  format="webp"
/>
```

| Prop       | Type                   | Default   | Description                                                    |
| ---------- | ---------------------- | --------- | -------------------------------------------------------------- |
| `src`      | `string`               | Required  | The image's URL                                                |
| `alt`      | `string`               | Required  | What it shows, or `''` when it is decoration                   |
| `width`    | `number \| string`     | Required  | Its real width in pixels                                       |
| `height`   | `number \| string`     | Required  | Its real height in pixels; with `width`, it reserves the space |
| `ratio`    | `string`               | None      | Crops it to this shape, as CSS writes it: `'16 / 9'`           |
| `fit`      | `'cover' \| 'contain'` | `'cover'` | With `ratio`: fills and crops, or fits inside                  |
| `priority` | `boolean`              | `false`   | For the image at the top of a page: loads at once and first    |
| `as`       | `string \| Component`  | `'img'`   | The element or component to render                             |

No events, no slots. `srcset`, `sizes` and the props of the component in `as` fall through.

**Hooks:** the root has the class `nc-image`. With `ratio`, it has `data-fit` (`cover`, `contain`) and the custom property `--image-ratio`, inline.

**Accessibility:** `alt` is required, so it is never forgotten: describe what the image shows, or pass `''` for an image that is only decoration.

## FormField

The label, the hint and the error message around one form control. Every form control of Nuxt Core has one inside and takes the same `label`, `hint` and `error` props, so a site writes one tag per field. Use `<FormField>` itself around a control Nuxt Core does not have, or one from another library.

```vue
<FormField
  v-slot="{ control }"
  label="Budget"
  hint="In euros, without VAT"
  :error="budgetError"
>
  <input v-bind="control" v-model="budget" type="range" name="budget" />
</FormField>
```

| Prop          | Type      | Default | Description                                                                                                               |
| ------------- | --------- | ------- | ------------------------------------------------------------------------------------------------------------------------- |
| `label`       | `string`  | None    | The visible label, and the accessible name of the control. Leave it out for a control that has its own, such as a switch  |
| `hint`        | `string`  | None    | Help that is always shown under the control, such as the expected format                                                  |
| `error`       | `string`  | None    | What is wrong with the value, under the hint. The control is invalid while there is one; an empty string is no error      |
| `id`          | `string`  | Unique  | The control's id; a unique one is generated when it is not given                                                          |
| `describedBy` | `string`  | None    | The ids of other elements that describe the control, separated by spaces; read after the error and the hint               |
| `group`       | `boolean` | `false` | For what a `<label>` cannot name: a group of controls, such as radio buttons, or a control that is no native form element |

It emits no events.

| Slot      | Content                                                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | The control. The slot gives `control`, the attributes that link it to the label, the hint and the error: bind them to the control with `v-bind` |

`control` holds only what applies:

| Attribute          | When                     | Value                                                           |
| ------------------ | ------------------------ | --------------------------------------------------------------- |
| `id`               | Always                   | The `id` prop, or the generated id                              |
| `aria-describedby` | Something describes it   | The ids of the error, the hint and `describedBy`, in that order |
| `aria-invalid`     | There is an error        | `true`                                                          |
| `aria-labelledby`  | With `group` and `label` | The id of the label                                             |

### Building a control on it

A control that comes with Nuxt Core has a `<FormField>` as its root and passes its own `label`, `hint`, `error` and `id` props on to it:

```vue
<template>
  <FormField
    :id="props.id"
    class="nc-example"
    :class="attrs.class"
    :style="attrs.style as StyleValue"
    :label="props.label"
    :hint="props.hint"
    :error="props.error"
    :described-by="describedBy"
  >
    <template #default="{ control }">
      <input
        v-bind="{ ...controlAttrs, ...control }"
        v-model="model"
        class="nc-example__control"
        :name="props.name"
      />
    </template>
  </FormField>
</template>

<script setup lang="ts">
import type { StyleValue } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  name: string
  label: string
  hint?: string
  error?: string
  id?: string
}>()

const model = defineModel<string>({ default: '' })

const attrs = useAttrs()
const controlAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const describedBy = computed(
  () => attrs['aria-describedby'] as string | undefined,
)
</script>
```

- **Attributes:** `class` and `style` go to the root, everything else to the control. Bind `control` after the site's attributes: it already holds the site's `aria-describedby`, and leaves the site's `aria-invalid` alone while there is no error.
- **Own descriptions:** a control that describes itself adds the id to `describedBy`, after the site's, as [`<FormInput>`](#forminput) does with its email suggestion. When it needs the control's id outside the slot, it calls `useId()` itself and passes the result as `id`.
- **A label beside the control**, as in a switch or a checkbox: do not pass `label`, and render the label in the slot. A `<label>` there needs `:for="control.id"`.
- **A group**, such as radio buttons: pass `group`, bind `control` to the element with the role, `<div role="radiogroup">`, and give each choice its own id and label.
- **Styles:** `.nc-field` already styles the label, the hint, the error and the space between them. A control's stylesheet only styles the control, with its `[aria-invalid='true']` state.

**Hooks:** the root `<div>` has the class `nc-field`; its parts are `nc-field__label`, the `<label>` (a `<span>` with `group`), `nc-field__hint` and `nc-field__error`. The error is always in the page and empty without an error, so style its spacing with `:not(:empty)`, and never hide it with `display: none`: screen readers would miss the first message. The invalid state is the control's own `[aria-invalid="true"]`.

**Accessibility:** the `<label>` is linked to the control by its id, and names it for screen readers. A click on it does not focus the control: only a click on the control itself does. The error and the hint are the control's description, so screen readers read them when it gets focus, the error first. The error is also a polite live region: it is read out as soon as it appears or changes, without moving the focus. It is read without the name of the field, so write a message that stands on its own: "Enter your email address", not "Required". The message is text, never only a colour. An error does not stop the form from being sent. [`useFormValidation()`](composables.md#useformvalidation) fills the errors of a whole form from the browser's own checks.

## FormInput

A single-line text field with its label. For several lines, use [`<FormTextarea>`](#formtextarea).

```vue
<FormInput
  v-model="email"
  type="email"
  name="email"
  label="Email"
  hint="Only to send your invoice"
  :error="emailError"
  autocomplete="email"
  required
/>

<!-- A postcode, a quantity, a card number: digits only -->
<FormInput v-model="postcode" type="number" name="postcode" label="Postcode" />

<!-- github.com is saved as https://github.com -->
<FormInput v-model="website" type="url" name="website" label="Website" />

<!-- A country picker on the visitor's country: 0470 12 34 56 in Belgium is saved as +32470123456 -->
<FormInput
  v-model="phone"
  type="tel"
  name="phone"
  label="Phone"
  autocomplete="tel"
/>

<!-- Sign up: the browser blocks the form until both match -->
<FormInput
  v-model="password"
  type="password"
  name="password"
  label="Password"
  autocomplete="new-password"
/>
<FormInput
  v-model="confirmation"
  type="confirm-password"
  name="password-confirmation"
  label="Confirm the password"
  :match="password"
/>
```

| Prop                  | Type                                                                                                                        | Default                                                                                           | Description                                                                                                                                               |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                | `string`                                                                                                                    | Required                                                                                          | The key of its value when the form is submitted                                                                                                           |
| `label`               | `string`                                                                                                                    | Required                                                                                          | The visible label, and the accessible name                                                                                                                |
| `hint`                | `string`                                                                                                                    | None                                                                                              | Help that is always shown under the field, such as the expected format; read with the field                                                               |
| `error`               | `string`                                                                                                                    | None                                                                                              | What is wrong with the value, under the field: marks the input as invalid, and is read out as soon as it appears                                          |
| `type`                | `'text' \| 'email' \| 'password' \| 'confirm-password' \| 'search' \| 'url' \| 'tel' \| 'number'`                           | `'text'`                                                                                          | The kind of text: it picks the mobile keyboard and the browser's checks                                                                                   |
| `modelValue`          | `string`                                                                                                                    | `''`                                                                                              | The value; bound with `v-model`                                                                                                                           |
| `id`                  | `string`                                                                                                                    | Unique                                                                                            | The input's id; a unique one is generated when it is not given                                                                                            |
| `minlength`           | `number`                                                                                                                    | None                                                                                              | The fewest characters it accepts, once the visitor has typed                                                                                              |
| `maxlength`           | `number`                                                                                                                    | None                                                                                              | The most characters it accepts; typing stops there                                                                                                        |
| `pattern`             | `string`                                                                                                                    | None                                                                                              | A regular expression the whole value must match                                                                                                           |
| `placeholder`         | `string`                                                                                                                    | None; `'https://'` for `url`                                                                      | An example of the expected value; never a replacement for the label                                                                                       |
| `readonly`            | `boolean`                                                                                                                   | `false`                                                                                           | Shown and submitted, but not editable                                                                                                                     |
| `autocomplete`        | `string`, one of the [autofill values](https://developer.mozilla.org/docs/Web/HTML/Reference/Attributes/autocomplete#value) | `'current-password'` for `password`, `'new-password'` for `confirm-password`, `'on'` for the rest | What the field asks for, so browsers can fill it in: `name`, `email`, `tel`, `postal-code`, `current-password`, `new-password`, `one-time-code`, or `off` |
| `match`               | `string`                                                                                                                    | None                                                                                              | `confirm-password`: the password it must equal                                                                                                            |
| `mismatchMessage`     | `string`                                                                                                                    | `'The passwords do not match'`                                                                    | `confirm-password`: the message the browser shows while they differ; translate it for other languages                                                     |
| `invalidUrlMessage`   | `string`                                                                                                                    | `'Enter a website address, such as https://example.com'`                                          | `url`: the message the browser shows for a value that is not a website; translate it for other languages                                                  |
| `invalidPhoneMessage` | `string`                                                                                                                    | `'Enter a valid phone number'`                                                                    | `tel`: the message the browser shows for a number too short or too long; translate it for other languages                                                 |
| `defaultCountry`      | `string`                                                                                                                    | The visitor's country                                                                             | `tel`: the country it opens on, as an ISO 3166-1 code, whatever the visitor's country                                                                     |
| `countries`           | `string[]`                                                                                                                  | All                                                                                               | `tel`: the countries offered, as ISO 3166-1 codes, such as `['BE', 'NL', 'FR', 'LU', 'DE']`; the first is the fallback                                    |
| `countryLabel`        | `string`                                                                                                                    | `'Country code'`                                                                                  | `tel`: the accessible name of the country button and list; translate it for other languages                                                               |
| `searchCountryLabel`  | `string`                                                                                                                    | `'Search a country'`                                                                              | `tel`: the placeholder and accessible name of the country search; translate it for other languages                                                        |
| `noCountryLabel`      | `string`                                                                                                                    | `'No country found'`                                                                              | `tel`: what the list says when the search matches no country; translate it for other languages                                                            |
| `locale`              | `string`                                                                                                                    | `'en'`                                                                                            | `tel`: the language of the country names, as a BCP 47 tag such as `'fr'` or `'nl-BE'`                                                                     |
| `showPasswordLabel`   | `string`                                                                                                                    | `'Show password'`                                                                                 | `password` and `confirm-password`: the accessible name of the show/hide button; translate it for other languages                                          |
| `variant`             | `'default' \| 'floating'`                                                                                                   | `'default'`                                                                                       | `floating`: the label rests inside the empty field, and moves above it on focus or once filled                                                            |
| `focusStyle`          | `'ring' \| 'border'`                                                                                                        | `'border'`                                                                                        | `border`: keyboard focus thickens the field's own border; `ring`: the global focus ring is drawn around the field                                         |
| `tooShortMessage`     | `string`                                                                                                                    | `'Enter at least {length} characters'`                                                            | Shown for a value the field tidied to below `minlength`; `{length}` is the limit                                                                          |
| `tooLongMessage`      | `string`                                                                                                                    | `'Enter at most {length} characters'`                                                             | The same for `maxlength`                                                                                                                                  |
| `suggestDomains`      | `boolean`                                                                                                                   | `true`                                                                                            | `email`: suggests a common domain after what is typed, in grey; Tab fills it in                                                                           |
| `suggestDomainsLabel` | `string`                                                                                                                    | `'Suggests an email domain as you type; Tab fills it in'`                                         | `email`: the description screen readers read for the suggestion; translate it for other languages                                                         |

Some types do more than the native ones:

- **`number`** takes digits only, for whole numbers such as a postcode, a quantity or a card number. It renders a text field with a numeric keyboard (`inputmode="numeric"`), not `type="number"`: no spinner, the scroll wheel cannot change it, and leading zeros stay. A typed character that is not a digit is refused; a paste or autofill keeps only its digits. For decimals or negative numbers, use `text` with a `pattern`.
- **`email`** suggests the rest of the address while the visitor types, in grey after their text, and shows `name@gmail.com` as its placeholder. Before the `@`, it suggests `@gmail.com`; after it, the first of `gmail.com`, `outlook.com`, `hotmail.com`, `yahoo.com` and `icloud.com` that starts with what follows the `@`, so `ada@ou` suggests `ada@outlook.com`. Once the domain matches none of them, nothing is suggested. While a suggestion shows, a small Tab key at the end of the field says that Tab fills it in, and moves on to the next field, as Tab always does; Shift+Tab, a click elsewhere or Enter keep only what was typed, so an address on another domain is never changed by accident. The suggestion shows only while the field has focus, never in a read-only one. `:suggest-domains="false"` turns it off, with the placeholder, the Tab key and the description.
- **`url`** is for a website. It shows `https://` as its placeholder. When the visitor leaves the field or presses Enter, a value without a scheme gets `https://` in front: `github.com` becomes `https://github.com`, before the browser checks it. A value with a scheme stays as it is. The browser then blocks the form and shows `invalidUrlMessage` unless the value is an `http` or `https` address on a domain with a top-level domain: `example`, `localhost`, an IP address, `ftp:`, `mailto:` and `javascript:` are refused, and so is a user name before the host (`https://bank.com@evil.com`), a common way to hide where a link goes. An empty field is left to `required`.
- **`tel`** puts a country picker before the number, with each country's flag and calling code. It opens on `defaultCountry` when given; otherwise on the visitor's country, from [`useVisitorCountry()`](composables.md#usevisitorcountry); otherwise on the first of `countries`, or the United States in the full list. A country found, or a `defaultCountry` or `countries` given, after the page has loaded replaces the first one only while the visitor has not typed or picked. The visitor types the number as they know it, `0470 12 34 56`, and `v-model` gets the whole international number ([E.164](https://en.wikipedia.org/wiki/E.164)): `+32470123456`, without the prefix dialled inside the country: the leading 0, or the 1 of North America, the 8 of Russia and the 06 of Hungary (a 0 that is part of the number stays, as in Italy, Côte d'Ivoire, Benin or Congo).

  A number typed with its calling code, `+33 6 12 34 56 78` or `0033…`, stays as typed, and `v-model` already gets the right number. The flag does not move while the visitor types: when they leave the field or press Enter, the number picks its country, and the field keeps what follows the code. Calling codes are prefix-free: `+25` is no country, and `+255` is Tanzania. Some countries share a code: the area code tells them apart where it can, so `+1 876` is Jamaica while `+1 212` is the United States, and the picked country, then the visitor's, wins among the others (Canada stays Canada at `+1 416`). The area code is part of the number, and a number of the North American plan (+1) has 10 digits. A value set through `v-model` shows in its country too; one without a calling code, such as a stored `0470 12 34 56`, is read as a number of the country shown, and `v-model` gets it back whole once the page is ready. The form sends the international number under `name`. The browser blocks the form and shows `invalidPhoneMessage` while the calling code matches no country, or the number has fewer than 4 digits after it, or more than 15 in all. The flags are emoji. Windows has none and shows the two letters of the country (BE) instead, so the design layer ships a font that holds only the flags, [Twemoji](https://github.com/twitter/twemoji) art under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), downloaded (78 kB) only once a flag is on screen; with the primitives alone, load your own.

- **`confirm-password`** is a password field for the second entry of a new password. While its value differs from `match`, the browser blocks the form and shows `mismatchMessage`. An empty field is left to `required`.
- **`password`** and **`confirm-password`** have a button at the end of the field that shows the password as text, and hides it again. The password is hidden again when its form is sent, so the browser never saves it as plain text. The button is disabled with the input.

`minlength` and `maxlength` work on every type. A browser only checks them on what the visitor typed, so when the component changes a value, such as by trimming its outer spaces, it checks the lengths itself and shows `tooShortMessage` or `tooLongMessage`; [`<FormTextarea>`](#formtextarea) does the same.

Every type but the passwords cleans what the visitor types, pastes or fills in, as it comes, with [`useSanitize()`](composables.md#usesanitize): control characters and the invisible characters used to hide or reverse text (zero-width spaces, bidirectional overrides, hidden tag text) are removed; emoji keep theirs. `email` and `url` also lose every space, `number` keeps its digits, and `tel` its digits, the spaces between them and a `+` at the start. When the visitor leaves the field or presses Enter, `text`, `search`, `email` and `url` lose their outer spaces and take the canonical Unicode form (NFC), so `é` is stored the same whichever way it was typed. A password is never changed: it must stay exactly what the visitor chose, so it is not capitalised, corrected or spell checked either while it is shown. This keeps the value clean, but it does not make it safe: the server checks and escapes every value it receives, since a request does not have to come from this form.

`variant="floating"` is an alternative style; the default stays as it is. While the field is empty and has no focus, the label rests inside it, in the muted colour, where the placeholder would be; on focus or once filled, it moves to its usual place above the field. The space above is kept either way, so nothing around it moves. The placeholder shows only once the label has moved. Keep these labels short: they stay on one line, cut with an ellipsis. A field the browser fills in when the page loads raises its label too, where `:has()` is supported (Firefox from 121). In `tel`, the resting label sits after the country picker, where the number goes.

```vue
<FormInput
  v-model="email"
  variant="floating"
  type="email"
  name="email"
  label="Email"
  autocomplete="email"
/>
```

By default (`focus-style="border"`), keyboard focus does not draw the [focus ring](styling.md#borders-and-focus-ring) around the field with a gap: the field's own border grows to `--focus-ring-width` and takes `--focus-ring-color`, inside the field, so nothing around it moves. An invalid field keeps its danger colour, and in `tel` the country picker's border shows the focus of its button, and the country search thickens its own. It works with either `variant`. In forced colours, which drop the thicker border, the outline comes back in the system colour. `focus-style="ring"` draws the global ring instead, like every other focusable element.

```vue
<FormInput v-model="email" focus-style="ring" name="email" label="Email" />
```

| Event               | Payload  | When                                                                                               |
| ------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| `update:modelValue` | `string` | The visitor types, `url` adds `https://`, `tel` changes country, or the value is cleaned on change |

| Slot   | Content                                                                                     |
| ------ | ------------------------------------------------------------------------------------------- |
| `icon` | A decorative icon at the start of the field. `search` shows a magnifier unless you pass one |

```vue
<!-- Your own icon, here from @nuxt/icon -->
<FormInput type="search" name="q" label="Search">
  <template #icon><Icon name="ph:magnifying-glass" /></template>
</FormInput>
```

Other attributes, such as `required`, `disabled`, `aria-invalid` and `aria-describedby`, fall through to the `<input>`; `class` and `style` stay on the root, for the site's layout.

**Hooks:** the root is a [`FormField`](#formfield), whose label, hint and error it uses, with the class `nc-input` as well, `data-variant` (`default`, `floating`), `data-focus-style` (`ring`, `border`), `data-filled` while it has a value, `data-icon` while it shows an icon and, in `tel`, `data-country` with the picked country's code (`BE`), and `data-name` on its `<input>`, with the name its hidden input sends the number under; its parts are `nc-input__field` (around the icon, the country picker and the input), `nc-input__icon`, a [`BaseIcon`](#baseicon), `nc-input__country`, the country picker of `tel`, with `data-open` while its list is open: `nc-input__country-button`, with `aria-expanded`, holds `nc-input__country-flag`, `nc-input__country-dial` (the calling code) and `nc-input__country-chevron`, a [`BaseIcon`](#baseicon); `nc-input__country-list`, the open list, holds `nc-input__country-search`, the search field, `nc-input__country-options`, the `<ul role="listbox">`, whose `nc-input__country-option` items have `aria-selected` (`true` on the picked country) and `data-active` (the one the arrows are on), each with a flag, `nc-input__country-name` and a dial, and `nc-input__country-empty`, the status that says when nothing matches (empty otherwise); `nc-input__suggestion`, the grey suggestion of `email`, over the input, whose `nc-input__suggestion-typed` holds the typed part, hidden, to push the suggestion after it; `nc-input__hint`, the `<kbd>` Tab key shown with it, while the root has `data-suggesting`; `nc-input__control`, the `<input>`, and `nc-input__toggle`, the show/hide `<button>` of a password, with `aria-pressed` (`true` while the password shows). Its states are the input's own: `:disabled`, `[readonly]` and `[aria-invalid="true"]`. A read-only input focused by a click or a tap also has `data-pointer-focus`, until it loses focus: browsers match `:focus-visible` on any focus of a text field, so this is how to keep its focus ring for keyboard users only.

**Accessibility:** a native `<input>` with a `<label>` linked by its id, so screen readers read the label as its name. A click on the label does not focus the input, whatever its type: only a click on the input itself does. Each input gets its own id from `useId()`, the same on the server and in the browser. A placeholder disappears as soon as the visitor types, so it never holds the label or an instruction. Pass the message of an invalid value as `error`: it marks the input with `aria-invalid`, is read out as it appears, and is read again with the input, as [`FormField`](#formfield) explains. A site that shows its message elsewhere sets `aria-invalid="true"` and links the message with `aria-describedby` instead; the red border alone tells nothing to someone who cannot see it. A field about the visitor (their name, email, phone, address) needs its exact `autocomplete` value, not the default `on`: browsers then fill it in, and [WCAG 1.3.5](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html) asks for it. `password` defaults to `current-password`, to sign in; on a sign-up form, pass `new-password` to it, as `confirm-password` already has, so password managers suggest a new password instead of the saved one. The grey suggestion and the Tab key of `email` are hidden from screen readers. Instead, the input has `aria-autocomplete="inline"`, the ARIA way to say that it completes what is typed, and a description, `suggestDomainsLabel`, linked by `aria-describedby` after the error, the hint and any description of the site's own: screen readers read "Suggests an email domain as you type; Tab fills it in" when the field gets focus. The icon is decorative and hidden from screen readers: the label names the field. The show/hide button is a toggle button, after the input in the tab order: screen readers announce it as "Show password, toggle button", pressed or not, and Space or Enter switches it. The country picker of `tel` follows the [combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) of the ARIA practices. It is a button before the input in the tab order, named like "Country code: Belgium (+32)"; Enter, Space or the arrow keys open its list and move the focus to the search field. The search filters by name (accents ignored), ISO code or calling code, best matches first; the arrows, Page Up and Page Down move through the countries while the focus stays in the search, which names the current one through `aria-activedescendant`; Enter picks it and moves the focus to the number, and Escape closes the list and goes back to the button. Tab or a click elsewhere closes it too. When nothing matches, a status tells screen readers. A read-only or disabled `tel` disables its picker too.

**The design system's fields** are `--control-height` tall, sunk into the page with `--shadow-well`, under a semibold label. A required control's label gets a star in the accent colour, where `:has()` is supported (Firefox from 121); screen readers hear "required" from the control instead. Say which fields are optional in their label or hint if the form needs it.

## FormCheckbox

A yes-or-no choice that is sent with a form, such as accepting terms, or one choice among several that can all be selected. For a setting that applies at once, use [`<FormSwitch>`](#formswitch).

```vue
<FormCheckbox
  v-model="newsletter"
  name="newsletter"
  label="Email me the news"
/>

<FormCheckbox v-model="accepted" name="terms" required :error="termsError">
  I accept the <BaseLink to="/terms">terms</BaseLink>
</FormCheckbox>

<!-- "Select all", partly checked while only some are: a click then clears them -->
<FormCheckbox
  :model-value="allSelected"
  :indeterminate="someSelected && !allSelected"
  :label="someSelected ? 'Unselect all' : 'All toppings'"
  @update:model-value="toggleAll"
/>
```

| Prop            | Type      | Default | Description                                                                               |
| --------------- | --------- | ------- | ----------------------------------------------------------------------------------------- |
| `modelValue`    | `boolean` | `false` | Whether it is checked; bound with `v-model`                                               |
| `indeterminate` | `boolean` | `false` | Shows it as partly checked, whatever `modelValue` is, for as long as it is `true`         |
| `label`         | `string`  | None    | The visible label, and the accessible name                                                |
| `hint`          | `string`  | None    | Help that is always shown under the checkbox; read with it                                |
| `error`         | `string`  | None    | What is wrong, such as terms not accepted: marks the checkbox as invalid, and is read out |
| `id`            | `string`  | Unique  | The input's id; a unique one is generated when it is not given                            |

| Event                  | Payload   | When                                                                              |
| ---------------------- | --------- | --------------------------------------------------------------------------------- |
| `update:modelValue`    | `boolean` | The user checks or unchecks it                                                    |
| `update:indeterminate` | `false`   | The user checks or unchecks it; with `v-model:indeterminate`, it leaves the state |

| Slot      | Content                                                       |
| --------- | ------------------------------------------------------------- |
| `default` | The label, instead of the `label` prop, such as to link in it |

Other attributes, such as `name`, `value`, `required`, `disabled` and `aria-label`, fall through to the `<input>`; `class` and `style` stay on the root, for the site's layout. As with any native checkbox, a form sends it only while it is checked, as `value`, or `on` without one. The browser cannot render the indeterminate state on the server: it appears when the page hydrates.

**Hooks:** the root is a [`FormField`](#formfield), `nc-field`, with the class `nc-checkbox`; its hint and error are the field's. Its parts are `nc-checkbox__choice`, the row of the box and its label, `nc-checkbox__control`, the `<input>`, and `nc-checkbox__label`. The states are the input's own: `:checked`, `:indeterminate`, `:disabled` and, with an error, `[aria-invalid="true"]`. An indeterminate box can also match `:checked`, so style `:indeterminate` after it.

**Accessibility:** a native `<input type="checkbox">`, following the [checkbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/): Tab focuses it, Space toggles it, and screen readers announce it as checked, not checked or partly checked. A click on the label toggles it too. Without a `label` or a slot, give it an `aria-label`. A link in the label is part of the accessible name, and a click on it follows the link without toggling the box. Several checkboxes on one topic go in a `<fieldset>` with a `<legend>` that names them.

## FormSelect

One choice from a list, in a native `<select>` with its label: phones open their own picker, and the keyboard and screen readers work as they do everywhere else.

```vue
<FormSelect
  v-model="subject"
  name="subject"
  label="Subject"
  placeholder="Choose a subject"
  :options="[
    { value: 'quote', label: 'A quote' },
    { value: 'support', label: 'Help with a project' },
    { value: 'job', label: 'A job (no openings now)', disabled: true },
  ]"
  :error="subjectError"
  required
/>
```

| Prop          | Type                              | Default    | Description                                                                                                              |
| ------------- | --------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| `modelValue`  | The type of the values, or `null` | `''`       | The value of the choice; bound with `v-model`. `''`, `null` and `undefined` mean that nothing is chosen                  |
| `options`     | `{ value, label, disabled? }[]`   | Required   | The choices, in order. A `value` is a string, a number or a boolean; a `disabled` one is shown but cannot be chosen      |
| `placeholder` | `string`                          | None       | The text of an empty first choice, such as "Choose a subject"                                                            |
| `name`        | `string`                          | Required   | The name the choice is sent under in a form                                                                              |
| `label`       | `string`                          | Required   | The visible label, and the accessible name                                                                               |
| `hint`        | `string`                          | None       | Help that is always shown under the field, and read with it                                                              |
| `error`       | `string`                          | None       | What is wrong with the choice: marks the select as invalid, and is read out as soon as it appears                        |
| `id`          | `string`                          | Unique     | The select's id; a unique one is generated when it is not given                                                          |
| `focusStyle`  | `'ring' \| 'border'`              | `'border'` | `border`: keyboard focus thickens the field's own border; `ring`: the global focus ring, as on [`FormInput`](#forminput) |

| Event               | Payload                          | When                       |
| ------------------- | -------------------------------- | -------------------------- |
| `update:modelValue` | The value of the choice, or `''` | The visitor picks a choice |

It has no slots.

- **Nothing chosen:** the select never picks the first option by itself. While the value is none of the options, it shows the empty choice: the `placeholder`, or a blank one that goes away once something is chosen. The value itself is left alone, so options that load later find their choice.
- **`required`:** the browser blocks the form while the empty choice is selected. Without `required`, the `placeholder` stays in the list for the visitor to undo their choice; `v-model` then gets `''`. An option of your own with the value `''`, such as "No preference", counts as a choice: use it instead of a `placeholder`, not with one.
- **Values that are not strings:** `v-model` gets the option's value in its own type, so `{ value: 2, label: 'Two' }` gives the number `2`. A form that the browser sends itself carries text, as always. Values are compared as text, so `1` and `'1'` cannot be two options of one select.
- **One choice only:** `multiple` is not supported, nor are groups of options.
- **Beside floating labels:** there is no floating variant. A select always shows its label above the field, where the label of a filled [floating input](#forminput) is, so the two line up in one form.

Other attributes, such as `required`, `disabled`, `autocomplete` (`country`, for a country) and `aria-describedby`, fall through to the `<select>`; `class` and `style` stay on the root, for the site's layout.

**Hooks:** the root is a [`FormField`](#formfield), whose label, hint and error it uses, with the class `nc-select` as well, `data-focus-style` (`ring`, `border`) and `data-filled` while one of the options is chosen; its parts are `nc-select__field`, around the select, on which the design system draws the chevron, and `nc-select__control`, the `<select>`. Its states are the select's own: `:disabled` and `[aria-invalid="true"]`.

**Accessibility:** a native `<select>` with a `<label>` linked by its id, so screen readers read the label as its name. The browser provides the keyboard: the arrow keys and typing the first letters move through the choices, and Space opens the list. The hint and the error are its description, as [`FormField`](#formfield) explains. The empty choice is no label: it disappears with a choice, so the question belongs in `label`.

## FormTextarea

A text field of several lines with its label, such as the message of a contact form.

```vue
<FormTextarea
  v-model="message"
  name="message"
  label="Message"
  hint="A few lines are enough"
  :error="messageError"
  rows="5"
  required
  auto-resize
/>
```

| Prop              | Type                      | Default                                | Description                                                                                                         |
| ----------------- | ------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `modelValue`      | `string`                  | `''`                                   | The text; bound with `v-model`                                                                                      |
| `name`            | `string`                  | Required                               | The key of its value when the form is submitted                                                                     |
| `label`           | `string`                  | Required                               | The visible label, and the accessible name                                                                          |
| `hint`            | `string`                  | None                                   | Help that is always shown under the field; read with the field                                                      |
| `error`           | `string`                  | None                                   | What is wrong with the value, under the field: marks the textarea as invalid, and is read out as soon as it appears |
| `id`              | `string`                  | Unique                                 | The textarea's id; a unique one is generated when it is not given                                                   |
| `autoResize`      | `boolean`                 | `false`                                | The height follows the text                                                                                         |
| `resizable`       | `boolean`                 | `false`                                | The visitor can drag its corner to change its height                                                                |
| `variant`         | `'default' \| 'floating'` | `'default'`                            | `floating` rests the label inside the empty field, as on [`<FormInput>`](#forminput)                                |
| `focusStyle`      | `'ring' \| 'border'`      | `'border'`                             | How keyboard focus shows, as on [`<FormInput>`](#forminput)                                                         |
| `tooShortMessage` | `string`                  | `'Enter at least {length} characters'` | Shown for a value the field tidied to below `minlength`; `{length}` is the limit                                    |
| `tooLongMessage`  | `string`                  | `'Enter at most {length} characters'`  | The same for `maxlength`                                                                                            |

| Event               | Payload  | When                                                 |
| ------------------- | -------- | ---------------------------------------------------- |
| `update:modelValue` | `string` | The visitor types, or the value is cleaned on change |

It has no slots. Other attributes, such as `rows`, `placeholder`, `required`, `maxlength`, `disabled`, `readonly` and `autocomplete`, fall through to the `<textarea>`; `class` and `style` stay on the root, for the site's layout.

With `autoResize`, the field grows and shrinks as its text changes, whether the visitor types it or the site sets it, and when its width changes. It is never shorter than it would be without it (`rows`, or a `min-height`), and a `max-height` still applies: the field scrolls beyond it. It works without the design layer.

A textarea has no resize handle unless it is `resizable`, with or without the design layer, and the handle only changes its height. It cannot be dragged shorter than its `rows` or the text in it; when the text already scrolls, it cannot be dragged shorter than it was. With `autoResize` there is none either way: the field already follows its text.

As [`<FormInput>`](#forminput) does, it cleans what the visitor types, pastes or fills in with [`useSanitize()`](composables.md#usesanitize), keeping line breaks and tabs; on change, it also loses its outer spaces and takes the canonical Unicode form (NFC). The server still checks and escapes every value it receives.

**Hooks:** the root is a [`FormField`](#formfield), whose label, hint and error it uses, with the class `nc-textarea` as well, `data-variant` (`default`, `floating`), `data-focus-style` (`ring`, `border`), `data-filled` while it has a value and `data-auto-resize` with `autoResize`; its parts are `nc-textarea__field`, around the `<textarea>`, `nc-textarea__control`. Its states are the textarea's own: `:disabled`, `[readonly]` and `[aria-invalid="true"]`. A read-only textarea focused by a click or a tap also has `data-pointer-focus`, until it loses focus, as on [`<FormInput>`](#forminput).

**Accessibility:** a native `<textarea>` with a `<label>` linked by its id. Tab moves on to the next field rather than typing a tab, and Enter starts a new line. The hint and the error are its description, as [`FormField`](#formfield) explains.

## FormSwitch

An on/off control that applies at once, such as dark mode. For a choice submitted with a form, use a [`<FormCheckbox>`](#formcheckbox) instead.

```vue
<FormSwitch v-model="isDark">Dark mode</FormSwitch>

<FormSwitch v-model="alerts" hint="At most one a day" :error="alertsError">
  Email alerts
</FormSwitch>
```

| Prop         | Type      | Default | Description                                                                                                                 |
| ------------ | --------- | ------- | --------------------------------------------------------------------------------------------------------------------------- |
| `modelValue` | `boolean` | `false` | Whether it is on; bound with `v-model`                                                                                      |
| `hint`       | `string`  | None    | Help that is always shown under the switch; read with it                                                                    |
| `error`      | `string`  | None    | What is wrong, such as a change that could not be saved: marks the switch as invalid, and is read out as soon as it appears |
| `id`         | `string`  | Unique  | The button's id; a unique one is generated when it is not given                                                             |

| Event               | Payload   | When                        |
| ------------------- | --------- | --------------------------- |
| `update:modelValue` | `boolean` | The user turns it on or off |

| Slot      | Content                      |
| --------- | ---------------------------- |
| `default` | The visible label (optional) |

Other attributes, such as `disabled` and `aria-label`, fall through to the `<button>`; `class` and `style` stay on the root, for the site's layout.

**Hooks:** the root is a [`FormField`](#formfield), with the classes `nc-field` and `nc-switch-field`, whose hint and error it uses. In it, the `<button>` has the class `nc-switch`, `aria-checked` (`true`, `false`) and, with an error, `aria-invalid="true"`; its parts are `nc-switch__track`, `nc-switch__thumb` and `nc-switch__label`.

**Accessibility:** a `<button role="switch">`, so Tab focuses it, Space or Enter toggles it, and screen readers announce it as on or off. Its accessible name is the slot; without one, give it an `aria-label`. The hint and the error are its description, as [`FormField`](#formfield) explains. The track is hidden from assistive technology.

## FormRadioGroup

One choice among a few, all of them visible: a group of native radio buttons.

```vue
<FormRadioGroup
  v-model="contact"
  name="contact"
  label="Contact me by"
  :options="[
    { value: 'email', label: 'Email' },
    { value: 'phone', label: 'Phone' },
    { value: 'post', label: 'Post', disabled: true },
  ]"
  required
  :error="contactError"
/>
```

| Prop         | Type                                                     | Default  | Description                                                                                           |
| ------------ | -------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `modelValue` | `string`                                                 | `''`     | The value of the picked choice, empty while none is; bound with `v-model`                             |
| `options`    | `{ value: string; label: string; disabled?: boolean }[]` | Required | The choices, in the order they are shown; each `value` must be different                              |
| `name`       | `string`                                                 | Required | The name the form sends. It is what groups the radios, so two groups of one form need different names |
| `label`      | `string`                                                 | Required | The visible label of the group, and its accessible name                                               |
| `hint`       | `string`                                                 | None     | Help that is always shown under the choices                                                           |
| `error`      | `string`                                                 | None     | What is wrong: marks the group as invalid, and is read out as soon as it appears                      |
| `id`         | `string`                                                 | Unique   | The id of the element with `role="radiogroup"`; the radios' ids start with it                         |
| `required`   | `boolean`                                                | `false`  | A choice must be picked: the browser blocks the form until one is                                     |
| `disabled`   | `boolean`                                                | `false`  | Disables every choice; one choice is disabled by its own `disabled` in `options`                      |
| `form`       | `string`                                                 | None     | The id of the `<form>` the radios belong to, when they are outside it                                 |
| `variant`    | `'card' \| 'plain'`                                      | `'card'` | `card`: each choice in a box, side by side where there is room; `plain`: a list                       |

| Event               | Payload  | When                    |
| ------------------- | -------- | ----------------------- |
| `update:modelValue` | `string` | The user picks a choice |

It has no slots.

With the design system, a `card` is a bordered box that a click picks anywhere, with the picked one outlined in `--color-primary`. Use `variant="plain"` in a narrow column of many short choices.

**Attributes:** `class` and `style` go to the root, for the site's layout. Every other attribute and listener, such as `aria-describedby`, `data-*` or `@change`, goes to the `role="radiogroup"` element, where the `input` and `change` events of the radios bubble to. `required`, `disabled`, `form` and `name` are props because they belong to the radios.

**Hooks:** the root is a [`FormField`](#formfield), whose label, hint and error it uses, with the class `nc-radio-group` as well and `data-variant` (`card`, `plain`). In it, `nc-radio-group__options` is the `role="radiogroup"` element, with `aria-invalid="true"`, `aria-required="true"` and `aria-disabled="true"` when they apply. Each `nc-radio-group__option` holds `nc-radio-group__control`, the `<input type="radio">`, and `nc-radio-group__label`, its `<label>`. The states of a choice are the input's own: `:checked` and `:disabled`.

**Accessibility:** it follows the [radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/) of the ARIA practices with native radios, so the keyboard is the browser's: Tab moves into the group, on the picked choice, and out of it; the arrows move to the next or previous choice and pick it, going round at the ends and skipping disabled ones; Space picks the focused one. The group is a `role="radiogroup"` named by its visible label, in place of a `<fieldset>` and `<legend>`, as every [`FormField`](#formfield) group is. The hint and the error describe the group. A click on a choice's label picks it; a click on the group's label does nothing.

## Layouts

The primitives layer has two [layouts](https://nuxt.com/docs/guide/directory-structure/app/layouts), in `layers/primitives/app/layouts/`. A site uses them by rendering `<NuxtLayout>` in its `app.vue`. `default` wraps every page; a page picks `auth` with `definePageMeta({ layout: 'auth' })`. The design system's rules are in [Page layouts](styling.md#page-layouts).

```vue
<!-- app.vue -->
<template>
  <NuxtLayout sticky-header skip-link-label="Aller au contenu">
    <template #header>
      <BaseContainer>…logo and navigation…</BaseContainer>
    </template>

    <NuxtPage />

    <template #footer>
      <BaseContainer>…</BaseContainer>
    </template>
  </NuxtLayout>
</template>
```

| Layout    | For                                                                       |
| --------- | ------------------------------------------------------------------------- |
| `default` | Every page: a header, the page, and a footer at the bottom of short pages |
| `auth`    | Sign-in and sign-up pages: one narrow column, centred in the window       |

Both take the same props and slots, except `stickyHeader`, which only `default` has. `<NuxtLayout>` passes its attributes to the layout as props.

| Prop            | Type      | Default             | Description                                                |
| --------------- | --------- | ------------------- | ---------------------------------------------------------- |
| `skipLinkLabel` | `string`  | `'Skip to content'` | The skip link's text, for the site's language              |
| `stickyHeader`  | `boolean` | `false`             | Keeps the header at the top of the window (`default` only) |

| Slot      | Content                                              |
| --------- | ---------------------------------------------------- |
| `header`  | The site header, such as the logo and the navigation |
| `default` | The page                                             |
| `footer`  | The site footer                                      |

**Hooks:** the root `<div>` has the class `nc-layout`, with `nc-layout--auth` in the auth layout and `data-sticky-header` with `stickyHeader`. Its parts are `nc-layout__header`, `nc-layout__main` and `nc-layout__footer`, and the skip link has the class `nc-skip-link`.

**Accessibility:** the layout provides the page's landmarks, so the slots must not add their own. It renders the header slot in a `<header>` and the footer slot in a `<footer>`, which screen readers announce as the banner and the content information; each one only when its slot is used. The page goes in `<main id="content">`. A skip link to it comes first on the page: hidden until a keyboard user tabs to it, it lets them jump past the header straight to the content.

## Documenting a component

When a component moves from stub to ready, add a section with this structure, and change its status in the inventory:

````markdown
## BaseExample

One or two sentences: what it is for, and when to use something else instead.

```vue
<BaseExample variant="primary">Save</BaseExample>
```

| Prop      | Type                       | Default     | Description      |
| --------- | -------------------------- | ----------- | ---------------- |
| `variant` | `'primary' \| 'secondary'` | `'primary'` | The visual style |

| Event   | Payload      | When                  |
| ------- | ------------ | --------------------- |
| `click` | `MouseEvent` | The user activates it |

| Slot      | Content   |
| --------- | --------- |
| `default` | The label |

**Hooks:** the root class (`nc-example`), the class of each part (`nc-example__icon`), and each `data-*` attribute with its values (`data-variant`: `primary`, `secondary`).

**Accessibility:** the keyboard interaction, the accessible name, and any ARIA it sets.
````

Omit the props, events or slots table when the component has none, and say so in one line.
