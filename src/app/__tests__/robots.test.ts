// @vitest-environment node
import { describe, expect, it } from 'vitest'

import robots from '@/app/robots'

describe('robots.txt', () => {
  it('bloqueia a indexação de toda a plataforma interna', () => {
    expect(robots().rules).toEqual([{ userAgent: '*', disallow: '/' }])
  })

  it('não anuncia sitemap', () => {
    expect(robots().sitemap).toBeUndefined()
  })
})
