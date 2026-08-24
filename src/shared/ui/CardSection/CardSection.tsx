import styles from './CardSection.module.css'

interface CardSectionProps {
  title: string,
  children?: React.JSX.Element,
  cardList: React.JSX.Element[],
  cardQuantity: number
}

export const CardSection = ({ title, children, cardList, cardQuantity }: CardSectionProps) => {
  return (
    <section className={styles.section}>
      <div className={styles.titleContainer}>
        <h2 className={styles.title}>{title}</h2>
        {children}
      </div>
      <div className={styles.cardContainer}>
        {cardList.slice(0, cardQuantity).map((card, index) => <div key={`card${title}${index}`}>{card}</div>)}
      </div>
    </section>
  )
}
