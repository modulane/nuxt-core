<template>
  <div class="nc-field">
    <component
      :is="props.group ? 'span' : 'label'"
      v-if="props.label"
      :id="labelId"
      :for="props.group ? undefined : controlId"
      class="nc-field__label"
      @click="onLabelClick"
      >{{ props.label }}</component
    >
    <slot :control="control" />
    <div v-if="props.hint" :id="hintId" class="nc-field__hint">
      {{ props.hint }}
    </div>
    <!-- Always there, empty without an error: screen readers only announce what
    changes inside a live region that was already on the page -->
    <div
      :id="errorId"
      class="nc-field__error"
      aria-live="polite"
      aria-atomic="true"
    >
      {{ props.error }}
    </div>
  </div>
</template>

<script setup lang="ts">
// What the control needs to be linked to its label, hint and error: bind it to
// the control with v-bind. Only what applies is in it, so it never erases an
// attribute of the control's own.
interface FieldControl {
  id: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'aria-invalid'?: 'true'
}

const props = defineProps<{
  // The visible label, and the accessible name of the control. Leave it out for
  // a control that has its own, such as a switch.
  label?: string
  // Help that is always shown, such as the expected format
  hint?: string
  // What is wrong with the value: marks the control as invalid, and is read out
  // as soon as it appears
  error?: string
  // The control's id; a unique one by default
  id?: string
  // The ids of other elements that describe the control, separated by spaces
  describedBy?: string
  // For what a <label> cannot name: a group of controls, such as radio buttons,
  // or a control that is no native form element
  group?: boolean
}>()

defineSlots<{
  // The control, with `control` bound to it
  default?: (props: { control: FieldControl }) => unknown
}>()

// Called once in setup, so the id never changes and matches after hydration
const autoId = useId()
const controlId = computed(() => props.id ?? autoId)
const labelId = computed(() => `${controlId.value}-label`)
const hintId = computed(() => `${controlId.value}-hint`)
const errorId = computed(() => `${controlId.value}-error`)

const control = computed(() => {
  // In the order they are read: what is wrong comes first
  const describedBy = [
    props.error && errorId.value,
    props.hint && hintId.value,
    props.describedBy,
  ]
    .filter(Boolean)
    .join(' ')

  const attributes: FieldControl = { id: controlId.value }
  if (props.group && props.label) attributes['aria-labelledby'] = labelId.value
  if (describedBy) attributes['aria-describedby'] = describedBy
  if (props.error) attributes['aria-invalid'] = 'true'
  return attributes
})

// A click on the label does not focus the control: only the control itself does.
// The label still names it for screen readers.
const onLabelClick = (event: MouseEvent) => {
  event.preventDefault()
}
</script>
