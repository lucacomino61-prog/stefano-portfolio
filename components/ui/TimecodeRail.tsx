'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

import { LOCALES, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries'
import { getScroller, scrollToTarget } from '@/lib/motion/scroller'
import { onFrame } from '@/lib/motion/ticker'
import type { Scene } from '@/lib/sections'

/** The page is treated as a two minute reel running at 24 frames per second. */
const FPS = 24
const REEL_SECONDS = 120

function pad(value: number): string {
  return value.toString().padStart(2, '0')
}

function timecode(progress: number): string {
  const frames = Math.max(0, Math.min(1, progress)) * REEL_SECONDS * FPS
  const whole = Math.floor(frames)
  const seconds = Math.floor(whole / FPS)
  return [
    pad(Math.floor(seconds / 3600)),
    pad(Math.floor(seconds / 60) % 60),
    pad(seconds % 60),
    pad(whole % FPS),
  ].join(':')
}

/**
 * The timecode rail is the site's navigation and its scroll progress in one
 * object, because in this world they are the same object: an edit decision
 * list is a set of scenes addressed by timecode.
 *
 * Scenes come in as props from lib/sections.ts rather than being discovered
 * from the DOM, so the navigation renders on the server and a section that does
 * not exist yet cannot produce a link that goes nowhere.
 */
export function TimecodeRail({
  nav,
  locale,
  scenes,
}: {
  nav: Dictionary['nav']
  locale: Locale
  scenes: Scene[]
}) {
  const readout = useRef<HTMLSpanElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    if (scenes.length === 0) return

    // Everything the loop needs is measured here and cached. Nothing inside the
    // frame callback touches the DOM at all: scrollHeight and bounding boxes
    // obviously force layout, but so can window.scrollY once transforms have
    // been written this frame, which is why the loop reads Lenis instead.
    let maxScroll = 1
    let viewportHeight = window.innerHeight
    let offsets: number[] = []

    const measure = () => {
      viewportHeight = window.innerHeight
      maxScroll = Math.max(1, document.documentElement.scrollHeight - viewportHeight)
      offsets = scenes.map((scene) => {
        const el = document.getElementById(scene.id)
        return el ? el.getBoundingClientRect().top + window.scrollY : 0
      })
    }
    measure()

    let lastCode = ''
    let lastActive = -1

    const stop = onFrame(() => {
      // Lenis's cached position rather than window.scrollY, which can force a
      // style and layout flush once transforms have been written this frame.
      const lenis = getScroller()
      const y = lenis ? lenis.scroll : window.scrollY
      const code = timecode(y / maxScroll)
      if (code !== lastCode && readout.current) {
        readout.current.textContent = code
        lastCode = code
      }

      // The active scene is the last one whose top has passed the upper third.
      const line = y + viewportHeight * 0.34
      let active = 0
      for (let i = 0; i < offsets.length; i += 1) {
        if (offsets[i] !== undefined && line >= (offsets[i] as number)) active = i
      }
      if (active !== lastActive && list.current) {
        const items = list.current.querySelectorAll<HTMLElement>('[data-scene-link]')
        items.forEach((item, index) => {
          item.dataset.active = index === active ? 'true' : 'false'
        })
        lastActive = active
      }
    })

    window.addEventListener('resize', measure)
    return () => {
      stop()
      window.removeEventListener('resize', measure)
    }
  }, [scenes])

  const restOfPath = pathname.replace(/^\/[^/]+/, '')

  return (
    <nav
      aria-label={nav.sections}
      className="pointer-events-none fixed inset-x-0 top-0 z-40 flex h-11 items-center justify-between border-b border-rule bg-ground/85 px-[var(--gutter)] backdrop-blur-sm lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:h-svh lg:w-[var(--rail)] lg:flex-col lg:items-stretch lg:justify-between lg:border-r lg:border-b-0 lg:px-0 lg:py-5 lg:backdrop-blur-none"
    >
      <span
        ref={readout}
        aria-hidden="true"
        className="tabular pointer-events-none text-[10px] leading-none tracking-[0.08em] text-ink-muted lg:px-3"
      >
        00:00:00:00
      </span>

      <ul
        ref={list}
        className="pointer-events-auto hidden lg:flex lg:flex-col lg:gap-px lg:px-3"
      >
        {scenes.map((scene, index) => (
          <li key={scene.id}>
            <a
              href={`#${scene.id}`}
              data-scene-link
              data-active="false"
              onClick={(event) => {
                event.preventDefault()
                scrollToTarget(`#${scene.id}`)
              }}
              className="group flex items-baseline gap-1.5 py-1 text-[10px] tracking-[0.08em] text-ink-muted uppercase transition-colors duration-[var(--f4)] hover:text-ink data-[active=true]:text-mark"
            >
              <span className="tabular opacity-60">{pad(index + 1)}</span>
              <span className="truncate">{scene.label}</span>
            </a>
          </li>
        ))}
      </ul>

      <ul className="pointer-events-auto flex items-center gap-2 lg:flex-col lg:items-start lg:gap-0.5 lg:px-3">
        {LOCALES.map((code) => (
          <li key={code}>
            <a
              href={`/${code}${restOfPath}`}
              hrefLang={code}
              aria-current={code === locale ? 'true' : undefined}
              className="tabular text-[10px] tracking-[0.12em] text-ink-muted uppercase transition-colors duration-[var(--f4)] hover:text-ink aria-[current]:text-mark"
            >
              {code}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
