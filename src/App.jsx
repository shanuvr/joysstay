import BookingProvider from './components/booking/BookingProvider'
import HeroSection from './components/hero/HeroSection'
import AboutSection from './components/sections/AboutSection'
import AmenitiesSection from './components/sections/AmenitiesSection'
import CtaSection from './components/sections/CtaSection'
import Footer from './components/sections/Footer'
import GallerySection from './components/sections/GallerySection'
import OurStaySection from './components/sections/OurStaySection'
import TestimonialsSection from './components/sections/TestimonialsSection'

function App() {
  return (
    <BookingProvider>
      <main className="min-h-screen overflow-x-clip bg-cream">
        <HeroSection />
        <OurStaySection />
        <AmenitiesSection />
        <AboutSection />
        <GallerySection />
        <TestimonialsSection />
        <CtaSection />
        <Footer />
      </main>
    </BookingProvider>
  )
}

export default App
