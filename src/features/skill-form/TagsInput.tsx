import { useState, type KeyboardEvent } from 'react'
import { Input } from '@/shared/ui/Input'
import { SkillTag } from '@/shared/ui/SkillTag'
import styles from './TagsInput.module.css'

const MAX_TAGS = 5

type TagsInputProps = {
  value: string[]
  onChange: (tags: string[]) => void
  error?: string
}

export function TagsInput({ value, onChange, error }: TagsInputProps) {
  const [draft, setDraft] = useState('')

  function addTag() {
    const tag = draft.trim()
    // тихо игнорируем пустое/дубликат/лимит - Enter на пустом поле не должен ругаться
    if (!tag || value.includes(tag) || value.length >= MAX_TAGS) {
      setDraft('')
      return
    }
    onChange([...value, tag])
    setDraft('')
  }

  function removeTag(tag: string) {
    onChange(value.filter((t) => t !== tag))
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return
    e.preventDefault() // иначе Enter засабмитит форму целиком, а не добавит тег
    addTag()
  }

  return (
    <div className={styles.wrapper}>
      <label className={styles.label}>
        Теги ({value.length}/{MAX_TAGS})
      </label>

      <Input
        placeholder={value.length >= MAX_TAGS ? 'Больше тегов нельзя' : 'Введите тег и нажмите Enter'}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={value.length >= MAX_TAGS}
      />

      {value.length > 0 && (
        <div className={styles.tagsList}>
          {value.map((tag) => (
            <SkillTag key={tag} title="filter" label={tag} onClick={() => removeTag(tag)} />
          ))}
        </div>
      )}

      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  )
}
