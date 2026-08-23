import useEmblaCarousel from 'embla-carousel-react'
import styles from './Gallery.module.css'

interface GalleryProps {
  images: string[]
  // Сколько миниатюр показываем в ленте, прежде чем схлопнуть остаток под "+N".
  // Свайпом всё равно можно долистать до любого фото — счётчик это просто подсказка,
  // что дальше есть ещё, а не жёсткий лимит на прокрутку.
  maxVisible?: number
  className?: string
}

// Переиспользуемая карусель для галереи: используется и на странице навыка
// (до 5 фото + счётчик «+N»), и в мини-варианте внутри SkillCard.
// embla-carousel — headless-библиотека без своих стилей, поэтому вся разметка
// и внешний вид полностью наши (в отличие от, например, react-slick).
export function Gallery({ images, maxVisible = 5, className }: GalleryProps) {
  const [emblaRef] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps' })

  if (images.length === 0) return null

  const hiddenCount = images.length - maxVisible

  return (
    <div className={[styles.viewport, className].filter(Boolean).join(' ')} ref={emblaRef}>
      <div className={styles.container}>
        {images.map((src, index) => {
          const isLastVisible = index === maxVisible - 1
          const showCounter = isLastVisible && hiddenCount > 0

          return (
            <div
              key={`${src}-${index}`}
              className={styles.slide}
              style={{ flex: `0 0 ${100 / maxVisible}%` }}
            >
              <img src={src} alt={`Фото ${index + 1} из ${images.length}`} className={styles.image} />
              {showCounter && (
                <div className={styles.counter} aria-hidden="true">
                  +{hiddenCount}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
