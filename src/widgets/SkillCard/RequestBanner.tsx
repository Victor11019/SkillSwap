import styles from './RequestBanner.module.css'

type RequestBannerProps = {
  senderName: string
  onDetailsClick: () => void
}

export function RequestBanner({ senderName, onDetailsClick }: RequestBannerProps) {
  return (
    <div className={styles.banner}>
      <p className={styles.text}>{senderName} предлагает вам обмен</p>

      <button className={styles.detailsButton} type="button" onClick={onDetailsClick}>
        Перейти
      </button>
    </div>
  )
}
