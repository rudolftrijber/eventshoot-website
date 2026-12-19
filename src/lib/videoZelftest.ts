export type ResultId = 'klaar' | 'bijna' | 'nog-niet'

export interface ZelftestAnswer {
  label: string
  points: 0 | 1 | 2
}

export interface ZelftestQuestion {
  id: number
  title: string
  answers: ZelftestAnswer[]
  zeroNote: string
  zeroHref: string
}

export const QUESTIONS: ZelftestQuestion[] = [
  {
    id: 1,
    title: 'Hoe lang wil je het volhouden?',
    answers: [
      { label: 'Ik wil eerst één video proberen', points: 0 },
      { label: 'Een paar maanden', points: 1 },
      { label: 'Minimaal een half jaar, liever een jaar', points: 2 },
    ],
    zeroNote: 'Eén video is geen video. Resultaat komt pas na maanden, als mensen je steeds weer zien.',
    zeroHref: '/video-uitleg#hoe',
  },
  {
    id: 2,
    title: 'Hoe vaak wil je iets plaatsen?',
    answers: [
      { label: 'Af en toe, als er iets is', points: 0 },
      { label: 'Eén keer per maand', points: 1 },
      { label: 'Elke week', points: 2 },
    ],
    zeroNote: 'Af en toe iets plaatsen werkt niet. Het ritme maakt het verschil, liefst elke week.',
    zeroHref: '/video-uitleg#hoe',
  },
  {
    id: 3,
    title: 'Wie komt er in beeld?',
    answers: [
      { label: 'Liever niemand, alleen beelden en tekst', points: 0 },
      { label: 'Een woordvoerder of een acteur', points: 1 },
      { label: 'Ikzelf, mijn collega\'s en onze klanten', points: 2 },
    ],
    zeroNote: 'Mensen doen zaken met mensen. Een echt gezicht bouwt vertrouwen, een plaatje niet.',
    zeroHref: '/video-uitleg#waarom',
  },
  {
    id: 4,
    title: 'Wil je je kennis of je mening delen?',
    answers: [
      { label: 'Nee, we vertellen liever over ons product', points: 0 },
      { label: 'Soms, als het veilig is', points: 1 },
      { label: 'Ja, daar zijn we goed in', points: 2 },
    ],
    zeroNote: 'Met reclame wek je geen interesse, met kennis wel. Deel wat je weet.',
    zeroHref: '/video-uitleg#wat',
  },
  {
    id: 5,
    title: 'Een video krijgt weinig reacties. Wat doe je?',
    answers: [
      { label: 'Dan stoppen we ermee', points: 0 },
      { label: 'Dan gaan we twijfelen', points: 1 },
      { label: 'Gewoon doorgaan, het gaat om de lange termijn', points: 2 },
    ],
    zeroNote: 'De eerste video\'s krijgen bijna altijd weinig reacties. Wie doorgaat, wint.',
    zeroHref: '/video-uitleg#hoe',
  },
  {
    id: 6,
    title: 'Wie zorgt dat de video\'s geplaatst worden?',
    answers: [
      { label: 'Dat zien we dan wel', points: 0 },
      { label: 'Iemand die het erbij doet', points: 1 },
      { label: 'Een marketeer, of we besteden het uit', points: 2 },
    ],
    zeroNote: 'Video\'s die niet geplaatst worden, leveren niets op. Regel vooraf wie het doet, of besteed het uit.',
    zeroHref: '/video-uitleg#hoe',
  },
  {
    id: 7,
    title: 'Wanneer is het voor jou geslaagd?',
    answers: [
      { label: 'Na de eerste video komen de aanvragen binnen', points: 0 },
      { label: 'Na een paar maanden meer volgers en reacties', points: 1 },
      { label: 'Na een half jaar kennen de juiste mensen ons, en volgen er gesprekken', points: 2 },
    ],
    zeroNote: 'Video is geen snelle actie maar een lange termijn aanpak. Na een half jaar kennen de juiste mensen je.',
    zeroHref: '/video-uitleg#hoe',
  },
]

export const RESULT_COPY: Record<ResultId, { title: string; text: string }> = {
  klaar: {
    title: 'Je bent er klaar voor.',
    text: 'Je snapt dat video een lange adem vraagt, en je durft je gezicht te laten zien. Dat is precies wat werkt. We nemen je nu in vijf stappen mee in hoe je met video nieuwe klanten wint.',
  },
  bijna: {
    title: 'Bijna.',
    text: 'De wil is er, maar op een paar punten zit nog een gat. Lees hieronder waar. Daarna nemen we je in vijf stappen mee in hoe je met video nieuwe klanten wint.',
  },
  'nog-niet': {
    title: 'Nog niet.',
    text: 'Bedankt voor je eerlijke antwoorden. Video levert alleen iets op als je het lang genoeg en regelmatig doet, en als je doorgaat als het even tegenzit. Op dit moment past dat nog niet bij jullie, en dan zijn wij eerlijk gezegd niet de juiste partij. Verandert dat, dan horen we graag van je.',
  },
}

/** Vraag 1, 2 en 5 (index 0, 1 en 4). Een 0 daarop geeft altijd Nog niet. */
const CAP_INDEXES = [0, 1, 4]

export function totalScore(points: number[]): number {
  return points.reduce((sum, value) => sum + value, 0)
}

export function resultFor(points: number[]): ResultId {
  const total = totalScore(points)
  if (CAP_INDEXES.some((index) => points[index] === 0) || total <= 5) return 'nog-niet'
  if (total <= 10) return 'bijna'
  return 'klaar'
}

export function csvCell(value: string): string {
  return value.replace(/;/g, ',').replace(/\n/g, ' ').trim()
}
