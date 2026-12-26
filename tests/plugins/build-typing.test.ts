// @vitest-environment nuxt
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

// happy-dom has no custom highlights, which the typing paints with
const highlights = new Map<string, Set<Range>>()

const place = (element: HTMLElement, top: number) => {
  element.getBoundingClientRect = () =>
    ({ top, bottom: top + 50, left: 0, right: 200 }) as DOMRect
}

const part = (html: string, top: number) => {
  const holder = document.createElement('div')
  holder.innerHTML = html
  const element = holder.firstElementChild as HTMLElement
  place(element, top)
  document.body.append(element)
  return element
}

describe('the page building itself, with typed titles', () => {
  const root = document.documentElement
  const style = document.createElement('style')
  const parts: HTMLElement[] = []
  let title: HTMLElement

  const untyped = () => highlights.get('nc-untyped')!.size

  beforeAll(async () => {
    Object.defineProperty(root, 'scrollHeight', {
      configurable: true,
      value: 5000,
    })
    // What the scroll hint keeps clear of the bottom of the window
    style.textContent = '.nc-scroll-hint { bottom: 24px }'
    document.head.append(style)

    root.classList.add('nc-build')
    parts.push(part('<p data-build>First</p>', 100))
    parts.push(part('<p data-build>Second</p>', 160))
    title = part('<h2 data-build="type">Hi there, you.</h2>', 220)
    parts.push(title, part('<p data-build>Far down</p>', 3000))

    vi.stubGlobal('Highlight', class extends Set<Range> {})
    vi.stubGlobal('CSS', { highlights })
    // The plugin looks for them once, when it is loaded, and the app has loaded
    // it already: load it again
    vi.resetModules()
    const { default: plugin } =
      await import('../../layers/design/app/page-build/build.client')
    const nuxtApp = useNuxtApp()
    await nuxtApp.runWithContext(() =>
      (plugin as (app: unknown) => void)(nuxtApp),
    )
  })

  afterAll(() => {
    vi.unstubAllGlobals()
    root.classList.remove('nc-build', 'nc-build-ready')
    style.remove()
    parts.forEach(element => element.remove())
  })

  it('still types a title rescheduled before its turn', async () => {
    await vi.waitFor(() => expect(title.hasAttribute('data-built')).toBe(true))
    // Comes into view while the title waits, so the title is timed again
    const next = part('<p data-build>Just arrived</p>', 280)
    parts.push(next)
    await vi.waitFor(() => expect(next.hasAttribute('data-built')).toBe(true))

    expect(title.hasAttribute('data-again')).toBe(false)
    expect(document.querySelector('.nc-type-caret')).not.toBeNull()
    expect(untyped()).toBe(1)
  })

  it('writes the whole title, then drops the caret', async () => {
    await vi.waitFor(
      () => expect(document.querySelector('.nc-type-caret')).toBeNull(),
      { timeout: 3000 },
    )

    expect(untyped()).toBe(0)
    expect(title.textContent).toBe('Hi there, you.')
  })

  it('says to scroll while parts wait below', async () => {
    window.dispatchEvent(new Event('resize'))

    await vi.waitFor(
      () =>
        expect(
          document.querySelector('.nc-scroll-hint')!.hasAttribute('data-shown'),
        ).toBe(true),
      { timeout: 3000 },
    )
    expect(document.querySelector('.nc-scroll-hint')!.textContent).toBe(
      'Scroll',
    )
  })
})
