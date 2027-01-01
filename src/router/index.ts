import { createRouter, createWebHistory } from 'vue-router'
import { i18n } from '../i18n'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
    { path: '/eventfotografie', name: 'eventfotografie', component: () => import('../views/EventfotografieView.vue') },
    { path: '/eventvideo', name: 'eventvideo', component: () => import('../views/EventvideoView.vue') },
    { path: '/diensten/event-vodcast-recording', name: 'event-vodcast-recording', component: () => import('../views/EventVodcastView.vue') },
    { path: '/diensten/contentmarketing', name: 'contentmarketing', component: () => import('../views/ContentmarketingView.vue') },
    { path: '/soevereinevideo', name: 'soevereine-video', component: () => import('../views/SoevereineVideoView.vue'), meta: { hideReviews: true } },
    { path: '/video-uitleg', name: 'video-uitleg', component: () => import('../views/VideoUitlegView.vue'), meta: { hideReviews: true } },
    { path: '/video-zelftest', name: 'video-zelftest', component: () => import('../views/VideoZelftestView.vue'), meta: { hideReviews: true } },
    { path: '/it-event-goudmijn', name: 'it-event-goudmijn', component: () => import('../views/ItEventGoudmijnView.vue'), meta: { hideReviews: true } },
    { path: '/en/diensten/event-vodcast-recording', name: 'event-vodcast-recording-en', component: () => import('../views/EventVodcastView.vue'), meta: { locale: 'en' } },
    { path: '/werk', name: 'werk', component: () => import('../views/WerkView.vue') },
    { path: '/werk/:slug', redirect: '/werk' },
    { path: '/tarieven', name: 'tarieven', component: () => import('../views/TarievenView.vue') },
    { path: '/tarieven/per-jaar', name: 'tarieven-per-jaar', component: () => import('../views/TarievenPerJaarView.vue') },
    { path: '/eventkennis', name: 'eventkennis', component: () => import('../views/EventkennisView.vue') },
    { path: '/eventkennis/:slug', name: 'eventkennis-artikel', component: () => import('../views/EventkennisArtikelView.vue') },
    { path: '/en/event-knowledge', redirect: '/eventkennis' },
    { path: '/en/event-knowledge/:slug', redirect: to => `/eventkennis/${to.params.slug}` },
    { path: '/over-rolf', name: 'over-rolf', component: () => import('../views/OverRolfView.vue') },
    { path: '/kennismaken', name: 'kennismaken', component: () => import('../views/KennismakenView.vue') },
    { path: '/voor/brancheverenigingen', name: 'voor-brancheverenigingen', component: () => import('../views/VoorBrancheverenigingenView.vue') },
    { path: '/voor/eventbureaus', name: 'voor-eventbureaus', component: () => import('../views/VoorEventbureausView.vue') },
    { path: '/voor/hotels', name: 'voor-hotels', component: () => import('../views/VoorHotelsView.vue') },
    { path: '/voor/bedrijven', name: 'voor-bedrijven', component: () => import('../views/VoorBedrijvenView.vue') },
    { path: '/gallery', name: 'gallery', component: () => import('../views/GalleryView.vue') },
    { path: '/privacy', name: 'privacy', component: () => import('../views/PrivacyView.vue') },
    { path: '/video', name: 'video', component: () => import('../views/VideoView.vue'), meta: { hideRolfContact: true } },
    { path: '/test/video', name: 'test-video', component: () => import('../views/TestVideoView.vue') },
    { path: '/leaseweb', name: 'leaseweb', component: () => import('../views/LeasewebChannelView.vue'), meta: { hideRolfContact: true, hideBackgroundVideo: true } }, // channel 1499, height follows BB content
    { path: '/esprit', name: 'esprit', component: () => import('../views/EspritView.vue') },
    { path: '/interview-app', name: 'interview-app', component: () => import('../views/InterviewAppView.vue'), meta: { hideLayout: true, hideBackgroundVideo: true } },
    { path: '/interview-app/live', name: 'interview-app-live', component: () => import('../views/InterviewAppView.vue'), meta: { hideLayout: true, hideBackgroundVideo: true, floorMode: true } },
    { path: '/interview-app/live/:floorKey', name: 'interview-app-live-key', component: () => import('../views/InterviewAppView.vue'), meta: { hideLayout: true, hideBackgroundVideo: true, floorMode: true } },
    // Redirects voor oude URL's
    { path: '/portfolio', redirect: '/werk' },
    { path: '/blog', redirect: '/eventkennis' },
    { path: '/blog/:slug', redirect: to => `/eventkennis/${to.params.slug}` },
    { path: '/contact', redirect: '/kennismaken' },
    { path: '/hello-world', redirect: '/' },
    { path: '/hello-world/', redirect: '/' },
    { path: '/faq', redirect: '/eventkennis' },
    { path: '/faq/', redirect: '/eventkennis' },
    { path: '/home', redirect: '/' },
    { path: '/home/', redirect: '/' },
    // GBL Praag, interview-aanmelding (unlisted, noindex)
    { path: '/gbl-praag', name: 'gbl-praag', component: () => import('../views/GblPragueSignupView.vue'), meta: { hideLayout: true, hideBackgroundVideo: true } },
    { path: '/gbl-praag/beheer', name: 'gbl-praag-beheer', component: () => import('../views/GblPragueSignupView.vue'), meta: { hideLayout: true, hideBackgroundVideo: true } },
    { path: '/gbl-debrief/participants', name: 'gbl-debrief-participants', component: () => import('../views/GblDebriefView.vue'), meta: { hideLayout: true, hideBackgroundVideo: true, debrief: 'participants' } },
    { path: '/gbl-debrief/host', name: 'gbl-debrief-host', component: () => import('../views/GblDebriefView.vue'), meta: { hideLayout: true, hideBackgroundVideo: true, debrief: 'host' } },
    { path: '/gbl-debrief/beheer', name: 'gbl-debrief-beheer', component: () => import('../views/GblDebriefView.vue'), meta: { hideLayout: true, hideBackgroundVideo: true } },
    // Klant-leveringen (unlisted, noindex)
    { path: '/klanten/:slug', name: 'klant', component: () => import('../views/KlantView.vue') },
    { path: '/sdc', name: 'sdc', component: () => import('../views/KlantView.vue'), meta: { klantSlug: 'sdc' } },
    { path: '/umbraco', name: 'umbraco', component: () => import('../views/KlantView.vue'), meta: { klantSlug: 'umbraco', locale: 'en' } },
    { path: '/public_affairs', name: 'public-affairs', component: () => import('../views/KlantView.vue'), meta: { klantSlug: 'public-affairs' } },
    { path: '/public_affairs/video', name: 'public-affairs-video', component: () => import('../views/KlantView.vue'), meta: { klantSlug: 'public-affairs-video' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue') },
  ],
})

router.beforeEach((to) => {
  const lang = to.path.startsWith('/en/') ? 'en' : to.name === 'event-vodcast-recording' ? 'nl' : null
  if (!lang) return
  i18n.global.locale.value = lang
  try {
    localStorage.setItem('lang', lang)
  } catch {
    /* Safari op iPad blokkeert localStorage soms. */
  }
  if (typeof document !== 'undefined') document.documentElement.lang = lang
})

export default router
