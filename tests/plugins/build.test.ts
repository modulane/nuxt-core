// @vitest-environment nuxt
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import plugin from '../../layers/design/app/page-build/build.client'

// happy-dom lays nothing out: a part is where its data-top says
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

const run = () => {
  const nuxtApp = useNuxtApp()
  return nuxtApp.runWithContext(() =>
    (plugin as (app: unknown) => void)(nuxtApp),
  )
}

describe('the page building itself', () => {
  const root = document.documentElement
  let seen: HTMLElement
  let below: HTMLElement

  beforeAll(() => {
    Object.defineProperty(root, 'scrollHeight', {
      configurable: true,
      value: 5000,
    })
  })

  afterAll(() => {
    root.classList.remove('nc-build', 'nc-build-ready')
    seen.remove()
    below.remove()
  })

  it('does nothing unless the head script asked for it', async () => {
    root.classList.remove('nc-build')
    await run()

    expect(root.classList.contains('nc-build-ready')).toBe(false)
  })

  it('builds the parts on screen, and leaves the ones below waiting', async () => {
    root.classList.add('nc-build')
    seen = part(
      '<div class="nc-card" data-build><p data-build-in>In a card</p></div>',
      100,
    )
    below = part('<p data-build>Further down</p>', 3000)
    const once = part('<p data-build data-build-once>Once, further</p>', 3000)
    await run()

    await vi.waitFor(() => expect(seen.hasAttribute('data-built')).toBe(true))
    expect(root.classList.contains('nc-build-ready')).toBe(true)
    expect(seen.dataset.buildSide).toBeDefined()
    expect(seen.querySelector('p')!.hasAttribute('data-built')).toBe(true)
    expect(below.hasAttribute('data-built')).toBe(false)
    // Marked once, it still waits to be on screen
    expect(once.hasAttribute('data-built')).toBe(false)
    once.remove()

    // Scrolled up the screen, it builds
    place(below, 200)
    window.dispatchEvent(new Event('scroll'))
    await vi.waitFor(() => expect(below.hasAttribute('data-built')).toBe(true))
  })

  it('counts up to the number the page holds now', async () => {
    root.classList.add('nc-build')
    const card = part(
      '<div class="nc-card" data-build><span data-count>42<small> items</small></span></div>',
      100,
    )
    await run()
    const number = card.querySelector('[data-count]')!
    const settled = (text: string) =>
      vi.waitFor(() => expect(number.textContent).toBe(text), { timeout: 3000 })
    await vi.waitFor(() => expect(card.hasAttribute('data-built')).toBe(true))
    await settled('42 items')

    number.firstChild!.textContent = '50'
    place(card, 3000)
    window.dispatchEvent(new Event('scroll'))
    await vi.waitFor(() => expect(card.hasAttribute('data-built')).toBe(false))
    place(card, 100)
    window.dispatchEvent(new Event('scroll'))
    await vi.waitFor(() => expect(card.hasAttribute('data-built')).toBe(true))

    await settled('50 items')
    card.remove()
  })

  it('leaves the page alone once the CSS fallback has shown it', async () => {
    root.classList.remove('nc-build-ready')
    root.classList.add('nc-build')
    // Below the build line, so the plugins of the earlier tests leave it waiting
    const late = part('<p data-build style="opacity: 1">Already read</p>', 3000)
    await run()

    await vi.waitFor(() =>
      expect(root.classList.contains('nc-build')).toBe(false),
    )
    expect(root.classList.contains('nc-build-ready')).toBe(false)
    late.remove()
  })
})
