import { GateText } from '@/components/motion/GateText'
import { Magnetic } from '@/components/motion/Magnetic'
import { GateMount } from '@/components/three/GateMount'
import { CircledTake } from '@/components/ui/CircledTake'
import { GridPattern } from '@/components/ui/GridPattern'
import type { Dictionary } from '@/lib/i18n/dictionaries'

/**
 * The first viewport is a thesis, not a header.
 *
 * Three text elements only: the name, the role, the action. Everything the
 * brief might otherwise have put here (positioning line, languages,
 * availability) lives further down, where it does not compete with the frame.
 *
 * The name is the LCP element. It is real DOM text sitting over the gate, never
 * anything rendered in WebGL, so the largest paint does not wait on a shader.
 *
 * Height subtracts the mobile rail. Below the pin breakpoint the rail is a
 * 2.75rem strip at the top of the page and main carries matching padding, so a
 * plain 100svh here would push the action below the fold on exactly the devices
 * with the least room to spare.
 */
export function Hero({ dict }: { dict: Dictionary['hero'] }) {
  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100svh-2.75rem)] flex-col justify-end overflow-hidden lg:min-h-svh"
    >
      {/* Fallback beneath the canvas: what reduced motion, a failed WebGL
          context, or the moments before hydration actually see. */}
      <div aria-hidden="true" className="absolute inset-0 z-0 bg-gate">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_38%,transparent_30%,var(--ground)_100%)]" />
      </div>

      <GateMount />

      {/* The ground glass. A focusing screen is etched with a grid, and this is
          that etching: dashed because it is scribed rather than printed, and
          masked to a soft ellipse so it concentrates where the operator frames
          and never reaches the name. It sits above the canvas because the
          screen is in front of the film, not behind it. */}
      <GridPattern
        width={88}
        height={88}
        strokeDasharray="3 6"
        className="z-[2] stroke-rule-strong/70 [mask-image:radial-gradient(120%_75%_at_50%_38%,black,transparent_72%)]"
      />

      {/* Aperture marks. A camera operator frames against these, and the name
          is set inside them. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[var(--gutter)] z-[2] opacity-45"
      >
        <span className="absolute top-0 left-0 h-4 w-px bg-rule-strong" />
        <span className="absolute top-0 left-0 h-px w-4 bg-rule-strong" />
        <span className="absolute top-0 right-0 h-4 w-px bg-rule-strong" />
        <span className="absolute top-0 right-0 h-px w-4 bg-rule-strong" />
        <span className="absolute bottom-0 left-0 h-4 w-px bg-rule-strong" />
        <span className="absolute bottom-0 left-0 h-px w-4 bg-rule-strong" />
        <span className="absolute right-0 bottom-0 h-4 w-px bg-rule-strong" />
        <span className="absolute right-0 bottom-0 h-px w-4 bg-rule-strong" />
      </div>

      <div className="relative z-10 px-[var(--gutter)] pb-[clamp(2rem,6vh,4.5rem)]">
        <h1 className="font-display text-[clamp(3.5rem,14vw,10.5rem)] leading-[0.82] font-semibold tracking-[-0.045em] [font-stretch:88%]">
          <GateText text={dict.name} />
        </h1>

        <div className="mt-[clamp(1.25rem,3vh,2.25rem)] flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-rule pt-5">
          <p className="max-w-[36ch] font-display text-[clamp(0.95rem,1.6vw,1.2rem)] text-ink-muted">
            {dict.role}
          </p>
          <Magnetic>
            <CircledTake href="#contact">{dict.cta}</CircledTake>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}
