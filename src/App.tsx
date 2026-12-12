import { useState } from 'react'
import { catalogSnapshot, catalogCategories } from './catalog/snapshot'
import { Header } from './components/Header'
import { HeroSection, BenefitsStrip, CareCategories, BrandStory, FAQSection, CommercialCTA } from './components/LandingSections'
import { ProductGrid } from './components/ProductGrid'
import { FeaturedCombo } from './components/FeaturedCombo'
import { ResultsComparator } from './components/ResultsComparator'
import { SiteFooter } from './components/SiteFooter'
import { Reveal } from './components/Reveal'
import { CookieConsent } from './privacy/CookieConsent'
import { PrivacyPage } from './privacy/PrivacyPage'
import { details } from './catalog/details'
import { ProductPage } from './components/ProductPage'
import './components/landing-sections.css'

function App() {
  const [filter, setFilter] = useState('Todos')
  if (typeof window !== 'undefined' && window.location.pathname === '/privacidad') return <PrivacyPage />
  if (typeof window !== 'undefined') {
    const productDetail = details.find(detail => detail.path === window.location.pathname)
    if (productDetail) return <ProductPage detail={productDetail} />
  }
  const combo = catalogSnapshot.find(product => product.categories.includes('Combos'))!
  const tireGel = catalogSnapshot.find(product => product.categories.includes('Neumáticos'))!
  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <Header />
    <main id="contenido">
      <HeroSection product={combo} />
      <BenefitsStrip />
      <section className="section wrap products" id="productos" aria-labelledby="products-title" tabIndex={-1}>
        <Reveal className="section-heading"><div><p className="eyebrow"><span className="section-number">01 /</span> Nuestros productos</p><h2 id="products-title">Productos de limpieza para autos</h2></div><p>Productos de marca propia y accesorios para acompañar cada cuidado.</p></Reveal>
        <ProductGrid products={catalogSnapshot} categories={catalogCategories} filter={filter} onFilterChange={setFilter} />
      </section>
      <FeaturedCombo product={combo} />
      <CareCategories onSelect={setFilter} />
      <ResultsComparator product={tireGel} />
      <BrandStory />
      <FAQSection combo={combo} />
      <CommercialCTA />
    </main>
    <SiteFooter />
    <CookieConsent />
  </>
}

export default App
