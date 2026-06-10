import { useEffect, useRef, useState } from 'react'
import styles from './StatsSection.module.css'

const STATS = [
  { icon: '🎓', value: '25,500', name: 'Students Analysed', desc: 'Diverse dataset across school, college & working students', color: '#915EFF' },
  { icon: '🎯', value: '84.89%', name: 'Test Accuracy', desc: 'Tuned XGBoost classifier on held-out test set', color: '#00d4ff' },
  { icon: '⚡', value: '0.7298', name: 'F1-Score', desc: 'Balanced precision & recall on binary classification', color: '#00e5a0' },
  { icon: '🧠', value: '30', name: 'Features Used', desc: 'After OneHotEncoding categorical variables', color: '#ffd166' },
]

function StatCard({ icon, value, name, desc, color, visible }) {
  return (
    <div
      className={styles.card}
      style={{ '--grad': `radial-gradient(circle at top left, ${color}, transparent)`, opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(30px)', transition: 'opacity 0.6s ease, transform 0.6s ease' }}
    >
      <span className={styles.icon}>{icon}</span>
      <div className={styles.value} style={{ background: `linear-gradient(135deg, ${color}, #fff)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
        {value}
      </div>
      <div className={styles.name}>{name}</div>
      <div className={styles.desc}>{desc}</div>
    </div>
  )
}

export default function StatsSection() {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.2 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section className={styles.section} id="stats" ref={ref}>
      <div className={styles.inner}>
        <p className={styles.label}>Model Performance</p>
        <h2 className={styles.title}>Trained on Real Student Data</h2>
        <div className={styles.grid}>
          {STATS.map((s, i) => (
            <div key={s.name} style={{ transitionDelay: `${i * 0.1}s` }}>
              <StatCard {...s} visible={visible} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
