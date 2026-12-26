<template>
  <FormField
    :id="props.id"
    class="nc-textarea"
    :class="attrs.class"
    :style="attrs.style as StyleValue"
    :label="props.label"
    :hint="props.hint"
    :error="props.error"
    :described-by="describedBy"
    :data-variant="props.variant"
    :data-focus-style="props.focusStyle"
    :data-filled="model !== '' || undefined"
    :data-auto-resize="props.autoResize || undefined"
  >
    <template #default="{ control: fieldAttrs }">
      <div class="nc-textarea__field">
        <textarea
          v-bind="{ ...controlAttrs, ...fieldAttrs }"
          ref="control"
          class="nc-textarea__control"
          :style="{ resize: canResize ? 'vertical' : 'none' }"
          :name="props.name"
          :value="model"
          :data-pointer-focus="pointerFocus || undefined"
          :data-rule="brokenLength"
          @input="onInput"
          @change="onChange"
          @pointerdown="onPointerDown"
          @blur="pointerFocus = false"
        />
      </div>
    </template>
  </FormField>
</template>

<script setup lang="ts">
import type { StyleValue } from 'vue'
import { lengthRule } from '#layers/nuxt-core-primitives/app/data/length-rule'

// Attributes such as rows, required, placeholder and aria-* go to the
// <textarea>; class and style stay on the root, for the site's layout
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    // The key of its value when the form is submitted
    name: string
    // The visible label, and the accessible name
    label: string
    // Help that is always shown under the field
    hint?: string
    // What is wrong with the value: marks the field as invalid, and is read out
    error?: string
    id?: string
    // Grows and shrinks with its text, never below its own height (rows)
    autoResize?: boolean
    // Lets the visitor drag its corner to change its height; no effect with
    // autoResize
    resizable?: boolean
    // The same prop, in its other spelling
    resizeable?: boolean
    // floating: the label rests inside the empty field, then moves above it
    variant?: 'default' | 'floating'
    // How keyboard focus shows: the field's own border, or the global ring
    focusStyle?: 'ring' | 'border'
    // The messages for a value that breaks minlength or maxlength once it has
    // been tidied up, which the browser does not check; {length} is the limit
    tooShortMessage?: string
    tooLongMessage?: string
  }>(),
  {
    hint: undefined,
    error: undefined,
    id: undefined,
    variant: 'default',
    focusStyle: 'border',
    tooShortMessage: 'Enter at least {length} characters',
    tooLongMessage: 'Enter at most {length} characters',
  },
)

// Set in script, so that it is the same without the design layer. Wider would
// break the layout around the field.
const canResize = computed(
  () => (props.resizable || props.resizeable) && !props.autoResize,
)

const model = defineModel<string>({ default: '' })
const control = useTemplateRef<HTMLTextAreaElement>('control')

const attrs = useAttrs()
const controlAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const describedBy = computed(
  () => attrs['aria-describedby'] as string | undefined,
)

// Sanitizing: useSanitize() says which characters are unsafe. Line breaks and
// tabs stay.
const { stripUnsafe, sanitize } = useSanitize()

// Cleans as the visitor types, pastes or fills in, and keeps the caret where it
// was
const onInput = (event: Event) => {
  const input = event.target as HTMLTextAreaElement
  const value = stripUnsafe(input.value, { multiline: true })

  if (value !== input.value) {
    const kept = stripUnsafe(input.value.slice(0, input.selectionStart), {
      multiline: true,
    })
    input.value = value
    tidied.value = value
    input.setSelectionRange(kept.length, kept.length)
  }

  model.value = value
  fit()
}

// On change rather than while typing, so it never gets in the way: the value
// loses its outer spaces and takes the canonical Unicode form
const onChange = (event: Event) => {
  const input = event.target as HTMLTextAreaElement
  const value = sanitize(input.value, { multiline: true })

  if (value !== input.value) {
    input.value = value
    tidied.value = value
    model.value = value
    fit()
  }
}

// What the field holds since the component last changed it, and the length rule
// it breaks, if any: the browser then blocks the form with its message
const tidied = ref<string>()
const brokenLength = computed(() =>
  lengthRule(model.value, tidied.value, attrs.minlength, attrs.maxlength),
)
watch(brokenLength, rule => {
  const [message, limit] =
    rule === 'tooShort'
      ? [props.tooShortMessage, attrs.minlength]
      : [props.tooLongMessage, attrs.maxlength]
  // Only while it applies, so a site's own custom validity is left alone
  control.value?.setCustomValidity(
    rule ? message.replace('{length}', String(limit)) : '',
  )
})

// The height that shows all of the text, and never less than the rows give. The
// textarea collapses to be measured, then gets its height back.
const contentHeight = (textarea: HTMLTextAreaElement) => {
  // Holds the field's height meanwhile, so the page does not scroll when the
  // field is at its end
  const field = textarea.parentElement!
  const { height } = textarea.style
  field.style.minHeight = `${field.offsetHeight}px`
  textarea.style.height = 'auto'

  // scrollHeight counts the padding, but not the borders
  const style = getComputedStyle(textarea)
  const extra =
    style.boxSizing === 'border-box'
      ? textarea.offsetHeight - textarea.clientHeight
      : -(parseFloat(style.paddingTop) + parseFloat(style.paddingBottom))
  const content = textarea.scrollHeight + (extra || 0)

  textarea.style.height = height
  field.style.minHeight = ''
  return content
}

// readonly: focused by a click or a tap rather than the keyboard. Browsers match
// :focus-visible on any focus of a text field, so CSS alone cannot keep the
// focus ring for keyboard users only.
const pointerFocus = ref(false)
const onPointerDown = (event: Event) => {
  pointerFocus.value = (event.target as HTMLTextAreaElement).readOnly
  // The press may be on the resize handle, and measure the new height once it
  // is let go. Measuring during the press would cancel the browser's drag.
  if (canResize.value) {
    window.addEventListener('pointerup', fit, { once: true })
  }
}

// autoResize: sets the height to the height of the text. In script rather than
// with `field-sizing: content`, which not every supported browser has, and so
// that it works without the design layer. A max-height still applies: the field
// scrolls beyond it.
// resizable: the handle could drag the textarea down to a sliver, so the text
// is its minimum height, or the height it has when the text already scrolls.
const fit = () => {
  const textarea = control.value
  if (!textarea || (!props.autoResize && !canResize.value)) return
  // Not on screen, so there is nothing to measure yet
  if (!textarea.scrollHeight) return

  if (props.autoResize) {
    textarea.style.height = `${contentHeight(textarea)}px`
    return
  }

  // Read with the earlier minimum still on: the handle can leave a smaller
  // height behind it
  const shown = textarea.offsetHeight
  textarea.style.minHeight = ''
  textarea.style.minHeight = `${Math.min(contentHeight(textarea), shown)}px`
}

// A value set by the site, and props that change the height
watch([model, () => attrs.rows, () => props.variant], fit, { flush: 'post' })

watch(
  [() => props.autoResize, canResize],
  () => {
    // A height or a minimum set before would hold the field back
    control.value?.style.removeProperty('height')
    control.value?.style.removeProperty('min-height')
    fit()
  },
  { flush: 'post' },
)

// A new width wraps the text differently: the window resizes, or the field
// appears, in a tab or a dialog
let observer: ResizeObserver | undefined
let width: number | undefined

onMounted(() => {
  fit()
  // A web font that arrives late changes where lines wrap
  document.fonts?.ready.then(fit)

  if (typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver(([entry]) => {
    if (entry!.contentRect.width === width) return
    width = entry!.contentRect.width
    // In the next frame: resizing inside the callback would notify it again
    requestAnimationFrame(fit)
  })
  observer.observe(control.value!)
})

onBeforeUnmount(() => observer?.disconnect())
</script>
