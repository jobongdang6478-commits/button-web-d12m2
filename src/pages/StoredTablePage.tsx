import { Link } from 'react-router-dom';

export default function StoredTablePage() {
  return (
    <section>
      <h1>보관 기간 정리 표</h1>
      <p>냉장고에 들어간 날짜 기준으로 오래 보관한 식품을 확인하는 표 화면입니다.</p>
      <p style={{ marginTop: '1rem' }}>
        <Link to="/items/sample-1" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          샘플 상세 화면 이동 테스트 (/items/sample-1) →
        </Link>
      </p>
    </section>
  );
}