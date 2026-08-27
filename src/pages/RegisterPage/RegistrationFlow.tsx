import { Outlet, useLocation } from 'react-router-dom'
import styles from './RegistrationFlow.module.css';

export default function RegistrationFlow() {
  const { pathname } = useLocation()
  let currentStep: 1 | 2 | 3 = 1
  if (pathname.endsWith('step-2')) currentStep = 2
  else if (pathname.endsWith('step-3')) currentStep = 3
  //TODO сделать логику шагов через слайс. Через роутер не надежно
  return (
    <div className={styles.container}>
      <div className={styles.progressWrapper}>
        <div className={styles.progressLabel}>Шаг {currentStep} из 3</div>
        <div className={styles.progressBar}>
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`${styles.progressSegment} ${
                s <= currentStep ? styles.progressSegmentActive : ''
              }`}
            />
          ))}
        </div>
      </div>
      <Outlet />
    </div>
  );
}
