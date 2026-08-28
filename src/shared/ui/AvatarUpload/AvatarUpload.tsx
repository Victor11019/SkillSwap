import { useState, forwardRef, type InputHTMLAttributes, ChangeEvent, useEffect } from 'react'
import styles from './AvatarUpload.module.css'
import userCircle from '@/shared/assets/images/user-circle.svg'
import add from '@/shared/assets/images/Add.svg'

interface AvatarUploadProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value'
> {
  error?: string
  onChange?: (file: File | null) => void
}

export const AvatarUpload = forwardRef<HTMLInputElement, AvatarUploadProps>(
  ({ error, onChange }, ref) => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    useEffect(() => {
      return () => {
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl)
        }
      }
    }, [previewUrl])

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0] || null

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }

      if (!file) {
        setPreviewUrl(null)
        onChange?.(null)
        return
      }

      const newPreview = URL.createObjectURL(file)
      setPreviewUrl(newPreview)
      onChange?.(file)
    }

    return (
      <div className={styles.avatarWrapper}>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          id="avatarInput"
          className={styles.hiddenInput}
          ref={ref}
        />

        <label htmlFor="avatarInput" className={styles.imageButton}>
          {previewUrl ? (
            <img src={previewUrl} alt="Аватар" className={styles.previewImage} />
          ) : (
            <div>
              <img src={userCircle} alt="Загрузить аватар" className={styles.uploadIcon} />
              <img src={add} alt="Загрузить аватар" className={styles.addIcon} />
            </div>
          )}
          {error && <span className={styles.errorText}>{error}</span>}
        </label>
      </div>
    )
  },
)

AvatarUpload.displayName = 'AvatarUpload'
