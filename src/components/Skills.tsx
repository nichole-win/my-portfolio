import { useLang } from '../i18n'
import Reveal from './Reveal'

export default function Skills() {
  const { t, languages, skills } = useLang()
  return (
    <section id="skills" className="border-t border-line py-24 sm:py-32">
      <Reveal className="shell">
        <h2 className="h-section">{t.skillsHeading}</h2>
        <dl className="mt-12 divide-y divide-line border-y border-line">
          {skills.map((g) => (
            <div key={g.items[0]} className="grid gap-4 py-7 lg:grid-cols-[18rem_1fr]">
              <dt className="font-bold">{g.domain}</dt>
              <dd>
                <ul className="flex flex-wrap gap-2 font-mono text-xs">
                  {g.items.map((s) => (
                    <li key={s} className="rounded-md border border-line bg-surface px-2.5 py-1.5 transition-colors hover:border-accent">{s}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
          <div className="grid gap-4 py-7 lg:grid-cols-[18rem_1fr]">
            <dt className="font-bold">{t.spokenLanguages}</dt>
            <dd className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
              {languages.map(([name, level]) => (
                <span key={name}>{name} <span className="font-mono text-xs text-muted">{level}</span></span>
              ))}
            </dd>
          </div>
        </dl>
      </Reveal>
    </section>
  )
}
