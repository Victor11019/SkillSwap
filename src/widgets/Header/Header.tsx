import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/shared/lib/constants';
import { CATEGORIES } from '@/shared/lib/categories';
import { Logo } from '@/shared/ui/Logo';
import { Input } from '@/shared/ui/Input';
import { Button } from '@/shared/ui/Button';
import styles from './Header.module.css';

export const Header = () => {
  const navigate = useNavigate();
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Закрытие дропдауна при клике вне
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

 const handleLoginClick = () => {
    navigate(ROUTES.LOGIN);
  };

  const handleRegisterClick = () => {
    navigate(ROUTES.REGISTER);
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Логотип */}
        <Link to={ROUTES.HOME} className={styles.logoLink}>
          <Logo />
        </Link>

        {/* Навигация */}
        <nav className={styles.nav}>
          <Link to={ROUTES.ABOUT} className={styles.navLink}>
            О проекте
          </Link>

          {/* Дропдаун "Все навыки" */}
          <div className={styles.dropdownWrapper} ref={dropdownRef}>
            <button
              className={styles.dropdownButton}
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={isDropdownOpen}
            >
              Все навыки <span className={styles.arrow}>▼</span>
            </button>

            {isDropdownOpen && (
              <div className={styles.dropdownMenu}>
                {CATEGORIES.map((category) => (
                  <div key={category.key} className={styles.categoryGroup}>
                    <div className={styles.categoryTitle}>{category.label}</div>
                    <ul className={styles.subcategoryList}>
                      {category.subcategories.map((sub) => (
                        <li key={sub.key} className={styles.subcategoryItem}>
                          {sub.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Поиск */}
          <div className={styles.searchWrapper}>
            <Input
              variant="search"
              placeholder="Искать навык"
              // Позже будет связан с глобальным состоянием
            />
          </div>
        </nav>

        {/* Кнопки аутентификации (добавила сюда переход через UseNavigate или лучше сделать просто Link? ) */}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={handleLoginClick}>Войти</Button>
          <Button variant="primary" onClick={handleRegisterClick}>Зарегистрироваться</Button>
        </div>
      </div>
    </header>
  );
};
