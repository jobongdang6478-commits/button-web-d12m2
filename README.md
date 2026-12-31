# 디지털 냉장고 (Digital Fridge)

냉장·냉동실에 어떤 식품이 얼마나 들어 있는지, 언제 넣어 두었는지 한눈에 확인하는 웹 애플리케이션입니다.  
마트에서 **"집에 대파가 남아 있었나?"** 고민할 때 바로 찾아보고, 냉동실 구석의 **닭가슴살**처럼 오래 보관 중인 식품을 먼저 꺼내 먹을 수 있도록 만들었습니다.

- **배포 URL**: https://button-web-d12m2.vercel.app 
- **GitHub 저장소**: https://github.com/jobongdang6478-commits/button-web-d12m2
- **기술 스택**: React · TypeScript · Vite · React Router · CSS Modules · Supabase · Vercel

---

## 1. 한눈에 보는 주요 기능

| 기능 | 경로 | 디지털 냉장고에서의 쓰임 |
| :--- | :--- | :--- |
| **홈 현황 요약** | `/` | 전체·냉장·냉동 개수와 가장 오래 보관 중인 식품 3건을 첫 화면에서 바로 확인합니다. |
| **냉장고 목록 · 검색 · 필터** | `/items` | 식품명·메모 검색, 보관 구역(`냉장`/`냉동`)·카테고리 필터, 3가지 정렬로 장볼 때 중복 구매를 막습니다. |
| **보관 기간 정리 표** | `/table` | 모든 식품의 입고일과 경과일을 표로 비교하고, 구역별 탭으로 오래된 품목을 추려냅니다. |
| **식품 등록** | `/items/new` | 새 식품을 입력하면 필수값·글자 수·날짜 형식을 확인한 뒤 원격 DB에 저장합니다. |
| **식품 상세 · 삭제** | `/items/:id` | 보관 구역, 수량, 입고일, 메모를 자세히 보고, 다 먹은 식품은 확인 창을 거쳐 삭제합니다. |
| **식품 정보 수정** | `/items/:id/edit` | 남은 수량을 `1봉 → 반 봉`으로 바꾸거나 `냉장 → 냉동`으로 옮겼을 때 정보를 갱신합니다. |
| **없는 경로 안내 (404)** | `*` | 잘못된 주소로 들어와도 깨진 화면 대신 상단 메뉴를 유지한 안내 화면을 보여줍니다. |

---

## 2. 페이지 이동과 배포 환경 구성

React Router의 중첩 라우팅(`<Route element={<Layout />}>`)으로 7개 경로를 연결했습니다. 상단 네비게이션(`Navbar`)은 그대로 둔 채 본문(`<Outlet />`)만 교체되어 앱처럼 부드럽게 이동합니다.

- **새로고침 404 방지 (`vercel.json`)**: SPA는 실제 HTML 파일이 `index.html` 하나뿐입니다. 사용자가 `/items`나 `/table` 화면에서 바로 새로고침해도 서버가 404를 내지 않도록 `/(.*) -> /index.html` 리라이트를 설정했습니다.
- **뒤로 가기 흐름 정리**: 식품을 등록·수정·삭제한 뒤에는 `navigate(..., { replace: true })`로 이동합니다. 방금 제출한 빈 폼이나 이미 지워진 식품 상세 페이지로 뒤로 가기 되는 불편을 막아 줍니다.

---

## 3. 폴더 구조와 컴포넌트 분리 기준

### 왜 이렇게 폴더를 나누었나요?

기능이 늘어날수록 "화면 코드"와 "DB 통신 코드", "날짜 계산 코드"가 한 파일에 섞이면 고치기 어려워집니다. 역할이 다른 코드를 4개 층으로 나누어, 한 부분을 수정해도 다른 층에 영향이 적도록 설계했습니다.

```text
.env.local -> supabaseClient.ts (환경변수 확인 및 연결)
           -> fridgeApi.ts      (Supabase에 목록·상세·등록·수정·삭제 요청)
           -> hooks/            (로딩·에러·데이터 상태 관리)
           -> pages/ & components/ (화면 구성과 사용자 클릭·입력 처리)
```

```text
src/
├── components/
│   ├── common/      # 공통 UI 8종 (Badge, Button, Card, EmptyState, ErrorState, Input, Loading, Select)
│   ├── fridge/      # 냉장고 전용 컴포넌트 2종 (FridgeCard, FridgeForm)
│   └── layout/      # 공통 틀 2종 (Layout, Navbar)
├── hooks/           # 원격 데이터 커스텀 훅 (useFridgeItems, useFridgeItemDetail)
├── lib/             # 순수 로직 및 API (supabaseClient, fridgeApi, dateUtils, fridgeValidation)
├── pages/           # 주소와 1:1로 연결되는 7개 페이지
├── styles/          # 공통 색상·간격 변수(variables.css) 및 기본 스타일(global.css)
└── types/           # 식품·카테고리·보관 구역 TypeScript 타입(fridge.ts)
```

### 재사용 컴포넌트 12종을 나눈 기준

어디서나 쓸 수 있는 부품과 냉장고 서비스에 특화된 부품을 구분해, 중복 코드를 줄이면서도 변경에 유연하게 만들었습니다. 스타일은 모두 CSS Modules(`*.module.css`)로 분리해 클래스 이름 충돌을 막았습니다.

- **공통 UI 8종 (`components/common/`)**: 냉장고라는 주제와 무관하게 다른 프로젝트에도 바로 가져다 쓸 수 있는 기본 부품입니다.
  - **입력·버튼 (`Button`, `Input`, `Select`)**: `variant`, `isLoading`, `error` 같은 prop으로 모양과 오류 상태를 바꿉니다. `useId()`로 라벨과 입력칸을 자동 연결해 접근성도 챙겼습니다.
  - **정보 표시 (`Card`, `Badge`)**: `Card`는 `onClick`을 넘기면 클릭·키보드(`Enter`/`Space`) 이동 카드로, 넘기지 않으면 읽기 전용 박스로 동작합니다. `Badge`는 냉장(파랑)·냉동(하늘)·경과일(주황) 색상을 일관되게 통일합니다.
  - **비동기 상태 (`Loading`, `ErrorState`, `EmptyState`)**: 홈·목록·표·상세·수정 화면마다 로딩이나 에러 UI를 따로 만들지 않고, 이 3가지 컴포넌트로 모든 화면의 안내 방식을 통일했습니다.
- **도메인 컴포넌트 2종 (`components/fridge/`)**: 식품 데이터(`FridgeItem`)의 구조를 알고 있어야 그릴 수 있는 부품입니다.
  - `FridgeCard`: 홈 화면의 "오래 보관 중인 식품"과 목록 화면의 카드가 같은 디자인과 경과일 표시를 공유합니다.
  - `FridgeForm`: 등록(`/items/new`)과 수정(`/items/:id/edit`)은 입력 칸이 완전히 같습니다. 빈 기본값으로 열면 등록 폼, 기존 데이터를 `initialValues`로 채워 열면 수정 폼이 되도록 하나로 합쳤습니다.

---

## 4. 상태, 커스텀 훅, 렌더링이 이어지는 원리

### 커스텀 훅으로 데이터 흐름을 분리한 이유

"냉장고 전체 식품 불러오기"는 홈(`/`), 목록(`/items`), 보관 기간 표(`/table`) 세 화면에서 똑같이 필요합니다.  
만약 세 페이지에 `useState` 3개(`items`, `loading`, `error`)와 `try/catch` 요청 코드를 각각 적었다면, 에러 문구나 정렬 규칙 하나를 바꿀 때도 세 파일을 모두 고쳐야 합니다.

- `useFridgeItems.ts`: 전체 목록 조회와 `refetch`(다시 시도)를 한 곳에 모았습니다.
- `useFridgeItemDetail.ts`: 상세 화면과 수정 화면에서 공통으로 쓰는 단건 조회를 담당합니다.

### `state`는 어디에 두고 `props`는 어떻게 흐르나요?

- **`state`(바뀌는 값)**는 그 값을 직접 바꾸거나 공유해야 하는 가장 가까운 부모가 관리합니다.
  - 원격 데이터(`items`, `item`, `loading`, `error`) → 커스텀 훅 내부
  - 검색어·필터·정렬(`searchQuery`, `storageFilter`, `categoryFilter`, `sortBy`) → `FridgeListPage`, `StoredTablePage`
  - 폼 입력값과 오류(`values`, `errors`) → `FridgeForm`
  - 저장·삭제 중 여부(`isSubmitting`, `isDeleting`) → 실제 API를 호출하는 `ItemCreatePage`, `ItemEditPage`, `ItemDetailPage`
- **`props`(전달받는 값)**는 항상 부모에서 자식으로 내려가고, 자식의 클릭·입력은 부모가 내려준 함수(`onChange`, `onSelect`, `onSubmit`)를 통해 다시 올라갑니다.
  - 예: `FridgeListPage`가 `items`에서 필터링한 식품 하나를 `FridgeCard`에 `item` prop으로 내려주고, 사용자가 카드를 누르면 `onSelect(item.id)` 콜백이 실행되어 상세 페이지로 이동합니다.

### `useEffect`는 언제 실행되나요?

두 커스텀 훅의 의존성 배열 차이는 **화면의 성격**에서 나옵니다.

- **전체 목록 (`src/hooks/useFridgeItems.ts`)**: `useCallback(..., [])`으로 고정한 `fetchItems`를 `useEffect(..., [fetchItems])`에 넣어, 페이지가 처음 열릴 때 **딱 한 번** 냉장고 전체 데이터를 불러옵니다.
- **단건 상세 (`src/hooks/useFridgeItemDetail.ts`)**: `fetchItem`이 URL의 `id`에 의존하도록 `useCallback(..., [id])`로 감쌌습니다. 덕분에 사용자가 **대파 상세**(`/items/uuid-1`)를 보다가 주소가 **두부 상세**(`/items/uuid-2`)로 바뀌어도 `useEffect`가 자동으로 다시 실행되어 새 식품 정보를 가져옵니다.

### 상태가 바뀔 때 화면이 달라지는 4가지 지점

1. **목록 검색·필터 (`src/pages/FridgeListPage.tsx`)**: 검색창에 `"찌개"`를 입력해 `searchQuery`가 바뀌면 `useMemo`가 원본 `items`를 건드리지 않고 일치하는 카드만 추려냅니다. 카드 목록, 검색 건수, `필터·정렬 초기화` 버튼이 동시에 바뀝니다.
2. **폼 실시간 피드백 (`src/components/fridge/FridgeForm.tsx`)**: 비어 있던 식품명 칸에 한 글자라도 입력하면 `updateField`가 `values.name`을 갱신하면서 `errors.name`을 즉시 지워 빨간 경고 문구를 없앱니다. 입고일을 바꾸면 아래에 `"냉장실에 들어간 지 5일"` 같은 미리보기가 바로 계산되고, 메모가 200자를 넘으면 글자 수 카운터가 빨간색으로 바뀝니다.
3. **제출·삭제 중 중복 클릭 방지 (`ItemCreatePage.tsx`, `ItemEditPage.tsx`, `ItemDetailPage.tsx`)**: 저장이나 삭제를 누르면 `isSubmitting` 또는 `isDeleting`이 `true`가 됩니다. 이 값이 `Button`의 `isLoading` prop으로 전달되어 버튼 글자가 `처리 중...`으로 바뀌고 입력칸이 비활성화됩니다.
4. **보관 기간 표 탭·정렬 (`src/pages/StoredTablePage.tsx`)**: `냉동 (1)` 탭을 누르거나 정렬 버튼을 토글해 `storageFilter`·`sortOrder`가 바뀌면, 활성 탭 색상(`aria-pressed`)과 표의 행 순서가 즉시 바뀝니다.

### 기능 하나가 완성되는 전체 흐름 (예: 마트에서 사 온 '시금치 1봉' 등록하기)

```text
1. 라우팅    : 상단 '+ 식품 등록' 클릭 → App.tsx가 '/items/new'를 ItemCreatePage에 연결
2. 컴포넌트  : ItemCreatePage가 공용 FridgeForm을 렌더링 (입고일 기본값은 오늘 날짜)
3. 상태·검증 : 사용자가 '시금치', '1봉' 입력 → FridgeForm의 values 상태 갱신
               → '등록하기' 클릭 시 validateFridgeItem() 실행
               (필수값이 비어 있으면 errors 상태가 채워져 빨간 안내 문구를 띄우고 전송 중단)
4. 이벤트·API: 검증 통과 → ItemCreatePage.handleCreate 실행 → isSubmitting=true
               → createFridgeItem()이 Supabase에 INSERT 요청
5. 렌더링    : 저장 완료 응답 → navigate('/items/새UUID', { replace: true })
               → ItemDetailPage가 열리며 useFridgeItemDetail이 방금 저장된 시금치 정보를 표시
```

---

## 5. 비동기 상태와 예외 처리

네트워크 요청은 언제든 느려지거나 실패할 수 있습니다. 커스텀 훅 안에서 `setLoading(true)` → `setError(null)` → `try/catch` → `finally { setLoading(false) }` 순서로 상태를 관리하고, 각 페이지는 **로딩 → 에러 → 빈 상태 → 정상 화면** 순으로 분기합니다.

특히 정상 메뉴만 눌러서는 만나기 어려운 **3가지 예외 상황**에서도 사용자가 막히지 않도록 테스트 경로와 복구 버튼을 마련했습니다.

| 예외 상황 | 확인해 볼 수 있는 경로 | 내부에서 일어나는 일 | 화면에 보이는 결과 |
| :--- | :--- | :--- | :--- |
| **API 요청 실패** (잘못된 ID 형식) | `/items/invalid-id` | UUID가 아닌 문자열로 DB를 조회해 Supabase가 에러 반환 → `error` 상태 전환 | `ErrorState` 표시 + **`다시 시도`**(`refetch`) 버튼 |
| **없는 식품 조회** (유효한 UUID, 결과 0건) | `/items/00000000-0000-0000-0000-000000000000` | `maybeSingle()`이 에러 대신 `null` 반환 → `item === null` 분기 진입 | `EmptyState` 표시("해당 식품을 찾을 수 없습니다.") + **`목록으로 돌아가기`** 버튼 |
| **존재하지 않는 주소** (404) | `/wrong-page` | `vercel.json`이 요청을 `index.html`로 넘김 → React Router `path="*"` 매칭 | 상단 메뉴가 유지된 `NotFoundPage` + **홈·목록 복귀 링크** |
| **데이터 없음 vs 검색 결과 없음** | `/items` | `items.length === 0`과 `filteredItems.length === 0`을 따로 분기 | 냉장고가 비었으면 **`+ 식품 등록하기`**, 검색 결과만 없으면 **`필터 초기화`** 버튼 |

### 폼 입력 검증 규칙 (`src/lib/fridgeValidation.ts`)
브라우저마다 다르게 뜨는 기본 말풍선 대신 `<form noValidate>`로 직접 검증해 일관된 인라인 오류 메시지를 보여줍니다.
- **식품명**: 필수, 공백 제외 50자 이하
- **수량**: 필수, 공백 제외 30자 이하 (예: `1단`, `200g`, `5팩`)
- **입고일**: 필수, `YYYY-MM-DD` 형식 및 실제 달력에 존재하는 날짜인지 검증
- **메모**: 선택, 200자 이하

---

## 6. Supabase를 선택한 이유와 연동 트러블슈팅

### 왜 Supabase를 선택했나요?
- **냉장고 데이터와 잘 맞는 관계형 구조**: 식품명, 카테고리, 보관 구역(`냉장`/`냉동` 제약), 입고일(`date`)처럼 컬럼 구조가 뚜렷하고 **"오래된 입고일 순 정렬"**이 핵심이라 PostgreSQL 기반인 Supabase가 직관적이었습니다.
- **간결한 연동과 확장성**: 별도 백엔드 서버 없이 `@supabase/supabase-js`로 CRUD를 빠르게 붙일 수 있고, 다음 단계에서 로그인(Auth)과 사용자별 권한(RLS)을 SQL 정책으로 자연스럽게 확장할 수 있습니다.

### 연동하면서 겪은 어려움과 해결 방법

1. **RLS 기본 설정으로 인한 데이터 조회·저장 차단**
   - *상황*: 테이블을 만들 때 RLS(행 수준 보안)가 켜져 있으면, 로그인이나 허용 정책이 없을 때 앱에서 조회·저장이 막힙니다.
   - *해결*: 로그인 없이 핵심 CRUD를 검증하는 1차 버전에서는 `disable row level security`로 열어 두어 안정적으로 동작하게 했고, 추후 로그인 기능을 붙일 때 테이블을 다시 뜯지 않도록 `user_id uuid` 컬럼을 미리 설계해 두었습니다.
2. **'데이터 없음'과 '요청 에러'가 섞이는 문제**
   - *상황*: 단건 조회에서 `.single()`을 쓰면 삭제된 식품이나 없는 ID를 조회했을 때도 에러로 처리되어 `EmptyState`와 `ErrorState`를 구분하기 어려웠습니다.
   - *해결*: `getFridgeItemById`에 `.maybeSingle()`을 적용해, 없는 데이터는 `null`(`EmptyState`)로, 잘못된 ID 형식이나 네트워크 오류는 예외(`ErrorState`)로 깔끔하게 분리했습니다.
3. **로컬·배포 환경 변수 관리와 키 유출 방지**
   - *상황*: API 키가 GitHub에 올라가면 보안 문제가 생기고, 반대로 Vercel에 환경 변수를 빠뜨리면 배포 사이트가 하얗게 멈춥니다.
   - *해결*: `.gitignore`로 `.env.local`을 차단하고 `.env.example` 양식만 저장소에 올렸습니다. 또한 `supabaseClient.ts`에 환경 변수 누락 안내 에러를 두고, Vercel 프로젝트 설정에 동일한 키 2종을 등록했습니다.
4. **기기에 따라 보관 일수가 하루씩 어긋나는 문제**
   - *상황*: DB의 `YYYY-MM-DD` 날짜를 일반 `new Date()`로 변환하면 UTC와 한국 시간(KST) 차이 때문에 경과일이 하루 어긋날 수 있습니다.
   - *해결*: `src/lib/dateUtils.ts`에서 연·월·일을 직접 쪼개 `Date.UTC` 기준으로 일수 차이만 계산하도록 고정했습니다.

---

## 7. 로컬 실행 방법

### 1) 저장소 클론 및 패키지 설치
```bash
git clone [https://github.com/jobongdang6478-commits/button-web-d12m2.git](https://github.com/jobongdang6478-commits/button-web-d12m2.git)
cd button-web-d12m2
npm install
```

### 2) Supabase 테이블 생성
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

-- 1차 MVP는 로그인 없이 CRUD 테스트가 가능하도록 RLS를 비활성화했습니다.
alter table public.fridge_items disable row level security;
```

### 3) 환경 변수 설정
프로젝트 루트에 `.env.local` 파일을 만들고 본인의 Supabase 주소와 공개 키를 입력합니다. (`.env.example` 참고)
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4) 개발 서버 실행 및 빌드
```bash
npm run dev
npm run build
```

---

## 8. 현재 한계와 다음 개선 계획

- **사용자 인증 및 권한 분리**: 현재는 로그인 없이 하나의 냉장고 데이터를 함께 사용하는 MVP 단계입니다. 다음 단계에서 Supabase Auth와 `user_id` 기반 RLS 정책을 연결해 내 냉장고만 안전하게 관리할 수 있도록 확장할 예정입니다.
- **사용성 다듬기**: 브라우저 기본 `window.confirm` 삭제 확인 창을 디자인이 통일된 커스텀 모달로 바꾸고, 소비기한 임박 알림과 식품 사진 첨부 기능을 검토하고 있습니다.

---

## 9. 화면 미리보기

> 배포된 사이트(Vercel)에서 각 기능을 직접 실행한 화면입니다. (`docs/images/` 폴더에 소문자 `.png` 파일명으로 저장해 연결합니다.)

### 1) 홈 현황 요약 (`/`)
![홈 현황 요약 화면](./images/01-home.png)

### 2) 냉장고 목록 · 검색 · 필터 · 정렬 (`/items`)
![냉장고 목록 및 검색 필터 화면](./images/02-list-filter.png)

### 3) 보관 기간 정리 표 (`/table`)
![보관 기간 정리 표 화면](./images/03-stored-table.png)

### 4) 식품 등록 및 유효성 검증 (`/items/new`)
![식품 등록 및 유효성 검증 화면](./images/04-create-validation.png)

### 5) 식품 상세 조회 및 삭제 (`/items/:id`)
![식품 상세 조회 및 삭제 화면](./images/05-detail-delete.png)

### 6) 식품 정보 수정 (`/items/:id/edit`)
![식품 수정 화면](./images/06-edit.png)

### 7) 예외 상태 및 404 안내 (`/items/invalid-id`)
![예외 상태 및 404 화면](./images/07-error-notfound.png)


### 8) 예외 상태 및 404 안내 (/wrong-page`)
![예외 상태 및 404 화면](./images/08-wrong-page.png)
