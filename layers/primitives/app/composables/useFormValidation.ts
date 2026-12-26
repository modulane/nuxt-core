import type { MaybeRefOrGetter, Ref } from 'vue'

// What the browser can find wrong with a control
export type FormRule = Exclude<keyof ValidityState, 'valid'>

// By the control's name: one message for whatever is wrong with it, or one for
// each rule
export type FormMessages = Record<
  string,
  string | Partial<Record<FormRule, string>>
>

// When a control breaks several rules, the message of the first one here
const RULES: FormRule[] = [
  'valueMissing',
  'typeMismatch',
  'badInput',
  'patternMismatch',
  'tooShort',
  'tooLong',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
  'customError',
]

// What the elements of a form have in common, as far as it is used here
type Control = HTMLInputElement

// A component that tidied a value up from script says which rule it breaks in
// data-rule, since the browser only checks lengths on what the visitor typed
const breaks = (control: Control, rule: FormRule) =>
  control.validity[rule] || control.dataset?.rule === rule

// The phone field gives its name to a hidden input, and carries it as data-name
const nameOf = (control: Control) => control.name || control.dataset?.name || ''
// v-model follows their `change`, which comes right after their `input`
const isChoice = (control: Control) =>
  /^(?:select|checkbox|radio)/.test(control.type)
const isInvalid = (control: Control) =>
  control.willValidate && !control.validity.valid

// In the middle of the window, with its label and its error: the browser would
// only scroll until the control is at the edge, where a sticky header hides it
const focusField = (control: Control) => {
  control.focus({ preventScroll: true })
  const field = control.closest('.nc-field') ?? control
  field.scrollIntoView({ block: 'center' })
}

// Shows the browser's own validation (required, type, pattern…) as text in the
// form's fields, rather than in the browser's bubbles. The browser still does
// the checking and still blocks the form: the site's submit handler only runs
// once everything is valid.
//
// A field is judged once the visitor has edited and left it, and then at every
// change. Sending the form judges them all: the browser sends `invalid` to each
// invalid control as it refuses the form. Until the page is hydrated, or without
// JavaScript, the bubbles do the job.
export const useFormValidation = (
  form: Readonly<Ref<HTMLFormElement | null | undefined>>,
  options: { messages?: MaybeRefOrGetter<FormMessages | undefined> } = {},
) => {
  // Kept apart: the browser knows when its own errors are fixed, but nobody can
  // tell for the server's before the form is sent again
  const browserErrors = ref<Record<string, string>>({})
  const serverErrors = ref<Record<string, string | undefined>>({})
  const errors = computed<Record<string, string | undefined>>(() => ({
    ...serverErrors.value,
    ...browserErrors.value,
  }))

  // By name: the fields the visitor has edited, and those that show their errors
  const edited = new Set<string>()
  const judged = new Set<string>()
  // While the mouse button is down, nothing may move under the pointer
  let pressed = false

  // In the order of the page, with those linked by a `form` attribute
  const controls = () => [...(form.value?.elements ?? [])] as Control[]

  const messageOf = (control: Control) => {
    const messages = toValue(options.messages)?.[nameOf(control)]
    if (typeof messages === 'string') return messages

    const rule = RULES.find(rule => breaks(control, rule) && messages?.[rule])
    return (rule && messages?.[rule]) || control.validationMessage
  }

  const clearErrors = () => {
    browserErrors.value = {}
    serverErrors.value = {}
    edited.clear()
    judged.clear()
  }

  const setErrors = async (next: Record<string, string | undefined>) => {
    serverErrors.value = { ...next }

    // Once the fields are enabled again, if they were disabled while sending
    await nextTick()
    const first = controls().find(
      control =>
        next[nameOf(control)] && control.type !== 'hidden' && !control.disabled,
    )
    if (first) focusField(first)
  }

  const isOurs = (control: Control) =>
    !!form.value && control.form === form.value

  const onInvalid = async (event: Event) => {
    const control = event.target as Control
    const name = nameOf(control)
    // Without a name, there is no error to show: the browser's bubble stays
    if (!isOurs(control) || !name) return

    // No bubble, and no focus from the browser
    event.preventDefault()
    judged.add(name)
    browserErrors.value[name] = messageOf(control)
    if (control === controls().find(isInvalid)) focusField(control)

    if (import.meta.dev) {
      await nextTick()
      if (!control.closest('[aria-invalid="true"]')) {
        console.warn(
          `[useFormValidation] "${name}" is invalid but does not show it: pass it :error="errors['${name}']"`,
        )
      }
    }
  }

  // Brings the errors of the judged fields up to date. All of them are looked at,
  // since one can fix or break another: a password and its confirmation.
  const check = async () => {
    // The components set their own validity as they render
    await nextTick()
    if (pressed) return
    for (const name of judged) {
      const invalid = controls().find(
        control => nameOf(control) === name && isInvalid(control),
      )
      if (invalid) browserErrors.value[name] = messageOf(invalid)
      else Reflect.deleteProperty(browserErrors.value, name)
    }
  }

  // The focus counts too: a script that fills in a field (a picked country, a
  // completed email) sends no input event.
  const onEdit = async (event: Event) => {
    const control = event.target as Control
    const name = nameOf(control)
    // Rendering in between would give a select the value v-model still has, and
    // undo the visitor's choice
    if (event.type === 'input' && isChoice(control)) return

    if (event.type !== 'focusin' && name && isOurs(control)) {
      serverErrors.value[name] = undefined
      // A choice is made at once; text is not finished until the field is left
      edited.add(name)
      if (isChoice(control)) judged.add(name)
    }
    await check()
  }

  // Leaving the whole field counts, not going to a button inside it, such as the
  // one that shows a password
  const onFocusOut = async (event: Event) => {
    const { target, relatedTarget } = event as FocusEvent
    for (const control of controls()) {
      if (control.type === 'hidden' || !edited.has(nameOf(control))) continue
      const field = control.closest('.nc-field') ?? control
      if (
        field.contains(target as Node) &&
        !field.contains(relatedTarget as Node | null)
      ) {
        judged.add(nameOf(control))
      }
    }
    await check()
  }

  // Pressing a button takes the focus from a field. An error appearing right then
  // would move the button away before the click lands, so it waits for the click.
  const onPress = (event: Event) => {
    pressed = (event as PointerEvent).button === 0
  }
  const onRelease = () => {
    pressed = false
    setTimeout(check)
  }

  // The form is valid and on its way, or reset. Emptied before the answer, an
  // error that comes back is read out again.
  const onLeave = (event: Event) => {
    if (form.value && event.target === form.value) clearErrors()
  }

  // On the document, for the controls outside the form that a `form` attribute
  // links to it. `invalid` does not bubble, and `submit` must come before the
  // site's own handler, so both are captured. The others must come after the
  // components' own handlers, which update the value.
  const listeners: [string, (event: Event) => void, boolean][] = [
    ['invalid', onInvalid, true],
    ['submit', onLeave, true],
    ['reset', onLeave, true],
    ['input', onEdit, false],
    ['change', onEdit, false],
    ['focusin', onEdit, false],
    ['focusout', onFocusOut, false],
    ['pointerdown', onPress, true],
    ['pointerup', onRelease, true],
    ['pointercancel', onRelease, true],
  ]
  onMounted(() => {
    for (const [type, listener, capture] of listeners) {
      document.addEventListener(type, listener, capture)
    }
  })
  onBeforeUnmount(() => {
    for (const [type, listener, capture] of listeners) {
      document.removeEventListener(type, listener, capture)
    }
  })

  return { errors, setErrors, clearErrors }
}
