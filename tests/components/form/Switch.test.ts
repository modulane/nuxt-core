// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { FormSwitch } from '#components'

describe('FormSwitch', () => {
  it('renders an unchecked switch by default', async () => {
    const wrapper = await mountSuspended(FormSwitch)
    const button = wrapper.get('button')

    expect(button.attributes('role')).toBe('switch')
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('aria-checked')).toBe('false')
    expect(button.classes()).toContain('nc-switch')
  })

  it('takes its accessible name from the default slot', async () => {
    const wrapper = await mountSuspended(FormSwitch, {
      slots: { default: () => 'Dark mode' },
    })

    expect(wrapper.get('.nc-switch__label').text()).toBe('Dark mode')
  })

  it('renders no label part without a slot', async () => {
    const wrapper = await mountSuspended(FormSwitch, {
      attrs: { 'aria-label': 'Dark mode' },
    })

    expect(wrapper.find('.nc-switch__label').exists()).toBe(false)
    expect(wrapper.get('button').attributes('aria-label')).toBe('Dark mode')
  })

  it('reflects v-model in aria-checked', async () => {
    const wrapper = await mountSuspended(FormSwitch, {
      props: { modelValue: true },
    })

    expect(wrapper.get('button').attributes('aria-checked')).toBe('true')
  })

  it('toggles and emits the new value when activated', async () => {
    const wrapper = await mountSuspended(FormSwitch, {
      props: { modelValue: false },
    })

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })

  it('passes attributes to the button, and classes to the root', async () => {
    const wrapper = await mountSuspended(FormSwitch, {
      props: { id: 'dark' },
      attrs: { class: 'custom', disabled: true },
    })
    const button = wrapper.get('button')

    expect(wrapper.classes()).toEqual(['nc-field', 'nc-switch-field', 'custom'])
    expect(button.classes()).toEqual(['nc-switch'])
    expect(button.attributes('id')).toBe('dark')
    expect(button.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it('shows its hint and error, and keeps its slot as its label', async () => {
    const wrapper = await mountSuspended(FormSwitch, {
      props: {
        id: 'news',
        hint: 'One email a month',
        error: 'Could not be saved',
      },
      attrs: { 'aria-describedby': 'site-note' },
      slots: { default: () => 'Newsletter' },
    })
    const button = wrapper.get('button')

    expect(button.attributes('aria-invalid')).toBe('true')
    expect(button.attributes('aria-describedby')).toBe(
      'news-error news-hint site-note',
    )
    expect(wrapper.get('#news-hint').text()).toBe('One email a month')
    expect(wrapper.get('#news-error').text()).toBe('Could not be saved')
    expect(wrapper.find('label').exists()).toBe(false)
    expect(button.text()).toBe('Newsletter')
  })
})
