import { useState } from 'react'
import styles from './AvatarUpload.module.css'
import userCircle from '@/shared/assets/images/user-circle.svg'
import add from '@/shared/assets/images/Add.svg'

export function AvatarUpload() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    console.log('аватар:', file.name, file.size)

    const reader = new FileReader()
    reader.onload = (e) => {
      if (e.target?.result) {
        setPreviewUrl(e.target.result as string)
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className={styles.avatarWrapper}>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        id="avatarInput"
        className={styles.hiddenInput}
      />

      <label htmlFor="avatarInput" className={styles.imageButton}>
        {previewUrl ? (
          <img src={previewUrl} alt="Аватар" className={styles.previewImage} />
        ) : (
          <div>
            <img src={userCircle} alt="Загрузить аватар" className={styles.uploadIcon} />
            <img src={add} alt="Загрузить аватар" className={styles.addIcon}/>
          </div>
        )}
      </label>
    </div>
  )
}
