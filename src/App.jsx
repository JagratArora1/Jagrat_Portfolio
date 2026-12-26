import About from './components/About'
import Contact from './components/Contact'
import { ScrollEffects, SmoothScroll } from './components/Effects'
import Experience from './components/Experience'
import Feedbacks from './components/Feedbacks'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import StageLoader from './components/StageLoader'
import Tech from './components/Tech'
import Works from './components/Works'

const App = () => (
  <>
    <SmoothScroll />
    <ScrollEffects />
    <StageLoader />
    <Navbar />
    <main>
      <Hero />
      <About />
      <Experience />
      <Tech />
      <Works />
      <Feedbacks />
      <Contact />
    </main>
    <Footer />
  </>
)

export default App
