import Lenis from 'lenis'
import { useEffect } from 'react'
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
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.2,
      anchors: true,
      prevent: () => document.body.style.overflow === 'hidden',
    })

    let rafId = 0
    const raf = (time) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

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
