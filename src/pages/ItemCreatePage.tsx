import { Link } from 'react-router-dom';

export default function ItemCreatePage() {
  return (
    <section>
      <h1>식품 등록</h1>
      <p>새 식품을 냉장고에 등록하는 폼 화면입니다.</p>
      <p style={{ marginTop: '1rem' }}>
        <Link to="/items" style={{ color: 'var(--color-text-muted)' }}>
          목록으로 돌아가기
        </Link>
      </p>
    </section>
  );
}