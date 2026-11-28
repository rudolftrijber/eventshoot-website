<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useInterviewStore } from '@/stores/interviewStore'
import type { CallsheetData, Gast, GuestView, Productie } from '@/types/interview'
import DirectorySettings from '@/components/interview/DirectorySettings.vue'
import {
  INTERVIEWER_NAMES,
  CREW_MEMBERS,
  DEFAULT_CREW_SLOT,
  DEFAULT_SUPERVISOR,
  GAST_TYPES,
  intakeLockApplies,
  lastModeratorForProduction,
  MAX_GENERAL_TITLE_CHARS,
  MAX_INTERVIEW_TITLE_CHARS,
  PRODUCTIE_STATUSES,
  SHOW_45_THUMBNAIL_RATIO,
  SHOW_PORTRAIT_THUMBNAIL_RATIOS,
  type PngRatioId,
} from '@/types/interview'
import {
  downloadText,
  guestsToCSV,
  lowerthirdCSV,
  todayStr,
  formatDisplayDate,
  formatDisplayDateTime,
  productionStartSortKey,
  formatQuestionsForCopy,
  copyTextToClipboard,
} from '@/utils/interviewCsv'
import {
  composeInterviewThumbnail,
  formatThumbnailDate,
  thumbnailFilename,
} from '@/utils/composeInterviewThumbnail'
import {
  interviewUploadUnavailable,
  stripImageCacheBust,
  triggerImageDownload,
  withImageCacheBust,
} from '@/utils/interviewUploads'
import { assignTranscriptGuests } from '@/utils/matchTranscripts'
import {
  crewDirectoryPhone,
  defaultRoleFor,
  emptyCallsheet,
  formatCallsheetTime,
  englishShortDate,
  hydrateCrewDetails,
  normalizeCallsheet,
} from '@/utils/callsheet'
import '@/assets/interview-app.css?v=callsheet-1'
import '@/assets/interview-app-buttons.css'
import {
  EyeIcon,
  EyeSlashIcon,
  ArrowRightOnRectangleIcon,
  ClipboardDocumentIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  ArrowLeftIcon,
  SparklesIcon,
  PencilSquareIcon,
} from '@heroicons/vue/24/outline'
import { PencilSquareIcon as PencilSquareSolidIcon } from '@heroicons/vue/24/solid'
import InterviewQuestionRow from '@/components/interview/InterviewQuestionRow.vue'
import ParticipantDefaultsCard from '@/components/interview/ParticipantDefaultsCard.vue'
import RatioPngUpload from '@/components/interview/RatioPngUpload.vue'
import ShortQuestionsTip from '@/components/interview/ShortQuestionsTip.vue'
import PresenterCardPrint from '@/components/interview/PresenterCardPrint.vue'
import InterviewBriefPrint, {
  type BriefCandidate,
  type BriefProduction,
} from '@/components/interview/InterviewBriefPrint.vue'
import CallsheetPrint from '@/components/interview/CallsheetPrint.vue'
import CallsheetForm from '@/components/interview/CallsheetForm.vue'
import VisnipPrint, { type VisnipSection } from '@/components/interview/VisnipPrint.vue'

const store = useInterviewStore()
const route = useRoute()
const floorMode = computed(() => Boolean(route.meta.floorMode))
const fullCrew = computed(() => store.isCrew && !floorMode.value)
const floorKey = computed(() => String(route.params.floorKey || '').trim())
const LAST_INTERVIEWER_KEY = 'eventshoot-interview-name'

function storedInterviewer(): string {
  try {
    const saved = localStorage.getItem(LAST_INTERVIEWER_KEY) || ''
    return (INTERVIEWER_NAMES as readonly string[]).includes(saved) ? saved : ''
  } catch {
    return ''
  }
}

const devBuildStamp = import.meta.env.DEV ? '13 jul 09:50 · compact buttons' : ''
const booting = ref(true)
const skipAuthMode = ref(false)
const justSetClientPassword = ref('')
const password = ref('')
const loginIdentity = ref(storedInterviewer())
const showPassword = ref(false)
const showPClientPassword = ref(false)
const loginError = ref('')
const apiConfigHint = ref('')
const apiConfigured = computed(() => !apiConfigHint.value)
const toast = ref('')
const settingsOpen = ref(false)
const READ_SCALE_KEY = 'ia-read-scale'
const READ_SCALES = [1, 1.25, 1.5, 1.8, 2.15, 2.6, 3.1]
const readScaleIndex = ref(0)
const readScale = computed(() => READ_SCALES[readScaleIndex.value] ?? 1)
const readScaleStyle = computed(() => ({
  '--ia-read-scale': String(readScale.value),
}))

function loadReadScale() {
  try {
    const saved = Number(localStorage.getItem(READ_SCALE_KEY))
    const idx = READ_SCALES.findIndex((step) => Math.abs(step - saved) < 0.02)
    readScaleIndex.value = idx >= 0 ? idx : 0
  } catch {
    readScaleIndex.value = 0
  }
}

function changeReadScale(direction: 1 | -1) {
  const next = Math.min(READ_SCALES.length - 1, Math.max(0, readScaleIndex.value + direction))
  readScaleIndex.value = next
  try {
    localStorage.setItem(READ_SCALE_KEY, String(READ_SCALES[next]))
  } catch {
    /* private mode */
  }
}
const searchBox = ref('')
const guestView = ref<GuestView>(null)
const deelnemerVoornaam = ref('')
const deelnemerAchternaam = ref('')
const deelnemerBusy = ref(false)
const showProdForm = ref(false)
const manualProductieId = ref<string | null>(null)
const pickProductieId = ref('')
const PICK_NEW_PRODUCTION = '__new__'

// Nieuw form
const editingId = ref<string | null>(null)
const fProductie = ref('')
const fType = ref('')
const fNaam = ref('')
const fFunctie = ref('')
const fOrganisatie = ref('')
const fDatum = ref('')
const fTijd = ref('')
const fPlanning = ref('')
const fGedeeld = ref(false)
const fUseIntro = ref(false)
const fIntroTekst = ref('')
const fUseOutro = ref(false)
const fOutroTekst = ref('')
const fInterviewTitel = ref('')
const fScreenshot16x9 = ref('')
const fScreenshot9x16 = ref('')
const fScreenshot4x5 = ref('')
const fThumbnail16x9 = ref('')
const fThumbnail9x16 = ref('')
const fThumbnail4x5 = ref('')
const thumbnailBusy = ref<PngRatioId | null>(null)
const fIntakeComplete = ref(false)
const fQuestions = ref<string[]>(['', '', '', ''])
const fModerator = ref('')
const fModeratorFunctie = ref('')
const moderatorCarriedOver = ref(false)

type TranscriptDrop = {
  key: string
  filename: string
  text: string
  guestId: string
}
const transcriptDrops = ref<TranscriptDrop[]>([])
const transcriptDragOver = ref(false)
const transcriptSaving = ref(false)
const transcriptInput = ref<HTMLInputElement | null>(null)
const MAX_TRANSCRIPT_CHARS = 500_000

// Productie form
const editingProdId = ref<string | null>(null)
const pNaam = ref('')
const pGeneralTitel = ref('')
const pPng16x9 = ref('')
const pPng9x16 = ref('')
const pPng4x5 = ref('')
const pngCleared = ref<Record<PngRatioId, boolean>>({ '16x9': false, '9x16': false, '4x5': false })
const pDatum = ref('')
const pStartTijd = ref('')
const pEindDatum = ref('')
const pEindTijd = ref('')
const pStatus = ref<Productie['status']>('OPT')
const pLocatie = ref('')
const pLand = ref('')
const pClientId = ref('')
const pSupervisor = ref(DEFAULT_SUPERVISOR)
const pCrew2 = ref(DEFAULT_CREW_SLOT)
const pCrew3 = ref(DEFAULT_CREW_SLOT)
const pCrew4 = ref(DEFAULT_CREW_SLOT)
const pCrew5 = ref(DEFAULT_CREW_SLOT)
const pCallsheet = ref<CallsheetData>(emptyCallsheet())
const crewNameSnapshot = ref<string[]>([])
const pClientPassword = ref('')
const editingProdHasClientPassword = ref(false)
const pQuestions = ref<string[]>(['', '', '', ''])

// Controle
const controleNaam = ref('')
const controleFunctie = ref('')
const controleOrganisatie = ref('')

// Camera / Interviewer search
const camSearch = ref('')
const intSearch = ref('')
const showCamQuestions = ref(false)

// Confirm dialogs
const confirmOpgenomen = ref(false)
const showPresenterCard = ref(false)
const showInterviewBrief = ref(false)
const showCallsheet = ref(false)
const showVisnip = ref(false)
const visnipBusy = ref(false)
const visnipProgress = ref('')
const visnipSections = ref<VisnipSection[]>([])
const briefProduction = ref<BriefProduction>({
  naam: '',
  serie: '',
  when: '',
  status: '',
  locatie: '',
  crew: [],
})
const briefCandidates = ref<BriefCandidate[]>([])

// AI question assistant
type AiPrepAnswers = { sector: string; specialism: string; timeliness: string; customPrompt: string }
type AiStep = 'idle' | 'prep' | 'preview'

const AI_PREP_FIELDS: Array<{ key: 'sector' | 'specialism' | 'timeliness'; label: string; placeholder: string }> = [
  { key: 'sector', label: '1. Sector / industry', placeholder: 'e.g. healthcare, IT, government' },
  { key: 'specialism', label: '2. Specialism or angle', placeholder: 'e.g. technology, policy, day-to-day practice' },
  { key: 'timeliness', label: '3. Current topics', placeholder: 'e.g. what is happening now in the sector or at this event' },
]

const aiGuestLanguage = ref<'nl' | 'en'>('nl')
const aiGuestAddress = ref<'u' | 'jij'>('u')
const aiProdLanguage = ref<'nl' | 'en'>('nl')
const aiProdAddress = ref<'u' | 'jij'>('u')

const emptyAiPrep = (): AiPrepAnswers => ({ sector: '', specialism: '', timeliness: '', customPrompt: '' })

const aiGuestStep = ref<AiStep>('idle')
const aiGuestPrep = ref<AiPrepAnswers>(emptyAiPrep())
const aiGuestLoading = ref(false)
const aiGuestPreview = ref<string[] | null>(null)
const aiGuestSelected = ref<boolean[]>([])

const aiProdStep = ref<AiStep>('idle')
const aiProdPrep = ref<AiPrepAnswers>(emptyAiPrep())
const aiProdLoading = ref(false)
const aiProdPreview = ref<string[] | null>(null)
const aiProdSelected = ref<boolean[]>([])

let toastTimer: ReturnType<typeof setTimeout> | null = null

const todayIso = computed(() => todayStr())

const workingProduction = computed(() => {
  if (!manualProductieId.value) return null
  return store.productions.find((p) => p.id === manualProductieId.value) || null
})

const navTitle = computed(() => '')

const navBackLabel = computed(() => {
  if (
    guestView.value === 'camera'
    || guestView.value === 'interviewer'
    || guestView.value === 'controle'
    || guestView.value === 'deelnemer-naam'
    || guestView.value === 'deelnemer-vragen'
  ) {
    return 'Production'
  }
  if (store.activeTab === 'candidate') return 'Production'
  if (editingQuestions.value || editingCandidates.value) return 'Production'
  if (showProdForm.value && store.activeTab === 'production') return 'Production'
  if (isNewProduction.value) return 'Production(s)'
  return 'Production(s)'
})

const editingQuestions = ref(false)
const editingCandidates = ref(false)
const isNewProduction = ref(false)

const productionScreenOpen = computed(() =>
  store.activeTab === 'production'
  && !guestView.value
  && (Boolean(workingProduction.value) || isNewProduction.value),
)

const productionHeading = computed(() => {
  if (isNewProduction.value) return pNaam.value.trim() || 'New production'
  return workingProduction.value?.naam || 'Production'
})

const productionMeta = computed(() => {
  const parts: string[] = []
  if (isNewProduction.value) {
    parts.push(formatDisplayDateTime(pDatum.value, pStartTijd.value))
    if (pEindDatum.value) parts.push(`→ ${formatDisplayDateTime(pEindDatum.value, pEindTijd.value)}`)
    parts.push(pStatus.value)
    if (pLocatie.value.trim()) parts.push(pLocatie.value.trim())
    if (pLand.value.trim()) parts.push(pLand.value.trim())
    if (pSupervisor.value && pSupervisor.value !== DEFAULT_CREW_SLOT) parts.push(pSupervisor.value)
    return parts.filter((p) => p && p !== '—').join(' · ')
  }
  const prod = workingProduction.value
  if (!prod) return ''
  parts.push(formatDisplayDateTime(prod.datum, prod.startTijd || ''))
  if (prod.eindDatum) parts.push(`→ ${formatDisplayDateTime(prod.eindDatum, prod.eindTijd || '')}`)
  parts.push(prod.status)
  if (prod.locatie?.trim()) parts.push(prod.locatie.trim())
  if (prod.land?.trim()) parts.push(prod.land.trim())
  if (prod.supervisor && prod.supervisor !== DEFAULT_CREW_SLOT) parts.push(prod.supervisor)
  return parts.filter((p) => p && p !== '—').join(' · ')
})

/** Production overviews: sorted by start date + time */
const sortedActiveProductions = computed(() => {
  const list = floorMode.value && store.setProductionId
    ? store.productions.filter((p) => p.id === store.setProductionId)
    : store.activeProductions
  return [...list].sort((a, b) =>
    productionStartSortKey(a).localeCompare(productionStartSortKey(b)),
  )
})

const sortedArchivedProductions = computed(() =>
  [...store.archivedProductions].sort((a, b) =>
    productionStartSortKey(a).localeCompare(productionStartSortKey(b)),
  ),
)

const showArchive = computed(() =>
  !floorMode.value
  && sortedArchivedProductions.value.length > 0
  && (store.isCrew || store.isClient),
)

const archiveSubtitle = computed(() =>
  store.isClient
    ? 'Archived productions for this login. Open a row to view candidates.'
    : 'Archived productions and their candidates.',
)

const activeProductionsEmptyText = computed(() => {
  if (store.isCrew) return 'No productions yet. Click + New production to get started.'
  if (store.archivedProductions.length) {
    return 'No active productions for this login. Archived productions are listed below.'
  }
  return 'No productions available for this login.'
})

const guestFormLocked = computed(() =>
  store.isClient && fIntakeComplete.value && intakeLockApplies(fType.value),
)

const scheduledGuests = computed(() => {
  const prod = workingProduction.value
  if (!prod) return []
  return [...store.guests]
    .filter((g) => g.productieNaam === prod.naam)
    .sort((a, b) =>
      guestScheduleSortKey(a).localeCompare(guestScheduleSortKey(b))
      || (parseInt(a.regienummer) || 9999) - (parseInt(b.regienummer) || 9999)
      || a.naam.localeCompare(b.naam, 'nl'),
    )
})

const dayGuests = computed(() => {
  const q = searchBox.value.toLowerCase()
  return scheduledGuests.value.filter((g) =>
    !q || [g.naam, g.functie, g.organisatie, g.moderator, g.moderatorFunctie, g.regienummer, g.type, g.datum, g.tijd].join(' ').toLowerCase().includes(q),
  )
})

const maxChars = computed(() => store.settings.maxChars)

const naamOverLimit = computed(() => fNaam.value.length > maxChars.value)
const functieOverLimit = computed(() => fFunctie.value.length > maxChars.value)
const organisatieOverLimit = computed(() => fOrganisatie.value.length > maxChars.value)
const moderatorOverLimit = computed(() => fModerator.value.length > maxChars.value)
const moderatorFunctieOverLimit = computed(() => fModeratorFunctie.value.length > maxChars.value)
const interviewTitelOverLimit = computed(() => fInterviewTitel.value.length > MAX_INTERVIEW_TITLE_CHARS)
const generalTitelOverLimit = computed(() => pGeneralTitel.value.length > MAX_GENERAL_TITLE_CHARS)
const introOverLimit = computed(() => fIntroTekst.value.length > MAX_INTRO_OUTRO_CHARS)
const outroOverLimit = computed(() => fOutroTekst.value.length > MAX_INTRO_OUTRO_CHARS)
const controleFunctieOver = computed(() => controleFunctie.value.length > maxChars.value)
const controleNaamOver = computed(() => controleNaam.value.length > maxChars.value)
const controleOrganisatieOver = computed(() => controleOrganisatie.value.length > maxChars.value)
const controleOverLimit = computed(() =>
  controleNaamOver.value || controleFunctieOver.value || controleOrganisatieOver.value,
)

const deelnemerPreset = computed(() => {
  if (fType.value !== 'Participant') return null
  const name = fProductie.value.trim().toLowerCase()
  if (!name) return null
  const current = workingProduction.value
  if (current && current.naam.trim().toLowerCase() === name) return current
  return store.productions.find((p) => p.naam.trim().toLowerCase() === name) || null
})

const presenterProduction = computed(() => {
  const name = fProductie.value.trim().toLowerCase()
  if (!name) return workingProduction.value
  return store.productions.find((p) => p.naam.trim().toLowerCase() === name)
    || store.activeProductions.find((p) => p.naam.trim().toLowerCase() === name)
    || workingProduction.value
})

const presenterProductionDate = computed(() => {
  const datum = fDatum.value || presenterProduction.value?.datum || ''
  if (!datum) return ''
  return formatDisplayDateTime(datum, fTijd.value)
})

function guestScheduleSortKey(g: Gast): string {
  const date = g.datum || workingProduction.value?.datum || '9999-99-99'
  const time = (g.tijd || '99:99').padStart(5, '0')
  return `${date}T${time}`
}

function formatGuestWhen(g: Gast): string {
  const date = g.datum || workingProduction.value?.datum || ''
  if (!date && !g.tijd) return ''
  return formatDisplayDateTime(date, g.tijd || '')
}

const presenterSerieNaam = computed(() => (presenterProduction.value?.generalTitel || '').trim())

const pngGridClass = computed(() => {
  if (SHOW_PORTRAIT_THUMBNAIL_RATIOS) return ''
  if (SHOW_45_THUMBNAIL_RATIO) return 'ia-png-grid--dual'
  return 'ia-png-grid--single'
})

function overlayUrlFor(ratio: PngRatioId): string {
  const p = presenterProduction.value
  if (!p) return ''
  if (ratio === '16x9') return stripImageCacheBust(p.png16x9)
  if (ratio === '9x16') return stripImageCacheBust(p.png9x16)
  return stripImageCacheBust(p.png4x5)
}

function stillUrlFor(ratio: PngRatioId): string {
  if (ratio === '16x9') return stripImageCacheBust(fScreenshot16x9.value)
  if (ratio === '9x16') return stripImageCacheBust(fScreenshot9x16.value)
  return stripImageCacheBust(fScreenshot4x5.value)
}

function setThumbnailUrl(ratio: PngRatioId, url: string) {
  if (ratio === '16x9') fThumbnail16x9.value = url
  else if (ratio === '9x16') fThumbnail9x16.value = url
  else fThumbnail4x5.value = url
}

function thumbDownloadName(ratio: PngRatioId): string {
  return thumbnailFilename(ratio, fNaam.value.trim(), presenterProduction.value?.datum || '')
}

function generateHint(ratio: PngRatioId): string {
  if (!stillUrlFor(ratio)) return 'Upload a still first'
  const overlay = overlayUrlFor(ratio)
  if (!overlay) return 'Upload a PNG overlay on the production first'
  if (interviewUploadUnavailable(overlay)) {
    return 'Replace the PNG overlay on the production first (not on this site)'
  }
  if (!fInterviewTitel.value.trim()) return 'Fill in Interview titel first'
  return ''
}

function canGenerateThumbnail(ratio: PngRatioId): boolean {
  return !generateHint(ratio)
}

async function generateThumbnail(ratio: PngRatioId) {
  const hint = generateHint(ratio)
  if (hint) {
    showToast(hint)
    return
  }
  const stillUrl = stillUrlFor(ratio)
  const overlayUrl = overlayUrlFor(ratio)
  thumbnailBusy.value = ratio
  try {
    const dataUrl = await composeInterviewThumbnail({
      ratio,
      stillUrl,
      overlayUrl,
      interviewTitel: fInterviewTitel.value.trim(),
      naam: fNaam.value.trim(),
      functie: fFunctie.value.trim(),
      organisatie: fOrganisatie.value.trim(),
      generalTitel: presenterSerieNaam.value,
      dateLabel: formatThumbnailDate(
        fDatum.value || presenterProduction.value?.datum || '',
      ),
    })
    setThumbnailUrl(ratio, dataUrl)
    try {
      const result = await store.uploadPng({
        kind: 'guest-thumbnail',
        ratio,
        dataUrl,
        filename: thumbDownloadName(ratio),
      })
      setThumbnailUrl(ratio, withImageCacheBust(result.url))
    } catch (uploadErr) {
      console.warn('Thumbnail upload failed, keeping local preview', uploadErr)
    }
    showToast('Thumbnail ready')
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Thumbnail failed')
  } finally {
    thumbnailBusy.value = null
  }
}

const filteredGuests = dayGuests

function productionGuests(p: Productie) {
  return store.guests.filter((g) => g.productieNaam === p.naam)
}

function productionCounts(p: Productie) {
  const list = productionGuests(p)
  return {
    total: list.length,
    entered: list.filter((g) => g.status === 'Entered').length,
    checked: list.filter((g) => g.status === 'Checked').length,
    recorded: list.filter((g) => g.status === 'Recorded').length,
  }
}

function prodRowStatusClass(status: Productie['status']) {
  if (status === 'DEF') return 'ia-prod-row--def'
  if (status === 'COMPL') return 'ia-prod-row--compl'
  return 'ia-prod-row--opt'
}

const workingProductionCounts = computed(() => {
  if (!workingProduction.value) return null
  return productionCounts(workingProduction.value)
})

const controleCandidates = computed(() =>
  dayGuests.value.filter((g) => g.status === 'Entered'),
)

const camGuest = computed(() => {
  if (store.activeGuest) return store.activeGuest
  if (!camSearch.value.trim()) return null
  return store.guests.find((g) => g.regienummer === camSearch.value.trim()) || null
})

const intGuest = computed(() => {
  if (store.activeGuest && guestView.value === 'interviewer') return store.activeGuest
  const q = intSearch.value.trim()
  if (!q) return store.activeGuest
  return store.guests.find((g) =>
    g.regienummer === q || g.naam.toLowerCase().includes(q.toLowerCase()),
  ) || null
})

const camHeaderDate = computed(() => formatDisplayDate(camGuest.value?.datum || todayStr()))
const camHeaderTime = computed(() => camGuest.value?.tijd || new Date().toTimeString().slice(0, 5))

const crewFocusMode = computed(() => {
  if (guestView.value === 'camera' && Boolean(camGuest.value?.regienummer)) return true
  if (guestView.value === 'interviewer' && Boolean(intGuest.value)) return true
  if (guestView.value === 'deelnemer-vragen' && Boolean(store.activeGuest)) return true
  return false
})

const showNavBack = computed(() => {
  if (!store.authenticated) return false
  if (guestView.value) return true
  if (showProdForm.value) return true
  if (editingQuestions.value || editingCandidates.value) return true
  if (isNewProduction.value) return true
  return store.activeTab !== 'productions'
})

function handleNavBack() {
  settingsOpen.value = false
  if (guestView.value && guestView.value !== 'form') {
    clearGuestOverlay()
    return
  }
  if (isNewProduction.value && store.activeTab === 'production') {
    isNewProduction.value = false
    showProdForm.value = false
    editingQuestions.value = false
    editingCandidates.value = false
    clearProductieForm()
    store.setTab('productions')
    return
  }
  if (editingQuestions.value) {
    editingQuestions.value = false
    loadDefaultQuestions(workingProduction.value)
    return
  }
  if (editingCandidates.value) {
    editingCandidates.value = false
    return
  }
  if (showProdForm.value) {
    showProdForm.value = false
    if (workingProduction.value) editProductie(workingProduction.value)
    return
  }
  if (store.activeTab === 'candidate') {
    clearGuestOverlay()
    store.setTab('production')
    return
  }
  if (store.activeTab === 'production') {
    manualProductieId.value = null
    pickProductieId.value = ''
    showProdForm.value = false
    editingQuestions.value = false
    editingCandidates.value = false
    clearProductieForm()
    store.setTab('productions')
  }
}

function clearGuestOverlay() {
  guestView.value = null
  store.selectGuest(null)
  confirmOpgenomen.value = false
  camSearch.value = ''
  intSearch.value = ''
  editingId.value = null
}

function backToKandidaten() {
  clearGuestOverlay()
  if (store.activeTab === 'candidate') store.setTab('production')
}

function applyModeratorCarryover(productieNaam: string) {
  const last = lastModeratorForProduction(store.guests, productieNaam)
  fModerator.value = last.moderator
  fModeratorFunctie.value = last.moderatorFunctie
  moderatorCarriedOver.value = Boolean(last.moderator)
}

function openNewGuest() {
  clearForm()
  if (workingProduction.value) {
    fProductie.value = workingProduction.value.naam
    fDatum.value = workingProduction.value.datum || ''
    applyModeratorCarryover(workingProduction.value.naam)
  }
  store.setTab('candidate')
  guestView.value = 'form'
}

function openNieuweDeelnemer() {
  deelnemerVoornaam.value = ''
  deelnemerAchternaam.value = ''
  deelnemerBusy.value = false
  store.selectGuest(null)
  guestView.value = 'deelnemer-naam'
}

async function verzendDeelnemer() {
  const voornaam = deelnemerVoornaam.value.trim()
  const achternaam = deelnemerAchternaam.value.trim()
  if (!voornaam || !achternaam) {
    showToast('Vul voornaam en achternaam in')
    return
  }
  const naam = `${voornaam} ${achternaam}`
  if (naam.length > maxChars.value) {
    showToast(`Naam max. ${maxChars.value} tekens`)
    return
  }
  const prod = workingProduction.value
  if (!prod) {
    showToast('Open eerst een productie')
    return
  }
  const questions = (prod.vragen || []).map((q) => q.trim()).filter(Boolean)
  deelnemerBusy.value = true
  try {
    const created = await store.createGuest({
      productieNaam: prod.naam,
      type: 'Participant',
      naam,
      functie: '',
      organisatie: '',
      questions,
      datum: prod.datum || '',
      intakeComplete: false,
    })
    const saved = await store.finalizeGuest(created.id, naam, '', '')
    store.selectGuest(saved.id)
    guestView.value = 'deelnemer-vragen'
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Opslaan mislukt')
  } finally {
    deelnemerBusy.value = false
  }
}

async function markDeelnemerOpgenomen() {
  const guest = store.activeGuest
  if (!guest || deelnemerBusy.value) return
  deelnemerBusy.value = true
  try {
    await store.updateGuest(guest.id, { status: 'Recorded' })
    deelnemerVoornaam.value = ''
    deelnemerAchternaam.value = ''
    clearGuestOverlay()
    showToast('Recorded')
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Opslaan mislukt')
  } finally {
    deelnemerBusy.value = false
  }
}

function openNewProductie() {
  clearProductieForm()
  resetQuestions(pQuestions)
  resetProdAi()
  pDatum.value = todayIso.value
  pStartTijd.value = '08:00'
  pEindDatum.value = todayIso.value
  pEindTijd.value = '18:00'
  pStatus.value = 'DEF'
  pSupervisor.value = DEFAULT_SUPERVISOR
  pCrew2.value = DEFAULT_CREW_SLOT
  pCrew3.value = DEFAULT_CREW_SLOT
  pCrew4.value = DEFAULT_CREW_SLOT
  pCrew5.value = DEFAULT_CREW_SLOT
  isNewProduction.value = true
  manualProductieId.value = null
  pickProductieId.value = ''
  searchBox.value = ''
  showProdForm.value = true
  editingQuestions.value = false
  editingCandidates.value = false
  clearGuestOverlay()
  store.setTab('production')
}

function onProductiePickChange() {
  const val = pickProductieId.value
  if (val === PICK_NEW_PRODUCTION) {
    pickProductieId.value = workingProduction.value?.id || ''
    openNewProductie()
    return
  }
  if (val) {
    manualProductieId.value = val
    const prod = store.activeProductions.find((p) => p.id === val)
    if (prod) loadDefaultQuestions(prod)
  }
}

function onListProductieChange() {
  onProductiePickChange()
  searchBox.value = ''
  clearGuestOverlay()
}

function toggleEditProduction() {
  if (!store.isCrew && !isNewProduction.value) return
  if (showProdForm.value) {
    if (isNewProduction.value) {
      showProdForm.value = false
      return
    }
    showProdForm.value = false
    if (workingProduction.value) {
      editProductie(workingProduction.value)
    }
    return
  }
  if (!isNewProduction.value && workingProduction.value) {
    editProductie(workingProduction.value)
  }
  showProdForm.value = true
}

const pngPreviewBroken = ref<Record<PngRatioId, boolean>>({
  '16x9': false,
  '9x16': false,
  '4x5': false,
})

function productionPngMissing(ratio: PngRatioId): boolean {
  const raw =
    ratio === '16x9'
      ? workingProduction.value?.png16x9
      : ratio === '9x16'
        ? workingProduction.value?.png9x16
        : workingProduction.value?.png4x5
  const url = stripImageCacheBust(raw || '')
  if (!url) return false
  return interviewUploadUnavailable(url) || Boolean(pngPreviewBroken.value[ratio])
}

function onProductionPngError(ratio: PngRatioId) {
  pngPreviewBroken.value = { ...pngPreviewBroken.value, [ratio]: true }
}

async function startReplaceProductionPng() {
  if (!fullCrew.value) return
  if (!showProdForm.value) toggleEditProduction()
  await nextTick()
  document.getElementById('ia-png-overlays')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function toggleEditQuestions() {
  if (editingQuestions.value) {
    editingQuestions.value = false
    if (!isNewProduction.value) loadDefaultQuestions(workingProduction.value)
    return
  }
  editingQuestions.value = true
}

function enterProduction(p: Productie) {
  if (manualProductieId.value !== p.id) {
    justSetClientPassword.value = ''
  }
  isNewProduction.value = false
  manualProductieId.value = p.id
  pickProductieId.value = p.id
  searchBox.value = ''
  showProdForm.value = false
  editingQuestions.value = false
  editingCandidates.value = false
  clearGuestOverlay()
  loadDefaultQuestions(p)
  store.setTab('production')
}

const addFQ = () => addQuestion(fQuestions)
const removeFQ = (i: number) => removeQuestion(fQuestions, i)
const moveFQ = (i: number, dir: -1 | 1) => moveQuestion(fQuestions, i, dir)
const addPQ = () => addQuestion(pQuestions)
const removePQ = (i: number) => removeQuestion(pQuestions, i)

function showToast(msg: string, ms = 2000) {
  toast.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, ms)
}

async function copySetLink(productionId: string) {
  try {
    const data = await store.createSetLink(productionId)
    const url = `${window.location.origin}${data.path}`
    const ok = await copyTextToClipboard(url)
    showToast(
      ok ? 'Set link copied. It works until tonight, for this production only.' : 'Copy failed',
      4000,
    )
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Set link failed')
  }
}

function lockSetProduction() {
  if (!floorMode.value || !store.setProductionId) return
  const production = store.productions.find((p) => p.id === store.setProductionId)
  if (!production) return
  enterProduction(production)
}

async function copyQuestions(
  questions: string[],
  title?: string,
  extras?: { intro?: string; outro?: string; moderator?: string; moderatorFunctie?: string },
) {
  const text = formatQuestionsForCopy(questions, title, extras)
  if (!text) {
    showToast('No questions to copy')
    return
  }
  const ok = await copyTextToClipboard(text)
  showToast(ok ? 'All questions copied' : 'Copy failed')
}

function openPresenterCard() {
  if (!fNaam.value.trim() && !fQuestions.value.some((q) => q.trim())) {
    showToast('Add a name or questions first')
    return
  }
  showPresenterCard.value = true
}

function productionWhenLabel(p: Productie): string {
  const sameDay = Boolean(p.datum && p.eindDatum && p.datum.slice(0, 10) === p.eindDatum.slice(0, 10))
  if (sameDay) {
    const date = formatDisplayDate(p.datum)
    const start = (p.startTijd || '').trim()
    const end = (p.eindTijd || '').trim()
    const times = start && end ? `${start}-${end}` : (start || end)
    return times ? `${date} ${times}` : date
  }
  const start = p.datum ? formatDisplayDateTime(p.datum, p.startTijd || '') : ''
  const end = p.eindDatum ? formatDisplayDateTime(p.eindDatum, p.eindTijd || '') : ''
  if (start && end) return `${start} to ${end}`
  return start || end
}

function productionCrewLabel(p: Productie): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  const add = (name: string, role?: string) => {
    const value = (name || '').trim()
    if (!value || value === DEFAULT_CREW_SLOT) return
    const key = value.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    out.push(role ? `${value} (${role})` : value)
  }
  add(p.supervisor, 'supervisor')
  add(p.crew2)
  add(p.crew3)
  add(p.crew4)
  add(p.crew5)
  return out
}

function toBriefProduction(p: Productie | null, fallbackName = ''): BriefProduction {
  if (!p) {
    return { naam: fallbackName, serie: '', when: '', status: '', locatie: '', crew: [] }
  }
  return {
    naam: p.naam,
    serie: (p.generalTitel || '').trim(),
    when: productionWhenLabel(p),
    status: p.status || '',
    locatie: [p.locatie, p.land].map((part) => (part || '').trim()).filter(Boolean).join(', '),
    crew: productionCrewLabel(p),
  }
}

function guestMetaLabel(g: Pick<Gast, 'regienummer' | 'datum' | 'tijd' | 'type' | 'status' | 'productieNaam'>): string {
  const when = formatGuestWhen(g as Gast)
  return [
    g.regienummer ? `Crew #${g.regienummer}` : '',
    when && when !== '—' ? when : '',
    g.type || '',
    g.status || '',
  ].filter(Boolean).join(' · ')
}

function toBriefCandidate(g: Gast): BriefCandidate {
  return {
    naam: g.naam,
    functie: g.functie || '',
    organisatie: g.organisatie || '',
    meta: guestMetaLabel(g),
    planning: (g.planning || '').trim(),
    moderator: (g.moderator || '').trim(),
    moderatorFunctie: (g.moderatorFunctie || '').trim(),
    intro: (g.introTekst || '').trim(),
    outro: (g.outroTekst || '').trim(),
    questions: g.questions.map((q) => q.trim()).filter(Boolean),
  }
}

function openInterviewBrief(candidates: BriefCandidate[], production: Productie | null, fallbackName = '') {
  if (!candidates.length) {
    showToast('No candidates to print')
    return
  }
  briefProduction.value = toBriefProduction(production, fallbackName)
  briefCandidates.value = candidates
  showInterviewBrief.value = true
}

function openCandidateBrief() {
  if (!fNaam.value.trim() && !fQuestions.value.some((q) => q.trim())) {
    showToast('Add a name or questions first')
    return
  }
  const stored = editingId.value
    ? store.guests.find((g) => g.id === editingId.value) || null
    : null
  const datum = fDatum.value || presenterProduction.value?.datum || ''
  const when = datum || fTijd.value ? formatDisplayDateTime(datum, fTijd.value) : ''
  const meta = [
    stored?.regienummer ? `Crew #${stored.regienummer}` : '',
    when && when !== '—' ? when : '',
    fType.value,
    stored?.status || '',
  ].filter(Boolean).join(' · ')
  openInterviewBrief(
    [{
      naam: fNaam.value.trim(),
      functie: fFunctie.value.trim(),
      organisatie: fOrganisatie.value.trim(),
      meta,
      planning: fPlanning.value.trim(),
      moderator: fModerator.value.trim(),
      moderatorFunctie: fModeratorFunctie.value.trim(),
      intro: fUseIntro.value ? fIntroTekst.value.trim() : '',
      outro: fUseOutro.value ? fOutroTekst.value.trim() : '',
      questions: fQuestions.value.map((q) => q.trim()).filter(Boolean),
    }],
    presenterProduction.value,
    fProductie.value.trim(),
  )
}

function openProductionBriefs() {
  if (!scheduledGuests.value.length) {
    showToast('No candidates to print')
    return
  }
  openInterviewBrief(
    scheduledGuests.value.map(toBriefCandidate),
    workingProduction.value,
  )
}

function currentCrewNames(): string[] {
  return [pSupervisor.value, pCrew2.value, pCrew3.value, pCrew4.value, pCrew5.value]
}

function slotOptions(current: string): string[] {
  const names = store.crew.length
    ? store.crew.map((person) => person.naam)
    : CREW_MEMBERS.filter((name) => name !== DEFAULT_CREW_SLOT)
  const options = [DEFAULT_CREW_SLOT, ...names]
  if (current && !options.includes(current)) options.unshift(current)
  return options
}

function rememberCrewNames() {
  crewNameSnapshot.value = currentCrewNames()
}

function onCrewPicked(index: number) {
  const names = currentCrewNames()
  const previous = crewNameSnapshot.value[index] || ''
  const next = names[index] || ''
  const crewDetails = pCallsheet.value.crewDetails.map((detail, i) => {
    if (i !== index) return detail
    if (!next || next === DEFAULT_CREW_SLOT) return { rol: '', telefoon: '', callTijd: '' }
    const prevPhone = crewDirectoryPhone(previous)
    const nextPhone = crewDirectoryPhone(next)
    const prevRole = defaultRoleFor(previous, index)
    const nextRole = defaultRoleFor(next, index)
    return {
      rol: !detail.rol.trim() || detail.rol.trim() === prevRole ? nextRole : detail.rol,
      telefoon: !detail.telefoon.trim() || detail.telefoon.trim() === prevPhone ? nextPhone : detail.telefoon,
      callTijd: detail.callTijd,
    }
  })
  pCallsheet.value = { ...pCallsheet.value, crewDetails }
  rememberCrewNames()
}

const callsheetLive = computed(() => {
  if (showProdForm.value || isNewProduction.value) {
    return {
      naam: pNaam.value.trim(),
      datum: pDatum.value,
      startTijd: pStartTijd.value,
      eindTijd: pEindTijd.value,
      locatieNaam: pLocatie.value.trim(),
      land: pLand.value.trim(),
      clientId: pClientId.value,
      sheet: pCallsheet.value,
      crewNames: currentCrewNames(),
      production: {
        naam: pNaam.value.trim(),
        datum: pDatum.value,
        startTijd: pStartTijd.value,
        eindDatum: pEindDatum.value,
        eindTijd: pEindTijd.value,
        status: pStatus.value,
        locatie: pLocatie.value.trim(),
        land: pLand.value.trim(),
        generalTitel: pGeneralTitel.value.trim(),
        supervisor: pSupervisor.value,
        crew2: pCrew2.value,
        crew3: pCrew3.value,
        crew4: pCrew4.value,
        crew5: pCrew5.value,
      } as Productie,
    }
  }
  const production = workingProduction.value
  return {
    naam: production?.naam || '',
    datum: production?.datum || '',
    startTijd: production?.startTijd || '',
    eindTijd: production?.eindTijd || '',
    locatieNaam: production?.locatie || '',
    land: production?.land || '',
    clientId: production?.clientId || '',
    sheet: normalizeCallsheet(production?.callsheet),
    crewNames: [
      production?.supervisor || '',
      production?.crew2 || '',
      production?.crew3 || '',
      production?.crew4 || '',
      production?.crew5 || '',
    ],
    production,
  }
})

const callsheetCandidates = computed(() => scheduledGuests.value.map((guest) => {
  const time = (guest.tijd || '').trim()
  const date = (guest.datum || '').trim()
  const sameDay = !date || date === (callsheetLive.value.datum || '')
  let tijd = ''
  if (time && sameDay) tijd = formatCallsheetTime(time)
  else if (date) {
    const label = englishShortDate(date)
    tijd = time ? `${label} ${formatCallsheetTime(time)}` : label
  }
  return {
    tijd,
    naam: guest.naam.trim(),
    rol: (guest.functie || '').trim(),
    bedrijf: (guest.organisatie || '').trim(),
    opmerking: (guest.planning || '').trim(),
  }
}))

function openCallsheet() {
  showCallsheet.value = true
}

async function openVisnipPdf() {
  const guests = scheduledGuests.value.filter((guest) => guest.transcript.trim())
  if (!guests.length) {
    showToast('Upload transcripts first')
    return
  }
  visnipBusy.value = true
  const sections: VisnipSection[] = []
  let failed = 0
  try {
    for (let i = 0; i < guests.length; i++) {
      const guest = guests[i]
      visnipProgress.value = `${i + 1}/${guests.length}`
      const section: VisnipSection = {
        naam: guest.naam,
        functie: guest.functie || '',
        organisatie: guest.organisatie || '',
        when: formatGuestWhen(guest),
        snippets: [],
        error: '',
      }
      try {
        const data = await store.generateSnippets(guest.id)
        section.snippets = data.snippets
      } catch (err) {
        failed += 1
        section.error = err instanceof Error ? err.message : 'Snippet list failed'
        sections.push(section)
        if (/not available|temporarily unavailable|limit reached/i.test(section.error)) break
        continue
      }
      sections.push(section)
    }
  } finally {
    visnipBusy.value = false
    visnipProgress.value = ''
  }
  if (!sections.some((section) => section.snippets.length)) {
    showToast(sections[0]?.error || 'Snippet list failed')
    return
  }
  if (failed) showToast(`${sections.length - failed} ready, ${failed} failed`)
  visnipSections.value = sections
  showVisnip.value = true
}

async function handleLogin() {
  if (!apiConfigured.value) return
  loginError.value = ''
  try {
    if (skipAuthMode.value) {
      const status = await store.checkAuth()
      if (status.skipAuth && store.authenticated) {
        store.idleLoggedOut = false
        await store.sync()
        store.startPolling()
        if (!floorMode.value) store.startIdleWatch()
      }
      return
    }
    await store.login(password.value, loginIdentity.value)
    if ((INTERVIEWER_NAMES as readonly string[]).includes(loginIdentity.value)) {
      localStorage.setItem(LAST_INTERVIEWER_KEY, loginIdentity.value)
    }
    password.value = ''
    if (floorMode.value || store.role !== 'client') store.stopIdleWatch()
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Login failed'
    if (!msg.includes('.env.local') && !msg.includes('INTERVIEW_') && !msg.includes('POSTGRES_URL')) {
      loginError.value = msg
    }
  }
}

const MAX_QUESTIONS = 10
const MAX_INTRO_OUTRO_CHARS = 350
const APP_MOTTO = 'Your event is a goldmine of content.'
const footerYear = new Date().getFullYear()

function addQuestion(list: { value: string[] }) {
  if (list.value.length >= MAX_QUESTIONS) { showToast(`Maximum ${MAX_QUESTIONS} questions`); return }
  list.value.push('')
}

function removeQuestion(list: { value: string[] }, idx: number) {
  if (list.value.length <= 1) {
    showToast('At least one question row is required')
    return
  }
  list.value.splice(idx, 1)
}

function moveQuestion(list: { value: string[] }, idx: number, dir: -1 | 1) {
  const to = idx + dir
  if (to < 0 || to >= list.value.length) return
  const next = [...list.value]
  const [item] = next.splice(idx, 1)
  next.splice(to, 0, item)
  list.value = next
}

function resetQuestions(list: { value: string[] }, values?: string[]) {
  list.value = values?.length ? [...values] : ['', '', '', '']
  while (list.value.length < 4) list.value.push('')
}

/** Append AI picks to existing questions. Never replaces what the user already wrote. */
function appendAiQuestions(list: { value: string[] }, picked: string[]): boolean {
  const existing = list.value.map((q) => q.trim()).filter(Boolean)
  const room = MAX_QUESTIONS - existing.length
  if (room <= 0) {
    showToast(`Already at maximum ${MAX_QUESTIONS} questions — remove some with the trash icon first`)
    return false
  }

  const existingLower = new Set(existing.map((q) => q.toLowerCase()))
  const uniquePicks = picked
    .map((q) => q.trim())
    .filter(Boolean)
    .filter((q) => !existingLower.has(q.toLowerCase()))

  if (!uniquePicks.length) {
    showToast('Selected questions are already in the list')
    return false
  }

  const added = uniquePicks.slice(0, room)
  list.value = [...existing, ...added]
  if (uniquePicks.length > room) {
    showToast(`Added ${added.length}. ${uniquePicks.length - room} skipped (max. ${MAX_QUESTIONS}).`)
  } else {
    showToast(`Added ${added.length} question(s) — review before saving`)
  }
  return true
}

function productionByName(name: string) {
  const trimmed = name.trim().toLowerCase()
  if (!trimmed) return null
  const current = workingProduction.value
  if (current && current.naam.trim().toLowerCase() === trimmed) return current
  return store.productions.find((p) => p.naam.trim().toLowerCase() === trimmed) || null
}

function participantDefaultsForForm() {
  const prod = productionByName(fProductie.value)
  if (fType.value !== 'Participant' || !prod) return []
  return prod.vragen.map((q) => q.trim()).filter(Boolean)
}

function resetGuestAi() {
  aiGuestStep.value = 'idle'
  aiGuestPrep.value = emptyAiPrep()
  aiGuestPreview.value = null
  aiGuestSelected.value = []
}

function resetProdAi() {
  aiProdStep.value = 'idle'
  aiProdPrep.value = emptyAiPrep()
  aiProdPreview.value = null
  aiProdSelected.value = []
}

function prepIsComplete(prep: AiPrepAnswers) {
  const structured = Boolean(prep.sector.trim() && prep.specialism.trim() && prep.timeliness.trim())
  const ownPrompt = Boolean(prep.customPrompt.trim())
  return structured || ownPrompt
}

function openGuestAiPrep() {
  const productionName = fProductie.value.trim()
  if (!productionName) {
    showToast('Select a production first')
    return
  }
  if (!fNaam.value.trim()) {
    showToast('Enter a name first')
    return
  }
  aiGuestPreview.value = null
  aiGuestSelected.value = []
  aiGuestStep.value = 'prep'
}

async function generateGuestAiProposal() {
  if (!prepIsComplete(aiGuestPrep.value)) {
    showToast('Fill the 3 briefing fields, or write your own prompt')
    return
  }

  const productionName = fProductie.value.trim()
  const prod = productionByName(productionName)
  aiGuestLoading.value = true
  aiGuestPreview.value = null
  try {
    const result = await store.suggestQuestions({
      scope: 'guest',
      productionName,
      productionDate: prod?.datum,
      guestType: fType.value || 'Other',
      name: fNaam.value.trim(),
      role: fFunctie.value.trim(),
      organization: fOrganisatie.value.trim(),
      planning: fPlanning.value.trim(),
      productionDefaults: participantDefaultsForForm(),
      prepAnswers: {
        sector: aiGuestPrep.value.sector.trim(),
        specialism: aiGuestPrep.value.specialism.trim(),
        timeliness: aiGuestPrep.value.timeliness.trim(),
        customPrompt: aiGuestPrep.value.customPrompt.trim(),
      },
      language: aiGuestLanguage.value,
      addressForm: aiGuestAddress.value,
    })
    aiGuestPreview.value = result.questions.slice(0, 4)
    aiGuestSelected.value = aiGuestPreview.value.map(() => true)
    aiGuestStep.value = 'preview'
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'AI suggestion failed')
  } finally {
    aiGuestLoading.value = false
  }
}

function applyGuestAiPreview() {
  if (!aiGuestPreview.value?.length) return
  const picked = aiGuestPreview.value.filter((_, i) => aiGuestSelected.value[i])
  if (!picked.length) {
    showToast('Select at least one question')
    return
  }
  if (!appendAiQuestions(fQuestions, picked)) return
  resetGuestAi()
}

function dismissGuestAi() {
  resetGuestAi()
}

function productionNameForAi() {
  return (
    workingProduction.value?.naam?.trim()
    || pNaam.value.trim()
    || ''
  )
}

function productionDateForAi() {
  return workingProduction.value?.datum || pDatum.value || undefined
}

function openProdAiPrep() {
  if (!productionNameForAi()) {
    showToast(isNewProduction.value ? 'Enter a production name first' : 'Select a production first')
    return
  }
  aiProdPreview.value = null
  aiProdSelected.value = []
  aiProdStep.value = 'prep'
}

async function generateProdAiProposal() {
  if (!prepIsComplete(aiProdPrep.value)) {
    showToast('Fill the 3 briefing fields, or write your own prompt')
    return
  }

  const productionName = productionNameForAi()
  if (!productionName) {
    showToast(isNewProduction.value ? 'Enter a production name first' : 'Select a production first')
    return
  }
  const productionDate = productionDateForAi()
  aiProdLoading.value = true
  aiProdPreview.value = null
  try {
    const result = await store.suggestQuestions({
      scope: 'production',
      productionName,
      productionDate,
      prepAnswers: {
        sector: aiProdPrep.value.sector.trim(),
        specialism: aiProdPrep.value.specialism.trim(),
        timeliness: aiProdPrep.value.timeliness.trim(),
        customPrompt: aiProdPrep.value.customPrompt.trim(),
      },
      language: aiProdLanguage.value,
      addressForm: aiProdAddress.value,
    })
    aiProdPreview.value = result.questions.slice(0, 4)
    aiProdSelected.value = aiProdPreview.value.map(() => true)
    aiProdStep.value = 'preview'
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'AI suggestion failed')
  } finally {
    aiProdLoading.value = false
  }
}

function applyProductionAiPreview() {
  if (!aiProdPreview.value?.length) return
  const picked = aiProdPreview.value.filter((_, i) => aiProdSelected.value[i])
  if (!picked.length) {
    showToast('Select at least one question')
    return
  }
  if (!appendAiQuestions(pQuestions, picked)) return
  resetProdAi()
}

function dismissProductionAiPreview() {
  resetProdAi()
}

const unmatchedTranscriptDrops = computed(() =>
  transcriptDrops.value.filter((drop) => !drop.guestId),
)

function pendingDropFor(guestId: string): TranscriptDrop | undefined {
  return transcriptDrops.value.find((drop) => drop.guestId === guestId)
}

function removeGuestTranscript(guest: Gast) {
  const pending = pendingDropFor(guest.id)
  if (pending) removeTranscriptDrop(pending.key)
  else void removeStoredTranscript(guest)
}

function transcriptSizeLabel(chars: number): string {
  if (chars < 1000) return `${chars} characters`
  return `${Math.round(chars / 1000)}k characters`
}

function transcriptGuestTaken(guestId: string, dropKey: string): boolean {
  return transcriptDrops.value.some((drop) => drop.key !== dropKey && drop.guestId === guestId)
}

function readTranscriptText(file: File): Promise<string> {
  return file.arrayBuffer().then((buf) => {
    const bytes = new Uint8Array(buf)
    let text: string
    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
      text = new TextDecoder('utf-16le').decode(buf)
    } else if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
      text = new TextDecoder('utf-16be').decode(buf)
    } else {
      text = new TextDecoder('utf-8').decode(buf)
    }
    return text.replace(/^\uFEFF/, '')
  })
}

async function ingestTranscriptFiles(list: FileList | File[]) {
  const files = [...list]
  const skipped: string[] = []
  const accepted: TranscriptDrop[] = []
  for (const file of files.slice(0, 40)) {
    const filename = file.name.replace(/[\\/]/g, '').slice(0, 200)
    if (!/\.(txt|srt|vtt)$/i.test(filename)) {
      skipped.push(filename || 'file')
      continue
    }
    if (file.size > 2_000_000) {
      skipped.push(filename)
      continue
    }
    const text = (await readTranscriptText(file)).trim()
    if (!text || text.length > MAX_TRANSCRIPT_CHARS) {
      skipped.push(filename)
      continue
    }
    accepted.push({
      key: `${filename}-${file.size}-${accepted.length}-${Date.now()}`,
      filename,
      text,
      guestId: '',
    })
  }
  if (files.length > 40) skipped.push('extra files')
  if (!accepted.length) {
    showToast(skipped.length ? 'No usable transcript files' : 'Choose transcript files')
    return
  }
  const assigned = assignTranscriptGuests(
    accepted,
    scheduledGuests.value,
    transcriptDrops.value.map((drop) => drop.guestId),
  )
  for (const drop of accepted) drop.guestId = assigned.get(drop.key) || ''
  transcriptDrops.value = [...transcriptDrops.value, ...accepted]
  const linked = accepted.filter((drop) => drop.guestId).length
  const open = accepted.length - linked
  if (skipped.length) showToast(`${accepted.length} added, ${skipped.length} skipped`)
  else if (open) showToast(`${linked} linked, ${open} still need a candidate`)
  else showToast(`${linked} linked to candidates`)
}

function onTranscriptFiles(event: Event) {
  const input = event.target as HTMLInputElement
  const files = input.files ? [...input.files] : []
  input.value = ''
  if (files.length) void ingestTranscriptFiles(files)
}

function onTranscriptDrop(event: DragEvent) {
  transcriptDragOver.value = false
  const files = event.dataTransfer?.files ? [...event.dataTransfer.files] : []
  if (files.length) void ingestTranscriptFiles(files)
}

function removeTranscriptDrop(key: string) {
  transcriptDrops.value = transcriptDrops.value.filter((drop) => drop.key !== key)
}

async function saveTranscriptDrops() {
  const ready = transcriptDrops.value.filter((drop) => drop.guestId)
  if (!ready.length) {
    showToast('Choose a candidate for each file')
    return
  }
  transcriptSaving.value = true
  try {
    for (const drop of ready) {
      await store.updateGuest(drop.guestId, {
        transcript: drop.text,
        transcriptFilename: drop.filename,
      })
    }
    const waiting = transcriptDrops.value.length - ready.length
    transcriptDrops.value = transcriptDrops.value.filter((drop) => !drop.guestId)
    showToast(waiting ? `${ready.length} saved, ${waiting} still open` : `${ready.length} transcripts saved`)
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Save failed')
  } finally {
    transcriptSaving.value = false
  }
}

async function removeStoredTranscript(guest: Gast) {
  try {
    await store.updateGuest(guest.id, { transcript: '', transcriptFilename: '' })
    showToast('Transcript removed')
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Remove failed')
  }
}

watch(() => workingProduction.value?.id, () => {
  transcriptDrops.value = []
})

function clearForm() {
  editingId.value = null
  fProductie.value = ''
  fType.value = ''
  fDatum.value = ''
  fTijd.value = ''
  fPlanning.value = ''
  fGedeeld.value = false
  fUseIntro.value = false
  fIntroTekst.value = ''
  fUseOutro.value = false
  fOutroTekst.value = ''
  fInterviewTitel.value = ''
  fScreenshot16x9.value = ''
  fScreenshot9x16.value = ''
  fScreenshot4x5.value = ''
  fThumbnail16x9.value = ''
  fThumbnail9x16.value = ''
  fThumbnail4x5.value = ''
  fNaam.value = ''
  fFunctie.value = ''
  fOrganisatie.value = ''
  fModerator.value = ''
  fModeratorFunctie.value = ''
  moderatorCarriedOver.value = false
  fIntakeComplete.value = false
  resetQuestions(fQuestions)
  resetGuestAi()
}

async function saveGuest() {
  const naam = fNaam.value.trim()
  const functie = fFunctie.value.trim()
  const organisatie = fOrganisatie.value.trim()
  const moderator = fModerator.value.trim()
  const moderatorFunctie = fModeratorFunctie.value.trim()
  if (!naam) { showToast('Enter a name'); return }
  if (
    naam.length > maxChars.value
    || functie.length > maxChars.value
    || organisatie.length > maxChars.value
    || moderator.length > maxChars.value
    || moderatorFunctie.length > maxChars.value
  ) {
    showToast(`Name, role, organization and moderator max. ${maxChars.value} characters`)
    return
  }
  const interviewTitel = fInterviewTitel.value.trim()
  if (interviewTitel.length > MAX_INTERVIEW_TITLE_CHARS) {
    showToast(`Interview titel max. ${MAX_INTERVIEW_TITLE_CHARS} characters`)
    return
  }
  const introTekst = fUseIntro.value ? fIntroTekst.value.trim() : ''
  const outroTekst = fUseOutro.value ? fOutroTekst.value.trim() : ''
  if (introTekst.length > MAX_INTRO_OUTRO_CHARS || outroTekst.length > MAX_INTRO_OUTRO_CHARS) {
    showToast(`Intro and outro max. ${MAX_INTRO_OUTRO_CHARS} characters each`)
    return
  }
  const questions = fQuestions.value.map((q) => q.trim()).filter(Boolean)
  if (questions.length > MAX_QUESTIONS) {
    showToast(`Maximum ${MAX_QUESTIONS} questions`)
    return
  }
  const payload = {
    productieNaam: fProductie.value.trim(),
    type: fType.value,
    naam,
    functie,
    organisatie,
    moderator,
    moderatorFunctie,
    planning: fPlanning.value.trim(),
    datum: presenterProduction.value?.datum || fDatum.value,
    tijd: fTijd.value,
    gedeeld: fGedeeld.value,
    introTekst,
    outroTekst,
    serieNaam: presenterSerieNaam.value,
    interviewTitel,
    screenshot16x9: stripImageCacheBust(fScreenshot16x9.value),
    screenshot9x16: stripImageCacheBust(fScreenshot9x16.value),
    screenshot4x5: stripImageCacheBust(fScreenshot4x5.value),
    thumbnail16x9: stripImageCacheBust(fThumbnail16x9.value),
    thumbnail9x16: stripImageCacheBust(fThumbnail9x16.value),
    thumbnail4x5: stripImageCacheBust(fThumbnail4x5.value),
    intakeComplete: intakeLockApplies(fType.value) ? fIntakeComplete.value : false,
    questions,
  }
  try {
    if (editingId.value) {
      await store.updateGuest(editingId.value, payload)
    } else {
      await store.createGuest(payload)
    }
    showToast('Saved')
    clearForm()
    clearGuestOverlay()
    store.setTab('production')
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Save failed')
  }
}

async function deleteCurrentGuest() {
  if (!editingId.value) return
  if (fIntakeComplete.value && !store.isCrew) {
    showToast('Intake complete — unlock before deleting')
    return
  }
  try {
    await store.deleteGuest(editingId.value)
    showToast('Candidate deleted')
    clearForm()
    clearGuestOverlay()
    store.setTab('production')
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Delete failed')
  }
}

function loadForEdit(g: Gast) {
  editingId.value = g.id
  fProductie.value = store.productions.some((p) => p.naam === g.productieNaam) ? g.productieNaam : ''
  fType.value = g.type
  fDatum.value = g.datum || store.productions.find((p) => p.naam === g.productieNaam)?.datum || ''
  fTijd.value = g.tijd || ''
  fPlanning.value = g.planning
  fGedeeld.value = g.gedeeld
  fUseIntro.value = Boolean(g.introTekst?.trim())
  fIntroTekst.value = g.introTekst || ''
  fUseOutro.value = Boolean(g.outroTekst?.trim())
  fOutroTekst.value = g.outroTekst || ''
  fInterviewTitel.value = g.interviewTitel || ''
  fScreenshot16x9.value = stripImageCacheBust(g.screenshot16x9 || '')
  fScreenshot9x16.value = stripImageCacheBust(g.screenshot9x16 || '')
  fScreenshot4x5.value = stripImageCacheBust(g.screenshot4x5 || '')
  fThumbnail16x9.value = stripImageCacheBust(g.thumbnail16x9 || '')
  fThumbnail9x16.value = stripImageCacheBust(g.thumbnail9x16 || '')
  fThumbnail4x5.value = stripImageCacheBust(g.thumbnail4x5 || '')
  fIntakeComplete.value = g.intakeComplete
  fNaam.value = g.naam
  fFunctie.value = g.functie
  fOrganisatie.value = g.organisatie || ''
  fModerator.value = g.moderator || ''
  fModeratorFunctie.value = g.moderatorFunctie || ''
  moderatorCarriedOver.value = false
  resetQuestions(fQuestions, g.questions)
  resetGuestAi()
  store.selectGuest(g.id)
  store.setTab('candidate')
  guestView.value = 'form'
}

function applyDeelnemerPreset() {
  if (editingId.value) return
  if (fType.value !== 'Participant' || !fProductie.value.trim()) return
  const preset = deelnemerPreset.value
  if (!preset?.vragen?.some((q) => q.trim())) return
  resetQuestions(fQuestions, preset.vragen)
}

async function saveProductie() {
  const naam = pNaam.value.trim()
  if (!naam) { showToast('Enter a production name'); return }
  const generalTitel = pGeneralTitel.value.trim()
  if (generalTitel.length > MAX_GENERAL_TITLE_CHARS) {
    showToast(`Serie titel max. ${MAX_GENERAL_TITLE_CHARS} characters`)
    return
  }
  const vragen = pQuestions.value.map((q) => q.trim()).filter(Boolean)
  const datum = pDatum.value
  if (pEindDatum.value) {
    if (datum && pEindDatum.value < datum) {
      showToast('End date must be on or after start date')
      return
    }
    if (
      datum
      && pEindDatum.value === datum
      && pStartTijd.value
      && pEindTijd.value
      && pEindTijd.value < pStartTijd.value
    ) {
      showToast('End time must be on or after start time')
      return
    }
  }
  try {
    const payload: Partial<Productie> & { id?: string; clientPassword?: string } = {
      id: editingProdId.value || undefined,
      naam,
      generalTitel,
      datum,
      startTijd: pStartTijd.value,
      eindDatum: pEindDatum.value,
      eindTijd: pEindTijd.value,
      status: pStatus.value,
      locatie: pLocatie.value.trim(),
      land: pLand.value.trim(),
      clientId: pClientId.value,
      supervisor: pSupervisor.value,
      crew2: pCrew2.value,
      crew3: pCrew3.value,
      crew4: pCrew4.value,
      crew5: pCrew5.value,
      callsheet: pCallsheet.value,
      vragen,
    }
    const png16 = stripImageCacheBust(pPng16x9.value)
    const png916 = stripImageCacheBust(pPng9x16.value)
    const png45 = stripImageCacheBust(pPng4x5.value)
    if (png16) payload.png16x9 = png16
    else if (pngCleared.value['16x9']) payload.png16x9 = ''
    if (png916) payload.png9x16 = png916
    else if (pngCleared.value['9x16']) payload.png9x16 = ''
    if (png45) payload.png4x5 = png45
    else if (pngCleared.value['4x5']) payload.png4x5 = ''
    if (pClientPassword.value.trim()) {
      payload.clientPassword = pClientPassword.value.trim()
    }
    const newClientPassword = pClientPassword.value.trim()
    const saved = await store.saveProduction(payload)
    if (!store.activeProductions.some((p) => p.id === saved.id)) {
      showToast('Save failed — production not visible after save')
      return
    }
    showToast('Production saved')
    isNewProduction.value = false
    showProdForm.value = false
    editingQuestions.value = false
    editingCandidates.value = false
    enterProduction(saved)
    justSetClientPassword.value = newClientPassword
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Save failed')
  }
}

function clearProductieForm() {
  editingProdId.value = null
  pNaam.value = ''
  pGeneralTitel.value = ''
  pPng16x9.value = ''
  pPng9x16.value = ''
  pPng4x5.value = ''
  pngCleared.value = { '16x9': false, '9x16': false, '4x5': false }
  pDatum.value = ''
  pStartTijd.value = ''
  pEindDatum.value = ''
  pEindTijd.value = ''
  pStatus.value = 'OPT'
  pLocatie.value = ''
  pLand.value = ''
  pClientId.value = ''
  pSupervisor.value = DEFAULT_SUPERVISOR
  pCrew2.value = DEFAULT_CREW_SLOT
  pCrew3.value = DEFAULT_CREW_SLOT
  pCrew4.value = DEFAULT_CREW_SLOT
  pCrew5.value = DEFAULT_CREW_SLOT
  pCallsheet.value = hydrateCrewDetails(emptyCallsheet(), currentCrewNames())
  rememberCrewNames()
  pClientPassword.value = ''
  showPClientPassword.value = false
  editingProdHasClientPassword.value = false
  justSetClientPassword.value = ''
  resetQuestions(pQuestions)
  resetProdAi()
}

function editProductie(p: Productie) {
  editingProdId.value = p.id
  pNaam.value = p.naam
  pGeneralTitel.value = p.generalTitel || ''
  pPng16x9.value = stripImageCacheBust(p.png16x9 || '')
  pPng9x16.value = stripImageCacheBust(p.png9x16 || '')
  pPng4x5.value = stripImageCacheBust(p.png4x5 || '')
  pngCleared.value = { '16x9': false, '9x16': false, '4x5': false }
  pDatum.value = p.datum
  pStartTijd.value = p.startTijd || ''
  pEindDatum.value = p.eindDatum || ''
  pEindTijd.value = p.eindTijd || ''
  pStatus.value = p.status
  pLocatie.value = p.locatie || ''
  pLand.value = p.land || ''
  pClientId.value = p.clientId || ''
  pSupervisor.value = p.supervisor || DEFAULT_SUPERVISOR
  pCrew2.value = p.crew2 || DEFAULT_CREW_SLOT
  pCrew3.value = p.crew3 || DEFAULT_CREW_SLOT
  pCrew4.value = p.crew4 || DEFAULT_CREW_SLOT
  pCrew5.value = p.crew5 || DEFAULT_CREW_SLOT
  pCallsheet.value = hydrateCrewDetails(normalizeCallsheet(p.callsheet), [
    p.supervisor || DEFAULT_SUPERVISOR,
    p.crew2 || DEFAULT_CREW_SLOT,
    p.crew3 || DEFAULT_CREW_SLOT,
    p.crew4 || DEFAULT_CREW_SLOT,
    p.crew5 || DEFAULT_CREW_SLOT,
  ])
  rememberCrewNames()
  pClientPassword.value = ''
  showPClientPassword.value = false
  editingProdHasClientPassword.value = Boolean(p.hasClientPassword)
  resetQuestions(pQuestions, p.vragen)
}

async function removeClientAccess() {
  if (!editingProdId.value) return
  try {
    await store.saveProduction({ id: editingProdId.value, clientPassword: '' })
    editingProdHasClientPassword.value = false
    pClientPassword.value = ''
    showPClientPassword.value = false
    justSetClientPassword.value = ''
    showToast('Client access removed')
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Failed')
  }
}

function generateClientPassword() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'
  let out = ''
  const bytes = new Uint8Array(12)
  crypto.getRandomValues(bytes)
  for (const b of bytes) out += alphabet[b % alphabet.length]
  pClientPassword.value = out
  showPClientPassword.value = true
  showToast('New password filled in — click Save to apply')
}

async function saveClientDefaultQuestions() {
  if (isNewProduction.value) {
    editingQuestions.value = false
    showToast('Questions ready — save production details to keep them')
    return
  }
  const prod = workingProduction.value
  if (!prod) {
    showToast('Select a production first')
    return
  }
  const vragen = pQuestions.value.map((q) => q.trim()).filter(Boolean)
  try {
    await store.saveProduction({ id: prod.id, vragen })
    showToast('Default questions saved')
    resetProdAi()
    editingQuestions.value = false
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Save failed')
  }
}

function openProductionForEdit(p: Productie) {
  enterProduction(p)
  editProductie(p)
  showProdForm.value = true
}

function cancelProductionEdit() {
  if (isNewProduction.value) {
    isNewProduction.value = false
    showProdForm.value = false
    editingQuestions.value = false
    editingCandidates.value = false
    clearProductieForm()
    store.setTab('productions')
    return
  }
  showProdForm.value = false
  if (workingProduction.value) editProductie(workingProduction.value)
}

function loadDefaultQuestions(prod: Productie | null) {
  if (!prod) return
  resetQuestions(pQuestions, prod.vragen)
  resetProdAi()
}

function openControle(g: Gast) {
  store.selectGuest(g.id)
  controleNaam.value = g.naam
  controleFunctie.value = g.functie
  controleOrganisatie.value = g.organisatie || ''
}

async function confirmControle() {
  if (!store.activeGuest) return
  if (
    controleNaam.value.length > maxChars.value
    || controleFunctie.value.length > maxChars.value
    || controleOrganisatie.value.length > maxChars.value
  ) {
    showToast(`Name, role and organization max. ${maxChars.value} characters`)
    return
  }
  try {
    const id = store.activeGuest.id
    await store.finalizeGuest(
      id,
      controleNaam.value.trim(),
      controleFunctie.value.trim(),
      controleOrganisatie.value.trim(),
    )
    const guest = store.guests.find((g) => g.id === id)
    if (guest && guest.status !== 'Checked') {
      await store.updateGuest(id, { status: 'Checked' })
    }
    window.alert('Please return the iPad to the crew member.')
    backToKandidaten()
    showToast('Status: Checked')
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Confirmation failed')
  }
}

function goToInterviewer() {
  showCamQuestions.value = true
  guestView.value = 'interviewer'
}

async function deleteArchivedProduction(p: Productie) {
  if (!confirm(`Are you sure you want to permanently delete production "${p.naam}"?`)) return
  await store.deleteProduction(p.id)
  showToast('Production deleted')
}

async function markOpgenomen() {
  if (!intGuest.value) return
  try {
    await store.updateGuest(intGuest.value.id, { status: 'Recorded' })
    confirmOpgenomen.value = false
    backToKandidaten()
    showToast('Marked as recorded')
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Failed')
  }
}

async function resetGuestStatus(g: Gast) {
  const prev: Record<Gast['status'], Gast['status']> = {
    Recorded: 'Checked',
    Checked: 'Entered',
    Entered: 'Entered',
  }
  await store.updateGuest(g.id, { status: prev[g.status] })
  showToast('Status reverted')
}

async function cycleGuestStatusFromList(g: Gast) {
  if (!store.canOperate) return
  try {
    await store.cycleGuestStatus(g)
    const updated = store.guests.find((x) => x.id === g.id)
    showToast(`Status: ${updated?.status || 'updated'}`)
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Failed')
  }
}

function openGuestControle(g: Gast) {
  openControle(g)
  guestView.value = 'controle'
}

function guestHasQuestions(g: Gast) {
  return g.questions.some((q) => q.trim())
}

function openGuestCamera(g: Gast) {
  if (!guestHasQuestions(g)) {
    showToast('No interview questions yet')
    return
  }
  store.selectGuest(g.id)
  camSearch.value = g.regienummer
  guestView.value = 'camera'
}

function openGuestInterviewer(g: Gast) {
  if (!guestHasQuestions(g)) {
    showToast('No interview questions yet')
    return
  }
  store.selectGuest(g.id)
  guestView.value = 'interviewer'
}

function nameChecked(g: Gast) {
  return g.status === 'Checked' || g.status === 'Recorded'
}

function onGuestRowClick(g: Gast) {
  if (store.isSet || floorMode.value) return
  loadForEdit(g)
}

function onNameCheckClick(g: Gast, event: Event) {
  event.preventDefault()
  event.stopPropagation()
  if (!store.canOperate) return
  if (g.status === 'Entered') {
    openGuestControle(g)
    return
  }
  void store.updateGuest(g.id, { status: 'Entered' })
}

function onRecordedClick(g: Gast, event: Event) {
  event.preventDefault()
  event.stopPropagation()
  if (!store.canOperate) return
  if (g.status === 'Recorded') {
    void store.updateGuest(g.id, { status: 'Checked' })
    return
  }
  void store.updateGuest(g.id, { status: 'Recorded' })
}

function pillClass(status: Gast['status']) {
  const slug: Record<Gast['status'], string> = {
    Entered: 'entered',
    Checked: 'checked',
    Recorded: 'recorded',
  }
  return `ia-pill ia-pill--${slug[status]}`
}

function exportCsv() {
  downloadText(`interview-intake-${todayStr()}.csv`, guestsToCSV(store.guests), 'text/csv;charset=utf-8')
}

function exportLowerthird() {
  const list = store.guests.filter((g) => g.regienummer)
  downloadText(`lowerthird-${todayStr()}.csv`, lowerthirdCSV(list), 'text/csv;charset=utf-8')
}

function exportJson() {
  downloadText(`interview-intake-${todayStr()}.json`, JSON.stringify(store.guests, null, 2), 'application/json')
}

async function saveMaxChars() {
  await store.updateMaxChars(maxChars.value)
  showToast('Setting saved')
}

async function loadDemoData() {
  try {
    const result = await store.seedDemo()
    await store.sync()
    showToast(result.message)
  } catch (e) {
    showToast(e instanceof Error ? e.message : 'Failed to load demo data')
  }
}

onMounted(async () => {
  loadReadScale()
  document.title = 'Event Interview App — Eventshoot.nl'
  const meta = document.querySelector('meta[name="robots"]') || document.createElement('meta')
  meta.setAttribute('name', 'robots')
  meta.setAttribute('content', 'noindex, nofollow')
  if (!meta.parentElement) document.head.appendChild(meta)
  booting.value = true

  try {
    if (floorMode.value) {
      if (!floorKey.value) {
        loginError.value = 'This set link is not valid. Ask Rolf or Maurice for today\'s link.'
        return
      }
      await store.enterSet(floorKey.value)
      await store.sync()
      store.startPolling()
      store.stopIdleWatch()
      lockSetProduction()
      return
    }

    const status = await store.checkAuth()
    skipAuthMode.value = Boolean(status.skipAuth)
    if (status.configured === false) {
      apiConfigHint.value = status.skipAuth
        ? [
            'Database missing locally. Add POSTGRES_URL to .env.local:',
            'Vercel dashboard → Project → Settings → Environment Variables → POSTGRES_URL → copy value',
          ].join('\n')
        : 'Login is not configured on this server.'
    }
    if (store.authenticated) {
      await store.sync()
      store.startPolling()
      if (store.role === 'client') store.startIdleWatch()
      else store.stopIdleWatch()
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'API unreachable'
    if (floorMode.value) {
      loginError.value = msg
    } else {
      apiConfigHint.value = msg
    }
  } finally {
    booting.value = false
  }
})

onUnmounted(() => {
  store.stopPolling()
  store.stopIdleWatch()
})

watch(pDatum, (newStart, oldStart) => {
  if (!pEindDatum.value) return
  if (pEindDatum.value === oldStart || (newStart && pEindDatum.value < newStart)) {
    pEindDatum.value = newStart
  }
})

watch(pGeneralTitel, (value) => {
  if (value.length > MAX_GENERAL_TITLE_CHARS) {
    pGeneralTitel.value = value.slice(0, MAX_GENERAL_TITLE_CHARS)
  }
})

watch(fInterviewTitel, (value) => {
  if (value.length > MAX_INTERVIEW_TITLE_CHARS) {
    fInterviewTitel.value = value.slice(0, MAX_INTERVIEW_TITLE_CHARS)
  }
})

watch(fScreenshot16x9, (value) => { if (!value) fThumbnail16x9.value = '' })
watch(fScreenshot9x16, (value) => { if (!value) fThumbnail9x16.value = '' })
watch(fScreenshot4x5, (value) => { if (!value) fThumbnail4x5.value = '' })

watch(() => store.activeTab, (tab) => {
  guestView.value = null
  store.selectGuest(null)
  if (tab !== 'production') {
    showProdForm.value = false
    editingQuestions.value = false
    editingCandidates.value = false
  }
})

watch(guestView, (view) => {
  if (view === 'camera') showCamQuestions.value = false
})

watch([fType, fProductie], () => {
  applyDeelnemerPreset()
})

watch(
  () => workingProduction.value?.id ?? '',
  (id, prevId) => {
    pickProductieId.value = id || ''
    // Only reload defaults when the selected production changes.
    // Sync polling replaces production objects every few seconds and must not reset AI prep.
    if (id === prevId) return
    const prod = workingProduction.value
    if (prod && prod.id === id) loadDefaultQuestions(prod)
  },
  { immediate: true },
)

watch(showProdForm, (open) => {
  if (!open) loadDefaultQuestions(workingProduction.value)
})

watch(
  () => [
    workingProduction.value?.png16x9,
    workingProduction.value?.png9x16,
    workingProduction.value?.png4x5,
  ],
  () => {
    pngPreviewBroken.value = { '16x9': false, '9x16': false, '4x5': false }
  },
)

watch(() => store.role, (role) => {
  if (!role || floorMode.value) return
  store.setTab('productions')
  guestView.value = null
  settingsOpen.value = false
  showProdForm.value = false
  editingQuestions.value = false
  editingCandidates.value = false
  isNewProduction.value = false
  manualProductieId.value = null
  pickProductieId.value = ''
})
</script>

<template>
  <div class="interview-app" :class="{ 'interview-app--crew-focus': crewFocusMode }">
    <header v-if="!crewFocusMode" class="ia-brand">
      <img
        class="ia-brand__logo"
        src="/DATA_EVENTSHOOT/SITE_IMAGES/HUISSTIJL/EIA_LOGO_NEG.svg"
        alt="Event Interview App"
      />
    </header>

    <!-- Login -->
    <template v-if="booting">
      <div class="ia-login-page">
        <div class="ia-body ia-body--login">
          <div class="ia-login">
            <div class="ia-login__card">
              <p class="ia-login__intro">Opening…</p>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-else-if="!store.authenticated">
      <div class="ia-login-page">
        <div class="ia-body ia-body--login">
          <div class="ia-login">
            <div class="ia-login__card">
              <p v-if="devBuildStamp" class="ia-dev-badge">Local · build {{ devBuildStamp }}</p>
              <p v-if="floorMode" class="ia-login__intro">{{ loginError || 'This set link is not valid. Ask Rolf or Maurice for today\'s link.' }}</p>
              <p v-else class="ia-login__intro">Rolf or Maurice: choose your name and password. This device stays signed in until tonight. Clients: choose Client and use the production password. You then see the active and archived productions that use that password.</p>
              <p v-if="store.idleLoggedOut" class="ia-login__idle">You were logged out after 10 minutes without activity. Log in again to continue.</p>
              <p v-if="apiConfigHint" class="ia-error ia-error--block ia-error--pre">{{ apiConfigHint }}</p>
              <template v-if="!floorMode">
              <label class="ia-label" for="login-identity">Who are you?</label>
              <select id="login-identity" v-model="loginIdentity" class="ia-select ia-login__identity">
                <option value="">Client (production password)</option>
                <option v-for="name in INTERVIEWER_NAMES" :key="name" :value="name">{{ name }}</option>
              </select>
              <label class="ia-label" for="pw">Password</label>
              <div class="ia-password-wrap">
                <input
                  id="pw"
                  v-model="password"
                  class="ia-input ia-password-wrap__input"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  @keyup.enter="handleLogin"
                />
                <button
                  class="ia-password-wrap__toggle"
                  type="button"
                  :title="showPassword ? 'Hide password' : 'Show password'"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  @click="showPassword = !showPassword"
                >
                  <EyeSlashIcon v-if="showPassword" class="ia-password-wrap__icon" />
                  <EyeIcon v-else class="ia-password-wrap__icon" />
                </button>
              </div>
              <p v-if="loginError" class="ia-error">{{ loginError }}</p>
              <div class="ia-actions">
                <button
                  class="ia-btn ia-btn--accent"
                  type="button"
                  :disabled="!apiConfigured"
                  @click="handleLogin"
                >Log in</button>
              </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- App -->
    <template v-else>
      <div class="ia-body">
        <div class="ia-shell">
          <header class="ia-shell__nav">
            <div class="ia-tabs-wrap">
              <nav class="ia-tabs" aria-label="Interview app menu">
                <button
                  v-if="showNavBack"
                  class="ia-tab ia-tab--labeled ia-tab--back"
                  type="button"
                  :title="navBackLabel"
                  @click="handleNavBack"
                >
                  <ArrowLeftIcon class="ia-tab__icon" aria-hidden="true" />
                  <span class="ia-tab__label">{{ navBackLabel }}</span>
                </button>
                <div
                  v-if="navTitle"
                  class="ia-nav-title"
                  :class="{ 'ia-nav-title--solo': !showNavBack }"
                >
                  {{ navTitle }}
                </div>
              </nav>
              <div class="ia-tabs-utils">
                <div v-if="guestView === 'interviewer'" class="ia-textsize ia-textsize--bar">
                  <button
                    class="ia-tab ia-tab--util ia-tab--textsize"
                    type="button"
                    title="Smaller text"
                    aria-label="Smaller text"
                    :disabled="readScaleIndex === 0"
                    @click="changeReadScale(-1)"
                  >A−</button>
                  <button
                    class="ia-tab ia-tab--util ia-tab--textsize"
                    type="button"
                    title="Larger text"
                    aria-label="Larger text"
                    :disabled="readScaleIndex === READ_SCALES.length - 1"
                    @click="changeReadScale(1)"
                  >A+</button>
                </div>
                <button
                  v-if="store.isCrew && !floorMode"
                  class="ia-tab ia-tab--util"
                  :class="{ active: settingsOpen }"
                  type="button"
                  title="Settings"
                  aria-label="Settings"
                  @click="settingsOpen = !settingsOpen"
                >
                  <Cog6ToothIcon class="ia-tab__icon" aria-hidden="true" />
                </button>
                <button
                  v-if="!skipAuthMode && !floorMode"
                  class="ia-tab ia-tab--util ia-tab--logout"
                  type="button"
                  title="Log out"
                  aria-label="Log out"
                  @click="store.logout()"
                >
                  <ArrowRightOnRectangleIcon class="ia-tab__icon" aria-hidden="true" />
                </button>
              </div>
            </div>
          </header>

      <p v-if="skipAuthMode && !crewFocusMode" class="ia-skip-auth-banner">Finetune mode: password is off. Local only.</p>
      <p v-else-if="floorMode && !crewFocusMode" class="ia-crew-banner">Set · this production only · until tonight</p>
      <p v-else-if="store.isCrew && store.crewName && !crewFocusMode" class="ia-crew-banner">{{ store.crewName }} · signed in until tonight</p>
      <p v-else-if="store.isClient && !crewFocusMode" class="ia-client-banner">Client view — open an active or archived production, set Participant defaults, add candidates, and mark intake complete.</p>

      <div v-if="settingsOpen && store.isCrew" class="ia-settings">
        <div class="ia-textsize">
          <span class="ia-textsize__label">Question text</span>
          <button
            class="ia-btn ia-btn--small ia-btn--secondary"
            type="button"
            :disabled="readScaleIndex === 0"
            @click="changeReadScale(-1)"
          >Smaller</button>
          <span class="ia-textsize__value">{{ Math.round(readScale * 100) }}%</span>
          <button
            class="ia-btn ia-btn--small ia-btn--accent"
            type="button"
            :disabled="readScaleIndex === READ_SCALES.length - 1"
            @click="changeReadScale(1)"
          >Larger</button>
        </div>
        <div class="ia-row">
          <label class="ia-label" style="margin:0">Max. characters for name, role &amp; organization</label>
          <input
            class="ia-input"
            type="number"
            min="10"
            max="200"
            :value="store.settings.maxChars"
            style="max-width:100px"
            @change="(e) => store.settings.maxChars = parseInt((e.target as HTMLInputElement).value, 10)"
          />
          <button class="ia-btn ia-btn--small ia-btn--secondary" type="button" @click="saveMaxChars">Save</button>
        </div>
        <DirectorySettings @toast="showToast" />
        <div class="ia-actions">
          <button class="ia-btn ia-btn--small ia-btn--accent" type="button" @click="loadDemoData">Load demo data</button>
          <button class="ia-btn ia-btn--small ia-btn--secondary" type="button" @click="exportJson">Export JSON</button>
          <button class="ia-btn ia-btn--small ia-btn--secondary" type="button" @click="exportCsv">Export CSV</button>
          <button class="ia-btn ia-btn--small ia-btn--secondary" type="button" @click="exportLowerthird">Lowerthird CSV</button>
        </div>
      </div>

      <main class="ia-shell__main">
        <!-- CANDIDATE DETAIL -->
        <section v-if="store.activeTab === 'candidate' && (!guestView || guestView === 'form')">
            <div class="ia-card">
              <h2 class="ia-section-title">{{ editingId ? 'Edit candidate' : 'New candidate' }}</h2>
              <p v-if="guestFormLocked" class="ia-hint ia-hint--warn">
                Intake complete — uncheck “Intake complete” below, then Save to unlock and edit (intro, outro, questions).
              </p>
              <div class="ia-row ia-row--fields">
                <div class="ia-field">
                  <label class="ia-label">Production</label>
                  <input
                    class="ia-input"
                    type="text"
                    :value="fProductie"
                    disabled
                  />
                </div>
                <div class="ia-field">
                  <label class="ia-label">Candidate type</label>
                  <select v-model="fType" class="ia-select" :disabled="guestFormLocked">
                    <option value="">— optional —</option>
                    <option v-for="t in GAST_TYPES" :key="t" :value="t">{{ t }}</option>
                  </select>
                </div>
              </div>
              <div class="ia-row">
                <div>
                  <label class="ia-label">Name</label>
                  <input v-model="fNaam" class="ia-input" placeholder="First and last name" :disabled="guestFormLocked" />
                  <div class="ia-charcount" :class="{ warn: naamOverLimit }">{{ fNaam.length }} / {{ maxChars }} characters</div>
                </div>
                <div>
                  <label class="ia-label">Role</label>
                  <input v-model="fFunctie" class="ia-input" placeholder="e.g. Director of Innovation" :disabled="guestFormLocked" />
                  <div class="ia-charcount" :class="{ warn: functieOverLimit }">{{ fFunctie.length }} / {{ maxChars }} characters</div>
                </div>
                <div>
                  <label class="ia-label">Organization</label>
                  <input v-model="fOrganisatie" class="ia-input" placeholder="e.g. Acme BV" :disabled="guestFormLocked" />
                  <div class="ia-charcount" :class="{ warn: organisatieOverLimit }">{{ fOrganisatie.length }} / {{ maxChars }} characters</div>
                </div>
              </div>
              <div class="ia-row ia-row--fields">
                <div class="ia-field ia-field--time">
                  <label class="ia-label">Time</label>
                  <input
                    v-model="fTijd"
                    class="ia-input ia-input--time"
                    type="time"
                    :disabled="guestFormLocked"
                  />
                </div>
                <div class="ia-field ia-field--notes">
                  <label class="ia-label">Remarks</label>
                  <input v-model="fPlanning" class="ia-input" placeholder="optional" :disabled="guestFormLocked" />
                </div>
              </div>

              <div class="ia-form-divider" role="separator" aria-hidden="true" />
              <h3 class="ia-form-section-title">Interview titel &amp; screenshots</h3>
              <p class="ia-hint" style="margin:0 0 0.75rem">
                Stills from the recording. After upload you can move and zoom the photo in the frame, then confirm.
                Generate thumbnail adds the PNG overlay and titles on top.
              </p>
              <label class="ia-label">Serie titel</label>
              <input
                class="ia-input"
                :value="presenterSerieNaam"
                disabled
                placeholder="Set on the production first"
              />
              <p class="ia-hint" style="margin:0 0 0.75rem">
                From this production. Same on every candidate. Edit it on the production, not here.
              </p>
              <label class="ia-label" for="fInterviewTitel">Interview titel</label>
              <input
                id="fInterviewTitel"
                v-model="fInterviewTitel"
                class="ia-input ia-input--serie"
                type="text"
                :maxlength="MAX_INTERVIEW_TITLE_CHARS"
                autocomplete="off"
                :placeholder="`max. ${MAX_INTERVIEW_TITLE_CHARS} characters`"
                :disabled="guestFormLocked"
              />
              <div class="ia-charcount" :class="{ warn: interviewTitelOverLimit }">
                {{ fInterviewTitel.length }} / {{ MAX_INTERVIEW_TITLE_CHARS }} characters
              </div>
              <div class="ia-png-grid" :class="pngGridClass">
                <RatioPngUpload
                  v-model="fScreenshot16x9"
                  kind="guest-screenshot"
                  ratio="16x9"
                  :overlay-url="overlayUrlFor('16x9')"
                  :disabled="guestFormLocked"
                >
                  <template #actions>
                    <button
                      v-if="fScreenshot16x9"
                      class="ia-btn ia-btn--small ia-btn--accent"
                      type="button"
                      :disabled="guestFormLocked || thumbnailBusy === '16x9' || !canGenerateThumbnail('16x9')"
                      :title="generateHint('16x9') || undefined"
                      @click="generateThumbnail('16x9')"
                    >
                      {{ thumbnailBusy === '16x9' ? 'Generating…' : 'Genereer thumbnail' }}
                    </button>
                  </template>
                  <template #after>
                    <p v-if="fScreenshot16x9 && generateHint('16x9')" class="ia-hint" style="margin:0.35rem 0 0">
                      {{ generateHint('16x9') }}
                    </p>
                    <a
                      v-if="fThumbnail16x9"
                      class="ia-png-slot__thumb"
                      href="#"
                      @click.prevent="triggerImageDownload(fThumbnail16x9, thumbDownloadName('16x9'))"
                    >
                      <img :key="fThumbnail16x9" :src="stripImageCacheBust(fThumbnail16x9)" alt="Thumbnail 16:9" />
                      <span>{{ thumbDownloadName('16x9') }}</span>
                    </a>
                  </template>
                </RatioPngUpload>
                <RatioPngUpload
                  v-if="SHOW_PORTRAIT_THUMBNAIL_RATIOS"
                  v-model="fScreenshot9x16"
                  kind="guest-screenshot"
                  ratio="9x16"
                  :overlay-url="overlayUrlFor('9x16')"
                  :disabled="guestFormLocked"
                >
                  <template #actions>
                    <button
                      v-if="fScreenshot9x16"
                      class="ia-btn ia-btn--small ia-btn--accent"
                      type="button"
                      :disabled="guestFormLocked || thumbnailBusy === '9x16' || !canGenerateThumbnail('9x16')"
                      :title="generateHint('9x16') || undefined"
                      @click="generateThumbnail('9x16')"
                    >
                      {{ thumbnailBusy === '9x16' ? 'Generating…' : 'Genereer thumbnail' }}
                    </button>
                  </template>
                  <template #after>
                    <p v-if="fScreenshot9x16 && generateHint('9x16')" class="ia-hint" style="margin:0.35rem 0 0">
                      {{ generateHint('9x16') }}
                    </p>
                    <a
                      v-if="fThumbnail9x16"
                      class="ia-png-slot__thumb"
                      href="#"
                      @click.prevent="triggerImageDownload(fThumbnail9x16, thumbDownloadName('9x16'))"
                    >
                      <img :key="fThumbnail9x16" :src="stripImageCacheBust(fThumbnail9x16)" alt="Thumbnail 9:16" />
                      <span>{{ thumbDownloadName('9x16') }}</span>
                    </a>
                  </template>
                </RatioPngUpload>
                <RatioPngUpload
                  v-if="SHOW_45_THUMBNAIL_RATIO"
                  v-model="fScreenshot4x5"
                  kind="guest-screenshot"
                  ratio="4x5"
                  :overlay-url="overlayUrlFor('4x5')"
                  :disabled="guestFormLocked"
                >
                  <template #actions>
                    <button
                      v-if="fScreenshot4x5"
                      class="ia-btn ia-btn--small ia-btn--accent"
                      type="button"
                      :disabled="guestFormLocked || thumbnailBusy === '4x5' || !canGenerateThumbnail('4x5')"
                      :title="generateHint('4x5') || undefined"
                      @click="generateThumbnail('4x5')"
                    >
                      {{ thumbnailBusy === '4x5' ? 'Generating…' : 'Genereer thumbnail' }}
                    </button>
                  </template>
                  <template #after>
                    <p v-if="fScreenshot4x5 && generateHint('4x5')" class="ia-hint" style="margin:0.35rem 0 0">
                      {{ generateHint('4x5') }}
                    </p>
                    <a
                      v-if="fThumbnail4x5"
                      class="ia-png-slot__thumb"
                      href="#"
                      @click.prevent="triggerImageDownload(fThumbnail4x5, thumbDownloadName('4x5'))"
                    >
                      <img :key="fThumbnail4x5" :src="stripImageCacheBust(fThumbnail4x5)" alt="Thumbnail 4:5" />
                      <span>{{ thumbDownloadName('4x5') }}</span>
                    </a>
                  </template>
                </RatioPngUpload>
              </div>

              <div class="ia-form-divider" role="separator" aria-hidden="true" />
              <h3 class="ia-form-section-title">Moderator</h3>
              <div class="ia-row">
                <div>
                  <label class="ia-label" for="fModerator">Moderator</label>
                  <input
                    id="fModerator"
                    v-model="fModerator"
                    class="ia-input"
                    placeholder="First and last name"
                    :disabled="guestFormLocked"
                  />
                  <div class="ia-charcount" :class="{ warn: moderatorOverLimit }">{{ fModerator.length }} / {{ maxChars }} characters</div>
                </div>
                <div>
                  <label class="ia-label" for="fModeratorFunctie">Moderator role</label>
                  <input
                    id="fModeratorFunctie"
                    v-model="fModeratorFunctie"
                    class="ia-input"
                    placeholder="e.g. Host, presenter"
                    :disabled="guestFormLocked"
                  />
                  <div class="ia-charcount" :class="{ warn: moderatorFunctieOverLimit }">{{ fModeratorFunctie.length }} / {{ maxChars }} characters</div>
                </div>
              </div>
              <p class="ia-hint">
                <template v-if="moderatorCarriedOver">
                  Copied from the previous interview in this production. Change it if this interview has a different moderator.
                </template>
                <template v-else>
                  Usually the same person for the whole production. You can change it per interview.
                </template>
              </p>

              <div class="ia-question-head">
                <label class="ia-label ia-label--inline">Interview questions (max. 10)</label>
                <div class="ia-question-head__actions">
                  <button
                    class="ia-btn ia-btn--small ia-btn--secondary"
                    type="button"
                    title="Copy all questions for email or presenter card"
                    :disabled="!fQuestions.some((q) => q.trim())"
                    @click="copyQuestions(
                      fQuestions,
                      [fNaam, fFunctie, fOrganisatie].filter(Boolean).join(' — ') || 'Interview questions',
                      {
                        intro: fUseIntro ? fIntroTekst : '',
                        outro: fUseOutro ? fOutroTekst : '',
                        moderator: fModerator,
                        moderatorFunctie: fModeratorFunctie,
                      },
                    )"
                  >
                    <ClipboardDocumentIcon class="ia-btn__icon" aria-hidden="true" />
                    Copy all
                  </button>
                  <button
                    class="ia-btn ia-btn--small ia-btn--secondary"
                    type="button"
                    title="Print cut-to-size insert for pre-printed presenter cards"
                    :disabled="!fNaam.trim() && !fQuestions.some((q) => q.trim())"
                    @click="openPresenterCard"
                  >
                    <DocumentTextIcon class="ia-btn__icon" aria-hidden="true" />
                    Presenter card
                  </button>
                  <button
                    class="ia-btn ia-btn--small ia-btn--secondary"
                    type="button"
                    title="Vodcast Production Overview PDF for this candidate"
                    :disabled="!fNaam.trim() && !fQuestions.some((q) => q.trim())"
                    @click="openCandidateBrief"
                  >
                    <DocumentTextIcon class="ia-btn__icon" aria-hidden="true" />
                    VPO PDF
                  </button>
                  <button
                    v-if="aiGuestStep === 'idle' && !guestFormLocked"
                    class="ia-btn ia-btn--small ia-btn--secondary ia-btn--ai"
                    type="button"
                    @click="openGuestAiPrep"
                  >
                    <SparklesIcon class="ia-btn__icon" aria-hidden="true" />
                    Suggest questions
                  </button>
                </div>
              </div>
              <ShortQuestionsTip />
              <p v-if="fType === 'Participant'" class="ia-hint">
                Production default questions are used as a basis for Participants only.
              </p>
              <p v-else-if="fType" class="ia-hint">
                {{ fType }} questions are generated separately from production defaults.
              </p>
              <div class="ia-actions ia-actions--tight">
                <input id="fUseIntro" v-model="fUseIntro" type="checkbox" :disabled="guestFormLocked" />
                <label for="fUseIntro" style="margin:0">Use intro text (before the questions)</label>
              </div>
              <div v-if="fUseIntro" class="ia-intro-outro">
                <label class="ia-label">Intro text</label>
                <textarea
                  v-model="fIntroTekst"
                  class="ia-textarea"
                  rows="3"
                  maxlength="350"
                  placeholder="Welcome. In this new episode, we will talk about x, y and especially z. This is <series name>."
                  :disabled="guestFormLocked"
                />
                <div class="ia-charcount" :class="{ warn: introOverLimit }">{{ fIntroTekst.length }} / 350 characters</div>
              </div>
              <div v-if="aiGuestStep === 'prep'" class="ia-ai-preview ia-ai-preview--prep">
                <p class="ia-ai-preview__title">Briefing for AI — fill the 3 fields, or write your own prompt</p>
                <div class="ia-ai-options">
                  <div class="ia-ai-options__group">
                    <span class="ia-ai-options__label">Language</span>
                    <button
                      class="ia-ai-toggle"
                      :class="{ 'ia-ai-toggle--active': aiGuestLanguage === 'nl' }"
                      type="button"
                      @click="aiGuestLanguage = 'nl'"
                    >NL</button>
                    <button
                      class="ia-ai-toggle"
                      :class="{ 'ia-ai-toggle--active': aiGuestLanguage === 'en' }"
                      type="button"
                      @click="aiGuestLanguage = 'en'"
                    >ENG</button>
                  </div>
                  <div v-if="aiGuestLanguage === 'nl'" class="ia-ai-options__group">
                    <span class="ia-ai-options__label">Address</span>
                    <button
                      class="ia-ai-toggle"
                      :class="{ 'ia-ai-toggle--active': aiGuestAddress === 'u' }"
                      type="button"
                      @click="aiGuestAddress = 'u'"
                    >u</button>
                    <button
                      class="ia-ai-toggle"
                      :class="{ 'ia-ai-toggle--active': aiGuestAddress === 'jij' }"
                      type="button"
                      @click="aiGuestAddress = 'jij'"
                    >jij</button>
                  </div>
                </div>
                <div v-for="field in AI_PREP_FIELDS" :key="field.key" class="ia-ai-prep-field">
                  <label class="ia-label">{{ field.label }}</label>
                  <input
                    v-model="aiGuestPrep[field.key]"
                    class="ia-input"
                    :placeholder="field.placeholder"
                  />
                </div>
                <div class="ia-ai-prep-field">
                  <label class="ia-label">4. Prompt (optional)</label>
                  <textarea
                    v-model="aiGuestPrep.customPrompt"
                    class="ia-textarea"
                    rows="3"
                    placeholder="Write your own prompt — e.g. focus on practical examples, avoid jargon…"
                  />
                </div>
                <div class="ia-actions ia-actions--tight">
                  <button
                    class="ia-btn ia-btn--small ia-btn--accent"
                    type="button"
                    :disabled="guestFormLocked || aiGuestLoading || !prepIsComplete(aiGuestPrep)"
                    @click="generateGuestAiProposal"
                  >
                    {{ aiGuestLoading ? 'Generating…' : 'Generate proposal (max. 4)' }}
                  </button>
                  <button class="ia-btn ia-btn--small ia-btn--secondary" type="button" @click="dismissGuestAi">
                    Cancel
                  </button>
                </div>
              </div>
              <div v-else-if="aiGuestStep === 'preview' && aiGuestPreview" class="ia-ai-preview">
                <p class="ia-ai-preview__title">AI proposal — select questions to add (existing questions stay)</p>
                <ul class="ia-ai-preview__pick">
                  <li v-for="(q, i) in aiGuestPreview" :key="i">
                    <label class="ia-ai-pick">
                      <input v-model="aiGuestSelected[i]" type="checkbox" />
                      <span>{{ q }}</span>
                    </label>
                  </li>
                </ul>
                <div class="ia-actions ia-actions--tight">
                  <button class="ia-btn ia-btn--small ia-btn--accent" type="button" :disabled="guestFormLocked" @click="applyGuestAiPreview">
                    Add selected questions
                  </button>
                  <button class="ia-btn ia-btn--small ia-btn--secondary" type="button" @click="dismissGuestAi">
                    Dismiss
                  </button>
                </div>
              </div>
              <p class="ia-hint">Use the arrows to set the order. Save the interview to keep it.</p>
              <InterviewQuestionRow
                v-for="(_, i) in fQuestions"
                :key="`guest-q-${i}`"
                v-model="fQuestions[i]"
                :index="i"
                :total="fQuestions.length"
                :disabled="guestFormLocked"
                @move="moveFQ"
                @remove="removeFQ"
              />
              <div class="ia-actions">
                <button class="ia-btn ia-btn--small ia-btn--secondary" type="button" :disabled="guestFormLocked" @click="addFQ">+ Question</button>
              </div>
              <div class="ia-actions ia-actions--tight">
                <input id="fUseOutro" v-model="fUseOutro" type="checkbox" :disabled="guestFormLocked" />
                <label for="fUseOutro" style="margin:0">Use outro text (after the questions)</label>
              </div>
              <div v-if="fUseOutro" class="ia-intro-outro">
                <label class="ia-label">Outro text</label>
                <textarea
                  v-model="fOutroTekst"
                  class="ia-textarea"
                  rows="3"
                  maxlength="350"
                  placeholder="Thank you <guest name> for coming to <location name>. If you want to see more similar interviews, follow us, sign up for our newsletter or visit our <series name> video channel."
                  :disabled="guestFormLocked"
                />
                <div class="ia-charcount" :class="{ warn: outroOverLimit }">{{ fOutroTekst.length }} / 350 characters</div>
              </div>
              <ShortQuestionsTip
                en="Prefer not to share (all) questions in advance. When someone is interviewed about their own field or expertise, they usually open up naturally, and that authenticity is what you want on camera. Keep some room for deepening and improvisation, ten questions is enough. There should always be room to skip a question. An interview should mainly be enjoyable to watch, and sharing every question up front often makes answers rehearsed and flat. If a client still wants to share something, they can do that themselves by email. Eventshoot.nl only facilitates."
                nl="Deel bij voorkeur niet (alle) vragen van tevoren. Als iemand over het eigen vak of expertise wordt geïnterviewd, gaat het gesprek meestal vanzelf open, en die authenticiteit wil je op camera. Houd ruimte over voor verdieping en improvisatie, tien vragen is genoeg. Er moet altijd ruimte zijn om een vraag over te slaan. Een interview moet vooral prettig zijn om naar te kijken. Alle vragen vooraf delen maakt antwoorden vaak ingestudeerd en vlak. Wil een opdrachtgever toch iets delen, dan kan dat zelf per e-mail. Eventshoot.nl faciliteert alleen."
              />
              <div v-if="intakeLockApplies(fType)" class="ia-actions">
                <input id="fIntakeComplete" v-model="fIntakeComplete" type="checkbox" />
                <label for="fIntakeComplete" style="margin:0">Intake complete</label>
              </div>
              <div class="ia-actions">
                <input id="fGedeeld" v-model="fGedeeld" type="checkbox" :disabled="guestFormLocked" />
                <label for="fGedeeld" style="margin:0">Questions were shared with the interviewee in advance</label>
              </div>
              <div class="ia-actions">
                <button
                  class="ia-btn"
                  type="button"
                  :disabled="guestFormLocked"
                  :title="guestFormLocked ? 'Uncheck Intake complete first, then Save' : undefined"
                  @click="saveGuest"
                >Save</button>
                <button class="ia-btn ia-btn--secondary" type="button" @click="handleNavBack">Cancel</button>
                <button
                  v-if="editingId && (!fIntakeComplete || store.isCrew)"
                  class="ia-btn ia-btn--secondary"
                  type="button"
                  title="Delete this candidate"
                  @click="deleteCurrentGuest"
                >Delete</button>
                <button v-if="store.isCrew" class="ia-iconbtn" type="button" title="Clear" @click="clearForm">🗑️</button>
              </div>
            </div>
        </section>

        <!-- CREW OVERLAYS -->
        <template v-if="guestView === 'controle'">
            <div v-if="store.activeGuest && store.activeGuest.status === 'Entered'" class="ia-card">
              <p class="ia-controle-intro">Check name, role and organization for the lower third in the video.</p>
              <p v-if="controleOverLimit" class="ia-controle-limit ia-controle-limit--alert">
                Too long — name, role and organization may each be at most {{ maxChars }} characters.
              </p>
              <label class="ia-label">Name</label>
              <input v-model="controleNaam" class="ia-input ia-controle-input" />
              <div class="ia-charcount" :class="{ warn: controleNaamOver }">{{ controleNaam.length }} / {{ maxChars }} characters</div>
              <label class="ia-label">Role</label>
              <input v-model="controleFunctie" class="ia-input ia-controle-input" />
              <div class="ia-charcount" :class="{ warn: controleFunctieOver }">{{ controleFunctie.length }} / {{ maxChars }} characters</div>
              <label class="ia-label">Organization</label>
              <input v-model="controleOrganisatie" class="ia-input ia-controle-input" />
              <div class="ia-charcount" :class="{ warn: controleOrganisatieOver }">{{ controleOrganisatie.length }} / {{ maxChars }} characters</div>
              <div class="ia-actions" style="margin-top:1.5rem">
                <button class="ia-btn ia-btn--ok" type="button" :disabled="controleOverLimit" @click="confirmControle">
                  ✓ Checked, looks good
                </button>
              </div>
            </div>
          </template>

          <template v-if="guestView === 'camera'">
            <div v-if="camGuest?.regienummer" class="ia-card ia-cam-full">
              <div class="ia-cam-full__header">
                {{ camGuest.productieNaam }} · {{ camHeaderDate }} · {{ camHeaderTime }}
              </div>
              <div class="ia-cam-full__guest">
                <div class="ia-cam-full__naam">{{ camGuest.naam }}</div>
                <div class="ia-cam-full__functie">{{ camGuest.functie }}</div>
                <div v-if="camGuest.organisatie" class="ia-cam-full__functie">{{ camGuest.organisatie }}</div>
              </div>
              <div v-if="camGuest.moderator" class="ia-cam-full__moderator">
                <div class="ia-cam-full__moderator-label">Moderator</div>
                <div class="ia-cam-full__moderator-naam">{{ camGuest.moderator }}</div>
                <div v-if="camGuest.moderatorFunctie" class="ia-cam-full__moderator-rol">{{ camGuest.moderatorFunctie }}</div>
              </div>
              <div class="ia-cam-full__number">{{ camGuest.regienummer }}</div>
              <div class="ia-actions">
                <button class="ia-btn ia-btn--accent" type="button" @click="goToInterviewer">Show interview questions →</button>
              </div>
            </div>
          </template>

          <template v-if="guestView === 'deelnemer-naam'">
            <form class="ia-card ia-deelnemer-naam" @submit.prevent="verzendDeelnemer">
              <h2 class="ia-section-title">Nieuwe deelnemer</h2>
              <label class="ia-label" for="deelnemer-voornaam">Voornaam</label>
              <input
                id="deelnemer-voornaam"
                v-model="deelnemerVoornaam"
                class="ia-input"
                type="text"
                autocomplete="given-name"
                enterkeyhint="next"
                :disabled="deelnemerBusy"
              />
              <label class="ia-label" for="deelnemer-achternaam">Achternaam</label>
              <input
                id="deelnemer-achternaam"
                v-model="deelnemerAchternaam"
                class="ia-input"
                type="text"
                autocomplete="family-name"
                enterkeyhint="send"
                :disabled="deelnemerBusy"
              />
              <div class="ia-actions">
                <button class="ia-btn ia-btn--accent" type="submit" :disabled="deelnemerBusy">
                  {{ deelnemerBusy ? 'Bezig…' : 'Verzend' }}
                </button>
              </div>
            </form>
          </template>

          <template v-if="guestView === 'deelnemer-vragen'">
            <div v-if="store.activeGuest" class="ia-card ia-deelnemer-vragen">
              <p class="ia-deelnemer-vragen__nummer">{{ store.activeGuest.regienummer || '—' }}</p>
              <h2 class="ia-deelnemer-vragen__naam">{{ store.activeGuest.naam }}</h2>
              <ol v-if="store.activeGuest.questions.some((q) => q.trim())" class="ia-questions">
                <li v-for="(q, i) in store.activeGuest.questions.filter((q) => q.trim())" :key="i">
                  <span class="ia-questions__num">{{ i + 1 }}.</span>
                  <span class="ia-questions__text">{{ q }}</span>
                </li>
              </ol>
              <p v-else class="ia-hint">
                Nog geen vragen. Zet ze bij deze productie onder Default questions for Participants.
              </p>
              <div class="ia-actions">
                <button
                  class="ia-btn ia-btn--ok"
                  type="button"
                  :disabled="deelnemerBusy"
                  @click="markDeelnemerOpgenomen"
                >Recorded</button>
              </div>
            </div>
          </template>

          <template v-if="guestView === 'interviewer'">
            <div v-if="intGuest" class="ia-card ia-int-full" :style="readScaleStyle">
              <div class="ia-int-full__head">
                <div class="ia-int-full__regie">Crew #{{ intGuest.regienummer || '—' }}</div>
                <div v-if="formatGuestWhen(intGuest)" class="ia-int-full__when">{{ formatGuestWhen(intGuest) }}</div>
                <div class="ia-int-full__naam">{{ intGuest.naam }}</div>
                <div class="ia-int-full__functie">{{ intGuest.functie }}</div>
                <div v-if="intGuest.organisatie" class="ia-int-full__functie">{{ intGuest.organisatie }}</div>
                <div v-if="intGuest.moderator" class="ia-int-full__moderator">
                  Moderator: {{ intGuest.moderator }}<template v-if="intGuest.moderatorFunctie">, {{ intGuest.moderatorFunctie }}</template>
                </div>
              </div>
              <div v-if="intGuest.introTekst?.trim()" class="ia-int-full__script ia-int-full__script--intro">
                <div class="ia-int-full__script-label">Intro</div>
                <p class="ia-int-full__script-text">{{ intGuest.introTekst }}</p>
              </div>
              <ol class="ia-questions">
                <li v-for="(q, i) in intGuest.questions.filter(q => q)" :key="i">
                  <span class="ia-questions__num">{{ i + 1 }}.</span>
                  <span class="ia-questions__text">{{ q }}</span>
                </li>
              </ol>
              <div v-if="intGuest.outroTekst?.trim()" class="ia-int-full__script ia-int-full__script--outro">
                <div class="ia-int-full__script-label">Outro</div>
                <p class="ia-int-full__script-text">{{ intGuest.outroTekst }}</p>
              </div>
              <div class="ia-actions">
                <button v-if="!confirmOpgenomen" class="ia-btn ia-btn--ok" type="button" @click="confirmOpgenomen = true">✓ Recorded</button>
                <template v-else>
                  <span>Interview complete?</span>
                  <button class="ia-btn ia-btn--ok" type="button" @click="markOpgenomen">Yes, recorded</button>
                  <button class="ia-btn ia-btn--secondary" type="button" @click="confirmOpgenomen = false">Cancel</button>
                </template>
              </div>
            </div>
          </template>

        <!-- PRODUCTION DETAIL (new + existing share the same 3 sections) -->
        <section v-if="productionScreenOpen">
            <!-- A: Production details -->
            <div class="ia-card ia-prod-top">
              <div class="ia-prod-detail-head">
                <div>
                  <p v-if="!isNewProduction" class="ia-hint" style="margin:0 0 0.25rem">Event Interviews</p>
                  <h2 class="ia-section-title" style="margin:0">{{ productionHeading }}</h2>
                  <p v-if="!showProdForm" class="ia-hint" style="margin:0.35rem 0 0">{{ productionMeta }}</p>
                  <p v-if="workingProduction?.archivedAt && !isNewProduction && !showProdForm" class="ia-hint" style="margin:0.35rem 0 0">Archived production</p>
                  <p v-if="store.isCrew && !floorMode && workingProduction && !isNewProduction && !showProdForm" class="ia-setlink">
                    <button class="ia-linkbtn" type="button" @click="copySetLink(workingProduction.id)">
                      Set link for today
                    </button>
                  </p>
                  <p
                    v-if="store.isCrew && !floorMode && !isNewProduction && !showProdForm && (workingProduction?.hasClientPassword || justSetClientPassword)"
                    class="ia-client-pw"
                  >
                    <span class="ia-client-pw__label">Client password</span>
                    <code v-if="justSetClientPassword" class="ia-client-pw__value">{{ justSetClientPassword }}</code>
                    <span v-else class="ia-client-pw__missing">Password is set. It cannot be shown again. Open edit to generate a new one and copy it immediately.</span>
                  </p>
                </div>
                <button
                  v-if="store.isCrew && !floorMode && !isNewProduction"
                  class="ia-editbtn"
                  :class="{ 'ia-editbtn--active': showProdForm }"
                  type="button"
                  :title="showProdForm ? 'Edit mode — tap to close' : 'View mode — tap to edit'"
                  :aria-label="showProdForm ? 'Edit mode — tap to close' : 'View mode — tap to edit'"
                  :aria-pressed="showProdForm"
                  @click="toggleEditProduction"
                >
                  <PencilSquareSolidIcon v-if="showProdForm" class="ia-editbtn__icon" aria-hidden="true" />
                  <PencilSquareIcon v-else class="ia-editbtn__icon" aria-hidden="true" />
                </button>
              </div>
              <div v-if="workingProductionCounts && !isNewProduction" class="ia-progress-chips">
                <span class="ia-progress-chip">Total {{ workingProductionCounts.total }}</span>
                <span class="ia-progress-chip ia-progress-chip--entered">Entered {{ workingProductionCounts.entered }}</span>
                <span class="ia-progress-chip ia-progress-chip--checked">Checked {{ workingProductionCounts.checked }}</span>
                <span class="ia-progress-chip ia-progress-chip--recorded">Recorded {{ workingProductionCounts.recorded }}</span>
              </div>

              <div
                v-if="!showProdForm && !isNewProduction && workingProduction && (workingProduction.generalTitel || workingProduction.png16x9 || workingProduction.png9x16 || workingProduction.png4x5)"
                class="ia-thumb-preview"
              >
                <p v-if="workingProduction.generalTitel" class="ia-thumb-preview__title">
                  <span class="ia-thumb-preview__label">Serie titel</span>
                  {{ workingProduction.generalTitel }}
                </p>
                <div class="ia-png-grid ia-png-grid--preview" :class="pngGridClass">
                  <figure
                    v-if="workingProduction.png16x9"
                    class="ia-png-preview ia-png-preview--16x9"
                    :class="{ 'ia-png-preview--replace': fullCrew }"
                    :role="fullCrew ? 'button' : undefined"
                    :tabindex="fullCrew ? 0 : undefined"
                    :aria-label="productionPngMissing('16x9') ? 'PNG 16:9 missing, tap to replace' : 'PNG 16:9, tap to replace'"
                    @click="fullCrew && startReplaceProductionPng()"
                    @keydown.enter.prevent="fullCrew && startReplaceProductionPng()"
                  >
                    <img
                      v-if="!productionPngMissing('16x9')"
                      :src="stripImageCacheBust(workingProduction.png16x9)"
                      alt="PNG 16:9"
                      @error="onProductionPngError('16x9')"
                    />
                    <div v-else class="ia-png-preview__missing" aria-label="PNG 16:9 missing">
                      <span>PNG 16:9</span>
                      <span>Not on the live site. Tap to replace.</span>
                    </div>
                    <figcaption>{{ productionPngMissing('16x9') ? '16:9 · tap to replace' : '16:9' }}</figcaption>
                  </figure>
                  <figure
                    v-if="SHOW_PORTRAIT_THUMBNAIL_RATIOS && workingProduction.png9x16"
                    class="ia-png-preview ia-png-preview--9x16"
                    :class="{ 'ia-png-preview--replace': fullCrew }"
                    @click="fullCrew && startReplaceProductionPng()"
                  >
                    <img
                      v-if="!productionPngMissing('9x16')"
                      :src="stripImageCacheBust(workingProduction.png9x16)"
                      alt="PNG 9:16"
                      @error="onProductionPngError('9x16')"
                    />
                    <div v-else class="ia-png-preview__missing" aria-label="PNG 9:16 missing">
                      <span>PNG 9:16</span>
                      <span>Not on the live site. Tap to replace.</span>
                    </div>
                    <figcaption>{{ productionPngMissing('9x16') ? '9:16 · tap to replace' : '9:16' }}</figcaption>
                  </figure>
                  <figure
                    v-if="SHOW_45_THUMBNAIL_RATIO && workingProduction.png4x5"
                    class="ia-png-preview ia-png-preview--4x5"
                    :class="{ 'ia-png-preview--replace': fullCrew }"
                    @click="fullCrew && startReplaceProductionPng()"
                  >
                    <img
                      v-if="!productionPngMissing('4x5')"
                      :src="stripImageCacheBust(workingProduction.png4x5)"
                      alt="PNG 4:5"
                      @error="onProductionPngError('4x5')"
                    />
                    <div v-else class="ia-png-preview__missing" aria-label="PNG 4:5 missing">
                      <span>PNG 4:5</span>
                      <span>Not on the live site. Tap to replace.</span>
                    </div>
                    <figcaption>{{ productionPngMissing('4x5') ? '4:5 · tap to replace' : '4:5' }}</figcaption>
                  </figure>
                </div>
              </div>

              <div
                v-if="showProdForm && store.isCrew"
                class="ia-prod-form"
                :class="{ 'ia-prod-form--inline': !isNewProduction }"
              >
                <div class="ia-prod-form__grid">
                  <div class="ia-prod-form__col">
                    <label class="ia-label">Production name</label>
                    <input v-model="pNaam" class="ia-input" placeholder="name of the production" />

                    <label class="ia-label">Start date</label>
                    <div class="ia-prod-form__datetime">
                      <input v-model="pDatum" class="ia-input" type="date" />
                      <input v-model="pStartTijd" class="ia-input" type="time" />
                    </div>

                    <label class="ia-label">Location</label>
                    <input v-model="pLocatie" class="ia-input" placeholder="venue or city" />

                    <label class="ia-label">Country</label>
                    <input v-model="pLand" class="ia-input" placeholder="e.g. Netherlands" />

                    <label class="ia-label">Client</label>
                    <select v-model="pClientId" class="ia-select">
                      <option value="">— none —</option>
                      <option v-for="client in store.clients" :key="client.id" :value="client.id">{{ client.naam }}</option>
                    </select>
                    <p class="ia-hint">Add clients and their contacts in Settings.</p>

                    <label class="ia-label">Status</label>
                    <select v-model="pStatus" class="ia-select">
                      <option v-for="s in PRODUCTIE_STATUSES" :key="s" :value="s">{{ s }}</option>
                    </select>

                    <label class="ia-label">Client password (optional)</label>
                    <div class="ia-password-wrap">
                      <input
                        v-model="pClientPassword"
                        class="ia-input ia-password-wrap__input"
                        :type="showPClientPassword ? 'text' : 'password'"
                        autocomplete="new-password"
                        :placeholder="editingProdHasClientPassword && !pClientPassword ? 'Leave empty to keep current password' : 'Set password for client login'"
                      />
                      <button
                        class="ia-password-wrap__toggle"
                        type="button"
                        :title="showPClientPassword ? 'Hide password' : 'Show password'"
                        :aria-label="showPClientPassword ? 'Hide password' : 'Show password'"
                        @click="showPClientPassword = !showPClientPassword"
                      >
                        <EyeSlashIcon v-if="showPClientPassword" class="ia-password-wrap__icon" />
                        <EyeIcon v-else class="ia-password-wrap__icon" />
                      </button>
                    </div>
                    <p v-if="justSetClientPassword" class="ia-client-pw ia-client-pw--form">
                      <span class="ia-client-pw__label">Copy now</span>
                      <code class="ia-client-pw__value">{{ justSetClientPassword }}</code>
                    </p>
                    <p v-else-if="editingProdHasClientPassword" class="ia-hint ia-hint--warn">
                      A client password is set and cannot be shown again. Generate or type a new one, save, and copy it immediately.
                    </p>
                    <div class="ia-actions ia-actions--tight">
                      <button class="ia-btn ia-btn--small ia-btn--secondary" type="button" @click="generateClientPassword">
                        Generate password
                      </button>
                      <button
                        v-if="editingProdHasClientPassword"
                        class="ia-btn ia-btn--small ia-btn--secondary"
                        type="button"
                        @click="removeClientAccess"
                      >
                        Remove client access
                      </button>
                    </div>
                  </div>

                  <div class="ia-prod-form__col">
                    <label class="ia-label">End date</label>
                    <div class="ia-prod-form__datetime">
                      <input v-model="pEindDatum" class="ia-input" type="date" :min="pDatum || undefined" />
                      <input v-model="pEindTijd" class="ia-input" type="time" />
                    </div>

                    <label class="ia-label">Supervisor</label>
                    <select v-model="pSupervisor" class="ia-select" @change="onCrewPicked(0)">
                      <option v-for="m in slotOptions(pSupervisor)" :key="`sup-${m}`" :value="m">{{ m }}</option>
                    </select>

                    <label class="ia-label">Crew 2</label>
                    <select v-model="pCrew2" class="ia-select" @change="onCrewPicked(1)">
                      <option v-for="m in slotOptions(pCrew2)" :key="`c2-${m}`" :value="m">{{ m }}</option>
                    </select>

                    <label class="ia-label">Crew 3</label>
                    <select v-model="pCrew3" class="ia-select" @change="onCrewPicked(2)">
                      <option v-for="m in slotOptions(pCrew3)" :key="`c3-${m}`" :value="m">{{ m }}</option>
                    </select>

                    <label class="ia-label">Crew 4</label>
                    <select v-model="pCrew4" class="ia-select" @change="onCrewPicked(3)">
                      <option v-for="m in slotOptions(pCrew4)" :key="`c4-${m}`" :value="m">{{ m }}</option>
                    </select>

                    <label class="ia-label">Crew 5</label>
                    <select v-model="pCrew5" class="ia-select" @change="onCrewPicked(4)">
                      <option v-for="m in slotOptions(pCrew5)" :key="`c5-${m}`" :value="m">{{ m }}</option>
                    </select>
                  </div>
                </div>

                <CallsheetForm
                  v-model="pCallsheet"
                  :crew-names="currentCrewNames()"
                  :crew-directory="store.crew"
                />

                <div id="ia-png-overlays" class="ia-thumb-block">
                  <h3 class="ia-form-section-title">PNG overlays</h3>
                  <p class="ia-hint" style="margin:0 0 0.75rem">
                    One transparent PNG per format (16:9 and 4:5), max 3 MB. No JPG: the overlay needs a transparent background.
                  </p>
                  <label class="ia-label">Serie titel</label>
                  <input
                    v-model="pGeneralTitel"
                    class="ia-input"
                    :maxlength="MAX_GENERAL_TITLE_CHARS"
                    placeholder="e.g. Ronde Tafel"
                  />
                  <div class="ia-charcount" :class="{ warn: generalTitelOverLimit }">
                    {{ pGeneralTitel.length }} / {{ MAX_GENERAL_TITLE_CHARS }} characters
                  </div>
                  <p class="ia-hint" style="margin:0 0 0.85rem">
                    Comes on every thumbnail of this production. The date sits directly under the logo.
                  </p>
                  <div class="ia-png-grid" :class="pngGridClass">
                    <RatioPngUpload v-model="pPng16x9" kind="production-png" ratio="16x9" @cleared="pngCleared['16x9'] = true" />
                    <RatioPngUpload v-if="SHOW_PORTRAIT_THUMBNAIL_RATIOS" v-model="pPng9x16" kind="production-png" ratio="9x16" @cleared="pngCleared['9x16'] = true" />
                    <RatioPngUpload v-if="SHOW_45_THUMBNAIL_RATIO" v-model="pPng4x5" kind="production-png" ratio="4x5" @cleared="pngCleared['4x5'] = true" />
                  </div>
                </div>

                <div class="ia-actions">
                  <button class="ia-btn" type="button" @click="saveProductie">Save</button>
                  <button class="ia-btn ia-btn--secondary" type="button" @click="openCallsheet">Callsheet</button>
                  <button class="ia-btn ia-btn--secondary" type="button" @click="cancelProductionEdit">Cancel</button>
                </div>
              </div>
            </div>

            <!-- B: Default participant questions -->
            <div class="ia-card">
              <div class="ia-prod-detail-head">
                <div>
                  <h2 class="ia-section-title" style="margin:0">Default questions for Participants</h2>
                  <p class="ia-hint" style="margin:0.35rem 0 0">
                    These defaults are used when you add a Participant.
                  </p>
                </div>
                <div class="ia-prod-detail-head__actions">
                  <button
                    v-if="store.isCrew && !floorMode && !isNewProduction"
                    class="ia-btn ia-btn--small ia-btn--accent"
                    type="button"
                    @click="openNieuweDeelnemer"
                  >
                    New participant
                  </button>
                  <button
                    v-if="pQuestions.some((q) => q.trim())"
                    class="ia-btn ia-btn--small ia-btn--secondary"
                    type="button"
                    title="Copy all default questions"
                    @click="copyQuestions(pQuestions, `${productionHeading} — default questions`)"
                  >
                    <ClipboardDocumentIcon class="ia-btn__icon" aria-hidden="true" />
                    Copy all
                  </button>
                  <button
                    class="ia-editbtn"
                    :class="{ 'ia-editbtn--active': editingQuestions }"
                    type="button"
                    :title="editingQuestions ? 'Edit mode — tap to close' : 'View mode — tap to edit'"
                    :aria-label="editingQuestions ? 'Edit mode — tap to close' : 'View mode — tap to edit'"
                    :aria-pressed="editingQuestions"
                    @click="toggleEditQuestions"
                  >
                    <PencilSquareSolidIcon v-if="editingQuestions" class="ia-editbtn__icon" aria-hidden="true" />
                    <PencilSquareIcon v-else class="ia-editbtn__icon" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <template v-if="!editingQuestions">
                <ol v-if="pQuestions.some((q) => q.trim())" class="ia-questions ia-questions--preview">
                  <li v-for="(q, i) in pQuestions.filter((q) => q.trim())" :key="`pq-view-${i}`">
                    <span class="ia-questions__num">{{ i + 1 }}.</span>
                    <span class="ia-questions__text">{{ q }}</span>
                  </li>
                </ol>
                <p v-else class="ia-empty">No default questions yet. Tap the pencil to add some.</p>
              </template>
              <ParticipantDefaultsCard
                v-else
                embedded
                v-model:questions="pQuestions"
                v-model:ai-prep="aiProdPrep"
                v-model:ai-language="aiProdLanguage"
                v-model:ai-address="aiProdAddress"
                v-model:ai-selected="aiProdSelected"
                :ai-step="aiProdStep"
                :ai-loading="aiProdLoading"
                :ai-preview="aiProdPreview"
                :prep-complete="prepIsComplete(aiProdPrep)"
                @open-ai="openProdAiPrep"
                @generate="generateProdAiProposal"
                @apply="applyProductionAiPreview"
                @dismiss="dismissProductionAiPreview"
                @add-question="addPQ"
                @remove-question="removePQ"
                @save="saveClientDefaultQuestions"
              />
            </div>

            <!-- C: Interview candidates -->
            <div class="ia-card">
              <div class="ia-prod-detail-head">
                <div>
                  <h2 class="ia-section-title" style="margin:0">Interview candidates</h2>
                  <p v-if="isNewProduction" class="ia-hint" style="margin:0.35rem 0 0">
                    Save production details first, then add candidates.
                  </p>
                </div>
                <div v-if="!isNewProduction" class="ia-prod-detail-head__actions">
                  <button
                    v-if="fullCrew"
                    class="ia-btn ia-btn--small ia-btn--secondary"
                    type="button"
                    title="Callsheet, gevolgd door het interviewprogramma"
                    @click="openCallsheet"
                  >
                    <DocumentTextIcon class="ia-btn__icon" aria-hidden="true" />
                    Callsheet
                  </button>
                  <button
                    v-if="scheduledGuests.length"
                    class="ia-btn ia-btn--small ia-btn--secondary"
                    type="button"
                    title="Vodcast Production Overview PDF for every candidate"
                    @click="openProductionBriefs"
                  >
                    <DocumentTextIcon class="ia-btn__icon" aria-hidden="true" />
                    VPO PDF
                  </button>
                  <button
                    v-if="fullCrew && scheduledGuests.length"
                    class="ia-btn ia-btn--small ia-btn--secondary"
                    type="button"
                    title="Vertical snippet list for every vodcast with a transcript"
                    :disabled="visnipBusy"
                    @click="openVisnipPdf"
                  >
                    <DocumentTextIcon class="ia-btn__icon" aria-hidden="true" />
                    {{ visnipBusy ? `VISNIP ${visnipProgress}` : 'VISNIP PDF' }}
                  </button>
                </div>
              </div>

              <template v-if="isNewProduction">
                <p class="ia-empty">Candidates become available after you save this production.</p>
              </template>
              <template v-else>
                <div v-if="store.isCrew && !floorMode" class="ia-actions ia-actions--tight">
                  <button class="ia-btn ia-btn--small ia-btn--accent" type="button" @click="openNewGuest">
                    + New candidate
                  </button>
                </div>
                <div
                  v-if="fullCrew && scheduledGuests.length"
                  class="ia-transcript-drop"
                  :class="{ 'ia-transcript-drop--over': transcriptDragOver }"
                  @dragover.prevent="transcriptDragOver = true"
                  @dragleave.prevent="transcriptDragOver = false"
                  @drop.prevent="onTranscriptDrop"
                >
                  <p>Drop Premiere transcripts here. They attach to the candidate below.</p>
                  <button class="ia-btn ia-btn--small ia-btn--secondary" type="button" @click="transcriptInput?.click()">
                    Choose files
                  </button>
                  <input
                    ref="transcriptInput"
                    type="file"
                    multiple
                    accept=".txt,.srt,.vtt,text/plain"
                    hidden
                    @change="onTranscriptFiles"
                  />
                </div>
                <ul v-if="unmatchedTranscriptDrops.length" class="ia-transcript-list">
                  <li v-for="drop in unmatchedTranscriptDrops" :key="drop.key">
                    <div class="ia-transcript-list__file">
                      <strong>{{ drop.filename }}</strong>
                      <span>Choose a candidate</span>
                    </div>
                    <select v-model="drop.guestId" class="ia-select">
                      <option value="">Choose a candidate</option>
                      <option
                        v-for="guest in scheduledGuests"
                        :key="guest.id"
                        :value="guest.id"
                        :disabled="transcriptGuestTaken(guest.id, drop.key)"
                      >
                        {{ guest.naam }}
                      </option>
                    </select>
                    <button class="ia-iconbtn ia-transcript-list__remove" type="button" title="Remove" @click="removeTranscriptDrop(drop.key)">🗑️</button>
                  </li>
                </ul>
                <div v-if="transcriptDrops.length" class="ia-actions">
                  <button class="ia-btn ia-btn--small" type="button" :disabled="transcriptSaving" @click="saveTranscriptDrops">
                    {{ transcriptSaving ? 'Saving…' : 'Save transcripts' }}
                  </button>
                </div>
                <input
                  v-model="searchBox"
                  class="ia-input ia-search"
                  type="search"
                  placeholder="Search by name..."
                />
                <table class="ia-table">
                  <thead>
                    <tr>
                      <th v-if="store.canOperate && !floorMode">Crew #</th>
                      <th>Time</th>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Organization</th>
                      <th v-if="store.canOperate">Set</th>
                      <th v-else>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="g in filteredGuests"
                      :key="g.id"
                      class="data-row data-row--clickable"
                      role="button"
                      tabindex="0"
                      @click="onGuestRowClick(g)"
                      @keyup.enter="onGuestRowClick(g)"
                    >
                      <td v-if="store.canOperate && !floorMode">{{ g.regienummer || '—' }}</td>
                      <td>{{ formatGuestWhen(g) || '—' }}</td>
                      <td>
                        <div>{{ g.naam }}</div>
                        <div
                          v-if="store.isCrew && !floorMode && (pendingDropFor(g.id) || g.transcript.trim())"
                          class="ia-guest-transcript"
                          @click.stop
                        >
                          <span :title="pendingDropFor(g.id)?.filename || g.transcriptFilename">
                            {{ pendingDropFor(g.id)?.filename || g.transcriptFilename || 'Transcript' }}
                          </span>
                          <button
                            class="ia-iconbtn"
                            type="button"
                            title="Remove transcript"
                            @click="removeGuestTranscript(g)"
                          >🗑️</button>
                        </div>
                        <small v-if="g.planning" style="color:var(--color-text-muted)">{{ g.planning }}</small>
                        <small v-if="g.intakeComplete" class="ia-intake-badge">Intake complete</small>
                      </td>
                      <td>{{ g.functie }}</td>
                      <td>{{ g.organisatie || '—' }}</td>
                      <td v-if="store.canOperate" class="ia-row-actions" @click.stop>
                        <div class="ia-onset">
                          <label class="ia-onset-check" :title="nameChecked(g) ? 'Name checked' : 'Name not checked — opens lower third'">
                            <input
                              type="checkbox"
                              :checked="nameChecked(g)"
                              :aria-label="nameChecked(g) ? 'Name checked' : 'Name not checked'"
                              @click="onNameCheckClick(g, $event)"
                            >
                          </label>
                          <button
                            class="ia-iconbtn"
                            :class="{ 'ia-iconbtn--muted': !guestHasQuestions(g) }"
                            type="button"
                            :title="guestHasQuestions(g) ? 'Camera' : 'No interview questions yet'"
                            @click="openGuestCamera(g)"
                          >📷</button>
                          <button
                            class="ia-iconbtn"
                            :class="{ 'ia-iconbtn--muted': !guestHasQuestions(g) }"
                            type="button"
                            :title="guestHasQuestions(g) ? 'Interviewer' : 'No interview questions yet'"
                            @click="openGuestInterviewer(g)"
                          >🎤</button>
                          <label class="ia-onset-check" :title="g.status === 'Recorded' ? 'Recorded' : 'Not recorded'">
                            <input
                              type="checkbox"
                              :checked="g.status === 'Recorded'"
                              :aria-label="g.status === 'Recorded' ? 'Recorded' : 'Not recorded'"
                              @click="onRecordedClick(g, $event)"
                            >
                          </label>
                        </div>
                      </td>
                      <td v-else>
                        <span :class="pillClass(g.status)">{{ g.status }}</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p v-if="!filteredGuests.length" class="ia-empty">No candidates for this production yet. Click + New candidate to add someone.</p>
              </template>
            </div>
        </section>

        <!-- PRODUCTIONS LIST -->
        <section v-if="store.activeTab === 'productions' && !guestView">
          <div class="ia-card">
            <h2 class="ia-section-title">Active productions overview</h2>
            <p class="ia-hint">
              Sorted by start date and time. Click a row to open details, default questions and candidates.
            </p>
            <div v-if="store.isCrew && !floorMode" class="ia-table-toolbar">
              <button class="ia-btn ia-btn--small ia-btn--accent" type="button" @click="openNewProductie">
                + New production
              </button>
            </div>
            <p v-if="store.loading && !store.productions.length" class="ia-empty">Loading productions…</p>
            <div class="ia-prod-overview">
              <article
                v-for="p in sortedActiveProductions"
                :key="p.id"
                class="ia-prod-row"
                :class="prodRowStatusClass(p.status)"
                role="button"
                tabindex="0"
                @click="enterProduction(p)"
                @keyup.enter="enterProduction(p)"
              >
                <div class="ia-prod-row__line1">
                  <span class="ia-prod-row__name">{{ p.naam }}</span>
                  <span class="ia-prod-row__status">{{ p.status }}</span>
                  <span class="ia-prod-row__meta">{{ formatDisplayDateTime(p.datum, p.startTijd || '') }}</span>
                  <span class="ia-prod-row__sep" aria-hidden="true">·</span>
                  <span class="ia-prod-row__meta">{{ formatDisplayDateTime(p.eindDatum || '', p.eindTijd || '') }}</span>
                  <span class="ia-prod-row__sep" aria-hidden="true">·</span>
                  <span class="ia-prod-row__meta">{{ p.locatie || '—' }}</span>
                  <span class="ia-prod-row__sep" aria-hidden="true">·</span>
                  <span class="ia-prod-row__meta">{{ p.supervisor || '—' }}</span>
                </div>
                <div class="ia-prod-row__line2">
                  <span class="ia-prod-row__crew">
                    <span class="ia-prod-row__crew-item"><em>2</em> {{ p.crew2 || 'N.V.T.' }}</span>
                    <span class="ia-prod-row__crew-item"><em>3</em> {{ p.crew3 || 'N.V.T.' }}</span>
                    <span class="ia-prod-row__crew-item"><em>4</em> {{ p.crew4 || 'N.V.T.' }}</span>
                    <span class="ia-prod-row__crew-item"><em>5</em> {{ p.crew5 || 'N.V.T.' }}</span>
                  </span>
                  <div class="ia-progress-chips ia-progress-chips--inline ia-prod-row__candidates">
                    <span class="ia-progress-chip">Total {{ productionCounts(p).total }}</span>
                    <span class="ia-progress-chip ia-progress-chip--entered">Entered {{ productionCounts(p).entered }}</span>
                    <span class="ia-progress-chip ia-progress-chip--checked">Checked {{ productionCounts(p).checked }}</span>
                    <span class="ia-progress-chip ia-progress-chip--recorded">Recorded {{ productionCounts(p).recorded }}</span>
                  </div>
                  <span v-if="store.isCrew && !floorMode" class="ia-prod-row__actions" @click.stop>
                    <button class="ia-btn ia-btn--small" type="button" @click="copySetLink(p.id)">Set link</button>
                    <button class="ia-iconbtn" type="button" title="Edit" @click="openProductionForEdit(p)">✏️</button>
                    <button class="ia-iconbtn" type="button" title="Archive" @click="store.archiveProduction(p.id)">📦</button>
                  </span>
                </div>
              </article>
            </div>
            <p v-if="!store.activeProductions.length" class="ia-empty">
              {{ activeProductionsEmptyText }}
            </p>
          </div>
          <div v-if="showArchive" class="ia-card">
            <h2 class="ia-section-title">Archive</h2>
            <p class="ia-list-header__sub">{{ archiveSubtitle }}</p>
            <table class="ia-table">
              <thead>
                <tr>
                  <th>Production</th>
                  <th>Start</th>
                  <th>Status</th>
                  <th v-if="store.isCrew"></th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="p in sortedArchivedProductions"
                  :key="p.id"
                  :class="{ 'data-row': store.isClient }"
                  :tabindex="store.isClient ? 0 : undefined"
                  :role="store.isClient ? 'button' : undefined"
                  @click="store.isClient && enterProduction(p)"
                  @keyup.enter="store.isClient && enterProduction(p)"
                >
                  <td>{{ p.naam }}</td>
                  <td>{{ formatDisplayDateTime(p.datum, p.startTijd || '') }}</td>
                  <td>{{ p.status }}</td>
                  <td v-if="store.isCrew" @click.stop>
                    <button class="ia-iconbtn" type="button" title="Restore" @click="store.restoreProduction(p.id)">↩️</button>
                    <button class="ia-iconbtn" type="button" title="Delete permanently" @click="deleteArchivedProduction(p)">🗑️</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
        </div>
      </div>
    </template>

    <footer v-if="!crewFocusMode" class="ia-app-footer">
      <p class="ia-app-motto">{{ APP_MOTTO }}</p>
      <nav class="ia-app-footer__legal" aria-label="Interview app footer">
        <p>
          <a href="/privacy/" target="_blank" rel="noopener noreferrer">Privacy</a>
          &nbsp;&middot;&nbsp;
          <span>&copy; Eventshoot.nl BV {{ footerYear }}</span>
          &nbsp;&middot;&nbsp;
          <a href="/kennismaken/" target="_blank" rel="noopener noreferrer">Contact</a>
        </p>
      </nav>
    </footer>

    <div v-if="toast" class="ia-toast">{{ toast }}</div>

    <PresenterCardPrint
      :open="showPresenterCard"
      :naam="fNaam"
      :functie="fFunctie"
      :organisatie="fOrganisatie"
      :productie-naam="fProductie"
      :productie-datum="presenterProductionDate"
      :serie-naam="presenterSerieNaam"
      :intro-tekst="fUseIntro ? fIntroTekst : ''"
      :outro-tekst="fUseOutro ? fOutroTekst : ''"
      :questions="fQuestions"
      @close="showPresenterCard = false"
    />

    <InterviewBriefPrint
      :open="showInterviewBrief"
      :production="briefProduction"
      :candidates="briefCandidates"
      @close="showInterviewBrief = false"
    />

    <CallsheetPrint
      :open="showCallsheet"
      :naam="callsheetLive.naam"
      :datum="callsheetLive.datum"
      :start-tijd="callsheetLive.startTijd"
      :eind-tijd="callsheetLive.eindTijd"
      :locatie-naam="callsheetLive.locatieNaam"
      :land="callsheetLive.land"
      :sheet="callsheetLive.sheet"
      :crew-names="callsheetLive.crewNames"
      :client-name="store.clients.find((client) => client.id === callsheetLive.clientId)?.naam || ''"
      :client-contacts="store.clients.find((client) => client.id === callsheetLive.clientId)?.contacten || []"
      :crew-directory="store.crew"
      :candidates="callsheetCandidates"
      @close="showCallsheet = false"
    />

    <VisnipPrint
      :open="showVisnip"
      :production-name="workingProduction?.naam || ''"
      :production-when="workingProduction ? productionWhenLabel(workingProduction) : ''"
      :sections="visnipSections"
      @close="showVisnip = false"
    />
  </div>
</template>
