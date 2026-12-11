import { useLang } from '../i18n'
import Reveal from './Reveal'

export default function Timeline() {
  const { t, timeline } = useLang()
  return (
    <section id="timeline" className="border-t border-line py-24 sm:py-32">
      <div className="shell">
        <h2 className="h-section">{t.timelineHeading}</h2>
        {timeline.map((group) => (
          <Reveal key={group.items[0].org} className="mt-14 grid gap-6 lg:grid-cols-[14rem_1fr]">
            <h3 className="text-lg font-bold">{group.heading}</h3>
            <ol className="border-l border-line-hi">
              {group.items.map((item) => (
                <li key={item.org} className="relative grid gap-2 pb-10 pl-7 last:pb-0 sm:grid-cols-[12rem_1fr] sm:gap-6">
                  <span className="absolute -left-[5px] top-2 size-[9px] rounded-full border border-accent bg-bg" aria-hidden />
                  <span className="h-fit w-fit rounded-md border border-line px-2.5 py-1 font-mono text-xs text-muted">{item.date}</span>
                  <div>
                    <h4 className="font-bold">{item.title}</h4>
                    <p className="text-muted">{item.org}</p>
                    {item.points.length > 0 && (
                      <ul className="mt-3 max-w-prose space-y-1.5 text-sm leading-relaxed text-muted">
                        {item.points.map((pt) => <li key={pt}>{pt}</li>)}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
