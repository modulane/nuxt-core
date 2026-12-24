// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { nextTick } from 'vue'
import { FormCheckbox } from '#components'

describe('FormCheckbox', () => {
  it('renders an unchecked native checkbox by default', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: { label: 'Newsletter' },
    })
    const input = wrapper.get('input')

    expect(input.attributes('type')).toBe('checkbox')
    expect(input.classes()).toEqual(['nc-checkbox__control'])
    expect(input.element.checked).toBe(false)
    expect(input.element.indeterminate).toBe(false)
    // The native state is the accessible one: no ARIA copy of it
    expect(input.attributes('aria-checked')).toBeUndefined()
    expect(wrapper.classes()).toEqual(['nc-field', 'nc-checkbox'])
  })

  it('is named by its label, linked to the box', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: { label: 'Newsletter' },
    })
    const label = wrapper.get('label')

    expect(wrapper.findAll('label')).toHaveLength(1)
    expect(label.text()).toBe('Newsletter')
    expect(label.classes()).toContain('nc-checkbox__label')
    expect(label.attributes('for')).toBe(wrapper.get('input').attributes('id'))
  })

  it('takes a label with markup from the default slot', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: { label: 'Terms' },
      slots: { default: () => 'I accept the terms' },
    })

    expect(wrapper.get('label').text()).toBe('I accept the terms')
  })

  it('renders no label without one', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      attrs: { 'aria-label': 'Select the row' },
    })

    expect(wrapper.find('label').exists()).toBe(false)
    expect(wrapper.get('input').attributes('aria-label')).toBe('Select the row')
  })

  it('reflects v-model, and emits the new value', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: {
        modelValue: true,
        'onUpdate:modelValue': (value: boolean) =>
          wrapper.setProps({ modelValue: value }),
      },
    })
    const input = wrapper.get('input')

    expect(input.element.checked).toBe(true)

    await input.setValue(false)
    expect(wrapper.emitted('update:modelValue')).toEqual([[false]])

    await wrapper.setProps({ modelValue: true })
    expect(input.element.checked).toBe(true)
  })

  it('toggles when its label is clicked', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: { label: 'Newsletter' },
      attachTo: document.body,
    })

    wrapper.get('label').element.click()
    await nextTick()

    expect(wrapper.get('input').element.checked).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
    wrapper.unmount()
  })

  it('sets and clears the indeterminate state from its prop', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: { indeterminate: true },
    })
    const input = wrapper.get('input').element

    expect(input.indeterminate).toBe(true)

    await wrapper.setProps({ indeterminate: false })
    expect(input.indeterminate).toBe(false)
  })

  it('stays indeterminate after a change while the prop is true', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: { indeterminate: true },
    })
    const input = wrapper.get('input')

    // What a browser does on a click, before the change event
    input.element.indeterminate = false
    await input.setValue(true)
    await nextTick()

    expect(input.element.indeterminate).toBe(true)
    expect(wrapper.emitted('update:indeterminate')).toEqual([[false]])
  })

  // Such as a "select all" box that clears a partly selected list
  it('unticks itself when the parent keeps it unchecked after a click', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      // The parent listens, and keeps false
      props: {
        modelValue: false,
        indeterminate: true,
        'onUpdate:modelValue': () => {},
      },
    })
    const input = wrapper.get('input')

    // As a browser does on a click, before the change event
    input.element.checked = true
    await input.trigger('change')
    await wrapper.setProps({ indeterminate: false })
    await nextTick()

    expect(input.element.checked).toBe(false)
  })

  it('leaves the indeterminate state with v-model:indeterminate', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: {
        indeterminate: true,
        'onUpdate:indeterminate': (value: boolean) =>
          wrapper.setProps({ indeterminate: value }),
      },
    })
    const input = wrapper.get('input')

    await input.setValue(true)
    await nextTick()

    expect(input.element.indeterminate).toBe(false)
  })

  it('passes attributes to the input, and classes to the root', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: { id: 'terms' },
      attrs: {
        class: 'custom',
        style: 'margin: 0px;',
        name: 'terms',
        value: 'accepted',
        required: true,
        disabled: true,
      },
    })
    const input = wrapper.get('input')

    expect(wrapper.classes()).toEqual(['nc-field', 'nc-checkbox', 'custom'])
    expect(wrapper.attributes('style')).toContain('margin')
    expect(wrapper.attributes('name')).toBeUndefined()
    expect(input.attributes('id')).toBe('terms')
    expect(input.attributes('name')).toBe('terms')
    expect(input.attributes('value')).toBe('accepted')
    expect(input.attributes('required')).toBeDefined()
    expect(input.attributes('disabled')).toBeDefined()
  })

  it('describes the input with its error and hint', async () => {
    const wrapper = await mountSuspended(FormCheckbox, {
      props: {
        id: 'terms',
        label: 'I accept the terms',
        hint: 'Required to order',
        error: 'Accept the terms to continue',
      },
      attrs: { 'aria-describedby': 'site-note' },
    })
    const input = wrapper.get('input')

    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe(
      'terms-error terms-hint site-note',
    )
    expect(wrapper.get('#terms-hint').text()).toBe('Required to order')
    expect(wrapper.get('#terms-error').text()).toBe(
      'Accept the terms to continue',
    )
  })

  it('is not invalid without an error', async () => {
    const wrapper = await mountSuspended(FormCheckbox)

    expect(wrapper.get('input').attributes('aria-invalid')).toBeUndefined()
  })
})
