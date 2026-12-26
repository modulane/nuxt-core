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

  it('has a resize handle only with resizable, in either spelling', async () => {
    const wrapper = await mountSuspended(FormTextarea, { props: base })
    const { style } = wrapper.get('textarea').element

    expect(style.resize).toBe('none')

    await wrapper.setProps({ resizable: true })
    expect(style.resize).toBe('vertical')

    await wrapper.setProps({ resizable: false, resizeable: true })
    expect(style.resize).toBe('vertical')

    // It follows its text, so there is nothing to drag
    await wrapper.setProps({ autoResize: true })
    expect(style.resize).toBe('none')
  })

  it('cannot be dragged shorter than its content', async () => {
    const wrapper = await mountSuspended(FormTextarea, {
      props: { ...base, resizeable: true },
    })
    const textarea = wrapper.get('textarea')
    measure(textarea.element)
    // 40px unless a height or a minimum height says otherwise
    Object.defineProperty(textarea.element, 'offsetHeight', {
      get: () => {
        const { height, minHeight } = (textarea.element as HTMLElement).style
        return Math.max(parseFloat(height) || 40, parseFloat(minHeight) || 0)
      },
    })

    // As a drag does: the browser sets the height, then the pointer is let go
    const drag = async (height: string) => {
      await textarea.trigger('pointerdown')
      textarea.element.style.height = height
      window.dispatchEvent(new Event('pointerup'))
    }

    await textarea.setValue('one')
    expect(textarea.element.style.minHeight).toBe('20px')

    // The text already scrolls, so the height it has is kept
    await textarea.setValue('one\ntwo\nthree')
    expect(textarea.element.style.minHeight).toBe('40px')

    // Dragged taller than its text, which then becomes the minimum
    await drag('100px')
    expect(textarea.element.style.minHeight).toBe('60px')

    // The handle leaves a height below the minimum, which still holds
    await drag('5px')
    expect(textarea.element.style.minHeight).toBe('60px')

    await wrapper.setProps({ resizeable: false })
    expect(textarea.element.style.minHeight).toBe('')
    expect(textarea.element.style.height).toBe('')
  })

  it('checks the length of a value it trimmed', async () => {
    const wrapper = await mountSuspended(FormTextarea, {
      props: { ...base, tooShortMessage: 'At least {length}' },
      attrs: { minlength: 4 },
    })
    const textarea = wrapper.get('textarea')

    await textarea.setValue('hey ')
    await textarea.trigger('change')

    expect(textarea.element.value).toBe('hey')
    expect(textarea.element.validationMessage).toBe('At least 4')
    expect(textarea.attributes('data-rule')).toBe('tooShort')

    await textarea.setValue('hello')
    expect(textarea.element.validity.customError).toBe(false)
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
