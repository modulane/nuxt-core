// A card's border glows where the pointer is (_card.scss): gives the card under
// it where the pointer is, from 0 to 1 across the card, as --pointer-x and
// --pointer-y. Touch screens have no hover, so a finger sets nothing.
const clamp = (value: number) => Math.min(1, Math.max(0, value)).toFixed(3)

export default defineNuxtPlugin(() => {
  document.addEventListener(
    'pointermove',
    event => {
      if (event.pointerType === 'touch') return
      const card =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('.nc-card')
          : null
      if (!card) return

      const { left, top, width, height } = card.getBoundingClientRect()
      if (!width || !height) return
      card.style.setProperty(
        '--pointer-x',
        clamp((event.clientX - left) / width),
      )
      card.style.setProperty(
        '--pointer-y',
        clamp((event.clientY - top) / height),
      )
    },
    { passive: true },
  )
})
