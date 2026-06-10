import styles from './Hero.module.css'

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.tag}>
        <span className={styles.tagIcon}>✨</span>
        AI-Powered Student Wellness Analytics
      </div>

      <h1 className={styles.headline}>
        Predict Student{' '}
        <span className={styles.gradText}>Stress Levels</span>
        {' '}Instantly
      </h1>

      <p className={styles.sub}>
        A machine learning dashboard that analyses student lifestyle patterns — sleep, study habits,
        social media usage, and more — to predict academic stress risk with <strong>84.89% accuracy</strong>.
      </p>

      <div className={styles.ctas}>
        <a href="#predictor" className={styles.btnPrimary}>
          🚀 Try the Predictor
        </a>
        <a href="#about" className={styles.btnOutline}>
          Learn How It Works
        </a>
      </div>

      <div className={styles.chips}>
        {['XGBoost Model','25,500 Students','8 Features','Binary Classification','F1: 0.73'].map(c => (
          <span key={c} className={styles.chip}>{c}</span>
        ))}
      </div>

      <div className={styles.scrollHint}>
        <span>Scroll to explore</span>
        <div className={styles.scrollLine} />
      </div>
    </section>
  )
}
