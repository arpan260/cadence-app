create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category text not null,
  amount numeric(12, 2) not null check (amount > 0),
  billing_currency text not null default 'GBP' check (billing_currency in (
    'GBP', 'USD', 'EUR', 'INR', 'CAD', 'AUD', 'JPY', 'AED', 'SGD', 'NZD',
    'CHF', 'CNY', 'HKD', 'BRL', 'MXN', 'ZAR', 'SEK', 'NOK', 'DKK', 'KRW', 'SAR'
  )),
  billing_cycle text not null check (billing_cycle in ('Monthly', 'Yearly')),
  next_charge date not null,
  status text not null default 'Active' check (status in ('Active', 'Trial Ending', 'Paused')),
  remind_before boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists subscriptions_user_next_charge_idx
  on public.subscriptions (user_id, next_charge);

alter table public.subscriptions enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.subscriptions to authenticated;

drop policy if exists "Users can read their own subscriptions" on public.subscriptions;
create policy "Users can read their own subscriptions"
  on public.subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own subscriptions" on public.subscriptions;
create policy "Users can create their own subscriptions"
  on public.subscriptions for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own subscriptions" on public.subscriptions;
create policy "Users can update their own subscriptions"
  on public.subscriptions for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own subscriptions" on public.subscriptions;
create policy "Users can delete their own subscriptions"
  on public.subscriptions for delete to authenticated
  using ((select auth.uid()) = user_id);
