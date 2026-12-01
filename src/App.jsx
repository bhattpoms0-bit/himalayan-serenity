import React, { lazy, Suspense, useLayoutEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useReducedMotion } from 'framer-motion'
import WhatsAppButton from './components/WhatsAppButton'
import GlobalNav from './components/GlobalNav'
import MobileCTA from './components/MobileCTA'
import CookieConsent from './components/CookieConsent'
import { finishPrerender } from './prerender/handoff'

// Lazy-load every page so only the current route's JS chunk is downloaded
const Home                           = lazy(() => import('./pages/Home'))
const About                          = lazy(() => import('./pages/About'))
const FAQ                            = lazy(() => import('./pages/FAQ'))
const Contact                        = lazy(() => import('./pages/Contact'))
const Blog                           = lazy(() => import('./pages/Blog'))
const BlogPost                       = lazy(() => import('./pages/BlogPost'))
const CinematicExpedition            = lazy(() => import('./pages/CinematicExpedition'))
const WildernessExpedition           = lazy(() => import('./pages/WildernessExpedition'))
const AdiKailashExpedition           = lazy(() => import('./pages/AdiKailashExpedition'))
const PanchachuliExpedition          = lazy(() => import('./pages/PanchachuliExpedition'))
const WellnessRetreat                = lazy(() => import('./pages/WellnessRetreat'))
const DarmaValleyWomensRetreat       = lazy(() => import('./pages/DarmaValleyWomensRetreat'))
const PhotographyExpedition          = lazy(() => import('./pages/PhotographyExpedition'))
const WinterHimalayanWellnessRetreat = lazy(() => import('./pages/WinterHimalayanWellnessRetreat'))
const Sustainability                 = lazy(() => import('./pages/Sustainability'))
const InternationalRetreats          = lazy(() => import('./pages/InternationalRetreats'))
const KumaonWellness                 = lazy(() => import('./pages/retreats/KumaonWellness'))
const NepalInnerHarmony = lazy(() => import('./pages/retreats/NepalInnerHarmony'))
const DarmaDetox                     = lazy(() => import('./pages/retreats/DarmaDetox'))
const WomensRetreat                  = lazy(() => import('./pages/retreats/WomensRetreat'))
const Panchakarma                    = lazy(() => import('./pages/retreats/Panchakarma'))
const AdiKailashVsKailashMansarovar  = lazy(() => import('./pages/blog/AdiKailashVsKailashMansarovar'))
const AdiKailashILPGuide             = lazy(() => import('./pages/blog/AdiKailashILPGuide'))
const KumaonGuide2026                = lazy(() => import('./pages/blog/KumaonGuide2026'))
const ShalangGlacierTrek2026         = lazy(() => import('./pages/blog/ShalangGlacierTrek2026'))

const Privacy = lazy(() => import('./pages/Privacy'))
const Terms = lazy(() => import('./pages/Terms'))
const Experiences = lazy(() => import('./pages/Experiences'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Also handle in-app navigation without losing enquiry/tracking parameters or fragments.
function LegacyRedirect({ to }) {
  const { search, hash } = useLocation()
  return <Navigate to={`${to}${search}${hash}`} replace />
}

function PageTransition({ children }) {
  const prefersReducedMotion = useReducedMotion()
  // Suspense commits this effect only after the actual lazy page is ready.
  // Keep the static document visible through loading; never hydrate a snapshot.
  useLayoutEffect(() => { finishPrerender(document) }, [])
  return (
    <motion.div
      initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: prefersReducedMotion ? 1 : 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
    >
      {children}
    </motion.div>
  )
}

// Minimal dark screen shown while a lazy chunk downloads
function PageLoader() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#090909',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <motion.div
        animate={{ opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          fontFamily: '"Cinzel", serif',
          fontSize: 11,
          letterSpacing: '0.3em',
          color: '#e07b2a',
          textTransform: 'uppercase',
        }}
      >
        Loading
      </motion.div>
    </div>
  )
}

function AnimatedRoutes({ prerendered = false }) {
  const location = useLocation()
  return (
    <>
    <GlobalNav />
    <Suspense fallback={<PageLoader />}>
      <AnimatePresence mode="wait" initial={prerendered ? false : undefined}>
        <Routes location={location} key={location.pathname}>
          <Route path="/"           element={<PageTransition><Home /></PageTransition>} />
          <Route path="/privacy" element={<PageTransition><Privacy /></PageTransition>} />
          <Route path="/terms" element={<PageTransition><Terms /></PageTransition>} />
          <Route path="/experiences" element={<PageTransition><Experiences /></PageTransition>} />
          <Route path="/expeditions" element={<LegacyRedirect to="/experiences" />} />
          <Route path="/packages" element={<LegacyRedirect to="/experiences" />} />
          <Route path="/index.html" element={<LegacyRedirect to="/" />} />
          <Route path="/about"      element={<PageTransition><About /></PageTransition>} />
          <Route path="/faq"        element={<PageTransition><FAQ /></PageTransition>} />
          <Route path="/contact"    element={<PageTransition><Contact /></PageTransition>} />
          <Route path="/blog"          element={<PageTransition><Blog /></PageTransition>} />
          <Route path="/blog/adi-kailash-vs-kailash-mansarovar"              element={<PageTransition><AdiKailashVsKailashMansarovar /></PageTransition>} />
          <Route path="/blog/adi-kailash-ilp-guide-2026"                   element={<PageTransition><AdiKailashILPGuide /></PageTransition>} />
          <Route path="/blog/kumaon-himalayas-travel-guide-wellness-2026"   element={<PageTransition><KumaonGuide2026 /></PageTransition>} />
          <Route path="/blog/shalang-glacier-trek-2026-johar-valley-uttarakhand" element={<PageTransition><ShalangGlacierTrek2026 /></PageTransition>} />
          <Route path="/blog/:slug"    element={<PageTransition><BlogPost /></PageTransition>} />
          <Route path="/packages/cinematic-expedition"              element={<PageTransition><CinematicExpedition /></PageTransition>} />
          <Route path="/packages/wilderness-expedition"             element={<PageTransition><WildernessExpedition /></PageTransition>} />
          <Route path="/packages/adi-kailash-expedition"           element={<PageTransition><AdiKailashExpedition /></PageTransition>} />
          <Route path="/packages/panchachuli-expedition"           element={<PageTransition><PanchachuliExpedition /></PageTransition>} />
          <Route path="/packages/wellness-retreat"                 element={<PageTransition><WellnessRetreat /></PageTransition>} />
          <Route path="/packages/darma-valley-womens-retreat"      element={<PageTransition><DarmaValleyWomensRetreat /></PageTransition>} />
          <Route path="/packages/photography-expedition"           element={<PageTransition><PhotographyExpedition /></PageTransition>} />
          <Route path="/packages/winter-himalayan-wellness-retreat" element={<PageTransition><WinterHimalayanWellnessRetreat /></PageTransition>} />
          <Route path="/sustainability"          element={<PageTransition><Sustainability /></PageTransition>} />
          <Route path="/international-retreats"    element={<PageTransition><InternationalRetreats /></PageTransition>} />
          <Route path="/retreats/panchachuli-wellness" element={<PageTransition><KumaonWellness /></PageTransition>} />
          <Route path="/retreats/kumaon-wellness"     element={<LegacyRedirect to="/retreats/panchachuli-wellness" />} />
          <Route path="/retreats/nepal-inner-harmony" element={<PageTransition><NepalInnerHarmony /></PageTransition>} />
          <Route path="/retreats/darma-detox"         element={<PageTransition><DarmaDetox /></PageTransition>} />
          <Route path="/retreats/womens-retreat"      element={<PageTransition><WomensRetreat /></PageTransition>} />
          <Route path="/retreats/borderlands-himalaya" element={<PageTransition><Panchakarma /></PageTransition>} />
          <Route path="/retreats/panchakarma"          element={<LegacyRedirect to="/retreats/borderlands-himalaya" />} />
          <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </Suspense>
    </>
  )
}

export default function App({ prerendered = false }) {
  const { scrollYProgress } = useScroll()

  return (
    <BrowserRouter>
      {/* Scroll progress bar */}
      <motion.div
        style={{
          scaleX:          scrollYProgress,
          position:        'fixed',
          top:             0,
          left:            0,
          right:           0,
          height:          '2px',
          background:      '#e07b2a',
          transformOrigin: '0%',
          zIndex:          9999,
        }}
      />

      <AnimatedRoutes prerendered={prerendered} />

      {/* Persistent across all pages */}
      <WhatsAppButton />
      <MobileCTA />
      <CookieConsent />
    </BrowserRouter>
  )
}
