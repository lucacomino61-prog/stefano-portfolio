'use client'

import { useEffect, useRef } from 'react'

import { MEDIA, ScrollTrigger, gsap } from '@/lib/motion/gsap'
import type { Dictionary } from '@/lib/i18n/dictionaries'

/**
 * One statement, revealed word by word against the scrollbar.
 *
 * The reveal is scrubbed rather than triggered: the words track the scroll
 * position both ways, so scrolling back up un-reveals them. A one-shot trigger
 * would leave the statement fully lit the moment you glance away and back.
 */
export function Manifesto({
  dict,
  label,
}: {
  dict: Dictionary['manifesto']
  label: string
}) {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('[data-word]')
      if (words.length === 0) return

      const media = gsap.matchMedia()

      // The 0.45 floor is an accessibility constraint, not a taste one. A
      // scrubbed reveal has no transient states: the reader can stop anywhere
      // and stay there, so every value the scrub can hold has to be legible.
      // An earlier 0.12 floor measured about 1.4:1 against the ground. At 0.45
      // the unrevealed word is roughly 3.9:1, which clears AA for text this
      // size, and the stagger plus the y travel still carry the reveal.
      //
      // Desktop: the section pins and the statement resolves across 140% of a
      // viewport, so the words have room to land one at a time.
      media.add(MEDIA.motion, () => {
        gsap.set(words, { opacity: 0.45, y: 18 })
        const tween = gsap.to(words, {
          opacity: 1,
          y: 0,
          ease: 'none',
          stagger: { each: 0.05 },
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: '+=140%',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
        return () => {
          tween.scrollTrigger?.kill()
          tween.kill()
        }
      })

      // Below the pin breakpoint nothing pins. The same reveal runs against the
      // section's own travel through the viewport.
      media.add(MEDIA.compact, () => {
        gsap.set(words, { opacity: 0.45, y: 12 })
        const tween = gsap.to(words, {
          opacity: 1,
          y: 0,
          ease: 'none',
          stagger: { each: 0.04 },
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            end: 'bottom 60%',
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        return () => {
          tween.scrollTrigger?.kill()
          tween.kill()
        }
      })

      // Reduced motion creates no ScrollTrigger at all. The statement is simply
      // legible from the moment it enters the viewport.
      media.add(MEDIA.reduced, () => {
        gsap.set(words, { opacity: 1, y: 0 })
      })

      return () => media.revert()
    }, el)

    return () => {
      ctx.revert()
      ScrollTrigger.refresh()
    }
  }, [])

  const words = dict.statement.split(' ')

  return (
    <section
      ref={root}
      id="manifesto"
      data-scene
      data-scene-label={label}
      className="flex min-h-[100svh] items-center px-[var(--gutter)] py-[clamp(4rem,12vh,9rem)]"
    >
      <h2 className="max-w-[18ch] font-display text-[clamp(1.9rem,5.2vw,4.5rem)] leading-[1.05] font-medium tracking-[-0.035em] text-balance">
        {words.map((word, index) => (
          <span key={`${word}-${index}`} data-word className="inline-block will-change-transform">
            {word}
            {index < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </h2>
    </section>
  )
}
