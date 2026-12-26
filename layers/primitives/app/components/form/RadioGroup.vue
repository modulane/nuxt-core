<template>
  <FormField
    :id="props.id"
    class="nc-radio-group"
    :class="attrs.class"
    :style="attrs.style as StyleValue"
    :label="props.label"
    :hint="props.hint"
    :error="props.error"
    :described-by="describedBy"
    :data-variant="props.variant"
    group
  >
    <template #default="{ control }">
      <div
        v-bind="{ ...groupAttrs, ...control }"
        class="nc-radio-group__options"
        role="radiogroup"
        :aria-required="props.required || undefined"
        :aria-disabled="props.disabled || undefined"
      >
        <div
          v-for="(option, index) in props.options"
          :key="option.value"
          class="nc-radio-group__option"
        >
          <input
            :id="`${control.id}-option-${index}`"
            v-model="model"
            type="radio"
            class="nc-radio-group__control"
            :name="props.name"
            :value="option.value"
            :form="props.form"
            :required="props.required"
            :disabled="props.disabled || option.disabled"
          />
          <label
            class="nc-radio-group__label"
            :for="`${control.id}-option-${index}`"
            >{{ option.label }}</label
          >
        </div>
      </div>
    </template>
  </FormField>
</template>

<script setup lang="ts">
import type { StyleValue } from 'vue'

// Native radios sharing a name: the browser handles the arrow keys, the single
// tab stop and `required`. Other attributes go to the radiogroup, where the
// events of the radios bubble to; class and style stay on the root.
defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    // The choices, in the order they are shown
    options: { value: string; label: string; disabled?: boolean }[]
    // Shared by the radios: what groups them, and the name the form sends
    name: string
    // The visible label of the group, and its accessible name
    label: string
    // Help that is always shown under the choices
    hint?: string
    // What is wrong: marks the group as invalid, and is read out
    error?: string
    // The id of the radiogroup element
    id?: string
    // These three belong to the radios themselves, so they are not left to fall
    // through to the radiogroup
    required?: boolean
    disabled?: boolean
    form?: string
    // card: each choice in a box, side by side where there is room; plain: a
    // list
    variant?: 'card' | 'plain'
  }>(),
  {
    hint: undefined,
    error: undefined,
    id: undefined,
    form: undefined,
    variant: 'card',
  },
)

// The value of the picked choice; empty while none is
const model = defineModel<string>({ default: '' })

const attrs = useAttrs()
const groupAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const describedBy = computed(
  () => attrs['aria-describedby'] as string | undefined,
)
</script>
