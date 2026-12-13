import { useEffect, useRef, useState } from 'react'
import { profile } from '../data'
import { useLang } from '../i18n'

interface Line { k: 'in' | 'out'; s: string }

export default function Terminal() {
  const { t } = useLang()
  const T = t.term
  const [lines, setLines] = useState<Line[]>([{ k: 'out', s: T.intro }])
  const [val, setVal] = useState('')
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }) }, [lines])

  const go = (href: string, newTab = true) => { if (newTab) window.open(href, '_blank', 'noopener'); else location.href = href }

  const run = (raw: string) => {
    const cmd = raw.trim().replace(/\s+/g, ' ')
    if (!cmd) return
    const c = cmd.toLowerCase()
    if (c === 'clear') { setLines([]); return }
    let out: string[] = []
    let act: (() => void) | null = null
    if (c === 'help') out = T.help
    else if (c === 'whoami') out = T.whoami
    else if (c === 'projects') out = T.projects
    else if (c === 'skills') out = T.skills
    else if (c === 'ls') out = T.ls
    else if (c === 'coffee' || c === 'tea') out = T.coffee
    else if (c === 'cat' || c === 'meow') out = T.cat
    else if (c === 'tars') out = T.tars
    else if (c === 'offer' || c === 'godfather') out = T.offer
    else if (c === 'cv') { out = [T.opening('cv.pdf')]; act = () => { const a = document.createElement('a'); a.href = profile.cv; a.download = ''; a.click() } }
    else if (c === 'email') { out = [T.opening('mail')]; act = () => go(`mailto:${profile.email}`, false) }
    else if (c === 'github') { out = [T.opening('github')]; act = () => go(profile.github) }
    else if (c === 'linkedin') { out = [T.opening('linkedin')]; act = () => go(profile.linkedin) }
    else if (c === 'sudo hire nann') { out = T.sudoHire; act = () => setTimeout(() => go(`mailto:${profile.email}`, false), 1100) }
    else if (c.startsWith('sudo')) out = T.sudo
    else if (c.startsWith('hire')) out = T.hire
    else out = [T.notFound(cmd.split(' ')[0])]
    setLines((l) => [...l, { k: 'in', s: cmd }, ...out.map((s) => ({ k: 'out' as const, s }))])
    act?.()
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line-hi bg-surface font-mono text-[13px]">
      <div ref={log} role="log" aria-live="polite" tabIndex={0} className="h-64 overflow-y-auto whitespace-pre-wrap break-words p-4 leading-relaxed">
        {lines.map((l, i) => (
          <p key={i} className={l.k === 'in' ? 'text-fg' : 'text-muted'}>
            {l.k === 'in' && <span className="text-accent">{T.prompt} </span>}{l.s}
          </p>
        ))}
      </div>
      <form className="flex items-center gap-2 border-t border-line px-4" onSubmit={(e) => { e.preventDefault(); run(val); setVal('') }}>
        <span className="shrink-0 text-accent" aria-hidden>{T.prompt}</span>
        <input value={val} onChange={(e) => setVal(e.target.value)} aria-label={T.placeholder} placeholder={T.placeholder}
          autoCapitalize="off" autoCorrect="off" spellCheck={false}
          className="min-h-12 w-full min-w-0 bg-transparent text-fg outline-none placeholder:text-muted/60" />
        <button className="sr-only" type="submit">{T.run}</button>
      </form>
      <div className="flex flex-wrap gap-2 border-t border-line p-3">
        {T.chips.map((c) => (
          <button key={c} onClick={() => run(c)} className="min-h-9 rounded-md border border-line px-3 text-xs text-muted transition-colors hover:border-accent hover:text-fg">{c}</button>
        ))}
      </div>
    </div>
  )
}
