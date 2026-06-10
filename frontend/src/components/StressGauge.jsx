import { useEffect, useRef } from 'react'
import styles from './StressGauge.module.css'

export default function StressGauge({ value = 0, isHigh }) {
  // value: 0-100
  const radius = 80
  const stroke = 10
  const normalised = Math.min(100, Math.max(0, value))
  const circumference = 2 * Math.PI * radius
  const arc = circumference * 0.75 // 270 degree arc
  const offset = arc - (normalised / 100) * arc

  const color = isHigh
    ? `url(#gaugeGradDanger)`
    : `url(#gaugeGradSafe)`

  return (
    <div className={styles.wrapper}>
      <svg width="220" height="180" viewBox="0 0 220 180" className={styles.svg}>
        <defs>
          <linearGradient id="gaugeGradDanger" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff6b6b" />
            <stop offset="100%" stopColor="#ff4500" />
          </linearGradient>
          <linearGradient id="gaugeGradSafe" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00e5a0" />
            <stop offset="100%" stopColor="#00b4d8" />
          </linearGradient>
          <filter id="gaugeShadow">
            <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={isHigh ? '#ff6b6b' : '#00e5a0'} floodOpacity="0.6" />
          </filter>
        </defs>

        {/* Track */}
        <circle
          cx="110" cy="110" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arc} ${circumference}`}
          strokeDashoffset="0"
          transform="rotate(135 110 110)"
        />

        {/* Fill */}
        <circle
          cx="110" cy="110" r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${arc} ${circumference}`}
          strokeDashoffset={offset}
          transform="rotate(135 110 110)"
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }}
          filter="url(#gaugeShadow)"
        />

        {/* Center text */}
        <text x="110" y="105" textAnchor="middle" dominantBaseline="middle"
          fill="#fff" fontSize="32" fontWeight="800" fontFamily="Space Grotesk, sans-serif">
          {normalised.toFixed(0)}
        </text>
        <text x="110" y="130" textAnchor="middle" dominantBaseline="middle"
          fill="rgba(155,163,199,0.8)" fontSize="11" fontFamily="Inter, sans-serif">
          STRESS %
        </text>
      </svg>

      <div className={`${styles.verdict} ${isHigh ? styles.high : styles.low}`}>
        <span className={styles.verdictIcon}>{isHigh ? '⚠️' : '✅'}</span>
        <span>{isHigh ? 'High Risk' : 'Low Risk'}</span>
      </div>
    </div>
  )
}
