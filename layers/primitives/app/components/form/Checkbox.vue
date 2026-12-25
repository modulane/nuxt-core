<template>
  <FormField
    :id="props.id"
    class="nc-checkbox"
    :class="attrs.class"
    :style="attrs.style as StyleValue"
    :hint="props.hint"
    :error="props.error"
    :described-by="describedBy"
  >
    <template #default="{ control }">
      <!-- The label is beside the box, so it is not the field's -->
      <div class="nc-checkbox__choice">
        <input
          v-bind="{ ...controlAttrs, ...control }"
          ref="input"
          v-model="model"
          type="checkbox"
          class="nc-checkbox__control"
          :indeterminate.prop="props.indeterminate"
          @change="onChange"
        />
        <label
          v-if="$slots.default || props.label"
          class="nc-checkbox__label"
          :for="control.id"
          ><slot>{{ props.label }}</slot></label
        >
      </div>
    </template>
  </FormField>
</template>

<script setup lang="ts">
import type { StyleValue } from 'vue'

// Attributes such as name, required and disabled go to the <input>; class and
// style stay on the root, for the site's layout
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  // The visible label, and the accessible name. The default slot replaces it,
  // for a label with a link in it
  label?: string
  // Help that is always shown under the checkbox
  hint?: string
  // What is wrong: marks the checkbox as invalid, and is read out
  error?: string
  id?: string
  // Shown as partly checked, such as "select all" with only some items selected.
  // It lasts as long as it is true, whatever the user clicks
  indeterminate?: boolean
}>()

const emit = defineEmits<{
  // Always false: the user has checked or unchecked the box
  'update:indeterminate': [value: boolean]
}>()

defineSlots<{
  default?: () => unknown
}>()

const model = defineModel<boolean>({ default: false })

const input = useTemplateRef('input')

// A click makes the browser tick the box and drop the indeterminate state on
// its own: put back what the parent says once it has had the chance to change
// it. A parent that keeps the value, such as one that clears a partly selected
// list, would otherwise leave the box ticked
const onChange = async () => {
  emit('update:indeterminate', false)
  await nextTick()
  if (!input.value) return
  input.value.checked = model.value
  input.value.indeterminate = props.indeterminate
}

const attrs = useAttrs()
const controlAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const describedBy = computed(
  () => attrs['aria-describedby'] as string | undefined,
)
</script>
