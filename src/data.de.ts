import type { Project, Entry, SkillGroup } from './data'

type ProjectText = Partial<Pick<Project, 'title' | 'subtitle' | 'summary' | 'date' | 'problem' | 'approach' | 'stack' | 'note'>> & {
  metricLabel?: string
  metricValue?: string
  linkLabels?: string[]
}

export const projectsDe: Record<string, ProjectText> = {
  firstseen: {
    subtitle: 'Forge-App für Jira & Confluence zur Einhaltung des EU Cyber Resilience Act',
    summary: 'Ermittelt, wann eine Organisation erstmals Hinweise auf eine aktiv ausgenutzte CVE hatte, und verfolgt ab diesem Zeitpunkt die Meldefristen nach Artikel 14.',
    date: 'Dez. 2026 – heute',
    metricLabel: 'Vitest-Tests',
    problem: 'Nach Artikel 14 des EU Cyber Resilience Act gelten für die Meldung einer aktiv ausgenutzten Schwachstelle Fristen von 24 Stunden, 72 Stunden und 14 Tagen. Um sie einzuhalten, muss man wissen, wann die Organisation erstmals Hinweise hatte. Diese Hinweise sind über Tickets, Wiki-Verläufe und Abhängigkeitslisten verstreut.',
    approach: [
      'Full-Stack-App auf Atlassian Forge mit Forge KVS, asynchronen Event-Queues und Live-Triggern in Jira.',
      'Durchsucht Jira-Vorgänge, den Seitenverlauf in Confluence und CycloneDX-SBOMs und gleicht sie mit den Feeds von OSV und CISA KEV ab.',
      'Verfolgt die Fristen von 24 h, 72 h und 14 Tagen, mit berechtigungsabhängiger Prüfung der Nachweise.',
      'Exportiert ein strukturiertes Compliance-Paket in Markdown.',
    ],
    note: 'Das Quellcode-Repository ist privat. Schreiben Sie mir für eine Vorführung.',
  },
  umbra: {
    subtitle: 'AR-Lens für Strahlenschutztraining auf Snap Spectacles',
    summary: 'Zeigt neuen Pflegekräften im Herzkatheterlabor in Originalgröße die Röntgenstreustrahlung, in der sie stehen, und wo eine Abschirmung wirklich schützt.',
    date: 'Dez. 2026',
    metricLabel: 'LEAF-Szenarien bestanden',
    problem: 'Jeder Tritt auf das Röntgenpedal streut Strahlung vom Patienten in den Raum. Niemand sieht sie, und das Dosimeter meldet die Dosis erst etwa einen Monat später. Abschirmungen schützen nur in ihrem Schatten, und die stärker belastete Seite wandert, wenn der C-Bogen schwenkt.',
    approach: [
      'Entwickelt für den Hackathon „Learn AR with SPECS“: Die Streustrahlung breitet sich maßstabsgetreu auf dem Boden aus, mit dynamischen Schutzzonen hinter den Abschirmungen.',
      'Eine einzige Dosisfunktion steuert Boden, Dosisring, Auswertung, Coach und Tests.',
      'Quantitative Auswertung, räumliche 3D-Wiederholung, Coaching-Notizen per Spracheingabe und ein Prüfungsmodus.',
      'Entwickelt mit Claude Code, dem CLAD-Plugin und dem Lens Studio MCP.',
    ],
    note: 'Ein Lehrmodell mit relativen Einheiten, weder Dosimeter noch Medizinprodukt. In der Vorschau von Lens Studio geprüft, noch nicht auf Spectacles-Hardware getestet.',
    linkLabels: ['Quellcode auf GitHub', 'Auf YouTube ansehen'],
  },
  hackathon: {
    title: 'Public Procurement Trust Agent',
    subtitle: 'Smart City Future Hackathon, Hi Zukunft Werk.Stadt, Hildesheim',
    summary: 'Ein KI-Assistent, der Mitarbeitende der öffentlichen Verwaltung durch die kommunale Beschaffung führt, von einem Dreierteam in unter 48 Stunden gebaut.',
    date: 'Nov. 2026',
    metricValue: '3.',
    metricLabel: 'Platz insgesamt',
    problem: 'Die kommunale Beschaffung steckt voller administrativer Engpässe: Anfragen kommen als Freitext, Formulare werden von Hand ausgefüllt, Angebote müssen fair verglichen werden, und die Entscheidenden müssen begründen können, warum. Die Aufgabe war, daraus in zwei Tagen einen funktionierenden Prototyp zu machen.',
    approach: [
      'Im Dreierteam einen KI-Assistenten gebaut, der durch den Ablauf führt: Eingang der Anfrage, ein dynamisch erzeugter Anmeldebogen, Bewertungsmatrizen für Angebote und transparente, nachvollziehbare Entscheidungsunterstützung.',
      'Prüft jede Anfrage gegen ein Beispielbudget und ein Lieferantenregister, sodass der Assistent aus Daten antwortet und nicht rät.',
      'Die Sachbearbeitenden bleiben eingebunden. Der Agent unterstützt die Entscheidung, die Person trifft sie.',
      'Technik des Prototyps: Python, Streamlit, Google Gemini und SQLite, verpackt mit Docker. Die Tests ersetzen Gemini durch Attrappen und laufen deshalb ohne API-Schlüssel.',
      'Beim ersten Smart City Future Hackathon in Hildesheim den 3. Platz belegt.',
    ],
    stack: ['Python', 'Streamlit', 'Google Gemini', 'SQLite', 'Docker', 'Erklärbare KI'],
    note: 'Gebaut mit einem Dreierteam bei Hi Zukunft (Stadt.Labor Hildesheim). Die Daten im Prototyp sind Beispieldaten.',
    linkLabels: ['Quellcode auf GitHub'],
  },
  hyperband: {
    subtitle: 'Forschungsseminar und Simulation, ISMLL, Universität Hildesheim',
    summary: 'Eine kritische Analyse von Hyperband, im Vergleich mit Random Search und Successive Halving bei sich kreuzenden Lernkurven.',
    date: 'Okt. 2026 – heute',
    metricLabel: 'Simulationsläufe',
    problem: 'Multi-Fidelity-Verfahren sparen Rechenzeit, indem sie schwache Konfigurationen früh abbrechen. Kreuzen sich die Lernkurven, ist die frühe Rangfolge falsch, und die am Ende beste Konfiguration kann verworfen werden.',
    approach: [
      'Hyperband (Li et al., 2018) zusammen mit Successive Halving, BOHB, ASHA und DyHPO für das Data Analytics Seminar I analysiert.',
      'hyperband_sim.py geschrieben: eine Python-Simulation mit 500 Läufen, die Random Search, aggressives Successive Halving und Hyperband bei sich kreuzenden Lernkurven vergleicht.',
      'Empirisch bestätigt, dass sich die Absicherung von Hyperband über mehrere Brackets auszahlt, wenn frühe Rangfolgen versagen.',
    ],
    stack: ['Python', 'Simulation', 'Hyperband', 'Successive Halving', 'Random Search'],
  },
  'eu-ai-act': {
    title: 'Debatte über die Risikokategorien der KI-Verordnung',
    subtitle: 'Warum klare Kategorien trotzdem Kontext brauchen. Hausarbeit, Informationsethik, Universität Hildesheim',
    summary: 'Wägt drei Argumente für und drei gegen die festen Risikokategorien der KI-Verordnung ab und schlägt ein zweistufiges hybrides Modell vor.',
    date: 'Sep. 2026',
    metricLabel: 'abgewogene Argumente',
    problem: 'Die KI-Verordnung legt über Risikokategorien fest, welche Pflichten gelten, meist nach dem Einsatzbereich. Der tatsächliche Schaden hängt aber auch davon ab, wer betroffen ist, wie verletzlich diese Personen sind, wie groß der Einsatz ist und welche Schutzmaßnahmen es gibt. KI mit allgemeinem Verwendungszweck verschärft das, weil ein Modell von der Geburtstagsnachricht bis zur Einstellungsentscheidung reichen kann.',
    approach: [
      'Drei Argumente für die Kategorien (Rechtssicherheit, praktikable Durchsetzung, Verhältnismäßigkeit) gegen drei Argumente dagegen (Kontext, KI mit allgemeinem Verwendungszweck, verborgene Verletzlichkeit und Wertentscheidungen) abgewogen.',
      'Jedes Argument durch Konsequentialismus, Kants Deontologie und Rawls’ Gerechtigkeitstheorie bewertet: Folgen, Würde und Fairness gegenüber den Menschen mit der geringsten Macht.',
      'Aufbauend auf dem Modell aus Gefahr, Exposition, Verletzlichkeit und Reaktion von Novelli et al. (2024), mit Ebers (2025) zur Umsetzung und Orwat et al. (2024) zu Wertentscheidungen.',
      'Ein zweistufiges hybrides Modell vorgeschlagen. Stufe eins behält verbotene Praktiken und die wichtigsten Hochrisikobereiche als feste rechtliche Mindeststandards. Stufe zwei ergänzt eine szenariobasierte Bewertung, wenn der Kontext das Risiko verändert, etwa wenn ein Anbieter behauptet, sein Annex-III-System sei nicht hochriskant, oder wenn KI mit allgemeinem Verwendungszweck in eine wichtige Entscheidung eingebaut wird.',
      'In der ethischen Reihenfolge stehen die Rechte zuerst. Unter den rechtmäßigen Optionen werden Schaden und Nutzen verglichen und danach geprüft, wie sie verteilt sind.',
    ],
    stack: ['KI-Verordnung', 'GPAI', 'Risikosteuerung', 'Informationsethik', 'Konsequentialismus', 'Kants Deontologie', 'Rawls’ Gerechtigkeit'],
  },
  electsg: {
    subtitle: 'Elektronisches Wahlsystem',
    summary: 'Eine responsive Web-App für elektronische Wahlen, mit Penetrationstests, um Schwachstellen zu finden und zu beheben.',
    date: 'Apr. – Sep. 2024',
    metricLabel: 'Note „Distinction“',
    problem: 'Bei Online-Wahlen muss jede Stimmabgabe anonym bleiben und die Wahl trotzdem überprüfbar sein, in einer Oberfläche, die man tatsächlich bedienen kann.',
    approach: [
      'Das responsive Frontend gebaut und an der Anbindung des Django-Backends mitgewirkt.',
      'Das Systemdesign nutzt verknüpfbare Ringsignaturen und Ring Confidential Transactions.',
      'Bei Web-Penetrationstests geholfen, Schwachstellen zu finden und zu beheben.',
      'Unit- und Integrationstests durchgeführt. 80/100 für Sicherheitsdesign und Benutzbarkeit.',
    ],
    stack: ['React', 'Tailwind CSS', 'Bootstrap', 'Django', 'Penetrationstests'],
    linkLabels: ['Quellcode auf GitHub'],
  },
  movies: {
    title: 'Filmempfehlungssystem',
    subtitle: 'Vorhersage von Bewertungen mit MovieLens',
    summary: 'Sagt Filmbewertungen anhand von Profil- und Interessenähnlichkeit voraus und vergleicht drei Modellfamilien.',
    date: 'Jan. – März 2024',
    problem: 'Die meisten Menschen haben nur einen kleinen Teil aller Filme bewertet. Die Aufgabe ist, die fehlenden Bewertungen aus Nutzerprofilen und ähnlichen Interessen vorherzusagen.',
    approach: [
      'Merkmale zu Nutzerprofilen und Ähnlichkeit aus dem MovieLens-Datensatz aufbereitet.',
      'Lineare Regression, Random Forest und Support Vector Machines trainiert und bewertet.',
      'Ihre Leistung bei der Vorhersage von Bewertungen verglichen.',
    ],
    stack: ['MovieLens', 'Lineare Regression', 'Random Forest', 'SVM'],
  },
}

export const timelineDe: Entry[] = [
  { kind: 'study', year: 2021, date: 'Okt. 2021 – Sep. 2022', title: 'Diplom in Informationstechnologie', org: 'Singapore Institute of Management', points: ['CGPA 3,688 / 4,0.'] },
  { kind: 'study', year: 2022, date: 'Okt. 2022 – Sep. 2024', title: 'B.Sc. Informatik (Cybersicherheit)', org: 'University of Wollongong, Standort Singapur', points: ['Abschluss mit „Distinction“, WAM 77,69.'] },
  {
    kind: 'work', year: 2025, date: 'März – Mai 2025', title: 'IT-Praktikum', org: 'ALLROUNDERS Inc',
    points: [
      'Die Unternehmenswebsite allrounders.io eigenständig geplant, mit React, JavaScript und Tailwind CSS gebaut und veröffentlicht.',
      'Mit dem Marketing Branding, Bildmaterial und Werbeinhalte unter engem Zeitplan abgestimmt.',
      'Anwendungsdaten von Bubble.io auf eine eigene React-Plattform migriert.',
    ],
  },
  { kind: 'study', year: 2026, date: 'Apr. 2026 – heute', title: 'M.Sc. Data Analytics', org: 'Universität Hildesheim', points: [] },
  { kind: 'award', year: 2026, date: '21. Nov. 2026', title: '3. Platz, Smart City Future Hackathon', org: 'Hi Zukunft Werk.Stadt, Hildesheim', points: ['Prototyp eines KI-Beschaffungsagenten, in zwei Tagen von einem Dreierteam gebaut.'] },
]

export const skillsDe: SkillGroup[] = [
  {
    domain: 'KI/ML & Parallelrechnen',
    items: ['Python', 'PyTorch', 'TensorFlow', 'TensorRT', 'ONNX Runtime', 'Lineare Regression', 'Random Forests', 'SVM', 'MPI', 'Multithreading', 'Streamlit'],
  },
  {
    domain: 'Full-Stack & Systeme',
    items: ['TypeScript', 'JavaScript', 'React', 'Tailwind CSS', 'Django', 'SQL', 'NoSQL', 'Atlassian Forge', 'Vitest', 'Lens Studio'],
  },
  {
    domain: 'Sicherheit & Governance',
    items: ['Cybersicherheit', 'Penetrationstests', 'EU Cyber Resilience Act', 'KI-Verordnung (EU AI Act)', 'CycloneDX SBOM', 'OSV / CISA KEV'],
  },
]

export const languagesDe = [
  ['Birmanisch', 'Muttersprache'],
  ['Englisch', 'C1, Hören C2'],
  ['Deutsch', 'A2'],
]
