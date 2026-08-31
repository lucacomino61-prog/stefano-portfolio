import { notFound } from 'next/navigation'

import { Contact } from '@/components/sections/Contact'
import { Hero } from '@/components/sections/Hero'
import { Manifesto } from '@/components/sections/Manifesto'
import { Process } from '@/components/sections/Process'
import { isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'

/** Project data is revalidated hourly once the work section lands. */
export const revalidate = 3600

export default async function Page(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params
  if (!isLocale(locale)) notFound()

  const dict = getDictionary(locale)

  return (
    <>
      <Hero dict={dict.hero} />
      <Manifesto dict={dict.manifesto} label={dict.nav.items.manifesto} />
      {/* WORK and CASE STUDY are deliberately absent until the real projects
          and assets land. They are not stubbed with plausible fiction. */}
      <Process dict={dict.process} label={dict.nav.items.process} />
      <Contact dict={dict.contact} locale={locale} label={dict.nav.items.contact} />
    </>
  )
}
