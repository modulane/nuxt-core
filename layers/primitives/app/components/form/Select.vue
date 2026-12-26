<template>
  <FormField
    :id="props.id"
    class="nc-select"
    :class="attrs.class"
    :style="attrs.style as StyleValue"
    :label="props.label"
    :hint="props.hint"
    :error="props.error"
    :described-by="describedBy"
    :data-focus-style="props.focusStyle"
    :data-filled="isFilled || undefined"
  >
    <template #default="{ control }">
      <div class="nc-select__field">
        <select
          v-bind="{ ...controlAttrs, ...control }"
          v-model="selected"
          class="nc-select__control"
          :name="props.name"
        >
          <!-- Without it, a value that is none of the options would show the
          first one until the page is hydrated, then nothing -->
          <option v-if="props.placeholder || !isFilled" value="">
            {{ props.placeholder }}
          </option>
          <option
            v-for="option in props.options"
            :key="String(option.value)"
            :value="option.value"
            :disabled="option.disabled"
          >
            {{ option.label }}
          </option>
        </select>
      </div>
    </template>
  </FormField>
</template>

<script setup lang="ts" generic="T extends string | number | boolean">
import type { StyleValue } from 'vue'

interface SelectOption {
  // What v-model gets, in its own type; a form sends it as text
  value: T
  // What the visitor reads
  label: string
  // Shown, but cannot be chosen
  disabled?: boolean
}

// Attributes such as required, disabled, autocomplete and aria-* go to the
// <select>; class and style stay on the root, for the site's layout
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    // The choices, in the order they are shown
    options: readonly SelectOption[]
    // The text of an empty first choice, such as "Choose a subject". `required`
    // refuses it; without `required`, it lets the visitor undo their choice.
    placeholder?: string
    // border: keyboard focus thickens the field's own border; ring: the global
    // focus ring is drawn around it
    focusStyle?: 'ring' | 'border'
    id?: string
    name: string
    // The visible label, and the accessible name
    label: string
    // Help that is always shown under the field
    hint?: string
    // What is wrong with the choice: marks the select as invalid, and is read
    // out as soon as it appears
    error?: string
  }>(),
  {
    placeholder: undefined,
    focusStyle: 'border',
    id: undefined,
    hint: undefined,
    error: undefined,
  },
)

// Empty while nothing is chosen; the empty choice always gives ''
const model = defineModel<T | '' | null>({ default: '' })

// Compared as text, as v-model does on a <select>
const isFilled = computed(() =>
  props.options.some(
    option => String(option.value) === String(model.value ?? ''),
  ),
)

// A value that is none of the options shows the empty choice, and stays in the
// model: the options may still be loading
const selected = computed({
  // null would match no option, not even one whose value is ''
  get: () => (isFilled.value ? (model.value ?? '') : ''),
  set: value => {
    model.value = value
  },
})

const attrs = useAttrs()
const controlAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const describedBy = computed(
  () => attrs['aria-describedby'] as string | undefined,
)
</script>
