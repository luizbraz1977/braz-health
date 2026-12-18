begin;
create table public.health_vaults (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  rev uuid not null default gen_random_uuid(),
  payload text not null check (length(payload) between 40 and 1500000)
);
alter table public.health_vaults enable row level security;
revoke all on public.health_vaults from public, anon, authenticated;
grant select, insert, update(payload,rev), delete on public.health_vaults to authenticated;
create policy personal on public.health_vaults for all to authenticated
using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create function public.delete_my_braz_account() returns void language sql security definer set search_path='' as $$
delete from auth.users where id=auth.uid();
$$;
revoke all on function public.delete_my_braz_account() from public, anon;
grant execute on function public.delete_my_braz_account() to authenticated;
commit;
