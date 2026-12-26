// SWITCHED OFF: a feature for the website templates (ROADMAP.md, phase 13).
// Nothing loads it. To switch it on: move this file to app/plugins/, load
// base/_build.scss in main.scss's utilities layer, and add to app.head in
// nuxt.config.ts, with tagPosition 'head', a script that runs
// matchMedia('(prefers-reduced-motion: no-preference)').matches &&
//   document.documentElement.classList.add('nc-build')
//
// The page builds itself part by part. Every element marked `data-build` waits
// hidden until it comes a fifth of the way up the screen (or the page can scroll no
// further), then gets `data-built` and animates in (_build.scss); the parts that come
// in together follow each other in reading order.
// - `data-build="type"` types its text out letter by letter, at a human pace, and
//   the parts after it in the same batch wait until it is written, while it is on
//   screen.
// - When the view moves, the parts still waiting for their turn are timed again
//   with the ones coming into view, so they never wait for parts out of sight.
// - A card (.nc-card) slides in from the side of the screen it sits on; the cards of one row
//   arrive together. Once it lands, its own parts (`data-build-in`) follow one
//   after another and its numbers (`data-count`) count up from 0.
// - A part that rises into the top tenth of the screen below the sticky header,
//   or sinks into the bottom tenth, fades out and goes back to waiting (unless
//   the page is scrolled to that very end), so it builds again when it comes
//   back. A part marked
//   `data-build-once`, like the sticky header's, never goes back.
// - The layout's header builds first, at once, without waiting for the page
//   content that arrives with it.
// - A part that takes keyboard focus builds at once wherever it is, and stays
//   while it holds focus: the browser scrolls a focused link only just into view,
//   under the build line, where it would stay hidden.
// - A part builds faster once it has built before, on this page view or an
//   earlier one: shorter steps and motion (`data-again`, _build.scss), its text shown
//   rather than typed and its numbers counting up quicker.
// - Whenever the page can scroll further and the screen has room for it under its
//   lowest part, a hint at the bottom of the screen says to scroll.
// The head script above hides them before the first paint by putting `nc-build`
// on <html>, and only for visitors who allow motion: without it, this
// does nothing and the page shows at once. A page without `data-build` is left
// alone.
const STEP = 90 // ms between two parts that enter together
const MAX_STEPS = 12 // a long batch stops waiting longer after this many
const BUILD_LINE = 0.2 // a part builds once it is this far up the screen
const LEAVE_LINE = 0.1 // and goes back to waiting once its bottom is this near the top
const TYPE_STEP = 45 // ms per letter, on average
const TYPE_MAX = 1100 // ms: a long text types faster to stay within this
const IN_AFTER = 280 // ms after a card starts before its own parts follow
const IN_STEP = 55 // ms between two parts of a card
const IN_MAX_STEPS = 30
const COUNT_TIME = 900 // ms a number takes to count up
const LEAVE_TIME = 350 // ms a part takes to fade out when it leaves (_build.scss)
// The same, for a part that has built before
const STEP_AGAIN = 35
const IN_AFTER_AGAIN = 120
const IN_STEP_AGAIN = 25
const COUNT_TIME_AGAIN = 350
const HINT_AFTER = 500 // ms the screen stays still before the scroll hint shows
const HINT_GAP = 16 // px the hint keeps clear of the lowest part above it

const PENDING = '[data-build]:not([data-built])'
const CARD = '.nc-card'
// The layout's header: it builds at once, before the page content
const BARS = '.nc-layout__header'

// When each letter is typed, in letter steps: an uneven beat, a short pause at each
// space and a longer one after punctuation, like someone writing
function rhythm(chars: string[]): number[] {
  const times: number[] = []
  let at = 0
  let afterSpace = false
  for (const char of chars) {
    if (/\s/.test(char)) {
      afterSpace = times.length > 0
      continue
    }
    if (afterSpace) at += 0.7
    afterSpace = false
    times.push(at)
    at += 0.55 + Math.random() * 0.9
    if (/[.,;:!?&·]/.test(char)) at += 2.5
  }
  return times
}

// The text not typed yet, painted transparent (::highlight(nc-untyped) in
// _build.scss).
// Null where the browser has no custom highlights: the text then shows at once.
const untyped =
  typeof Highlight === 'function' && globalThis.CSS && 'highlights' in CSS
    ? new Highlight()
    : null
if (untyped) CSS.highlights.set('nc-untyped', untyped)

// Types the part's text out from `start` ms, and returns how long it takes and a
// way to stop it. The text itself never changes, so it keeps its exact layout and
// screen readers read it whole: what is not typed yet is only painted transparent,
// and a caret sits after the last letter typed until the next one.
interface Typing {
  duration: number
  // `shown` shows the text at once, for a part that is not fading out
  cancel: (shown?: boolean) => void
}
const NOT_TYPED: Typing = { duration: 0, cancel: () => {} }
function type(part: HTMLElement, start: number): Typing {
  if (!untyped) return NOT_TYPED
  const walker = document.createTreeWalker(part, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  const letters: { node: Text; from: number; to: number }[] = []
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (!node.data.trim()) continue
    nodes.push(node)
    let offset = 0
    for (const char of Array.from(node.data)) {
      const to = offset + char.length
      if (!/\s/.test(char)) letters.push({ node, from: offset, to })
      offset = to
    }
  }
  const lastNode = nodes.at(-1)
  if (!lastNode) return NOT_TYPED

  const steps = rhythm(nodes.flatMap(node => Array.from(node.data)))
  const unit = Math.min(TYPE_STEP, TYPE_MAX / ((steps.at(-1) ?? 0) + 1))
  const duration = ((steps.at(-1) ?? 0) + 1) * unit

  let hidden = new Range()
  hidden.setStart(nodes[0]!, 0)
  hidden.setEnd(lastNode, lastNode.length)
  untyped.add(hidden)

  const caret = document.createElement('span')
  caret.className = 'nc-type-caret'
  caret.setAttribute('aria-hidden', 'true')
  caret.style.display = 'none'
  document.body.append(caret)

  const begin = performance.now() + start
  let shown = -1
  let stopped = false
  const frame = (now: number): void => {
    if (stopped) return
    const elapsed = now - begin
    let typed = shown
    while ((steps[typed + 1] ?? Infinity) * unit <= elapsed) typed++
    const letter = letters[typed]
    if (typed !== shown && letter) {
      shown = typed
      untyped.delete(hidden)
      hidden = new Range()
      hidden.setStart(letter.node, letter.to)
      hidden.setEnd(lastNode, lastNode.length)
      untyped.add(hidden)

      const box = new Range()
      box.setStart(letter.node, letter.from)
      box.setEnd(letter.node, letter.to)
      const { right, top, height } = box.getBoundingClientRect()
      caret.style.cssText = [
        `left: ${right + window.scrollX}px`,
        `top: ${top + window.scrollY + height * 0.1}px`,
        `block-size: ${height * 0.8}px`,
        `inline-size: ${Math.max(2, height * 0.05)}px`,
      ].join(';')
    }
    if (elapsed >= duration || !part.isConnected) {
      untyped.delete(hidden)
      caret.remove()
      return
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  // Stopped, the text stays hidden while the part fades out
  const cancel = (shown?: boolean): void => {
    stopped = true
    caret.remove()
    const left = hidden
    if (shown) untyped.delete(left)
    else setTimeout(() => untyped.delete(left), LEAVE_TIME)
  }
  return { duration, cancel }
}

// Counts a number up from 0, starting in `delay` ms, then puts its text back. The
// text is kept while a count runs, as a count can restart before it ends, along
// with what the count last wrote: anything else was written by the page.
const counting = new WeakMap<Text, { final: string; written: string }>()
const runs = new WeakMap<Text, number>()
function countUp(holder: HTMLElement, delay: number, time: number): void {
  const node = Array.from(holder.childNodes).find(
    (child): child is Text => child instanceof Text && /\d/.test(child.data),
  )
  if (!node) return
  const earlier = counting.get(node)
  const final = earlier?.written === node.data ? earlier.final : node.data
  const target = Number.parseInt(final.trim(), 10)
  if (!/^\s*\d+\s*$/.test(final) || target < 2) return

  const run = (runs.get(node) ?? 0) + 1
  runs.set(node, run)
  const count = { final, written: '0' }
  counting.set(node, count)
  node.data = count.written
  const begin = performance.now() + delay
  const tick = (now: number): void => {
    // Restarted, or the number changed while it counted: the new one stays
    if (runs.get(node) !== run || node.data !== count.written) return
    const progress = Math.max(0, (now - begin) / time)
    if (progress >= 1) {
      node.data = final
      counting.delete(node)
      return
    }
    count.written = String(Math.round(target * (1 - (1 - progress) ** 3)))
    node.data = count.written
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

// Builds a card's own parts once it starts landing. A part that takes longer, like
// an illustration, says how many steps the next one waits (`data-build-in="4"`;
// "0" lets the next one start with it). Quicker when the card has built before.
function buildInside(card: HTMLElement, delay: number, again: boolean): void {
  const after = again ? IN_AFTER_AGAIN : IN_AFTER
  const step = again ? IN_STEP_AGAIN : IN_STEP
  let steps = 0
  card.querySelectorAll<HTMLElement>('[data-build-in]').forEach(part => {
    const at = delay + after + Math.min(steps, IN_MAX_STEPS) * step
    const weight = Number.parseFloat(part.dataset.buildIn ?? '')
    steps += Number.isNaN(weight) ? 1 : weight
    part.style.setProperty('--build-delay', `${at}ms`)
    part.setAttribute('data-built', '')
  })
  card
    .querySelectorAll<HTMLElement>('[data-count]')
    .forEach(holder =>
      countUp(holder, delay + after, again ? COUNT_TIME_AGAIN : COUNT_TIME),
    )
}

export default defineNuxtPlugin(() => {
  const root = document.documentElement
  if (!root.classList.contains('nc-build')) return
  const appConfig = useAppConfig() as { nuxtCore?: { scrollHint?: string } }

  // A card slides in from the side of the screen it sits on. A full-width one
  // alternates with its sibling cards, by its place in the list, so it does not
  // depend on which cards happen to enter the viewport together
  const sideOf = (card: HTMLElement): 'left' | 'right' => {
    const { left, right } = card.getBoundingClientRect()
    const offset = (left + right) / 2 - window.innerWidth / 2
    if (Math.abs(offset) >= window.innerWidth * 0.05) {
      return offset < 0 ? 'left' : 'right'
    }
    const siblings = Array.from(card.parentElement?.children ?? []).filter(
      sibling => sibling.matches(CARD),
    )
    return siblings.indexOf(card) % 2 ? 'right' : 'left'
  }

  const inReadingOrder = (a: Element, b: Element): number =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1

  // Every part on the page, when each built part starts, and the ones typing their
  // text out (until when), which cannot go back to waiting once they have started
  // until they are written
  const parts = new Set<HTMLElement>()
  const starts = new WeakMap<HTMLElement, number>()
  const typing = new Map<HTMLElement, Typing & { end: number }>()

  // The parts that have built, by page and place among the page's parts, so they
  // build faster when they come back, also on a later visit to the page
  const seen = new Set<string>()
  const keysOf = (): Map<HTMLElement, string> => {
    const keys = new Map<HTMLElement, string>()
    document
      .querySelectorAll<HTMLElement>('[data-build]')
      .forEach((part, index) => keys.set(part, `${location.pathname}#${index}`))
    return keys
  }

  // The key each part was last scheduled under
  const scheduled = new WeakMap<HTMLElement, string>()

  // Back to waiting, with its own parts and its typing stopped. `again` when it
  // is scheduled anew rather than left the screen.
  const reset = (part: HTMLElement, again = false): void => {
    // Still waiting for its first turn: nobody has seen it, so it has not built
    if (
      (starts.get(part) ?? 0) > performance.now() &&
      !part.hasAttribute('data-again')
    ) {
      seen.delete(scheduled.get(part) ?? '')
    }
    typing.get(part)?.cancel(again)
    typing.delete(part)
    part.removeAttribute('data-built')
    part
      .querySelectorAll('[data-build-in][data-built]')
      .forEach(inner => inner.removeAttribute('data-built'))
  }

  // Builds parts that come into view together, one after another, after
  // `typedBefore` ms of text still being typed on screen. A part in the batch that
  // was already built but has not started yet starts over in its new place, but
  // never later than it would have.
  const build = (batch: HTMLElement[], typedBefore = 0): void => {
    const now = performance.now()
    const waited = new Map<HTMLElement, number>()
    for (const part of batch) {
      if (!part.hasAttribute('data-built')) continue
      waited.set(part, (starts.get(part) ?? now) - now)
      reset(part, true)
    }

    const keys = keysOf()
    let typed = typedBefore // ms the parts still to come wait for text being typed
    let at = 0 // ms the next part waits for the ones before it
    let row: { top: number; delay: number } | undefined
    // The bars come first, then the content, each in reading order
    const isBar = (part: Element): number => (part.closest(BARS) ? 0 : 1)
    batch
      .sort((a, b) => isBar(a) - isBar(b) || inReadingOrder(a, b))
      .forEach(part => {
        part.removeAttribute('data-left')
        const isCard = part.matches(CARD)
        const top = part.getBoundingClientRect().top
        const key = keys.get(part) ?? ''
        const again = seen.has(key)
        part.toggleAttribute('data-again', again)
        seen.add(key)
        scheduled.set(part, key)

        // The cards of one row arrive together
        let delay: number
        if (isCard && row && Math.abs(top - row.top) < 8) delay = row.delay
        else {
          delay = Math.min(at, MAX_STEPS * STEP) + typed
          at += again ? STEP_AGAIN : STEP
        }
        delay = Math.min(delay, waited.get(part) ?? Infinity)
        row = isCard ? { top, delay } : undefined

        part.style.setProperty('--build-delay', `${delay}ms`)
        starts.set(part, now + delay)
        if (part.dataset.build === 'type' && !again) {
          const typer = type(part, delay)
          const entry = { ...typer, end: now + delay + typer.duration }
          typed += typer.duration
          typing.set(part, entry)
          setTimeout(() => {
            if (typing.get(part) !== entry) return
            typing.delete(part)
            schedule()
          }, delay + typer.duration)
        }
        if (isCard) {
          part.dataset.buildSide = sideOf(part)
          buildInside(part, delay, again)
        }
        part.setAttribute('data-built', '')
      })
  }

  // Back to waiting with its own parts, fading out towards the edge it leaves by
  // (_build.scss)
  const unbuild = (part: HTMLElement, side: 'top' | 'bottom'): void => {
    reset(part)
    part.setAttribute('data-left', side)
  }

  // On each scroll frame: a part builds once its top is BUILD_LINE up from the
  // bottom of the screen, where the eye is, rather than as soon as it peeks in. It
  // goes back to waiting once its bottom rises into the top LEAVE_LINE of the
  // screen, or its top sinks into the bottom LEAVE_LINE, unless the page is
  // scrolled to that very end, and builds again when it comes back. The screen
  // here is the part below the sticky header. At the bottom
  // of the page, the parts below the build line can never reach it, so they build
  // as they are.
  // Whenever parts come or go, the ones still waiting for their turn are timed
  // again with the ones coming, from now: they no longer wait for parts that left
  // the screen before them, nor for text being typed out of sight.
  // While the page can scroll further, once the screen has been still for
  // HINT_AFTER, a hint says to scroll on (_build.scss) if there is room for it under
  // the lowest part on screen that is built or about to build, until the next
  // scroll. It does not wait for the parts to finish building: they keep their
  // place, so it never covers them.
  const hint = document.createElement('div')
  hint.className = 'nc-scroll-hint'
  hint.setAttribute('aria-hidden', 'true')
  let hintTimer: ReturnType<typeof setTimeout> | undefined
  let moved = false // the view scrolled or resized since the last update

  let queued = false
  const update = (): void => {
    queued = false
    const height = window.innerHeight
    // The sticky header covers the top of the screen: the lines are measured in
    // the part below it, so a part fades out before it slides under the header
    const covered = Math.max(
      0,
      document.querySelector('.nc-layout__header')?.getBoundingClientRect()
        .bottom ?? 0,
    )
    const view = height - covered
    const atBottom =
      window.scrollY + height >= document.documentElement.scrollHeight - 2
    const leaveTop =
      window.scrollY < 1 ? -Infinity : covered + view * LEAVE_LINE
    const leaveBottom = atBottom ? Infinity : height - view * LEAVE_LINE
    const buildLine = atBottom ? height : height - view * BUILD_LINE

    const now = performance.now()
    const coming: HTMLElement[] = []
    const waiting: HTMLElement[] = []
    const leaving: [HTMLElement, 'top' | 'bottom'][] = []
    let typed = 0 // ms of text still being typed on screen
    for (const part of parts) {
      if (!part.isConnected) {
        parts.delete(part)
        continue
      }
      const { top, bottom } = part.getBoundingClientRect()
      const built = part.hasAttribute('data-built')
      const started = built && (starts.get(part) ?? 0) <= now
      const side = bottom <= leaveTop ? 'top' : top >= leaveBottom && 'bottom'
      // A focused part builds wherever it is; one marked once still waits for
      // the build line, and only never leaves
      const focused = part.contains(document.activeElement)
      const stays = focused || part.hasAttribute('data-build-once')
      if (side && !stays) {
        if (built && !(started && typing.has(part))) leaving.push([part, side])
      } else if (!built) {
        if (top < buildLine || focused) coming.push(part)
      } else if (!started) waiting.push(part)
      else typed = Math.max(typed, (typing.get(part)?.end ?? 0) - now)
    }
    leaving.forEach(([part, side]) => unbuild(part, side))
    if (coming.length || (leaving.length && waiting.length)) {
      build([...coming, ...waiting], typed)
    }

    // The lowest part of the page on screen that is built or about to build (not
    // the bars, which stay on screen)
    let lowest = 0
    for (const part of parts) {
      if (!part.hasAttribute('data-built') || part.matches(BARS)) continue
      const { top, bottom } = part.getBoundingClientRect()
      if (top < height && bottom > 0) lowest = Math.max(lowest, bottom)
    }
    const needed =
      hint.offsetHeight +
      Number.parseFloat(getComputedStyle(hint).bottom) +
      HINT_GAP
    const waits = [...parts].some(part => !part.hasAttribute('data-built'))
    const fits = waits && !atBottom && height - lowest >= needed

    if (moved || !fits) {
      hint.removeAttribute('data-shown')
      clearTimeout(hintTimer)
      hintTimer = undefined
    }
    moved = false
    if (fits && !hintTimer && !hint.hasAttribute('data-shown')) {
      hintTimer = setTimeout(() => {
        hintTimer = undefined
        // Read each time, so a site can change it with its language
        hint.textContent = appConfig.nuxtCore?.scrollHint ?? 'Scroll'
        hint.setAttribute('data-shown', '')
      }, HINT_AFTER)
    }
  }
  const schedule = (): void => {
    if (queued) return
    queued = true
    requestAnimationFrame(update)
  }
  const onMove = (): void => {
    moved = true
    schedule()
  }

  // Set up with the first part, so a page without any costs no listeners
  let listening = false
  const listen = (): void => {
    if (listening) return
    listening = true
    document.body.append(hint)
    window.addEventListener('scroll', onMove, { passive: true })
    window.addEventListener('resize', onMove, { passive: true })
    document.addEventListener('focusin', schedule)
    // The layout can still settle after the page has loaded (fonts swapping in,
    // late content): measure again whenever the page's size changes and once the
    // fonts are ready, so the parts on screen never wait for a scroll
    new ResizeObserver(schedule).observe(document.documentElement)
    document.fonts?.ready.then(schedule)
  }

  const watch = (node: Element | Document): void => {
    const found = Array.from(node.querySelectorAll<HTMLElement>(PENDING))
    if (node instanceof HTMLElement && node.matches(PENDING)) found.push(node)
    if (!found.length) return
    found.forEach(part => parts.add(part))
    listen()
    schedule()
  }

  // Typing rewrites text nodes, which must wait until Vue has hydrated them
  onNuxtReady(() => {
    // The script took so long that the CSS fallback has shown the parts: they
    // stay, rather than vanish to build over again
    const shown = Array.from(
      document.querySelectorAll('[data-build]:not([data-built])'),
    ).some(part => Number(getComputedStyle(part).opacity) > 0)
    if (shown) return root.classList.remove('nc-build')
    // Turns off that fallback, now that the parts are watched
    root.classList.add('nc-build-ready')
    watch(document)
    // Parts that appear later: a new page, a filtered list, data loaded on the
    // client
    new MutationObserver(records => {
      for (const record of records) {
        record.addedNodes.forEach(node => {
          if (node instanceof Element) watch(node)
        })
      }
    }).observe(document.body, { childList: true, subtree: true })
  })
})
