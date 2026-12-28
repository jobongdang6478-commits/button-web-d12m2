import { Link } from 'react-router-dom';

export default function FridgeListPage() {
  return (
    <section>
      <h1>냉장고 목록</h1>
      <p>검색과 냉장/냉동 필터로 중복 구매를 막는 목록 화면입니다.</p>
      <p style={{ marginTop: '1rem' }}>
        <Link to="/items/sample-1" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          샘플 상세 화면 이동 테스트 (/items/sample-1) →
        </Link>
      </p>
    </section>
  );
}