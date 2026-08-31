import { ContactForm } from '@/components/sections/ContactForm'
import { GridPattern } from '@/components/ui/GridPattern'
import type { Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries'

/**
 * The contact sheet.
 *
 * The brief allowed "subtle 3D or canvas backdrop that idles at low cost"
 * here. It gets neither, on purpose: a second canvas would mean a second WebGL
 * context for decoration alone. The form itself is the report, ruled the way
 * the rest of the world is ruled, which costs nothing and says more.
 */
export function Contact({
  dict,
  locale,
  label,
}: {
  dict: Dictionary['contact']
  locale: Locale
  label: string
}) {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL

  return (
    <section
      id="contact"
      data-scene
      data-scene-label={label}
      className="relative isolate overflow-hidden border-t border-rule px-[var(--gutter)] py-[clamp(4rem,12vh,8rem)]"
    >
      {/* The sheet's own ruling. Denser and solid here, because a report is
          printed on ruled stock rather than scribed like a focusing screen.
          Masked away from the foot so it never competes with the form. */}
      <GridPattern
        width={32}
        height={32}
        className="-z-10 stroke-rule/60 [mask-image:linear-gradient(to_bottom,black,transparent_65%)]"
      />
      <h2 className="max-w-[16ch] font-display text-[clamp(1.9rem,5vw,4rem)] leading-[1.03] font-medium tracking-[-0.035em]">
        {dict.heading}
      </h2>
      <p className="mt-4 max-w-[46ch] text-[clamp(0.95rem,1.4vw,1.1rem)] text-ink-muted">
        {dict.intro}
      </p>

      <div className="mt-[clamp(2.5rem,6vh,4rem)]">
        <ContactForm dict={dict} locale={locale} />
      </div>

      {/* The form genuinely needs JavaScript: the time-trap token is fetched,
          not rendered. Rather than pretend otherwise with a fallback that
          would be rejected by the server, offer the real alternative. */}
      <noscript>
        <p className="mt-8 max-w-[46ch] text-ink-muted">
          {dict.noScript}{' '}
          {email ? (
            <a className="text-mark underline underline-offset-4" href={`mailto:${email}`}>
              {email}
            </a>
          ) : null}
        </p>
      </noscript>
    </section>
  )
}
