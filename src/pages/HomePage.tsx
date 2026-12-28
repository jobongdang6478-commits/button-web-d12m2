import { useState } from 'react';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Input from '../components/common/Input';
import Loading from '../components/common/Loading';
import Select from '../components/common/Select';
import {
  formatDateDisplay,
  formatElapsedLabel,
  getTodayString,
} from '../lib/dateUtils';
import { STORAGE_LOCATIONS } from '../types/fridge';
import type { StorageLocation } from '../types/fridge';

const STORAGE_OPTIONS = STORAGE_LOCATIONS.map((loc) => ({
  value: loc,
  label: loc,
}));

export default function HomePage() {
  const [sampleName, setSampleName] = useState('대파');
  const [sampleStorage, setSampleStorage] = useState<StorageLocation>('냉장');
  const [sampleDate, setSampleDate] = useState(getTodayString());

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.4rem' }}>Step 3 공통 UI 미리보기</h1>
        <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
          입력값을 바꾸면 아래 카드와 경과일 문구가 즉시 갱신되는지 확인해 보세요.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        <Input
          label="식품명"
          value={sampleName}
          onChange={(e) => setSampleName(e.target.value)}
          placeholder="예: 대파, 두부"
        />
        <Select
          label="보관 구역"
          value={sampleStorage}
          options={STORAGE_OPTIONS}
          onChange={(e) => setSampleStorage(e.target.value as StorageLocation)}
        />
        <Input
          label="입고일"
          type="date"
          value={sampleDate}
          onChange={(e) => setSampleDate(e.target.value)}
        />
      </div>

      <Card
        title={sampleName.trim() || '(식품명 미입력)'}
        badge={
          <>
            <Badge variant={sampleStorage === '냉장' ? 'fridge' : 'freezer'}>
              {sampleStorage}
            </Badge>
            <Badge variant="category">채소·과일</Badge>
          </>
        }
        footer={
          <>
            <span>입고일: {formatDateDisplay(sampleDate)}</span>
            <Badge variant="days">
              {formatElapsedLabel(sampleDate, sampleStorage)}
            </Badge>
          </>
        }
      >
        수량: 1단 (미리보기)
      </Card>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <Button variant="primary">Primary 버튼</Button>
        <Button variant="secondary">Secondary 버튼</Button>
        <Button variant="danger">Danger 버튼</Button>
        <Button variant="ghost">Ghost 버튼</Button>
        <Button variant="primary" isLoading>
          저장
        </Button>
      </div>

      <Loading message="목록을 불러오는 중입니다..." />
      <EmptyState
        description="첫 식품을 등록해 냉장고를 관리해 보세요."
        actionLabel="테스트 버튼"
        onAction={() => setSampleDate(getTodayString())}
      />
      <ErrorState
        onRetry={() => alert('재시도 버튼 클릭 확인')}
      />
    </section>
  );
}