alter table public.subscriptions
  add column if not exists billing_currency text not null default 'GBP';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'subscriptions_billing_currency_check'
      and conrelid = 'public.subscriptions'::regclass
  ) then
    alter table public.subscriptions
      add constraint subscriptions_billing_currency_check
      check (billing_currency in (
        'GBP', 'USD', 'EUR', 'INR', 'CAD', 'AUD', 'JPY', 'AED', 'SGD', 'NZD',
        'CHF', 'CNY', 'HKD', 'BRL', 'MXN', 'ZAR', 'SEK', 'NOK', 'DKK', 'KRW', 'SAR'
      ));
  end if;
end $$;
