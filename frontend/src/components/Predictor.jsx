import { useState, useEffect, useCallback } from 'react'
import StressGauge from './StressGauge'
import styles from './Predictor.module.css'

const API_URL = import.meta.env.VITE_API_URL || ''

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const HIGH_RECS = [
  'Talk to a student advisor or counsellor soon',
  'Aim for 7–8 hours of sleep each night',
  'Cut social media usage below 2 hours/day',
  'Introduce short breaks between study sessions',
]
const LOW_RECS = [
  'Keep maintaining your balanced routine',
  'Stay socially connected — it reduces stress',
  'Continue attending classes consistently',
  'Try light exercise or meditation to stay grounded',
]

// Fallback client-side heuristic when backend unreachable
function clientPredict(inputs) {
  let score = 0
  score += (inputs.exam_pressure / 10) * 40
  score += ((8 - inputs.sleep_hours) / 8) * 20
  score += (inputs.study_hours / 16) * 15
  score += ((100 - inputs.attendance) / 100) * 10
  score += (inputs.social_media_hours / 10) * 10
  score += ((10 - inputs.family_support) / 10) * 5
  score = Math.min(99, Math.max(1, score))
  const isHigh = score >= 50
  return {
    prediction: isHigh ? 1 : 0,
    probability_high_stress: parseFloat(score.toFixed(2)),
    probability_low_stress: parseFloat((100 - score).toFixed(2)),
    _demo: true,
  }
}

function SliderField({ label, name, min, max, step, value, onChange, unit = '' }) {
  return (
    <div className={styles.field}>
      <div className={styles.sliderHeader}>
        <label>{label}</label>
        <span className={styles.sliderVal}>{value}{unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(name, parseFloat(e.target.value))} />
      <div className={styles.sliderRange}><span>{min}{unit}</span><span>{max}{unit}</span></div>
    </div>
  )
}

function SelectField({ label, name, options, value, onChange }) {
  return (
    <div className={styles.field}>
      <label>{label}</label>
      <select value={value} onChange={e => onChange(name, e.target.value)}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

export default function Predictor() {
  const [inputs, setInputs] = useState({
    student_type: 'college',
    sleep_hours: 7,
    study_hours: 5,
    social_media_hours: 3,
    attendance: 85,
    exam_pressure: 5,
    family_support: 6,
    month: 9,
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = useCallback((name, value) => {
    setInputs(prev => ({ ...prev, [name]: value }))
  }, [])

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`${API_URL}/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...inputs,
            exam_pressure: parseInt(inputs.exam_pressure),
            family_support: parseInt(inputs.family_support),
            month: parseInt(inputs.month),
          }),
        })
        if (!res.ok) throw new Error()
        setResult(await res.json())
      } catch {
        // Fallback to client-side prediction
        setResult(clientPredict(inputs))
      } finally {
        setLoading(false)
      }
    }, 350)
    return () => clearTimeout(t)
  }, [inputs])

  const isHigh = result?.prediction === 1
  const highPct = result?.probability_high_stress ?? 0
  const lowPct = result?.probability_low_stress ?? 0
  const recs = isHigh ? HIGH_RECS : LOW_RECS

  return (
    <section className={styles.section} id="predictor">
      <div className={styles.inner}>
        <p className={styles.sectionLabel}>Interactive Tool</p>
        <h2 className={styles.sectionTitle}>Predict Your Stress Level</h2>
        <p className={styles.sectionSub}>Adjust the sliders and see real-time AI prediction update instantly</p>

        <div className={styles.grid}>
          {/* ---- Input Panel ---- */}
          <div className={styles.inputCard}>
            <div className={styles.cardHeader}>
              <div className={styles.cardIcon}>📋</div>
              <div>
                <div className={styles.cardTitle}>Student Profile</div>
                <div className={styles.cardSub}>Fill in your academic lifestyle details</div>
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <div className={styles.row2}>
                <SelectField label="Student Type" name="student_type" value={inputs.student_type}
                  onChange={handleChange}
                  options={[
                    { value: 'school', label: '🏫 School' },
                    { value: 'college', label: '🎓 College' },
                    { value: 'working_student', label: '💼 Working Student' },
                  ]} />
                <SelectField label="Academic Month" name="month" value={inputs.month}
                  onChange={handleChange}
                  options={MONTHS.map((m, i) => ({ value: i + 1, label: m }))} />
              </div>

              <SliderField label="Sleep Hours" name="sleep_hours" min={2} max={10} step={0.1}
                value={inputs.sleep_hours} onChange={handleChange} unit="h" />
              <SliderField label="Study Hours" name="study_hours" min={0} max={16} step={0.1}
                value={inputs.study_hours} onChange={handleChange} unit="h" />
              <SliderField label="Social Media" name="social_media_hours" min={0} max={10} step={0.1}
                value={inputs.social_media_hours} onChange={handleChange} unit="h" />
              <SliderField label="Attendance" name="attendance" min={0} max={100} step={0.5}
                value={inputs.attendance} onChange={handleChange} unit="%" />

              <div className={styles.row2}>
                <SliderField label="Exam Pressure" name="exam_pressure" min={1} max={10} step={1}
                  value={inputs.exam_pressure} onChange={handleChange} />
                <SliderField label="Family Support" name="family_support" min={1} max={10} step={1}
                  value={inputs.family_support} onChange={handleChange} />
              </div>
            </div>
          </div>

          {/* ---- Result Column ---- */}
          <div className={styles.resultCard}>

            {/* Gauge */}
            {loading ? (
              <div className={styles.emptyState}>
                <div className={styles.spinner} />
                <span>Analysing…</span>
              </div>
            ) : result ? (
              <div className={`${styles.gaugeCard} ${isHigh ? styles.danger : styles.safe}`}>
                {result._demo && (
                  <span className={styles.demoBadge}>⚡ Demo Mode — offline prediction</span>
                )}
                <div className={styles.gaugeTitle}>Stress Risk Level</div>
                <StressGauge value={highPct} isHigh={isHigh} />
              </div>
            ) : (
              <div className={styles.emptyState}>
                <span className={styles.emptyIcon}>🔮</span>
                <span>Waiting for input…</span>
              </div>
            )}

            {/* Probability bars */}
            {result && (
              <div className={styles.probCard}>
                <div className={styles.probTitle}>Classification Confidence</div>

                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barLabel}>Low Stress (Class 0)</span>
                    <span className={styles.barPct} style={{ color: '#00e5a0' }}>{lowPct}%</span>
                  </div>
                  <div className={styles.track}>
                    <div className={styles.fill}
                      style={{ width: `${lowPct}%`, background: 'linear-gradient(90deg,#00e5a0,#00b4d8)' }} />
                  </div>
                </div>

                <div className={styles.barRow}>
                  <div className={styles.barMeta}>
                    <span className={styles.barLabel}>High Stress (Class 1)</span>
                    <span className={styles.barPct} style={{ color: '#ff6b6b' }}>{highPct}%</span>
                  </div>
                  <div className={styles.track}>
                    <div className={styles.fill}
                      style={{ width: `${highPct}%`, background: 'linear-gradient(90deg,#ff6b6b,#ff4500)' }} />
                  </div>
                </div>
              </div>
            )}

            {/* Recommendations */}
            {result && (
              <div className={styles.recsCard}>
                <div className={styles.recsTitle}>📌 Personalised Recommendations</div>
                <div className={styles.recs}>
                  {recs.map((r, i) => (
                    <div key={i} className={styles.rec}>
                      <div className={styles.recDot} />
                      {r}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
