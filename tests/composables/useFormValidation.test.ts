// @vitest-environment nuxt
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { VueWrapper } from '@vue/test-utils'
import {
  FormCheckbox,
  FormInput,
  FormRadioGroup,
  FormSelect,
  FormSwitch,
  FormTextarea,
} from '#components'
import type { FormMessages } from '#layers/nuxt-core-primitives/app/composables/useFormValidation'

const messages: FormMessages = {
  name: 'Enter your name',
  email: {
    valueMissing: 'Enter your email address',
    typeMismatch: 'Enter an email address, such as name@example.com',
  },
  reply: 'Choose how we should answer you',
}

let wrapper: VueWrapper
afterEach(() => wrapper.unmount())

// Mounts a form around `fields`, in the page: the composable listens there
const mountForm = async (
  fields: string,
  options?: { messages?: FormMessages | (() => FormMessages) },
) => {
  const onSubmit = vi.fn()
  let api!: ReturnType<typeof useFormValidation>

  wrapper = await mountSuspended(
    defineComponent({
      components: {
        FormCheckbox,
        FormInput,
        FormRadioGroup,
        FormSelect,
        FormSwitch,
        FormTextarea,
      },
      setup() {
        const form = ref<HTMLFormElement>()
        const values = reactive<Record<string, string>>({})
        api = useFormValidation(form, options ?? { messages })
        return {
          form,
          values,
          errors: api.errors,
          onSubmit,
          options: [{ value: 'a', label: 'A' }],
        }
      },
      template: `<div>
        <form id="test-form" ref="form" @submit.prevent="onSubmit">${fields}</form>
        <input form="test-form" name="outside" />
      </div>`,
    }),
    { attachTo: document.body },
  )

  const form = wrapper.get('form').element as HTMLFormElement
  const field = (name: string) =>
    wrapper.get<HTMLInputElement>(`[name="${name}"], [data-name="${name}"]`)
  return {
    ...api,
    form,
    onSubmit,
    field,
    // As a click on the submit button does
    send: async () => {
      form.requestSubmit()
      await nextTick()
    },
    type: async (name: string, value: string) => {
      field(name).element.value = value
      await field(name).trigger('input')
      await nextTick()
    },
    shown: () =>
      wrapper
        .findAll('.nc-field__error')
        .map(error => error.text())
        .filter(Boolean),
  }
}

const NAME = `<FormInput v-model="values.name" name="name" label="Name" :error="errors.name" required />`
const EMAIL = `<FormInput v-model="values.email" type="email" name="email" label="Email" :error="errors.email" required />`

describe('useFormValidation', () => {
  describe('while the form is filled in', () => {
    it('shows an error once an edited field is left, then at every key', async () => {
      const { field, shown, type } = await mountForm(NAME + EMAIL)
      await type('email', 'ada')
      expect(shown()).toEqual([])

      await field('email').trigger('focusout')
      await nextTick()
      const wrong = ['Enter an email address, such as name@example.com']
      expect(shown()).toEqual(wrong)

      await type('email', 'ada@example.com')
      expect(shown()).toEqual([])
      await type('email', 'ada@')
      expect(shown()).toEqual(wrong)
    })

    it('says nothing about a field that was left untouched', async () => {
      const { errors, field } = await mountForm(NAME)
      await field('name').trigger('focusin')
      await field('name').trigger('focusout')
      await nextTick()

      expect(errors.value).toEqual({})
    })

    it('waits while the focus stays inside the field', async () => {
      const { field, shown, type } = await mountForm(
        `<FormInput v-model="values.password" type="password" name="password" label="P" minlength="8" :error="errors.password" required />`,
        { messages: { password: 'Wrong' } },
      )
      await type('password', 'x')
      await type('password', '')
      const toggle = wrapper.get('.nc-input__toggle')
      await field('password').trigger('focusout', {
        relatedTarget: toggle.element,
      })
      await nextTick()
      expect(shown()).toEqual([])

      await toggle.trigger('focusout')
      await nextTick()
      expect(shown()).toEqual(['Wrong'])
    })

    it('shows the error of a choice at once', async () => {
      const { field, shown } = await mountForm(
        `<FormCheckbox v-model="values.terms" name="terms" label="T" :error="errors.terms" required />`,
        { messages: { terms: 'Accept' } },
      )
      await field('terms').setValue(true)
      await nextTick()
      expect(shown()).toEqual([])

      await field('terms').setValue(false)
      await nextTick()
      expect(shown()).toEqual(['Accept'])
    })

    it('waits for the click before anything moves', async () => {
      const { field, shown, type } = await mountForm(EMAIL)
      await type('email', 'ada')
      const press = (type: string) =>
        document.dispatchEvent(new MouseEvent(type, { button: 0 }))
      press('pointerdown')
      await field('email').trigger('focusout')
      await nextTick()
      expect(shown()).toEqual([])

      press('pointerup')
      await vi.waitFor(() => expect(shown()).toHaveLength(1))
    })

    it('starts again once the form is sent', async () => {
      const { field, onSubmit, send, shown, type } = await mountForm(NAME)
      await type('name', 'Ada')
      await field('name').trigger('focusout')
      await send()
      expect(onSubmit).toHaveBeenCalledOnce()

      await type('name', '')
      expect(shown()).toEqual([])
    })
  })

  it('refuses an invalid form, shows its errors and focuses the first', async () => {
    const { field, onSubmit, send, shown } = await mountForm(NAME + EMAIL)
    await send()

    expect(onSubmit).not.toHaveBeenCalled()
    expect(shown()).toEqual(['Enter your name', 'Enter your email address'])
    expect(field('name').attributes('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(field('name').element)
  })

  it('scrolls the whole field to the middle of the window', async () => {
    const { field, send } = await mountForm(NAME)
    const scroll = vi.fn()
    field('name').element.closest('.nc-field')!.scrollIntoView = scroll
    await send()

    expect(scroll).toHaveBeenCalledWith({ block: 'center' })
  })

  it("replaces the browser's bubble", async () => {
    const { field } = await mountForm(NAME)
    const event = new Event('invalid', { cancelable: true })
    field('name').element.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
  })

  it('lets a valid form through', async () => {
    const { errors, onSubmit, send, type } = await mountForm(NAME)
    await type('name', 'Ada')
    await send()

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(errors.value).toEqual({})
  })

  it('works with every form component', async () => {
    const { onSubmit, send, shown } = await mountForm(
      `<FormSelect name="select" label="S" placeholder="-" :options="options" :error="errors.select" required />
       <FormRadioGroup name="radio" label="R" :options="options" :error="errors.radio" required />
       <FormTextarea name="textarea" label="T" :error="errors.textarea" required />
       <FormCheckbox name="checkbox" label="C" :error="errors.checkbox" required />
       <FormInput type="tel" name="phone" label="P" :error="errors.phone" required />
       <FormSwitch name="switch">W</FormSwitch>`,
      {
        messages: {
          select: 'select',
          radio: 'radio',
          textarea: 'textarea',
          checkbox: 'checkbox',
          phone: 'phone',
        },
      },
    )
    await send()

    expect(onSubmit).not.toHaveBeenCalled()
    expect(shown()).toEqual([
      'select',
      'radio',
      'textarea',
      'checkbox',
      'phone',
    ])
  })

  describe('messages', () => {
    it("shows the browser's message without one of the site's", async () => {
      const { field, send, shown } = await mountForm(NAME, {
        messages: { name: { tooShort: 'Too short' } },
      })
      field('name').element.setCustomValidity('From a script')
      await send()

      expect(shown()).toEqual(['From a script'])
    })

    it('takes a getter, read when an error appears', async () => {
      const language = ref('Name?')
      const { send, shown } = await mountForm(NAME, {
        messages: () => ({ name: language.value }),
      })
      language.value = 'Nom ?'
      await send()

      expect(shown()).toEqual(['Nom ?'])
    })
  })

  describe('after a refused form', () => {
    it('removes an error as soon as its field is valid', async () => {
      const { send, shown, type } = await mountForm(NAME + EMAIL)
      await send()
      await type('name', 'A')

      expect(shown()).toEqual(['Enter your email address'])
    })

    it('changes the message as something else is wrong', async () => {
      const { send, shown, type } = await mountForm(EMAIL)
      await send()
      expect(shown()).toEqual(['Enter your email address'])

      await type('email', 'ada')
      expect(shown()).toEqual([
        'Enter an email address, such as name@example.com',
      ])
    })

    it('removes the error of a field that another one fixes', async () => {
      const { send, shown, type } = await mountForm(
        `<FormInput v-model="values.password" type="password" name="password" label="P" />
         <FormInput v-model="values.confirm" type="confirm-password" :match="values.password" name="confirm" label="C" :error="errors.confirm" />`,
      )
      await type('password', 'secret')
      await type('confirm', 'secrets')
      await send()
      expect(shown()).toEqual(['The passwords do not match'])

      await type('password', 'secrets')
      expect(shown()).toEqual([])
    })

    it('keeps the choice made in a select as its error goes', async () => {
      const { field, send, shown } = await mountForm(
        `<FormSelect v-model="values.select" name="select" label="S" placeholder="-" :options="options" :error="errors.select" required />`,
        { messages: { select: 'Choose' } },
      )
      await send()
      expect(shown()).toEqual(['Choose'])

      // As browsers do: both events, with time to render in between
      field('select').element.value = 'a'
      await field('select').trigger('input')
      await nextTick()
      await field('select').trigger('change')
      await nextTick()

      expect(field('select').element.value).toBe('a')
      expect(shown()).toEqual([])
    })

    it('notices a value set without an input event once the focus moves', async () => {
      const { field, send, shown } = await mountForm(NAME)
      await send()
      field('name').element.value = 'Ada'
      await wrapper.get('[name="outside"]').trigger('focusin')
      await nextTick()

      expect(shown()).toEqual([])
    })

    it('clears the errors when the form is reset', async () => {
      const { form, send, shown } = await mountForm(NAME)
      await send()
      form.dispatchEvent(new Event('reset', { bubbles: true }))
      await nextTick()

      expect(shown()).toEqual([])
    })
  })

  describe('server errors', () => {
    const refuse = async (names: Record<string, string>) => {
      const form = await mountForm(NAME + EMAIL)
      await form.type('name', 'Ada')
      await form.type('email', 'ada@example.com')
      await form.setErrors(names)
      return form
    }

    it('shows them and focuses the first field of the page', async () => {
      const { field, shown } = await refuse({ form: 'x', email: 'Taken' })

      expect(shown()).toEqual(['Taken'])
      expect(document.activeElement).toBe(field('email').element)
    })

    it('focuses a phone field and a switch, not a disabled field', async () => {
      const { field, setErrors } = await mountForm(
        `<FormInput name="off" label="O" disabled />
         <FormInput type="tel" name="phone" label="P" />
         <FormSwitch name="switch">W</FormSwitch>`,
      )
      await setErrors({ switch: 'No', phone: 'No', off: 'No' })
      expect(document.activeElement).toBe(
        wrapper.get('[data-name="phone"]').element,
      )

      await setErrors({ switch: 'No' })
      expect(document.activeElement).toBe(field('switch').element)
    })

    it('keeps them until the field changes', async () => {
      const { field, shown, type } = await refuse({ email: 'Taken' })
      await type('name', 'Ada L')
      await field('email').trigger('focusin')
      expect(shown()).toEqual(['Taken'])

      await type('email', 'ada@example.org')
      expect(shown()).toEqual([])
    })

    it('does not block the form, and clears them as it is sent', async () => {
      const { errors, onSubmit, send } = await refuse({ email: 'Taken' })
      onSubmit.mockImplementation(() => expect(errors.value).toEqual({}))
      await send()

      expect(onSubmit).toHaveBeenCalledOnce()
    })
  })

  it('leaves other forms and controls without a name alone', async () => {
    const { errors } = await mountForm('<input class="nameless" required />')
    const event = new Event('invalid', { cancelable: true })
    wrapper.get('.nameless').element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)

    const other = document.createElement('form')
    other.innerHTML = '<input name="name" required />'
    document.body.append(other)
    other.checkValidity()
    other.remove()
    expect(errors.value).toEqual({})
  })

  it('includes a control linked by its form attribute', async () => {
    const { errors, form } = await mountForm('', {
      messages: { outside: 'Fill me in' },
    })
    const outside = wrapper.get<HTMLInputElement>('[name="outside"]').element
    outside.required = true
    form.checkValidity()

    expect(errors.value).toEqual({ outside: 'Fill me in' })
  })
})
