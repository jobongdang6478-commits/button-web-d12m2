import { Link, useParams } from 'react-router-dom';

export default function ItemEditPage() {
  const { id } = useParams<{ id: string }>();
  const targetId = id ?? '';

  return (
    <section>
      <h1>식품 수정</h1>
      <p>수정 대상 식품 ID: <strong>{targetId}</strong></p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
        <Link to={`/items/${targetId}`} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          상세 화면으로 돌아가기
        </Link>
        <Link to="/items" style={{ color: 'var(--color-text-muted)' }}>
          목록으로 돌아가기
        </Link>
      </div>
    </section>
  );
}