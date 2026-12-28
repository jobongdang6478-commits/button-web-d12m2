import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section>
      <h1>404 - 페이지를 찾을 수 없습니다</h1>
      <p>주소가 잘못 입력되었거나 존재하지 않는 페이지입니다.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
        <Link to="/" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          홈으로 돌아가기 →
        </Link>
        <Link to="/items" style={{ color: 'var(--color-text-muted)' }}>
          냉장고 목록 보기
        </Link>
      </div>
    </section>
  );
}