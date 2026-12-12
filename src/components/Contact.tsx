import { Download, Mail } from 'lucide-react'
import { profile } from '../data'
import { useLang } from '../i18n'
import { GithubIcon, LinkedinIcon } from './icons'
import Reveal from './Reveal'
import Terminal from './Terminal'
import Badge from './Badge'

export default function Contact() {
  const { t, lang } = useLang()
  return (
    <section id="contact" className="overflow-hidden border-t border-line py-24 sm:py-32">
      <Reveal className="shell grid items-center gap-16 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="h-section max-w-xl">{t.contact}</h2>
          <a href={`mailto:${profile.email}`} className="link mt-5 inline-block break-all font-mono text-lg text-accent sm:text-2xl">{profile.email}</a>
          <div className="mt-8"><Terminal key={lang} /></div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a className="btn btn-primary" href={`mailto:${profile.email}`}><Mail size={16} />{t.emailMe}</a>
            <a className="btn" href={profile.cv} download><Download size={16} />{t.downloadCv}</a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer"><GithubIcon />GitHub</a>
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer"><LinkedinIcon />LinkedIn</a>
          </div>
        </div>
        <Badge />
      </Reveal>
    </section>
  )
}
