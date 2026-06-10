import styles from './About.module.css'

const STEPS = [
  { num: '01', icon: '🗃️', title: 'Data Collection', desc: '25,500 student records with sleep, study, social media, attendance, exam pressure, family support & month data.' },
  { num: '02', icon: '🧹', title: 'Cleaning & Imputation', desc: 'Group-by median imputation (grouped by Student Type × Stress Level), anomaly clipping, and OneHotEncoding.' },
  { num: '03', icon: '🔬', title: 'Model Training', desc: 'Trained Logistic Regression, Decision Tree, Random Forest, and XGBoost. XGBoost emerged as the best performer.' },
  { num: '04', icon: '⚙️', title: 'Hyperparameter Tuning', desc: 'GridSearchCV with 3-fold CV identified optimal params: learning_rate=0.2, max_depth=5, n_estimators=150.' },
  { num: '05', icon: '🚀', title: 'Deployment', desc: 'FastAPI backend serves the model via REST API. React + Vite frontend provides interactive real-time prediction.' },
]

export default function About() {
  return (
    <section className={styles.section} id="about">
      <div className={styles.inner}>
        <p className={styles.label}>How It Works</p>
        <h2 className={styles.title}>The ML Pipeline Behind StressIQ</h2>
        <p className={styles.sub}>A complete end-to-end machine learning project — from raw data to deployed web app.</p>

        <div className={styles.steps}>
          {STEPS.map((s, i) => (
            <div key={s.num} className={styles.step} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className={styles.stepNum}>{s.num}</div>
              <div className={styles.stepBody}>
                <div className={styles.stepIcon}>{s.icon}</div>
                <h3 className={styles.stepTitle}>{s.title}</h3>
                <p className={styles.stepDesc}>{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.techStack}>
          <p className={styles.techLabel}>Tech Stack</p>
          <div className={styles.techs}>
            {['Python','Pandas','Scikit-learn','XGBoost','FastAPI','React','Vite','Netlify'].map(t => (
              <span key={t} className={styles.tech}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
