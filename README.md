# 디지털 냉장고 (Digital Fridge)

냉장·냉동 보관 중인 식품과 냉장고에 들어간 날짜(입고일)를 한눈에 관리하는 React + TypeScript + Supabase 기반 CRUD 웹 애플리케이션입니다. 장볼 때 중복 구매를 줄이고 오래 보관 중인 식품을 먼저 소비할 수 있도록 설계했습니다.

- **배포 주소**: 여기에_발급된_Vercel_URL_입력
- **저장소**: https://github.com/jobongdang6478-commits/button-web-d12m2

---

## 주요 기능

- **홈 현황 요약 (`/`)**: 전체·냉장·냉동 보관 개수와 가장 오래 보관 중인 식품 3건을 요약 표시합니다.
- **냉장고 목록 및 검색·필터·정렬 (`/items`)**: 식품명·메모 실시간 검색, 보관 구역(`냉장`/`냉동`)·카테고리 필터, 정렬(오래 보관한 순·최근 입고 순·이름 순), 필터 초기화를 지원합니다.
- **보관 기간 정리 표 (`/table`)**: 보관 구역별 탭(개수 포함)과 정렬 토글로 입고일 및 경과일을 표로 비교합니다.
- **식품 등록 (`/items/new`) & 수정 (`/items/:id/edit`)**: 공용 폼(`FridgeForm`)과 분리된 검증 로직(`fridgeValidation.ts`)으로 인라인 오류를 표시합니다.
  - 식품명: 필수, 50자 이하
  - 수량: 필수, 30자 이하
  - 입고일: 필수, 유효한 `YYYY-MM-DD` 형식 (경과일 실시간 미리보기 제공)
  - 메모: 선택, 200자 이하 (글자 수 카운터 제공)
- **식품 상세 및 삭제 (`/items/:id`)**: 상세 정보 조회, 수정 화면 이동, 확인 창(`window.confirm`)을 거친 삭제 기능을 제공합니다.
- **비동기·예외 상태 공통 처리**: 모든 조회·상세 화면에서 `Loading`, `ErrorState`, `EmptyState` 공통 컴포넌트와 404 페이지(`NotFoundPage`)를 일관되게 적용했습니다.

---

## 예외 처리 및 상태 분기

정상적인 메뉴 이동 외에 발생할 수 있는 3가지 예외 상황에서 빈 화면이나 서버 기본 에러 페이지로 이탈하지 않도록 상태 분기와 복구 동선을 설계했습니다.

| 예외 유형 | 테스트 경로 예시 | 내부 동작 흐름 | 렌더링 UI 및 복구 동작 |
| :--- | :--- | :--- | :--- |
| **API 요청 오류 (잘못된 ID 형식)** | `/items/invalid-id` | `/items/:id` 라우트에 매칭되지만 UUID 형식이 아닌 값으로 조회 요청 → Supabase 에러 반환 → `useFridgeItemDetail`의 `error` 상태 전환 | `ErrorState` 컴포넌트 표시 ("요청에 실패했습니다. 다시 시도하세요.") 및 `다시 시도`(`refetch`) 버튼 제공 |
| **조회 결과 없음 (없는 데이터)** | `/items/00000000-0000-0000-0000-000000000000` | 유효한 UUID 형식으로 요청했으나 일치하는 행이 없어 `maybeSingle()`이 `null` 반환 → 에러가 아닌 `item === null` 분기 처리 | `EmptyState` 컴포넌트 표시 ("해당 식품을 찾을 수 없습니다.") 및 `목록으로 돌아가기` 버튼 제공 |
| **존재하지 않는 경로 (404)** | `/wrong-page` | 배포 환경에서 `vercel.json` 리라이트가 요청을 `/index.html`로 전달 → React Router의 `path="*"` 와일드카드 매칭 | 상단 `Navbar`를 유지한 `NotFoundPage` 표시 및 홈(`/`)·목록(`/items`) 복귀 링크 제공 |

> **참고**: 목록·홈·표 화면에서는 위 예외 외에도 **데이터 로딩 중(`Loading`)**, **저장된 식품 0건(`EmptyState` + 첫 식품 등록 유도)**, **검색·필터 결과 0건(`EmptyState` + 필터 초기화 유도)** 상태를 구분해 안내합니다.

---

## 기술 스택 및 아키텍처

- **Frontend**: React, TypeScript, Vite, React Router, CSS Modules
- **Backend / DB**: Supabase (`@supabase/supabase-js`)
- **Deploy**: Vercel (`vercel.json` SPA 리라이트 설정)

### 데이터 흐름 (4계층 분리)

```text
.env.local -> supabaseClient.ts (환경변수·클라이언트 초기화)
           -> fridgeApi.ts (Supabase CRUD 요청)
           -> useFridgeItems / useFridgeItemDetail (로딩·에러·데이터 상태 훅)
           -> Pages & Components (UI 렌더링)
```

---

## 폴더 구조

```text
src/
├── components/
│   ├── common/          # 재사용 UI 8종 (Badge, Button, Card, EmptyState, ErrorState, Input, Loading, Select)
│   ├── fridge/          # 도메인 컴포넌트 (FridgeCard, FridgeForm)
│   └── layout/          # 공통 레이아웃 및 네비게이션 (Layout, Navbar)
├── hooks/               # useFridgeItems, useFridgeItemDetail
├── lib/                 # supabaseClient, fridgeApi, dateUtils, fridgeValidation
├── pages/               # Home, FridgeList, StoredTable, ItemDetail, ItemCreate, ItemEdit, NotFound
├── styles/              # variables.css, global.css
├── types/               # fridge.ts
├── App.tsx              # 7개 경로 SPA 라우팅
└── main.tsx
```

---

## 라우트 구성

| 경로 | 페이지 | 설명 |
| :--- | :--- | :--- |
| `/` | `HomePage` | 보관 현황 통계 및 오래 보관 중인 식품 요약 |
| `/items` | `FridgeListPage` | 전체 목록, 검색, 필터, 정렬 |
| `/table` | `StoredTablePage` | 입고일·경과일 정리 표 |
| `/items/new` | `ItemCreatePage` | 새 식품 등록 |
| `/items/:id` | `ItemDetailPage` | 식품 상세 조회 및 삭제 |
| `/items/:id/edit` | `ItemEditPage` | 식품 정보 수정 |
| `*` | `NotFoundPage` | 잘못된 주소 안내(404) |

---

## 로컬 실행 방법

### 1. 저장소 클론 및 패키지 설치

```bash
git clone [https://github.com/jobongdang6478-commits/button-web-d12m2.git](https://github.com/jobongdang6478-commits/button-web-d12m2.git)
cd button-web-d12m2
npm install
```

### 2. Supabase 테이블 생성

Supabase SQL Editor에서 아래 SQL을 실행합니다.

```sql
create table if not exists public.fridge_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  storage text not null check (storage in ('냉장', '냉동')),
  quantity text not null,
  purchased_at date not null,
  memo text,
  user_id uuid,
  created_at timestamptz not null default now()
);

-- 현재 1차 MVP는 로그인 없이 테스트 가능하도록 RLS를 비활성화했습니다.
alter table public.fridge_items disable row level security;
```

### 3. 환경 변수 설정

프로젝트 루트에 `.env.local` 파일을 만들고 Supabase 프로젝트의 값을 입력합니다. (`.env.example` 참고)

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. 개발 서버 실행 및 빌드

```bash
npm run dev
npm run build
```

---

## 현재 한계 및 향후 개선 계획

- **인증 및 권한(RLS)**: 현재 1차 MVP 버전은 별도 로그인 없이 동작하며 테이블의 RLS가 비활성화되어 있습니다. 추후 Supabase Auth 로그인과 `user_id` 기반 RLS 정책을 연동해 사용자별 냉장고 데이터를 분리할 예정입니다.
- **UI·UX 보강**: `window.confirm` 기반 삭제 확인을 커스텀 모달로 교체하고, 소비기한 알림 및 품목별 사진 첨부 기능을 검토할 수 있습니다.