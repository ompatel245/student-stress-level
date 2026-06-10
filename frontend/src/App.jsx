import FloatingOrbs from './components/FloatingOrbs'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import StatsSection from './components/StatsSection'
import Predictor from './components/Predictor'
import About from './components/About'
import styles from './App.module.css'

export default function App() {
  return (
    <div className={styles.app}>
      <FloatingOrbs />
      <Navbar />
      <Hero />
      <StatsSection />
      <Predictor />
      <About />
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLogo}>
            <span>🎓</span>
            <span className={styles.footerBrand}>StressIQ</span>
          </div>
          <p className={styles.footerText}>
            Built with React · FastAPI · XGBoost · Trained on 25,500 student records
          </p>
          <p className={styles.footerSub}>
            A full-stack ML project · Data Science Portfolio
          </p>
        </div>
      </footer>
    </div>
  )
}
