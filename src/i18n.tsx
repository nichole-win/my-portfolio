import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { languages, projects, skills, timeline, type Category } from './data'
import { languagesDe, projectsDe, skillsDe, timelineDe } from './data.de'

export type Lang = 'en' | 'de'

const en = {
  title: 'Nann Wutt Yee Win · Data Analytics, Cyber Security, Trustworthy AI',
  description: 'Portfolio of Nann Wutt Yee Win, MSc Data Analytics student at the University of Hildesheim. Projects in EU compliance tooling, AR safety training, machine learning and AI governance.',
  skip: 'Skip to content',
  backToTop: 'back to top',
  sections: 'Sections',
  nav: { projects: 'Projects', timeline: 'Timeline', skills: 'Skills' },
  toLight: 'Switch to light mode',
  toDark: 'Switch to dark mode',
  languageGroup: 'Language',
  heroLead: 'I work where ',
  heroJoin: ' and ',
  heroTail: ' meet.',
  domains: ['Data Analytics', 'Cyber Security', 'Trustworthy AI'],
  heroBody: 'MSc Data Analytics student at the University of Hildesheim with a cyber security degree. I build compliance tooling, AR safety training and machine learning experiments, and study how AI should be governed.',
  viewProjects: 'View Projects',
  downloadCv: 'Download CV',
  portrait: 'Portrait of Nann Wutt Yee Win',
  place: 'Hildesheim, DE',
  since: 'MSc, since 2026',
  projectsHeading: 'Projects and research',
  projectsIntro: 'Open any one for the problem, approach and stack.',
  filterLabel: 'Filter projects',
  shown: 'projects shown',
  categories: { All: 'All', 'AI & Research': 'AI & Research', 'Security & Systems': 'Security & Systems', 'AR & Spatial': 'AR & Spatial' } as Record<'All' | Category, string>,
  close: 'Close case study',
  demoVideo: 'demo video',
  problem: 'Problem',
  approach: 'Approach and architecture',
  metric: 'Key metric',
  stack: 'Tech stack',
  timelineHeading: 'Experience, education and awards',
  skillsHeading: 'Skills',
  spokenLanguages: 'Languages',
  contactHeading: 'Working on data, security or accountable AI? Write to me.',
  emailMe: 'Email me',
  email: 'Email',
  country: 'Germany',
  art: { clock: 'CRA Art. 14 clock', firstSeen: 'first seen', days: '14d', shadow: 'shadow', signer: 'signer?', tiers: ['unacceptable', 'high', 'limited', 'minimal'] },
}

const de: typeof en = {
  title: 'Nann Wutt Yee Win · Datenanalyse, Cybersicherheit, vertrauenswürdige KI',
  description: 'Portfolio von Nann Wutt Yee Win, M.Sc.-Studium Data Analytics an der Universität Hildesheim. Projekte zu EU-Compliance, AR-Sicherheitstraining, maschinellem Lernen und KI-Governance.',
  skip: 'Zum Inhalt springen',
  backToTop: 'zum Seitenanfang',
  sections: 'Abschnitte',
  nav: { projects: 'Projekte', timeline: 'Werdegang', skills: 'Skills' },
  toLight: 'Zum hellen Modus wechseln',
  toDark: 'Zum dunklen Modus wechseln',
  languageGroup: 'Sprache',
  heroLead: 'Ich arbeite dort, wo ',
  heroJoin: ' und ',
  heroTail: ' zusammentreffen.',
  domains: ['Datenanalyse', 'Cybersicherheit', 'vertrauenswürdige KI'],
  heroBody: 'M.Sc.-Studium Data Analytics an der Universität Hildesheim, mit einem Abschluss in Cybersicherheit. Ich baue Compliance-Werkzeuge, AR-Sicherheitstrainings und Experimente zum maschinellen Lernen und beschäftige mich damit, wie KI reguliert werden sollte.',
  viewProjects: 'Projekte ansehen',
  downloadCv: 'Lebenslauf (Englisch)',
  portrait: 'Porträt von Nann Wutt Yee Win',
  place: 'Hildesheim, DE',
  since: 'M.Sc. seit 2026',
  projectsHeading: 'Projekte und Forschung',
  projectsIntro: 'Öffnen Sie ein Projekt für Problem, Ansatz und Technik.',
  filterLabel: 'Projekte filtern',
  shown: 'Projekte angezeigt',
  categories: { All: 'Alle', 'AI & Research': 'KI & Forschung', 'Security & Systems': 'Sicherheit & Systeme', 'AR & Spatial': 'AR & Räumlich' },
  close: 'Fallstudie schließen',
  demoVideo: 'Demovideo',
  problem: 'Problem',
  approach: 'Ansatz und Architektur',
  metric: 'Kennzahl',
  stack: 'Technologien',
  timelineHeading: 'Erfahrung, Ausbildung und Auszeichnungen',
  skillsHeading: 'Kenntnisse',
  spokenLanguages: 'Sprachen',
  contactHeading: 'Sie arbeiten an Daten, Sicherheit oder verantwortungsvoller KI? Schreiben Sie mir.',
  emailMe: 'E-Mail schreiben',
  email: 'E-Mail',
  country: 'Deutschland',
  art: { clock: 'Fristen nach CRA Art. 14', firstSeen: 'Hinweis', days: '14 T', shadow: 'Schatten', signer: 'wer?', tiers: ['unannehmbar', 'hoch', 'begrenzt', 'minimal'] },
}

const projectsGerman = projects.map((p) => {
  const { metricLabel, metricValue, linkLabels, ...text } = projectsDe[p.id] ?? {}
  return {
    ...p,
    ...text,
    metric: p.metric && { value: metricValue ?? p.metric.value, label: metricLabel ?? p.metric.label },
    links: p.links.map((l, i) => ({ ...l, label: linkLabels?.[i] ?? l.label })),
  }
})

const content = {
  en: { t: en, projects, timeline, skills, languages },
  de: { t: de, projects: projectsGerman, timeline: timelineDe, skills: skillsDe, languages: languagesDe },
}

const Context = createContext({ lang: 'en' as Lang, setLang: (_: Lang) => {}, ...content.en })
export const useLang = () => useContext(Context)

// ?lang=de wins, so a German link can be shared; otherwise the saved choice.
function initialLang(): Lang {
  const asked = new URLSearchParams(location.search).get('lang')
  if (asked === 'de' || asked === 'en') return asked
  try { return localStorage.getItem('lang') === 'de' ? 'de' : 'en' } catch { return 'en' }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = content[lang].t.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', content[lang].t.description)
  }, [lang])
  const value = useMemo(() => ({
    lang,
    setLang: (next: Lang) => {
      setLang(next)
      try { localStorage.setItem('lang', next) } catch { /* storage blocked */ }
      const url = new URL(location.href)
      if (url.searchParams.has('lang')) { url.searchParams.set('lang', next); history.replaceState(null, '', url) }
    },
    ...content[lang],
  }), [lang])
  return <Context.Provider value={value}>{children}</Context.Provider>
}
