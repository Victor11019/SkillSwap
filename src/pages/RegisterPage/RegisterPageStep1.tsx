import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useNavigate } from 'react-router-dom';
import { registerStep1Schema, type RegisterStep1Values } from '@/shared/lib/validation';
import { ROUTES } from '@/shared/lib/constants';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { Logo } from '@/shared/ui/Logo';
import styles from './RegisterPage.module.css';
import classNames from 'classnames';

/**
 * Страница регистрации, шаг 1.
 *
 * Содержит форму с email и паролем, валидацию через yup + react-hook-form.
 * Структура:
 * - Верхняя строка: логотип (слева), крестик (справа)
 * - Отдельная строка: "Шаг 1 из 3" по центру
 * - Две колонки:
 *   - Левая: форма (кнопки соцсетей, поля, кнопка "Далее")
 *   - Правая: приветствие с картинкой
 *
 * Валидация: registerStep1Schema (email + password), кастомные сообщения об ошибках.
 * При валидной форме кнопка "Далее" активируется, по сабмиту происходит переход на шаг 2 (пока заглушка).
 */
export default function RegisterPageStep1() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<RegisterStep1Values>({
    resolver: yupResolver(registerStep1Schema),
    mode: 'onChange',
  });

  const onSubmit = (data: RegisterStep1Values) => {
    console.log('Данные шага 1:', data);
    // TODO: заменить на реальный переход, когда появится страница шага 2
    alert('Переход на шаг 2 (заглушка)');
  };

  const handleClose = () => {
    navigate(ROUTES.HOME);
  };

  return (
    <div className={styles.page}>
      {/* Верхняя строка: логотип и крестик */}
      <div className={styles.topBar}>
        <Logo />
        <button className={styles.closeButton} onClick={handleClose} aria-label="Закрыть">
         Закрыть ✕
        </button>
      </div>

      
      <div className={styles.stepWrapper}>
        <p className={styles.step}>Шаг 1 из 3</p>
        <div className={styles.indicator}>
          <div className={classNames(styles.stepPicture, styles.active)}></div>
          <div className={styles.stepPicture}></div>
          <div className={styles.stepPicture}></div>
        </div>
      </div>
      

      {/* Две колонки */}
      <div className={styles.columns}>
        {/* Левая колонка — форма */}
        <div className={styles.formColumn}>
          <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            <Button variant="secondary" type="button" className={styles.socialButton}>
              <img src="public\images\Google.png" alt="Иконка Google" style={{ width: 24, height: 24 }} />
              Продолжить с Google
            </Button>
            <Button variant="secondary" type="button" className={styles.socialButton}>
               <img src="public\images\Apple.png" alt="Иконка Google" style={{ width: 24, height: 24 }} />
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
          </form>
        </div>

        {/* Правая колонка — приветствие */}
        <div className={styles.welcomeColumn}>
          <div className={styles.welcomeContent}>
            <img
              src="public\images\light-bulb.png"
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