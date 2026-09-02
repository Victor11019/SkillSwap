import { useCallback, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import styles from './Gallery.module.css'
import { assetUrl } from '@/shared/lib/helpers'

interface GalleryProps {
  images: string[]
  className?: string
}

// Переиспользуемая галерея навыка: крупное фото слева с навигацией ‹ ›,
// до 3 миниатюр справа (клик по миниатюре переключает крупное фото),
// последняя миниатюра схлопывает остаток под «+N», если фото больше 4.
// embla-carousel — headless-библиотека без своих стилей, поэтому вся
// разметка и внешний вид полностью наши (в отличие от, например, react-slick).
export function Gallery({ images, className }: GalleryProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: images.length > 1 })
  const [selectedIndex, setSelectedIndex] = useState(0)

  const onSelect = useCallback(() => {
    if (emblaApi) setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on('select', onSelect)
    return () => {
      emblaApi.off('select', onSelect)
    }
  }, [emblaApi, onSelect])

  if (images.length === 0) return null

  // до 3 миниатюр (позиции 1-3), позиция 0 — крупное фото
  const thumbnails = images.slice(1, 4)
  const hiddenCount = images.length - 4

  return (
    <div className={[styles.gallery, className].filter(Boolean).join(' ')}>
      <div className={styles.hero}>
        <div className={styles.heroViewport} ref={emblaRef}>
          <div className={styles.heroContainer}>
            {images.map((src, index) => (
              <div key={`${src}-${index}`} className={styles.heroSlide}>
                <img
                  src={assetUrl(src)}
                  alt={`Фото ${index + 1} из ${images.length}`}
                  className={styles.heroImage}
                />
              </div>
            ))}
          </div>
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              className={`${styles.navButton} ${styles.navPrev}`}
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Предыдущее фото"
            >
              ‹
            </button>
            <button
              type="button"
              className={`${styles.navButton} ${styles.navNext}`}
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Следующее фото"
            >
              ›
            </button>
          </>
        )}
      </div>

      {thumbnails.length > 0 && (
        <div className={styles.thumbnails}>
          {thumbnails.map((src, index) => {
            const realIndex = index + 1
            const isLast = index === thumbnails.length - 1
            const showCounter = isLast && hiddenCount > 0

            return (
              <button
                key={`${src}-${realIndex}`}
                type="button"
                className={styles.thumbnail}
                onClick={() => emblaApi?.scrollTo(realIndex)}
                aria-label={`Показать фото ${realIndex + 1}`}
                aria-current={selectedIndex === realIndex}
              >
                <img src={assetUrl(src)} alt="" className={styles.thumbnailImage} />
                {showCounter && (
                  <span className={styles.counter} aria-hidden="true">
                    +{hiddenCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
