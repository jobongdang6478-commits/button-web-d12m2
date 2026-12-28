import { Link, useParams } from 'react-router-dom';

export default function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const targetId = id ?? '';

  return (
    <section>
      <h1>식품 상세</h1>
      <p>현재 조회 중인 식품 ID: <strong>{targetId}</strong></p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
        <Link to={`/items/${targetId}/edit`} style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
          수정 화면으로 이동 →
        </Link>
        <Link to="/items" style={{ color: 'var(--color-text-muted)' }}>
          목록으로 돌아가기
        </Link>
      </div>
    </section>
  );
}