-- 아가작명 DB 스키마

-- 작명 요청
create table if not exists naming_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  baby_gender text not null check (baby_gender in ('male', 'female')),
  birth_date date not null,
  birth_time time,
  last_name text not null,
  parent_names text,
  special_requests text,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'completed', 'failed')),
  paid_at timestamptz,
  amount integer,
  created_at timestamptz default now()
);

-- 작명 결과
create table if not exists naming_results (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references naming_requests(id) on delete cascade,
  names jsonb not null default '[]',
  summary text,
  created_at timestamptz default now()
);

-- 결제
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references naming_requests(id) on delete cascade,
  toss_payment_key text unique,
  amount integer not null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'cancelled', 'failed')),
  created_at timestamptz default now()
);

-- RLS 활성화
alter table naming_requests enable row level security;
alter table naming_results enable row level security;
alter table payments enable row level security;

-- RLS 정책: 본인 데이터만 접근
create policy "users can view own requests"
  on naming_requests for select
  using (auth.uid() = user_id);

create policy "users can insert own requests"
  on naming_requests for insert
  with check (auth.uid() = user_id);

create policy "users can view own results"
  on naming_results for select
  using (
    exists (
      select 1 from naming_requests
      where naming_requests.id = naming_results.request_id
      and naming_requests.user_id = auth.uid()
    )
  );

-- 비회원도 결제 후 조회 가능 (request_id로)
create policy "service role full access"
  on naming_requests for all
  using (auth.role() = 'service_role');

create policy "service role full access results"
  on naming_results for all
  using (auth.role() = 'service_role');

create policy "service role full access payments"
  on payments for all
  using (auth.role() = 'service_role');
