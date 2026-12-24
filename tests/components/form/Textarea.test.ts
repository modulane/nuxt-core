// @vitest-environment nuxt
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { FormTextarea } from '#components'

const base = { name: 'message', label: 'Message' }

// happy-dom lays nothing out: give the textarea the height of its lines, at
// 20px each
const measure = (element: Element) => {
  Object.defineProperty(element, 'scrollHeight', {
    configurable: true,
    get: () => (element as HTMLTextAreaElement).value.split('\n').length * 20,
  })
}

describe('FormTextarea', () => {
  it('renders a labelled textarea', async () => {
    const wrapper = await mountSuspended(FormTextarea, {
      props: { ...base, id: 'msg', modelValue: 'Hello\nthere' },
    })
    const textarea = wrapper.get('textarea')

    expect(textarea.element.value).toBe('Hello\nthere')
    expect(textarea.attributes('name')).toBe('message')
    expect(textarea.attributes('id')).toBe('msg')
    expect(textarea.classes()).toEqual(['nc-textarea__control'])
    expect(wrapper.get('label').attributes('for')).toBe('msg')
    expect(wrapper.get('label').text()).toBe('Message')
  })

  it('exposes its states as hooks on the root', async () => {
    const wrapper = await mountSuspended(FormTextarea, { props: base })

    expect(wrapper.classes()).toEqual(['nc-field', 'nc-textarea'])
    expect(wrapper.attributes('data-variant')).toBe('default')
    expect(wrapper.attributes('data-focus-style')).toBe('border')
    expect(wrapper.attributes('data-filled')).toBeUndefined()
    expect(wrapper.attributes('data-auto-resize')).toBeUndefined()

    await wrapper.setProps({
      modelValue: 'Hi',
      variant: 'floating',
      focusStyle: 'ring',
      autoResize: true,
    })

    expect(wrapper.attributes('data-variant')).toBe('floating')
    expect(wrapper.attributes('data-focus-style')).toBe('ring')
    expect(wrapper.attributes('data-filled')).toBeDefined()
    expect(wrapper.attributes('data-auto-resize')).toBeDefined()
  })

  it('passes attributes to the textarea, and classes to the root', async () => {
    const wrapper = await mountSuspended(FormTextarea, {
      props: base,
      attrs: { class: 'custom', rows: 4, required: true, disabled: true },
    })
    const textarea = wrapper.get('textarea')

    expect(wrapper.classes()).toContain('custom')
    expect(textarea.attributes('rows')).toBe('4')
    expect(textarea.attributes('required')).toBeDefined()
    expect(textarea.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('rows')).toBeUndefined()
  })

  it('shows its hint and error, and describes the textarea with them', async () => {
    const wrapper = await mountSuspended(FormTextarea, {
      props: { ...base, id: 'msg', hint: 'Be brief', error: 'Too long' },
      attrs: { 'aria-describedby': 'site-note' },
    })
    const textarea = wrapper.get('textarea')

    expect(textarea.attributes('aria-invalid')).toBe('true')
    expect(textarea.attributes('aria-describedby')).toBe(
      'msg-error msg-hint site-note',
    )
    expect(wrapper.get('#msg-error').text()).toBe('Too long')
  })

  it('removes unsafe characters as they come, and keeps line breaks', async () => {
    const wrapper = await mountSuspended(FormTextarea, { props: base })

    const textarea = wrapper.get('textarea')

    // Typing alone: setValue() would also send the change event
    textarea.element.value = ' one\u200B\n\ttwo\u202E '
    await textarea.trigger('input')

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ' one\n\ttwo ',
    ])
  })

  it('trims the value on change', async () => {
    const wrapper = await mountSuspended(FormTextarea, { props: base })
    const textarea = wrapper.get('textarea')

    await textarea.setValue('  one\ntwo \n')
    await textarea.trigger('change')

    expect(textarea.element.value).toBe('one\ntwo')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['one\ntwo'])
  })

  it('keeps its height by default', async () => {
    const wrapper = await mountSuspended(FormTextarea, { props: base })
    const textarea = wrapper.get('textarea')
    measure(textarea.element)

    await textarea.setValue('one\ntwo\nthree')

    expect(textarea.element.style.height).toBe('')
  })

  it('has a resize handle only with resizeable', async () => {
    const wrapper = await mountSuspended(FormTextarea, { props: base })
    const { style } = wrapper.get('textarea').element

    expect(style.resize).toBe('none')

    await wrapper.setProps({ resizeable: true })
    expect(style.resize).toBe('')

    // It follows its text, so there is nothing to drag
    await wrapper.setProps({ autoResize: true })
    expect(style.resize).toBe('none')
  })

  it('follows its text with autoResize, typed or set by the site', async () => {
    const wrapper = await mountSuspended(FormTextarea, {
      props: { ...base, autoResize: true },
    })
    const textarea = wrapper.get('textarea')
    measure(textarea.element)

    await textarea.setValue('one\ntwo\nthree')
    expect(textarea.element.style.height).toBe('60px')
    expect(textarea.element.style.resize).toBe('none')

    await wrapper.setProps({ modelValue: 'one' })
    expect(textarea.element.style.height).toBe('20px')

    await wrapper.setProps({ autoResize: false })
    expect(textarea.element.style.height).toBe('')
  })
})
