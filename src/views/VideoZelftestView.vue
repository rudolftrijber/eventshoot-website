<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import VideoUitlegHero from '@/components/VideoUitlegHero.vue'
import { useSeo } from '@/composables/useSeo'
import { useEmailJS } from '@/composables/useEmailJS'
import {
  QUESTIONS,
  RESULT_COPY,
  csvCell,
  resultFor,
  totalScore,
  type ResultId,
} from '@/lib/videoZelftest'

type Step = 'start' | 'question' | 'details' | 'result'

const { send } = useEmailJS()

const step = ref<Step>('start')
const questionIndex = ref(0)
const chosen = ref<(number | null)[]>(QUESTIONS.map(() => null))
const name = ref('')
const company = ref('')
const email = ref('')
const tips = ref(false)
const honeypot = ref('')
const sending = ref(false)
const formError = ref('')
const copyFailed = ref(false)
const panel = ref<HTMLElement | null>(null)

const question = computed(() => QUESTIONS[questionIndex.value]!)
const progress = computed(() => ((questionIndex.value + 1) / QUESTIONS.length) * 100)
const points = computed(() =>
  QUESTIONS.map((item, index) => {
    const answerIndex = chosen.value[index]
    return answerIndex == null ? 0 : item.answers[answerIndex]!.points
  }),
)
const total = computed(() => totalScore(points.value))
const resultId = computed<ResultId>(() => resultFor(points.value))
const result = computed(() => RESULT_COPY[resultId.value])
const gapNotes = computed(() =>
  QUESTIONS.filter((_, index) => (points.value[index] ?? 0) <= 1),
)

const emailOk = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()))
const formOk = computed(() => name.value.trim() !== '' && company.value.trim() !== '' && emailOk.value)

function scrollPanel() {
  nextTick(() => {
    const el = panel.value
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 130
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' })
  })
}

function start() {
  step.value = 'question'
  questionIndex.value = 0
  nextTick(() => {
    const el = panel.value
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY - 130
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  })
}

function pick(answerIndex: number) {
  chosen.value[questionIndex.value] = answerIndex
  if (questionIndex.value < QUESTIONS.length - 1) {
    questionIndex.value += 1
    scrollPanel()
    return
  }
  if (resultId.value === 'nog-niet') {
    void showNogNiet()
    return
  }
  step.value = 'details'
  scrollPanel()
}

function back() {
  formError.value = ''
  if (step.value === 'details') {
    step.value = 'question'
    questionIndex.value = QUESTIONS.length - 1
    scrollPanel()
    return
  }
  if (questionIndex.value === 0) {
    step.value = 'start'
    scrollPanel()
    return
  }
  questionIndex.value -= 1
  scrollPanel()
}

function stamp() {
  return new Intl.DateTimeFormat('nl-NL', {
    timeZone: 'Europe/Amsterdam',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date())
}

function rolfMessage(when: string) {
  const lines = [
    'Video zelftest',
    '',
    `Datum: ${when}`,
    `Naam: ${name.value.trim()}`,
    `Bedrijf: ${company.value.trim()}`,
    `E-mail: ${email.value.trim()}`,
    `Tips: ${tips.value ? 'ja' : 'nee'}`,
    `Score: ${total.value} van 14`,
    `Uitslag: ${result.value.title}`,
    '',
  ]
  QUESTIONS.forEach((item, index) => {
    const answer = item.answers[chosen.value[index] ?? 0]!
    lines.push(`${item.id}. ${item.title}`)
    lines.push(`Antwoord: ${answer.label}`)
    lines.push(`Punten: ${answer.points}`)
    lines.push('')
  })
  const row = [
    when,
    name.value,
    company.value,
    email.value.trim(),
    tips.value ? 'ja' : 'nee',
    String(total.value),
    result.value.title,
    ...QUESTIONS.map((item, index) => item.answers[chosen.value[index] ?? 0]!.label),
  ].map(csvCell).join(';')
  lines.push(row)
  return lines.join('\n')
}

function anonymousMessage(when: string) {
  const lines = [
    'Video zelftest, Nog niet, anoniem',
    '',
    `Datum: ${when}`,
    `Score: ${total.value} van 14`,
    'Uitslag: Nog niet.',
    '',
  ]
  QUESTIONS.forEach((item, index) => {
    const answer = item.answers[chosen.value[index] ?? 0]!
    lines.push(`${item.id}. ${item.title}`)
    lines.push(`Antwoord: ${answer.label}`)
    lines.push(`Punten: ${answer.points}`)
    lines.push('')
  })
  const row = [
    when,
    '',
    '',
    '',
    '',
    String(total.value),
    'Nog niet',
    ...QUESTIONS.map((item, index) => item.answers[chosen.value[index] ?? 0]!.label),
  ].map(csvCell).join(';')
  lines.push(row)
  return lines.join('\n')
}

async function showNogNiet() {
  rememberTest()
  step.value = 'result'
  scrollPanel()
  const when = stamp()
  const subject = 'Video zelftest: Nog niet (anoniem)'
  const message = anonymousMessage(when)
  const zelftestId = import.meta.env.VITE_EMAILJS_ZELFTEST_TEMPLATE_ID as string | undefined
  try {
    if (zelftestId) {
      await send(zelftestId, {
        to_email: 'rolf@eventshoot.nl',
        subject,
        message,
        from_name: 'Video zelftest',
        from_email: 'rolf@eventshoot.nl',
        reply_to: 'rolf@eventshoot.nl',
      })
    } else {
      const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined
      if (!templateId) return
      await send(templateId, {
        from_name: 'Video zelftest',
        from_email: 'rolf@eventshoot.nl',
        phone: '',
        message: `${subject}\n\n${message}`,
      })
    }
  } catch {
    /* De uitslag staat al op het scherm. */
  }
}

function visitorMessage() {
  const lines = [
    `Hoi ${name.value.trim()},`,
    '',
    `Je uitslag: ${result.value.title}`,
    '',
    result.value.text,
  ]
  if (resultId.value !== 'nog-niet') {
    lines.push('', 'Start stap 1, de funnel: https://eventshoot.nl/video-uitleg?stap=1')
  }
  lines.push('', 'Rolf Trijber', 'Eventshoot.nl')
  return lines.join('\n')
}

function rememberTest() {
  try {
    sessionStorage.setItem('eventshoot-video-zelftest', '1')
  } catch {
    /* private mode */
  }
}

async function sendMail(to: string, subject: string, message: string) {
  const templateId = import.meta.env.VITE_EMAILJS_ZELFTEST_TEMPLATE_ID as string | undefined
  if (!templateId) throw new Error('VITE_EMAILJS_ZELFTEST_TEMPLATE_ID ontbreekt')
  await send(templateId, {
    to_email: to,
    subject,
    message,
    from_name: name.value.trim(),
    from_email: email.value.trim(),
    reply_to: email.value.trim(),
  })
}

/** Zonder eigen sjabloon gaat het verslag via het contactformulier naar Rolf. */
async function sendViaContact(subject: string, message: string) {
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined
  if (!templateId) throw new Error('VITE_EMAILJS_TEMPLATE_ID ontbreekt')
  await send(templateId, {
    from_name: name.value.trim(),
    from_email: email.value.trim(),
    phone: '',
    message: `${subject}\n\n${message}`,
  })
}

async function submit() {
  formError.value = ''
  copyFailed.value = false
  if (!formOk.value || sending.value) return
  if (honeypot.value.trim()) {
    rememberTest()
    step.value = 'result'
    scrollPanel()
    return
  }
  sending.value = true
  const when = stamp()
  const subject = `Video zelftest: ${name.value.trim()}, ${company.value.trim()}, ${result.value.title}`
  const report = rolfMessage(when)
  const zelftestId = import.meta.env.VITE_EMAILJS_ZELFTEST_TEMPLATE_ID as string | undefined
  try {
    if (zelftestId) {
      await sendMail('rolf@eventshoot.nl', subject, report)
    } else {
      await sendViaContact(subject, report)
      copyFailed.value = true
    }
  } catch {
    formError.value = 'De uitslag kon niet worden verstuurd. Probeer het nog eens.'
    sending.value = false
    return
  }
  if (zelftestId) {
    try {
      await sendMail(
        email.value.trim(),
        `Je video zelftest: ${result.value.title}`,
        visitorMessage(),
      )
    } catch {
      copyFailed.value = true
    }
  }
  sending.value = false
  rememberTest()
  step.value = 'result'
  scrollPanel()
}

onMounted(() => {
  useSeo({
    title: 'Ben jij klaar voor B2B video? Doe de zelftest | Eventshoot.nl',
    description: 'Zeven vragen, twee minuten. Ontdek of jouw bedrijf klaar is om met B2B video echt resultaat te halen.',
    image: 'https://eventshoot.nl/images/video-uitleg/waarom-10-redenen.png',
    url: 'https://eventshoot.nl/video-zelftest',
  })
})
</script>

<template>
  <main class="vz">
    <VideoUitlegHero
      title="Ben jij klaar voor B2B video?"
      text="Video levert pas iets op als je het volhoudt. Zeven vragen, twee minuten, en je weet waar je staat."
      primary-label="Start de test"
      secondary-label="Liever direct sparren"
      secondary-to="/kennismaken"
      @primary="start"
    />
    <div ref="panel" class="container vz__inner">
      <section v-if="step === 'question'" class="vz-question" aria-live="polite">
        <p class="vz-progress__label">Vraag {{ questionIndex + 1 }} van {{ QUESTIONS.length }}</p>
        <div class="vz-progress" role="progressbar" :aria-valuenow="questionIndex + 1" aria-valuemin="1" :aria-valuemax="QUESTIONS.length">
          <span :style="{ width: `${progress}%` }" />
        </div>
        <h2>{{ question.title }}</h2>
        <div class="vz-answers">
          <button
            v-for="(answer, index) in question.answers"
            :key="answer.label"
            type="button"
            class="vz-answer"
            :class="{ 'is-chosen': chosen[questionIndex] === index }"
            @click="pick(index)"
          >
            {{ answer.label }}
          </button>
        </div>
        <button type="button" class="btn btn--outline vz-back" @click="back">Vorige</button>
      </section>

      <section v-else-if="step === 'details'" class="vz-form">
        <h2>Je scoort goed.</h2>
        <p class="vz-lead">Waar mogen we je uitslag en de vijf stappen naartoe sturen?</p>
        <form @submit.prevent="submit">
          <label>
            Naam
            <input v-model="name" type="text" name="name" autocomplete="name" required />
          </label>
          <label>
            Bedrijf
            <input v-model="company" type="text" name="organization" autocomplete="organization" required />
          </label>
          <label>
            E-mailadres
            <input v-model="email" type="email" name="email" autocomplete="email" required />
          </label>
          <label class="vz-hp" aria-hidden="true">
            Website
            <input v-model="honeypot" type="text" name="website" tabindex="-1" autocomplete="off" />
          </label>
          <label class="vz-check">
            <input v-model="tips" type="checkbox" />
            <span>Ik wil af en toe tips over video ontvangen.</span>
          </label>
          <p class="vz-note">
            We gebruiken je gegevens alleen om je de uitslag te sturen. Heb je het vinkje aangezet, dan sturen we je af en toe een tip.
            Lees onze <RouterLink to="/privacy">privacyverklaring</RouterLink>.
          </p>
          <p v-if="formError" class="vz-error" role="alert">{{ formError }}</p>
          <div class="vz-actions">
            <button type="submit" class="btn btn--primary btn--lg" :disabled="sending || !formOk">
              {{ sending ? 'Bezig met versturen' : 'Bekijk mijn uitslag' }}
            </button>
            <button type="button" class="btn btn--outline" @click="back">Vorige</button>
          </div>
        </form>
      </section>

      <section v-else-if="step === 'result'" class="vz-result">
        <p class="vz-kicker">Je uitslag</p>
        <h2>{{ result.title }}</h2>
        <p class="vz-lead">{{ result.text }}</p>
        <p v-if="copyFailed" class="vz-error">De kopie naar jouw e-mail kon niet worden verstuurd. Je uitslag staat hier wel.</p>
        <ul v-if="resultId === 'bijna'" class="vz-notes">
          <li v-for="item in gapNotes" :key="item.id">
            <p>{{ item.zeroNote }}</p>
          </li>
        </ul>
        <p v-if="resultId === 'nog-niet'" class="vz-home">
          <RouterLink to="/">Terug naar de homepage</RouterLink>
        </p>
        <div v-else class="vz-actions">
          <RouterLink class="btn btn--primary btn--lg" to="/video-uitleg?stap=1">Start stap 1: de funnel</RouterLink>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.vz {
  padding: 0 0 4rem;
  color: #fff;
}

.vz__inner {
  max-width: 760px;
  padding-top: 1.6rem;
}

.vz-hero h2,
.vz-question h2,
.vz-form h2,
.vz-result h2 {
  font-size: clamp(1.8rem, 4vw, 2.8rem);
  font-weight: 800;
  line-height: 1.15;
  margin-bottom: 0.85rem;
}

.vz-hero p,
.vz-lead,
.vz-note {
  font-size: 1.05rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 1.5rem;
}

.vz-progress__label {
  color: var(--color-text-muted);
  font-weight: 700;
  margin-bottom: 0.45rem;
}

.vz-progress {
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  overflow: hidden;
  margin-bottom: 1.25rem;
}

.vz-progress span {
  display: block;
  height: 100%;
  background: var(--color-accent);
}

.vz-answers {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

.vz-answer {
  width: 100%;
  text-align: left;
  font: inherit;
  font-weight: 700;
  color: #fff;
  background: rgba(0, 8, 40, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 14px;
  padding: 1rem 1.1rem;
  cursor: pointer;
  line-height: 1.4;
}

.vz-answer:hover,
.vz-answer.is-chosen {
  border-color: var(--color-accent);
  background: rgba(255, 123, 0, 0.16);
}

.vz-answer:focus-visible,
.vz-back:focus-visible,
.vz input:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

.vz-form form {
  display: grid;
  gap: 0.9rem;
}

.vz-form label {
  display: grid;
  gap: 0.35rem;
  font-weight: 700;
}

.vz-form input[type='text'],
.vz-form input[type='email'] {
  font: inherit;
  color: #111;
  background: #fff;
  border: 0;
  border-radius: 10px;
  padding: 0.8rem 0.9rem;
}

.vz-check {
  display: flex !important;
  grid-template-columns: none;
  align-items: flex-start;
  gap: 0.65rem;
  font-weight: 600;
}

.vz-check input {
  width: 1.15rem;
  height: 1.15rem;
  margin-top: 0.15rem;
}

.vz-note {
  font-size: 0.95rem;
  margin: 0;
}

.vz-note a,
.vz-home a {
  color: #fff;
  font-weight: 700;
}

.vz-home {
  margin-top: 0.5rem;
}

.vz-hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.vz-error {
  color: #ffd0a8;
  font-weight: 700;
}

.vz-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  align-items: center;
}

.vz-back {
  background: transparent;
}

.vz-kicker {
  color: var(--color-accent);
  font-weight: 800;
  letter-spacing: 0.02em;
  margin-bottom: 0.4rem;
}

.vz-notes {
  list-style: none;
  padding: 0;
  margin: 0 0 1.5rem;
  display: grid;
  gap: 0.75rem;
}

.vz-notes li {
  background: rgba(0, 8, 40, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  padding: 0.95rem 1rem;
}

.vz-notes p {
  margin: 0 0 0.45rem;
  line-height: 1.55;
}

@media (max-width: 700px) {
  .vz-actions .btn {
    width: 100%;
  }
}
</style>
