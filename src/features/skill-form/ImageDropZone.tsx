import { useEffect, useState, type ChangeEvent, type DragEvent } from 'react'
import styles from './ImageDropZone.module.css'

type ImageDropZoneProps = {
  value: File[]
  onChange: (files: File[]) => void
}

const isValidImage = (file: File): boolean =>
  file.size <= 2 * 1024 * 1024 && ['image/jpeg', 'image/png'].includes(file.type);


export function ImageDropZone({ value, onChange }: ImageDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)

  // превьюшки через createObjectURL, а не FileReader - но их надо ручками
  // отзывать, иначе будут висеть в памяти пока не закроешь вкладку
  const [previews, setPreviews] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const urls = value.map((file) => URL.createObjectURL(file))
    setPreviews(urls)

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [value])

  function addFiles(incoming: File[]) {
    const validFiles = incoming.filter(isValidImage)
    const rejectedCount = incoming.length - validFiles.length

    setError(
      rejectedCount > 0
        ? 'Фото должно быть не больше 2 МБ, формат — jpeg или png'
        : null,
    )

    if (validFiles.length > 0) {
      onChange([...value, ...validFiles])
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    addFiles(Array.from(e.dataTransfer.files))
  }

  function handleFileInput(e: ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return
    addFiles(Array.from(e.target.files))
    e.target.value = '' // иначе повторный выбор того же файла не сработает - onChange не сработает на одинаковый value
  }

  function handleRemove(index: number) {
    onChange(value.filter((_, i) => i !== index))
  }

  return (
    <div>
      <div
        className={`${styles.dropzone} ${isDragging ? styles.dragging : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <p>
          Перетащите сюда или{' '}
          <label className={styles.selectButton}>
            выберите изображения навыка
            <input type="file" accept="image/*" multiple onChange={handleFileInput} hidden />
          </label>
        </p>
      </div>

      {error && <p className={styles.errorText}>{error}</p>}

      {previews.length > 0 && (
        <div className={styles.previewList}>
          {previews.map((url, index) => (
            <div key={url} className={styles.previewItem}>
              <img src={url} alt="" className={styles.previewImage} />
              <button
                type="button"
                className={styles.removeButton}
                aria-label="Удалить изображение"
                onClick={() => handleRemove(index)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
