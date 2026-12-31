import Lenis from 'lenis'
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import HeroSection from '../components/hero/HeroSection'
import AboutSection from '../components/sections/AboutSection'
import AmenitiesSection from '../components/sections/AmenitiesSection'
import ContactSection from '../components/sections/ContactSection'
import CtaSection from '../components/sections/CtaSection'
import Footer from '../components/sections/Footer'
import GallerySection from '../components/sections/GallerySection'
import OurStaySection from '../components/sections/OurStaySection'
import TestimonialsSection from '../components/sections/TestimonialsSection'

export default function HomePage() {
  const location = useLocation()
  const lenisRef = useRef(null)

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
      anchors: true,
      prevent: () => document.body.style.overflow === 'hidden',
    })
    lenisRef.current = lenis

    let rafId = 0
    const raf = (time) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!location.hash) return undefined
    const timer = window.setTimeout(() => {
      const target = document.getElementById(location.hash.slice(1))
      if (!target) return
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -8 })
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 150)
    return () => window.clearTimeout(timer)
  }, [location.hash])

  return (
    <main className="min-h-screen overflow-x-clip bg-cream">
      <HeroSection />
      <OurStaySection />
      <AmenitiesSection />
      <AboutSection />
      <GallerySection />
      <TestimonialsSection />
      <ContactSection />
      <CtaSection />
      <Footer />
    </main>
  )
}
