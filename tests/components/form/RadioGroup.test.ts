// @vitest-environment nuxt
import { h, nextTick } from 'vue'
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { FormRadioGroup } from '#components'

const options = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'post', label: 'Post', disabled: true },
]
const props = { options, name: 'contact', label: 'Contact me by' }

describe('FormRadioGroup', () => {
  it('shows its choices as cards, or as a plain list', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, {
      props: { name: 'reply', label: 'Answer me by', options: [] },
    })

    expect(wrapper.attributes('data-variant')).toBe('card')

    await wrapper.setProps({ variant: 'plain' })
    expect(wrapper.attributes('data-variant')).toBe('plain')
  })

  it('renders native radios sharing a name, none checked', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, { props })
    const radios = wrapper.findAll('input')

    expect(radios.map(radio => radio.attributes('type'))).toEqual([
      'radio',
      'radio',
      'radio',
    ])
    expect(radios.map(radio => radio.attributes('name'))).toEqual([
      'contact',
      'contact',
      'contact',
    ])
    expect(radios.map(radio => radio.element.value)).toEqual([
      'email',
      'phone',
      'post',
    ])
    expect(radios.some(radio => radio.element.checked)).toBe(false)
  })

  it('names the radiogroup with its label, and each radio with its own', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, {
      props: { ...props, id: 'contact' },
    })
    const group = wrapper.get('[role="radiogroup"]')

    expect(group.attributes('id')).toBe('contact')
    expect(group.attributes('aria-labelledby')).toBe('contact-label')
    expect(wrapper.get('#contact-label').text()).toBe('Contact me by')

    const radios = wrapper.findAll('input')
    const labels = wrapper.findAll('.nc-radio-group__label')

    expect(labels.map(label => label.text())).toEqual([
      'Email',
      'Phone',
      'Post',
    ])
    expect(labels.map(label => label.attributes('for'))).toEqual(
      radios.map(radio => radio.attributes('id')),
    )
    expect(new Set(radios.map(radio => radio.attributes('id'))).size).toBe(3)
  })

  it('gives each group its own ids', async () => {
    const wrapper = await mountSuspended({
      render: () => [
        h(FormRadioGroup, props),
        h(FormRadioGroup, { ...props, name: 'other' }),
      ],
    })
    const ids = wrapper.findAll('input').map(radio => radio.attributes('id'))

    expect(new Set(ids).size).toBe(6)
  })

  it('checks the choice of v-model, and follows its changes', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, {
      props: { ...props, modelValue: 'phone' },
    })
    const checked = () =>
      wrapper.findAll('input').map(radio => radio.element.checked)

    expect(checked()).toEqual([false, true, false])

    await wrapper.setProps({ modelValue: 'email' })
    expect(checked()).toEqual([true, false, false])
  })

  // The arrow keys check a radio, which fires the same change event
  it('emits the value of the radio that gets checked', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, { props })

    await wrapper.findAll('input')[1]!.setValue()

    expect(wrapper.emitted('update:modelValue')).toEqual([['phone']])
  })

  it('selects a choice when its label is clicked', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, {
      props,
      attachTo: document.body,
    })

    wrapper.findAll('label')[1]!.element.click()
    await nextTick()

    expect(wrapper.findAll('input')[1]!.element.checked).toBe(true)
    expect(wrapper.emitted('update:modelValue')).toEqual([['phone']])
    wrapper.unmount()
  })

  it('disables one choice, or all of them', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, { props })
    const disabled = () =>
      wrapper.findAll('input').map(radio => radio.element.disabled)
    const group = wrapper.get('[role="radiogroup"]')

    expect(disabled()).toEqual([false, false, true])
    expect(group.attributes('aria-disabled')).toBeUndefined()

    await wrapper.setProps({ disabled: true })
    expect(disabled()).toEqual([true, true, true])
    expect(group.attributes('aria-disabled')).toBe('true')
  })

  it('puts required and form on the radios', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, {
      props: { ...props, required: true, form: 'order' },
    })
    const group = wrapper.get('[role="radiogroup"]')

    for (const radio of wrapper.findAll('input')) {
      expect(radio.element.required).toBe(true)
      expect(radio.attributes('form')).toBe('order')
    }
    expect(group.attributes('aria-required')).toBe('true')
    expect(group.attributes('required')).toBeUndefined()
    expect(group.attributes('form')).toBeUndefined()
  })

  it('describes the group with its error and hint, and marks it invalid', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, {
      props: {
        ...props,
        id: 'contact',
        hint: 'We reply within a day',
        error: 'Choose how to reach you',
      },
      attrs: { 'aria-describedby': 'site-note' },
    })
    const group = wrapper.get('[role="radiogroup"]')

    expect(group.attributes('aria-invalid')).toBe('true')
    expect(group.attributes('aria-describedby')).toBe(
      'contact-error contact-hint site-note',
    )
    expect(wrapper.get('#contact-hint').text()).toBe('We reply within a day')
    expect(wrapper.get('#contact-error').text()).toBe('Choose how to reach you')
  })

  it('passes attributes to the radiogroup, and class and style to the root', async () => {
    const wrapper = await mountSuspended(FormRadioGroup, {
      props,
      attrs: { class: 'custom', style: 'margin: 0px;', 'data-test': 'how' },
    })
    const group = wrapper.get('[role="radiogroup"]')

    expect(wrapper.classes()).toEqual(['nc-field', 'nc-radio-group', 'custom'])
    expect(wrapper.attributes('style')).toBe('margin: 0px;')
    expect(group.classes()).toEqual(['nc-radio-group__options'])
    expect(group.attributes('data-test')).toBe('how')
    expect(wrapper.attributes('data-test')).toBeUndefined()
  })
})
