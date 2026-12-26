<template>
  <FormField
    :id="props.id"
    :class="['nc-switch-field', attrs.class]"
    :style="attrs.style as StyleValue"
    :hint="props.hint"
    :error="props.error"
    :described-by="describedBy"
  >
    <template #default="{ control }">
      <button
        v-bind="{ ...controlAttrs, ...control }"
        type="button"
        role="switch"
        class="nc-switch"
        :aria-checked="model"
        @click="model = !model"
      >
        <span class="nc-switch__track" aria-hidden="true">
          <span class="nc-switch__thumb" />
        </span>
        <span v-if="$slots.default" class="nc-switch__label"><slot /></span>
      </button>
    </template>
  </FormField>
</template>

<script setup lang="ts">
import type { StyleValue } from 'vue'

// Attributes such as disabled and aria-* go to the <button>; class and style
// stay on the root, for the site's layout
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  // Help that is always shown under the switch
  hint?: string
  // What is wrong: marks the switch as invalid, and is read out
  error?: string
  id?: string
}>()

const model = defineModel<boolean>({ default: false })

const attrs = useAttrs()
const controlAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs
  return rest
})
const describedBy = computed(
  () => attrs['aria-describedby'] as string | undefined,
)
</script>
