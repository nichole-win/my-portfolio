export const profile = {
  name: 'Nann Wutt Yee Win',
  email: 'nannwutt2002@gmail.com',
  github: 'https://github.com/nichole-win',
  linkedin: 'https://www.linkedin.com/in/nann-wutt-yee-win',
  cv: `${import.meta.env.BASE_URL}Nann_Wutt_Yee_Win_CV.pdf`,
  photo: `${import.meta.env.BASE_URL}profile.jpg`,
}

export type Category = 'AI & Research' | 'Security & Systems' | 'AR & Spatial'
export const categories = ['All', 'AI & Research', 'Security & Systems', 'AR & Spatial'] as const

export type ArtKind = 'deadlines' | 'scatter' | 'halving' | 'tiers' | 'podium' | 'ring' | 'matrix'

export interface Project {
  id: string
  title: string
  subtitle: string
  summary: string
  category: Category
  date: string
  art: ArtKind
  metric?: { value: string; label: string }
  problem: string
  approach: string[]
  stack: string[]
  links: { label: string; href: string }[]
  note?: string
  video?: string
}

// Array order is the bento order for the "All" view.
export const projects: Project[] = [
  {
    id: 'firstseen',
    title: 'FirstSeen',
    subtitle: 'Jira & Confluence Forge app for EU Cyber Resilience Act compliance',
    summary: 'Determines when an organisation first had evidence of an actively exploited CVE, then tracks the Article 14 reporting deadlines from that moment.',
    category: 'Security & Systems',
    date: 'Dec 2026 – now',
    art: 'deadlines',
    metric: { value: '347', label: 'Vitest tests' },
    problem: 'Under Article 14 of the EU Cyber Resilience Act, reporting an actively exploited vulnerability runs against 24-hour, 72-hour and 14-day deadlines. Meeting them depends on knowing when the organisation first had evidence, and that evidence is scattered across tickets, wiki history and dependency lists.',
    approach: [
      'Full-stack Atlassian Forge app with Forge KVS storage, async event queues and live Jira triggers.',
      'Scans Jira issues, Confluence page history and CycloneDX SBOMs against the OSV and CISA KEV feeds.',
      'Tracks the 24h / 72h / 14d deadlines, with permission-aware evidence review.',
      'Exports a structured Markdown compliance packet.',
    ],
    stack: ['TypeScript', 'React', 'Atlassian Forge', 'Forge KVS', 'CycloneDX', 'OSV', 'CISA KEV', 'Vitest'],
    links: [],
    note: 'The source repository is private. Email me for a walkthrough.',
  },
  {
    id: 'umbra',
    title: 'Umbra',
    subtitle: 'AR radiation safety training lens for Snap Spectacles',
    summary: 'Shows new cath-lab nurses the X-ray scatter they are standing in, at real scale, and where a shield actually protects them.',
    category: 'AR & Spatial',
    date: 'Dec 2026',
    art: 'scatter',
    metric: { value: '29/29', label: 'LEAF scenarios passing' },
    problem: 'Every press of the X-ray pedal scatters radiation off the patient into the room. Nobody can see it, and a dosimeter badge only reports the dose about a month later. Shields protect only inside their shadow, and the hot side moves when the C-arm swings.',
    approach: [
      'Built for the Learn AR with SPECS hackathon: real-scale scatter blooms on the floor, with dynamic shield safe zones.',
      'One dose function drives the floor, dose ring, debrief, coach and tests.',
      'Quantitative debrief, 3D spatial replay, voice-to-text coaching notes and an assessment mode.',
      'Developed with Claude Code, the CLAD plugin and the Lens Studio MCP.',
    ],
    stack: ['Lens Studio 5.25.1', 'TypeScript', 'SIK', 'UI Kit', 'LEAF', 'Claude Code'],
    links: [
      { label: 'Source on GitHub', href: 'https://github.com/te-tee/Umbra' },
      { label: 'Watch on YouTube', href: 'https://www.youtube.com/watch?v=BUvIndKWQ-k' },
    ],
    note: 'A teaching model in relative units, not a dosimeter or medical device. Verified in the Lens Studio preview; not yet tested on Spectacles hardware.',
    video: 'https://www.youtube.com/embed/BUvIndKWQ-k',
  },
  {
    id: 'hackathon',
    title: 'Public Procurement Trust Agent',
    subtitle: 'Smart City Future Hackathon, Hi Zukunft Werk.Stadt, Hildesheim',
    summary: 'An AI assistant that guides public administration staff through municipal procurement, built by a team of three in under 48 hours.',
    category: 'AI & Research',
    date: 'Nov 2026',
    art: 'podium',
    metric: { value: '3rd', label: 'place overall' },
    problem: 'Municipal procurement is full of administrative bottlenecks: requests come in as free text, forms have to be filled in by hand, bids have to be compared fairly, and the people deciding need to be able to explain why. The challenge was to turn that into a working prototype in two days.',
    approach: [
      'Built, as a team of three, an AI assistant that guides staff through the workflow: request intake, a dynamically generated registration form (Anmeldebogen), bid evaluation matrices, and transparent, explainable decision support.',
      'Checks each request against a mock budget and supplier register, so the assistant answers from data and not from guesses.',
      'Keeps human caseworkers in the loop. The agent supports the decision and the person makes it.',
      'Prototype stack: Python, Streamlit, Google Gemini and SQLite, packaged with Docker. The tests mock Gemini, so they run without an API key.',
      'Placed 3rd at the first Smart City Future Hackathon in Hildesheim.',
    ],
    stack: ['Python', 'Streamlit', 'Google Gemini', 'SQLite', 'Docker', 'Explainable AI'],
    note: 'Built with a team of three at Hi Zukunft (Stadt.Labor Hildesheim). The data in the prototype is mock data.',
    links: [{ label: 'Source on GitHub', href: 'https://github.com/te-tee/Procurement-AI-Agent' }],
  },
  {
    id: 'hyperband',
    title: 'Hyperband & Multi-Fidelity HPO',
    subtitle: 'Research seminar and simulation, ISMLL, University of Hildesheim',
    summary: 'A critical analysis of Hyperband, tested against Random Search and Successive Halving when learning curves cross.',
    category: 'AI & Research',
    date: 'Oct 2026 – now',
    art: 'halving',
    metric: { value: '500', label: 'run simulation' },
    problem: 'Multi-fidelity optimisers save compute by stopping weak configurations early. When learning curves cross, an early ranking is wrong and the eventual best configuration can be discarded.',
    approach: [
      'Analysed Hyperband (Li et al., 2018) alongside Successive Halving, BOHB, ASHA and DyHPO for Data Analytics Seminar I.',
      'Wrote hyperband_sim.py: a 500-run Python simulation comparing Random Search, aggressive Successive Halving and Hyperband under crossing learning curves.',
      'Empirically validated that Hyperband’s hedging across brackets pays off where early rankings fail.',
    ],
    stack: ['Python', 'Simulation', 'Hyperband', 'Successive Halving', 'Random Search'],
    links: [],
  },
  {
    id: 'eu-ai-act',
    title: 'Debate on the AI Act’s Risk Categories',
    subtitle: 'Why clear categories still need context. Term paper, Information Ethics, University of Hildesheim',
    summary: 'Weighs three arguments for and three against the AI Act’s fixed risk categories, and proposes a two-level hybrid model.',
    category: 'AI & Research',
    date: 'Sep 2026',
    art: 'tiers',
    metric: { value: '3 vs 3', label: 'arguments weighed' },
    problem: 'The AI Act decides which duties apply by sorting systems into risk categories, mostly by field of use. But real harm also depends on who is affected, how vulnerable they are, the scale, and the safeguards. General-purpose AI makes this sharper, because one model can move from a birthday message to a hiring decision.',
    approach: [
      'Weighed three arguments for the categories (legal certainty, workable enforcement, proportionality) against three arguments against (context, general-purpose AI, hidden vulnerability and value choices).',
      'Assessed each argument through consequentialism, Kantian deontology and Rawlsian justice: results, dignity, and fairness to the people with the least power.',
      'Built on the hazard, exposure, vulnerability and response model of Novelli et al. (2024), with Ebers (2025) on implementation and Orwat et al. (2024) on value choices.',
      'Proposed a two-level hybrid model. Level one keeps prohibited practices and the main high-risk areas as firm legal minimums. Level two adds a scenario-based assessment when context changes the risk, such as a provider claiming its Annex III system is not high-risk, or general-purpose AI built into an important decision.',
      'Rights come first in the ethical order. Among the lawful options, compare harms and benefits, then check how they are distributed.',
    ],
    stack: ['EU AI Act', 'GPAI', 'Risk governance', 'Information ethics', 'Consequentialism', 'Kantian deontology', 'Rawlsian justice'],
    links: [],
  },
  {
    id: 'electsg',
    title: 'ElectSG',
    subtitle: 'Electronic voting system',
    summary: 'A responsive e-voting web app, with penetration testing to find and fix its vulnerabilities.',
    category: 'Security & Systems',
    date: 'Apr – Sep 2024',
    art: 'ring',
    metric: { value: '80/100', label: 'Distinction' },
    problem: 'Online voting has to keep each voter anonymous while keeping the vote verifiable, in an interface people can actually use.',
    approach: [
      'Built the responsive frontend and contributed to the Django backend integration.',
      'The system design uses linkable ring signatures and ring confidential transactions.',
      'Assisted in web penetration testing to identify and address vulnerabilities.',
      'Executed unit and integration tests. Scored 80/100 for security design and usability.',
    ],
    stack: ['React', 'Tailwind CSS', 'Bootstrap', 'Django', 'Penetration testing'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/nichole-win/electSG_eVoting_system' }],
  },
  {
    id: 'movies',
    title: 'Movie Recommendation System',
    subtitle: 'Rating prediction on MovieLens',
    summary: 'Predicts a user’s film ratings from profile and interest similarity, comparing three model families.',
    category: 'AI & Research',
    date: 'Jan – Mar 2024',
    art: 'matrix',
    problem: 'Most users have rated only a small share of films. The task is to predict the missing ratings from user profiles and similarity of interests.',
    approach: [
      'Prepared user profile and similarity features from the MovieLens dataset.',
      'Trained and evaluated Linear Regression, Random Forest and Support Vector Machine models.',
      'Compared their performance on rating prediction.',
    ],
    stack: ['MovieLens', 'Linear Regression', 'Random Forest', 'SVM'],
    links: [],
  },
]

export interface Entry { kind: 'work' | 'study' | 'award'; year: number; date: string; title: string; org: string; points: string[] }
export interface SkillGroup { domain: string; items: string[] }

// oldest first: the page reads like a story
export const timeline: Entry[] = [
  { kind: 'study', year: 2021, date: 'Oct 2021 – Sep 2022', title: 'Diploma in Information Technology', org: 'Singapore Institute of Management', points: ['CGPA 3.688 / 4.0.'] },
  { kind: 'study', year: 2022, date: 'Oct 2022 – Sep 2024', title: 'BSc Computer Science (Cyber Security)', org: 'University of Wollongong, Singapore campus', points: ['Graduated with Distinction, WAM 77.69.'] },
  {
    kind: 'work', year: 2025, date: 'Mar – May 2025', title: 'IT Intern', org: 'ALLROUNDERS Inc',
    points: [
      'Independently planned, built and deployed the company website, allrounders.io, with React, JavaScript and Tailwind CSS.',
      'Coordinated with marketing on branding, imagery and promotional content to a tight deadline.',
      'Migrated application data from Bubble.io to a custom React platform.',
    ],
  },
  { kind: 'study', year: 2026, date: 'Apr 2026 – now', title: 'MSc Data Analytics', org: 'University of Hildesheim, Germany', points: [] },
  { kind: 'award', year: 2026, date: '21 Nov 2026', title: '3rd Place, Smart City Future Hackathon', org: 'Hi Zukunft Werk.Stadt, Hildesheim', points: ['AI procurement agent prototype, built by a team of three in two days.'] },
]

export const skills: SkillGroup[] = [
  {
    domain: 'AI/ML & Parallel Computing',
    items: ['Python', 'PyTorch', 'TensorFlow', 'TensorRT', 'ONNX Runtime', 'Linear Regression', 'Random Forests', 'SVM', 'MPI', 'Multithreading', 'Streamlit'],
  },
  {
    domain: 'Full-Stack & Systems',
    items: ['TypeScript', 'JavaScript', 'React', 'Tailwind CSS', 'Django', 'SQL', 'NoSQL', 'Atlassian Forge', 'Vitest', 'Lens Studio'],
  },
  {
    domain: 'Security & Governance',
    items: ['Cyber security', 'Penetration testing', 'EU Cyber Resilience Act', 'EU AI Act', 'CycloneDX SBOM', 'OSV / CISA KEV'],
  },
]

export const languages = [
  ['Burmese', 'Native'],
  ['English', 'C1, listening C2'],
  ['German', 'A2'],
]
