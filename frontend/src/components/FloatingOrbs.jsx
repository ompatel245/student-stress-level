import styles from './FloatingOrbs.module.css'

export default function FloatingOrbs() {
  return (
    <div className={styles.orbs}>
      <div className={styles.orb + ' ' + styles.orb1} />
      <div className={styles.orb + ' ' + styles.orb2} />
      <div className={styles.orb + ' ' + styles.orb3} />
    </div>
  )
}
