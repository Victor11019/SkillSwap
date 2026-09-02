import { yupResolver } from '@hookform/resolvers/yup'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom'
import { fetchUserByEmail } from '@/api/users'
import { saveAuthUser } from '@/features/auth/model/authUtils'
import { ROUTES } from '@/shared/lib/constants'
import { loginSchema, type LoginFormValues } from '@/shared/lib/validation'
import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import styles from '../RegisterPage/RegisterPage.module.css'
import { assetUrl } from '@/shared/lib/helpers'

type LoginLocationState = {
  from?: Location
}

function getReturnPath(from?: Location): string {
  return from ? `${from.pathname}${from.search}${from.hash}` : ROUTES.HOME
}

export default function LoginPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isValid },
  } = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    mode: 'onChange',
    defaultValues: { email: '' },
  })

  const onSubmit = async ({ email }: LoginFormValues) => {
    try {
      const user = await fetchUserByEmail(email)

      if (!user) {
        setError('root', { type: 'manual', message: 'Пользователь с таким email не найден' })
        return
      }

      saveAuthUser({ id: user.id, name: user.name, email: user.email })

      const from = (location.state as LoginLocationState | null)?.from
      navigate(getReturnPath(from), { replace: true })
    } catch {
      setError('root', { type: 'manual', message: 'Не удалось выполнить вход. Попробуйте ещё раз' })
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.columns}>
        <div className={styles.formColumn}>
          <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            <Button variant="secondary" type="button" className={styles.socialButton}>
              <img src={assetUrl('/images/Google.png')} alt="Иконка Google" width={24} height={24} />
              Продолжить с Google
            </Button>
            <Button variant="secondary" type="button" className={styles.socialButton}>
              <img src={assetUrl('/images/Apple.png')} alt="Иконка Apple" width={24} height={24} />
              Продолжить с Apple
            </Button>

            <div className={styles.divider}>или</div>

            <div className={styles.field}>
              <label htmlFor="email" className={styles.label}>
                Email
              </label>
              <Input
                className={styles.input}
                id="email"
                type="email"
                placeholder="Введите email"
                autoComplete="email"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            {errors.root?.message && (
              <p className={styles.formError} role="alert">
                {errors.root.message}
              </p>
            )}

            <Button
              variant="primary"
              type="submit"
              disabled={!isValid || isSubmitting}
              className={styles.submitButton}
            >
              {isSubmitting ? 'Входим…' : 'Войти'}
            </Button>

            <p className={styles.authSwitch}>
              Нет аккаунта?{' '}
              <Link to={ROUTES.REGISTER} className={styles.authLink}>
                Зарегистрироваться
              </Link>
            </p>
          </form>
        </div>

        <div className={styles.welcomeColumn}>
          <div className={styles.welcomeContent}>
            <img
              src={assetUrl('/images/light-bulb.png')}
              alt="SkillSwap illustration"
              className={styles.welcomeImage}
            />
            <h2 className={styles.welcomeTitle}>Добро пожаловать в SkillSwap!</h2>
            <p className={styles.welcomeText}>
              Присоединяйтесь к SkillSwap и обменивайтесь знаниями и навыками с другими людьми
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
