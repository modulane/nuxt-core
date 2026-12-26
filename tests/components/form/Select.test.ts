// @vitest-environment nuxt
import { describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { FormSelect } from '#components'

const options = [
  { value: 'quote', label: 'A quote' },
  { value: 'support', label: 'Support' },
  { value: 'job', label: 'A job', disabled: true },
]
const required = { name: 'subject', label: 'Subject', options }

describe('FormSelect', () => {
  it('selects its own empty option while its value is null', async () => {
    const wrapper = await mountSuspended(FormSelect, {
      props: {
        name: 'size',
        label: 'Size',
        modelValue: null,
        options: [
          { value: '', label: 'No preference' },
          { value: 'l', label: 'Large' },
        ],
      },
    })
    const select = wrapper.get('select').element as HTMLSelectElement

    expect(select.selectedIndex).toBe(0)
    expect(select.options[0]!.textContent?.trim()).toBe('No preference')
  })

  it('renders a select with its hooks and options by default', async () => {
    const wrapper = await mountSuspended(FormSelect, {
      props: { ...required, modelValue: 'quote' },
    })
    const select = wrapper.get('select')

    expect(wrapper.classes()).toEqual(['nc-field', 'nc-select'])
    expect(wrapper.attributes('data-focus-style')).toBe('border')
    expect(select.classes()).toEqual(['nc-select__control'])
    expect(select.attributes('name')).toBe('subject')
    expect(wrapper.findAll('option').map(option => option.text())).toEqual([
      'A quote',
      'Support',
      'A job',
    ])
  })

  it('links the label to the select', async () => {
    const wrapper = await mountSuspended(FormSelect, { props: required })
    const id = wrapper.get('select').attributes('id')

    expect(id).toBeTruthy()
    expect(wrapper.get('label').attributes('for')).toBe(id)
    expect(wrapper.get('label').text()).toBe('Subject')
  })

  it('selects the value of v-model, and follows it', async () => {
    const wrapper = await mountSuspended(FormSelect, {
      props: { ...required, modelValue: 'support' },
    })
    const select = wrapper.get('select')

    expect(select.element.value).toBe('support')
    expect(wrapper.attributes('data-filled')).toBe('true')

    await wrapper.setProps({ modelValue: 'quote' })
    expect(select.element.value).toBe('quote')
  })

  it('emits the value of the choice', async () => {
    const wrapper = await mountSuspended(FormSelect, { props: required })

    await wrapper.get('select').setValue('support')

    expect(wrapper.emitted('update:modelValue')).toEqual([['support']])
  })

  it('keeps the type of values that are not strings', async () => {
    const numbers = await mountSuspended(FormSelect, {
      props: {
        ...required,
        modelValue: 1,
        options: [
          { value: 1, label: 'One' },
          { value: 2, label: 'Two' },
        ],
      },
    })
    expect(numbers.get('select').element.value).toBe('1')
    await numbers.get('select').setValue('2')
    expect(numbers.emitted('update:modelValue')).toEqual([[2]])

    const booleans = await mountSuspended(FormSelect, {
      props: {
        ...required,
        modelValue: false,
        options: [
          { value: true, label: 'Yes' },
          { value: false, label: 'No' },
        ],
      },
    })
    expect(booleans.get('select').element.value).toBe('false')
    await booleans.get('select').setValue('true')
    expect(booleans.emitted('update:modelValue')).toEqual([[true]])
  })

  it('starts on the placeholder, which undoes a choice', async () => {
    const wrapper = await mountSuspended(FormSelect, {
      props: { ...required, placeholder: 'Choose a subject' },
    })
    const select = wrapper.get('select')
    const first = wrapper.get('option')

    expect(first.text()).toBe('Choose a subject')
    expect(first.attributes('value')).toBe('')
    expect(select.element.selectedIndex).toBe(0)
    expect(wrapper.attributes('data-filled')).toBeUndefined()

    await select.setValue('quote')
    expect(wrapper.attributes('data-filled')).toBe('true')
    expect(wrapper.findAll('option')).toHaveLength(4)

    await select.setValue('')
    expect(wrapper.emitted('update:modelValue')).toEqual([['quote'], ['']])
    expect(wrapper.attributes('data-filled')).toBeUndefined()
  })

  it.each([undefined, null, '', 'unknown'])(
    'never picks the first option by itself, with the value %s',
    async modelValue => {
      const wrapper = await mountSuspended(FormSelect, {
        props: { ...required, modelValue },
      })
      const select = wrapper.get('select')

      expect(select.element.value).toBe('')
      expect(wrapper.findAll('option')).toHaveLength(4)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()

      // The blank choice goes away with a choice
      await wrapper.setProps({ modelValue: 'support' })
      expect(select.element.value).toBe('support')
      expect(wrapper.findAll('option')).toHaveLength(3)
    },
  )

  it('selects the value once its options have loaded', async () => {
    const wrapper = await mountSuspended(FormSelect, {
      props: { ...required, options: [], modelValue: 'support' },
    })
    const select = wrapper.get('select')
    expect(select.element.value).toBe('')

    await wrapper.setProps({ options })

    expect(select.element.value).toBe('support')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('counts an option of its own with an empty value as a choice', async () => {
    const wrapper = await mountSuspended(FormSelect, {
      props: {
        ...required,
        options: [{ value: '', label: 'No preference' }, ...options],
      },
    })

    expect(wrapper.findAll('option')).toHaveLength(4)
    expect(wrapper.get('option').text()).toBe('No preference')
    expect(wrapper.attributes('data-filled')).toBe('true')
  })

  it('disables a choice', async () => {
    const wrapper = await mountSuspended(FormSelect, { props: required })
    const disabled = wrapper
      .findAll('option')
      .filter(option => option.attributes('disabled') !== undefined)

    expect(disabled.map(option => option.text())).toEqual(['A job'])
  })

  it('passes attributes and listeners to the select, and classes to the root', async () => {
    const onBlur = vi.fn()
    const wrapper = await mountSuspended(FormSelect, {
      props: { ...required, id: 'subject' },
      attrs: {
        class: 'custom',
        style: 'margin: 1px',
        required: true,
        disabled: true,
        autocomplete: 'country',
        onBlur,
      },
    })
    const select = wrapper.get('select')

    expect(wrapper.classes()).toContain('custom')
    expect(wrapper.attributes('style')).toContain('margin')
    expect(wrapper.attributes('required')).toBeUndefined()
    expect(select.classes()).toEqual(['nc-select__control'])
    expect(select.attributes('id')).toBe('subject')
    expect(select.attributes('required')).toBeDefined()
    expect(select.attributes('disabled')).toBeDefined()
    expect(select.attributes('autocomplete')).toBe('country')

    select.element.dispatchEvent(new Event('blur'))
    expect(onBlur).toHaveBeenCalledOnce()
  })

  it('describes the select with its error, its hint and the site’s text', async () => {
    const wrapper = await mountSuspended(FormSelect, {
      props: {
        ...required,
        id: 'subject',
        hint: 'So the right person answers',
        error: 'Choose a subject',
      },
      attrs: { 'aria-describedby': 'site-note' },
    })
    const select = wrapper.get('select')

    expect(select.attributes('aria-invalid')).toBe('true')
    expect(select.attributes('aria-describedby')).toBe(
      'subject-error subject-hint site-note',
    )
    expect(wrapper.get('#subject-error').text()).toBe('Choose a subject')

    await wrapper.setProps({ error: undefined })
    expect(select.attributes('aria-invalid')).toBeUndefined()
  })
})
