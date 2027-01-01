-- শেয়ার গোনার জন্য: Supabase > SQL Editor এ একবার Run করুন
create table if not exists public.shares(
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key(post_id,user_id));
alter table public.shares enable row level security;
create policy share_add on public.shares for insert to authenticated with check(user_id=auth.uid());
create or replace function public.share_counts(ids bigint[]) returns table(id bigint,shares bigint)
language sql stable security definer set search_path='' as
$$ select post_id,count(*) from public.shares where post_id=any(ids) group by post_id $$;
