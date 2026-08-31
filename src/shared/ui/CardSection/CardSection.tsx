import React from 'react';
import type { Skill } from '@/entities/skill/model/types';
import type { User } from '@/entities/user/model/types';
import { SkillCard } from '@/widgets/SkillCard';
import styles from './CardSection.module.css';

interface CardSectionProps {
  title: string;
  cardList: Array<{
    skill: Skill;
    author: User;
    isFavorite?: boolean;
    onFavoriteClick?: () => void;
    requestSenderName?: string;
  }>;
  children?: React.ReactNode;
  cardQuantity?: number;
}

export const CardSection = ({
  title,
  cardList,
  children,
  cardQuantity,
}: CardSectionProps) => {
  if (cardList.length === 0) return null;

  const displayedCards = cardQuantity ? cardList.slice(0, cardQuantity) : cardList;

  return (
    <section className={styles.section}>
      <div className={styles.titleContainer}>
        <h2 className={styles.title}>{title}</h2>
        {children}
      </div>
      <div className={styles.cardContainer}>
        {displayedCards.map(({ skill, author, isFavorite, onFavoriteClick, requestSenderName }) => (
          <div key={skill.id}>
            <SkillCard
              skill={skill}
              author={author}
              isFavorite={isFavorite}
              onFavoriteClick={onFavoriteClick}
              requestSenderName={requestSenderName}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

//Предыдущий код для сравнения (можно удалить потом)
// interface CardSectionProps {
//   title: string,
//   children?: React.JSX.Element,
//   cardList: React.JSX.Element[],
//   cardQuantity: number
// }

// export const CardSection = ({
//   title,
//   cardList,
//   children,
//   cardQuantity,
// }: CardSectionProps) => {

//   return (
//     <section className={styles.section}>
//       <div className={styles.titleContainer}>
//         <h2 className={styles.title}>{title}</h2>
//         {children}
//       </div>
//       <div className={styles.cardContainer}>
//         {cardList.slice(0, cardQuantity).map((card, index) => <div key={`card${title}${index}`}>{card}</div>)}
//       </div>
//     </section>
//   )
// }
