// @vitest-environment nuxt
import { h } from 'vue'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'

const mount = async () => {
  let country: Readonly<Ref<string | undefined>>
  await mountSuspended({
    setup() {
      country = useVisitorCountry()
      return () => h('div')
    },
  })
  return country!
}

describe('useVisitorCountry', () => {
  afterAll(() => {
    vi.unstubAllGlobals()
    sessionStorage.clear()
    useRuntimeConfig().public.nuxtCore.countryLookup = ''
  })

  it('asks the lookup service once, and keeps its answer', async () => {
    useRuntimeConfig().public.nuxtCore.countryLookup = 'https://geo.example'
    const fetcher = vi.fn(async () => new Response('BE'))
    vi.stubGlobal('fetch', fetcher)

    const first = await mount()
    await vi.waitFor(() => expect(first.value).toBe('BE'))
    const second = await mount()

    expect(second.value).toBe('BE')
    expect(sessionStorage.getItem('nc-visitor-country')).toBe('BE')
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
})
