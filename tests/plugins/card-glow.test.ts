// @vitest-environment nuxt
import { afterEach, describe, expect, it } from 'vitest'

const card = document.createElement('div')
card.className = 'nc-card'
card.innerHTML = '<p>Text</p>'
card.getBoundingClientRect = () =>
  ({ left: 100, top: 100, width: 200, height: 100 }) as DOMRect

const move = (pointerType: string, clientX: number, clientY: number) =>
  card.firstElementChild!.dispatchEvent(
    new PointerEvent('pointermove', {
      bubbles: true,
      pointerType,
      clientX,
      clientY,
    }),
  )

const place = () => [
  card.style.getPropertyValue('--pointer-x'),
  card.style.getPropertyValue('--pointer-y'),
]

describe('card glow', () => {
  afterEach(() => card.remove())

  it('tells the card under the pointer where it is', () => {
    document.body.append(card)

    move('mouse', 150, 175)
    expect(place()).toEqual(['0.250', '0.750'])

    // Kept on the card
    move('mouse', 400, 0)
    expect(place()).toEqual(['1.000', '0.000'])

    // A finger does not hover
    move('touch', 200, 150)
    expect(place()).toEqual(['1.000', '0.000'])
  })
})
