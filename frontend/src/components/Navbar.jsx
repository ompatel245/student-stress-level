import { useState, useEffect } from 'react'
import styles from './Navbar.module.css'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.navScrolled : ''}`}>
      <div className={styles.navInner}>
        <a href="#" className={styles.logo}>
          <span className={styles.logoIcon}>🎓</span>
          <span className={styles.logoText}>StressIQ</span>
        </a>
        <div className={styles.links}>
          <a href="#predictor" className={styles.link}>Predictor</a>
          <a href="#stats" className={styles.link}>Model Stats</a>
          <a href="#about" className={styles.link}>About</a>
          <div className={styles.badge}>
            <span className={styles.dot} />
            Live Model
          </div>
        </div>
      </div>
    </nav>
  )
}
