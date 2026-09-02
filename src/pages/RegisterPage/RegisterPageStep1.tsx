import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, useNavigate } from 'react-router-dom';
import { registerStep1Schema, type RegisterStep1Values } from '@/shared/lib/validation';
import { ROUTES } from '@/shared/lib/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setStep1 } from './model/registrationSlice';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import styles from './RegisterPage.module.css';
import { assetUrl } from '@/shared/lib/helpers'

export default function RegisterPageStep1() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const savedStep1 = useAppSelector((state) => state.registration.step1);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<RegisterStep1Values>({
    resolver: yupResolver(registerStep1Schema),
    mode: 'onChange',
    defaultValues: savedStep1 ?? undefined,
  });

  const onSubmit = (data: RegisterStep1Values) => {
    dispatch(setStep1(data));
    navigate(`${ROUTES.REGISTER_STEP_2}`);
  };

  return (
    <div className={styles.page}>

      {/* Две колонки */}
      <div className={styles.columns}>
        {/* Левая колонка — форма */}
        <div className={styles.formColumn}>
          <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            <Button variant="secondary" type="button" className={styles.socialButton}>
              <img src={assetUrl('/images/Google.png')} alt="Иконка Google" style={{ width: 24, height: 24 }} />
              Продолжить с Google
            </Button>
            <Button variant="secondary" type="button" className={styles.socialButton}>
               <img src={assetUrl('/images/Apple.png')} alt="Иконка Google" style={{ width: 24, height: 24 }} />
              Продолжить с Apple
            </Button>

            <div className={styles.divider}>или</div>

            <div className={styles.field}>
              <label htmlFor="email" className={styles.label}>Email</label>
              <Input className={styles.input}
                id="email"
                type="email"
                placeholder="Введите email"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="password" className={styles.label}>Пароль</label>
              <Input
                id="password"
                type="password"
                placeholder="Придумайте надёжный пароль"
                error={errors.password?.message}
                {...register('password')}
              />
              <span className={styles.hint}>Пароль должен содержать не менее 8 знаков</span>
            </div>

            <Button
              variant="primary"
              type="submit"
              disabled={!isValid}
              className={styles.submitButton}
            >
              Далее
            </Button>

            <p className={styles.authSwitch}>
              Уже есть аккаунт?{' '}
              <Link to={ROUTES.LOGIN} className={styles.authLink}>
                Войти
              </Link>
            </p>
          </form>
        </div>

        {/* Правая колонка — приветствие */}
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
  );
}
