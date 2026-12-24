// @vitest-environment nuxt
import { h } from 'vue'
import { describe, expect, it } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { FormField } from '#components'

type Control = object

const slots = {
  default: ({ control }: { control: Control }) => h('textarea', control),
}

describe('FormField', () => {
  it('links its label to the control', async () => {
    const wrapper = await mountSuspended(FormField, {
      props: { label: 'Message' },
      slots,
    })
    const label = wrapper.get('label')
    const id = wrapper.get('textarea').attributes('id')

    expect(wrapper.classes()).toEqual(['nc-field'])
    expect(label.classes()).toContain('nc-field__label')
    expect(label.text()).toBe('Message')
    expect(id).toBeTruthy()
    expect(label.attributes('for')).toBe(id)
  })

  it('gives each control its own id, or the one it is given', async () => {
    const wrapper = await mountSuspended({
      render: () => [
        h(FormField, null, slots),
        h(FormField, null, slots),
        h(FormField, { id: 'message' }, slots),
      ],
    })
    const [first, second, third] = wrapper
      .findAll('textarea')
      .map(control => control.attributes('id'))

    expect(first).toBeTruthy()
    expect(first).not.toBe(second)
    expect(third).toBe('message')
  })

  it('renders no label, hint or description unless given one', async () => {
    const wrapper = await mountSuspended(FormField, { slots })
    const control = wrapper.get('textarea')

    expect(wrapper.find('.nc-field__label').exists()).toBe(false)
    expect(wrapper.find('.nc-field__hint').exists()).toBe(false)
    expect(control.attributes('aria-describedby')).toBeUndefined()
    expect(control.attributes('aria-invalid')).toBeUndefined()
    expect(control.attributes('aria-labelledby')).toBeUndefined()
  })

  it('describes the control with the error, the hint, then the rest', async () => {
    const wrapper = await mountSuspended(FormField, {
      props: {
        id: 'message',
        hint: 'At most 500 characters',
        error: 'Write a message',
        describedBy: 'counter note',
      },
      slots,
    })
    const control = wrapper.get('textarea')

    expect(control.attributes('aria-describedby')).toBe(
      'message-error message-hint counter note',
    )
    expect(wrapper.get('#message-hint').text()).toBe('At most 500 characters')
    expect(wrapper.get('#message-error').text()).toBe('Write a message')
  })

  // Screen readers miss a live region that is added with its message in it
  it('announces an error in a live region that was already there', async () => {
    const wrapper = await mountSuspended(FormField, { slots })
    const control = wrapper.get('textarea')
    const error = wrapper.get('.nc-field__error')
    const region = error.element

    expect(error.attributes('aria-live')).toBe('polite')
    // Empty for the CSS too, which gives it no space
    expect(region.textContent).toBe('')

    await wrapper.setProps({ error: 'Write a message' })
    expect(wrapper.get('.nc-field__error').element).toBe(region)
    expect(region.textContent).toBe('Write a message')
    expect(control.attributes('aria-invalid')).toBe('true')
    expect(control.attributes('aria-describedby')).toBe(error.attributes('id'))

    await wrapper.setProps({ error: '' })
    expect(region.textContent).toBe('')
    expect(control.attributes('aria-invalid')).toBeUndefined()
    expect(control.attributes('aria-describedby')).toBeUndefined()
  })

  it('names a group by its label, without a <label>', async () => {
    const wrapper = await mountSuspended(FormField, {
      props: { group: true, label: 'Delivery' },
      slots: {
        default: ({ control }: { control: Control }) =>
          h('div', { role: 'radiogroup', ...control }),
      },
    })
    const label = wrapper.get('.nc-field__label')

    expect(label.element.tagName).toBe('SPAN')
    expect(label.attributes('for')).toBeUndefined()
    expect(
      wrapper.get('[role="radiogroup"]').attributes('aria-labelledby'),
    ).toBe(label.attributes('id'))
  })

  it('does not focus the control from its label', async () => {
    const wrapper = await mountSuspended(FormField, {
      props: { label: 'Message' },
      slots,
    })
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    wrapper.get('label').element.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
  })
})
