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
   // onFavoriteClick?: () => void;
  }>;
  children?: React.ReactNode;
  cardQuantity?: number;
  onFavoriteClick?: (skillId: string) => void;
}

export const CardSection = ({
  title,
  cardList,
  children,
  cardQuantity,
  onFavoriteClick,
}: CardSectionProps) => {
  if (cardList.length === 0) return null;
  // Теперь если cardQuantity !== undefined, обрезаем список, иначе показываем все
  const displayedCards = cardQuantity !== undefined
    ? cardList.slice(0, cardQuantity)
    : cardList;

  return (
    <section className={styles.section}>
      <div className={styles.titleContainer}>
        <h2 className={styles.title}>{title}</h2>
        {children}
      </div>
      <div className={styles.cardContainer}>
        {displayedCards.map(({ skill, author, isFavorite}) => (
           <SkillCard
            key={skill.id}
            skill={skill}
            author={author}
            isFavorite={isFavorite}
            // ИЗМЕНЕНО: onFavoriteClick теперь передаёт id навыка в родительский колбэк
            onFavoriteClick={onFavoriteClick ? () => onFavoriteClick(skill.id) : undefined}
          />
        ))}
      </div>
    </section>
  );
};

