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
  heroBody: 'MSc Data Analytics at the University of Hildesheim, after a cyber security degree. I build compliance tooling, AR safety training and machine learning experiments.',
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
  emailMe: 'Email me',
  email: 'Email',
  country: 'Germany',
  hello: ['Hello', 'Hallo', 'မင်္ဂလာပါ'],
  portraitHint: 'psst: it reacts to your cursor. try clicking.',
  portraitAlt: 'Black and white particle portrait of Nann Wutt Yee Win',
  hereNow: 'Hildesheim',
  manifesto: 'I like *data* that survives questions. *Security* that is built in, not bolted on. *AI* you can actually audit. I study how to make all three true at once, and I build things to prove it.',
  projectsIntro2: 'Every project has a live demo. Open one and poke around.',
  cursor: { open: 'open', drag: 'drag', play: 'play', badge: 'drag me' },
  demo: { live: 'live demo', play: 'Play demo', pause: 'Pause demo', scrub: 'Scrub through the demo', sim: 'simulated, not real project output', model: 'Interactive model', video: 'Real demo video' },
  journey: 'Three languages. Still adding.',
  journeyNodes: [['Burmese', 'mother tongue'], ['Singapore', 'English · 2021–24'], ['Hildesheim', 'Deutsch · 2026–']],
  contact: 'Say hello. I reply well inside 72 hours.',
  term: {
    prompt: 'nann@hildesheim ~ %',
    intro: 'Type a command or tap one below. Try "help".',
    placeholder: 'type a command',
    run: 'Run',
    chips: ['whoami', 'projects', 'skills', 'sudo hire nann', 'cv'],
    notFound: (c: string) => `command not found: ${c}. try "help"`,
    help: ['commands:', '  whoami    who is this', '  projects  what I have built', '  skills    what I work with', '  ls        look around', '  cat       say hi to the cat', '  tars      check my settings', '  offer     a deal', '  cv        download my CV', '  email     open your mail client', '  github    open my GitHub', '  linkedin  open my LinkedIn', '  clear     tidy up', '  (there may be others)'],
    whoami: ['Nann Wutt Yee Win. MSc Data Analytics, cyber security degree.', 'Speaks Burmese, English and a growing amount of German.', 'Thinks AI should be able to explain itself.'],
    projects: ['firstseen   CRA deadline tracker for Jira and Confluence', 'umbra       AR radiation safety lens for Snap Spectacles', 'procurement 3rd place hackathon AI agent', 'hyperband    HPO research seminar and simulation', 'ai-act      risk governance term paper', 'electsg     e-voting system', 'movie-recs   rating prediction'],
    skills: ['ai/ml       Python, PyTorch, TensorFlow, MPI', 'full-stack  TypeScript, React, Django, SQL', 'security    pen testing, EU CRA, EU AI Act'],
    ls: ['about.txt  projects/  skills.txt  cv.pdf  secrets/ (permission denied)'],
    coffee: ['418: I am a portfolio, not a teapot.'],
    cat: [' /\\_/\\', '( o.o )  meow.', ' > ^ <'],
    tars: ['TARS online.', 'humour: 85%  honesty: 95%  curiosity: 100%', 'honesty is configurable. tact is not.'],
    offer: ['I am going to make you an offer you cannot refuse:', 'a coffee chat and a very good README.', '(try: sudo hire nann)'],
    sudoHire: ['[sudo] password for recruiter: ********', 'Access granted. Opening your mail client...'],
    sudo: ['recruiter is not in the sudoers file. This incident will be reported.'],
    hire: ['permission denied. try: sudo hire nann'],
    opening: (what: string) => `opening ${what}...`,
  },
  petCat: 'A black cat. Click to pet it.',
  catSays: ['mrrp?', 'meow.', 'prrrr', 'no treats here'],
  eyesNote: 'You reached the bottom. The cat noticed.',
  projectsIntroFine: 'Hover a title for a live preview. Click to open the case study.',
  projectsIntroTouch: 'Tap a project to open its case study.',
  caseBack: 'All projects', casePrev: 'Previous', caseNext: 'Next', caseNextUp: 'Next project', links: 'Links',
  story: 'The story so far',
  kinds: { work: 'Work', study: 'Study', award: 'Award' },
  motto: 'I have no idea what I’m doing, but I’m doing it anyway.',
  mottoLabel: 'motto',
  settingsTitle: 'nann.settings',
  settings: [['humour', 85], ['honesty', 95], ['curiosity', 100]] as [string, number][],
  settingsNote: 'the other 5% of honesty is tact',
  onRepeat: 'On repeat',
  admit: 'ADMIT ONE',
  tickets: [['Interstellar', 'for the honesty settings, the bookshelf and the black hole'], ['The Godfather', 'for the lighting, the patience and the offers']] as [string, string][],
  badge: { role: 'Data · Security · AI', access: 'ACCESS: ALL PROJECTS', valid: 'valid until: curious', alt: 'Photo of Nann Wutt Yee Win on a staff badge' },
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
  heroBody: 'M.Sc. Data Analytics an der Universität Hildesheim, nach einem Abschluss in Cybersicherheit. Ich baue Compliance-Werkzeuge, AR-Sicherheitstrainings und Experimente zum maschinellen Lernen.',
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
  emailMe: 'E-Mail schreiben',
  email: 'E-Mail',
  country: 'Deutschland',
  hello: ['Hello', 'Hallo', 'မင်္ဂလာပါ'],
  portraitHint: 'psst: es reagiert auf Ihren Cursor. Klicken Sie ruhig.',
  portraitAlt: 'Schwarz-weißes Partikelporträt von Nann Wutt Yee Win',
  hereNow: 'Hildesheim',
  manifesto: 'Ich mag *Daten*, die Rückfragen überstehen. *Sicherheit*, die von Anfang an eingebaut ist und nicht nachträglich drangeschraubt. *KI*, die man wirklich prüfen kann. Ich erforsche, wie alle drei zugleich gelingen, und ich baue Dinge, die es beweisen.',
  projectsIntro2: 'Jedes Projekt hat eine Live-Demo. Öffnen Sie eine und probieren Sie sie aus.',
  cursor: { open: 'öffnen', drag: 'ziehen', play: 'play', badge: 'zieh mich' },
  demo: { live: 'Live-Demo', play: 'Demo abspielen', pause: 'Demo pausieren', scrub: 'In der Demo spulen', sim: 'simuliert, keine echte Projektausgabe', model: 'Interaktives Modell', video: 'Echtes Demovideo' },
  journey: 'Drei Sprachen. Es werden mehr.',
  journeyNodes: [['Birmanisch', 'Muttersprache'], ['Singapur', 'Englisch · 2021–24'], ['Hildesheim', 'Deutsch · 2026–']],
  contact: 'Sagen Sie Hallo. Ich antworte locker innerhalb von 72 Stunden.',
  term: {
    prompt: 'nann@hildesheim ~ %',
    intro: 'Geben Sie einen Befehl ein oder tippen Sie einen an. Versuchen Sie „help“.',
    placeholder: 'Befehl eingeben',
    run: 'Ausführen',
    chips: ['whoami', 'projects', 'skills', 'sudo hire nann', 'cv'],
    notFound: (c: string) => `Befehl nicht gefunden: ${c}. Versuchen Sie „help“`,
    help: ['Befehle:', '  whoami    wer ist das', '  projects  was ich gebaut habe', '  skills    womit ich arbeite', '  ls        umsehen', '  cat       die Katze begrüßen', '  tars      meine Einstellungen', '  offer     ein Angebot', '  cv        Lebenslauf herunterladen', '  email     Mailprogramm öffnen', '  github    mein GitHub öffnen', '  linkedin  mein LinkedIn öffnen', '  clear     aufräumen', '  (es gibt vielleicht noch mehr)'],
    whoami: ['Nann Wutt Yee Win. M.Sc. Data Analytics, Abschluss in Cybersicherheit.', 'Spricht Birmanisch, Englisch und immer mehr Deutsch.', 'Findet, KI sollte sich erklären können.'],
    projects: ['firstseen   CRA-Fristen für Jira und Confluence', 'umbra       AR-Strahlenschutz für Snap Spectacles', 'procurement KI-Agent, 3. Platz im Hackathon', 'hyperband    HPO-Forschungsseminar und Simulation', 'ai-act      Hausarbeit zur Risikosteuerung', 'electsg     elektronisches Wahlsystem', 'movie-recs   Bewertungsvorhersage'],
    skills: ['ki/ml       Python, PyTorch, TensorFlow, MPI', 'full-stack  TypeScript, React, Django, SQL', 'sicherheit pen testing, EU CRA, EU AI Act'],
    ls: ['about.txt  projects/  skills.txt  cv.pdf  secrets/ (Zugriff verweigert)'],
    coffee: ['418: Ich bin ein Portfolio, keine Teekanne.'],
    cat: [' /\\_/\\', '( o.o )  miau.', ' > ^ <'],
    tars: ['TARS online.', 'Humor: 85 %  Ehrlichkeit: 95 %  Neugier: 100 %', 'Ehrlichkeit ist einstellbar. Taktgefühl nicht.'],
    offer: ['Ich mache Ihnen ein Angebot, das Sie nicht ablehnen können:', 'ein Kaffeegespräch und ein sehr gutes README.', '(versuchen Sie: sudo hire nann)'],
    sudoHire: ['[sudo] Passwort für recruiter: ********', 'Zugriff gewährt. Mailprogramm wird geöffnet...'],
    sudo: ['recruiter steht nicht in der sudoers-Datei. Dieser Vorfall wird gemeldet.'],
    hire: ['Zugriff verweigert. Versuchen Sie: sudo hire nann'],
    opening: (what: string) => `öffne ${what}...`,
  },
  petCat: 'Eine schwarze Katze. Klicken zum Streicheln.',
  catSays: ['mrrp?', 'miau.', 'prrrr', 'hier gibt es keine Leckerli'],
  eyesNote: 'Sie sind ganz unten angekommen. Die Katze hat es bemerkt.',
  projectsIntroFine: 'Fahren Sie über einen Titel für eine Live-Vorschau. Klicken öffnet die Fallstudie.',
  projectsIntroTouch: 'Tippen Sie auf ein Projekt, um die Fallstudie zu öffnen.',
  caseBack: 'Alle Projekte', casePrev: 'Zurück', caseNext: 'Weiter', caseNextUp: 'Nächstes Projekt', links: 'Links',
  story: 'Bisher geschah',
  kinds: { work: 'Arbeit', study: 'Studium', award: 'Auszeichnung' },
  motto: 'Ich habe keine Ahnung, was ich tue, aber ich tue es trotzdem.',
  mottoLabel: 'Leitspruch',
  settingsTitle: 'nann.einstellungen',
  settings: [['Humor', 85], ['Ehrlichkeit', 95], ['Neugier', 100]],
  settingsNote: 'die übrigen 5 % Ehrlichkeit sind Taktgefühl',
  onRepeat: 'Läuft in Dauerschleife',
  admit: 'EINTRITT',
  tickets: [['Interstellar', 'wegen der Ehrlichkeitseinstellung, dem Bücherregal und dem Schwarzen Loch'], ['Der Pate', 'wegen des Lichts, der Geduld und der Angebote']],
  badge: { role: 'Daten · Sicherheit · KI', access: 'ZUGANG: ALLE PROJEKTE', valid: 'gültig bis: neugierig', alt: 'Foto von Nann Wutt Yee Win auf einem Mitarbeiterausweis' },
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
