import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <section>
      <h1>냉장고 현황 요약</h1>
      <p>냉장·냉동 보관 품목과 오래된 식품을 한눈에 확인하는 홈 화면입니다.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
        <Link to="/items" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          장보기 전 목록 확인 →
        </Link>
        <Link to="/table" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          보관 기간 표 보기 →
        </Link>
        <Link to="/items/new" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          새 식품 등록하기 →
        </Link>
      </div>
    </section>
  );
}