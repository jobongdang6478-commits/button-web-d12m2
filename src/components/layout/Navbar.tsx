import { Link, NavLink } from 'react-router-dom';
import styles from './Navbar.module.css';

export default function Navbar() {
  const getLinkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? `${styles.link} ${styles.active}` : styles.link;

  const getCtaClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? `${styles.ctaLink} ${styles.ctaActive}` : styles.ctaLink;

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          디지털 냉장고
        </Link>

        <nav className={styles.nav} aria-label="주요 메뉴">
          <NavLink to="/" end className={getLinkClass}>
            홈
          </NavLink>
          <NavLink to="/items" end className={getLinkClass}>
            냉장고 목록
          </NavLink>
          <NavLink to="/table" className={getLinkClass}>
            보관 기간 표
          </NavLink>
          <NavLink to="/items/new" className={getCtaClass}>
            + 식품 등록
          </NavLink>
        </nav>
      </div>
    </header>
  );
}