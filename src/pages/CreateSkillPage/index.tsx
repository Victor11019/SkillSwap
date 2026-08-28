// TODO: реализовать страницу CreateSkillPage
import { SkillForm } from '@/features/skill-form'

export default function CreateSkillPage() {
  return (
    <main>
      <h1>CreateSkillPage</h1>
      <p>Страница в разработке</p>
      <SkillForm onSubmit={(values, images) => console.log(values, images)} />
    </main>
  )
}
