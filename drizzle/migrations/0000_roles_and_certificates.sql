create type public.app_role as enum ('admin', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create or replace function public.grant_first_admin()
returns trigger language plpgsql security definer set search_path = public
as $$ begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_first_admin after insert on auth.users
for each row execute function public.grant_first_admin();

create table public.certificates (
  ref text primary key,
  holder text not null,
  object text not null,
  issued date not null default current_date,
  status text not null default 'valide' check (status in ('valide','révoqué')),
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.certificates to authenticated;
grant all on public.certificates to service_role;
alter table public.certificates enable row level security;
create policy "admins read" on public.certificates for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admins insert" on public.certificates for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "admins update" on public.certificates for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admins delete" on public.certificates for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create or replace function public.verify_certificate(_ref text)
returns table (ref text, holder text, object text, issued date, status text)
language sql stable security definer set search_path = public
as $$ select ref, holder, object, issued, status from public.certificates where ref = upper(trim(_ref)) limit 1 $$;
grant execute on function public.verify_certificate(text) to anon, authenticated;

insert into public.certificates (ref, holder, object, issued, status) values
('ICOM-CM-2026-00128','Musée National du Cameroun','Masque royal à cimier d''oiseau','2026-03-14','valide'),
('ICOM-CM-2025-00764','Collection privée — Douala','Statuette Sao en terre cuite','2025-10-02','valide'),
('ICOM-CM-2024-00311','Galerie internationale','Trône perlé (copie déclarée)','2024-06-09','révoqué');