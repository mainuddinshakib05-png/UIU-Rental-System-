-- ============================================================================
-- UIU Rent — Supabase backend schema
-- Run order:
--   1. Create a free Supabase project.
--   2. Open SQL Editor, paste this whole file, Run. It is idempotent
--      (safe to run again; seed listings are inserted only once by title).
--   3. Authentication > URL Configuration: set Site URL to the GitHub Pages
--      URL and add it as a Redirect URL (for password-reset emails).
--   4. Copy Project URL + anon/publishable key into SUPABASE_URL and
--      SUPABASE_ANON_KEY at the top of app.js. NEVER use the
--      service-role/secret key in frontend code.
--   5. Register your own account in the app, then make yourself admin:
--        update public.profiles set role='admin', verification_status='verified'
--        where id = (select id from auth.users where email='YOUR_EMAIL');
--   6. Verify other users by setting profiles.verification_status='verified'.
--   7. Optional: claim the seeded listings for your owner/admin account:
--        update public.properties set owner_id=(select id from auth.users where email='YOUR_EMAIL')
--        where owner_id is null;
-- Payments: real bKash/Nagad collection needs a merchant account/business
-- integration. The payments table only records simulated/pending payments.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student','landlord','admin')),
  name text not null default '',
  phone text,
  student_id text,
  ownership_info text,
  area text,
  bio text,
  avatar_url text,
  show_phone boolean not null default false,
  show_email boolean not null default true,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ---------- properties ----------
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  owner_name text,
  owner_verified boolean not null default false,
  title text not null,
  description text,
  rent integer not null check (rent > 0),
  deposit integer not null default 0,
  extra text,
  type text not null default 'Single room',
  area text not null,
  address text,
  lat double precision,
  lng double precision,
  beds integer not null default 1,
  baths integer not null default 1,
  facilities jsonb not null default '[]'::jsonb,
  rules jsonb not null default '[]'::jsonb,
  photos text[] not null default '{}',
  contact text,
  available_from date,
  featured boolean not null default false,
  status text not null default 'pending'
    check (status in ('pending','published','paused','rented','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists properties_status_idx on public.properties(status);
create index if not exists properties_owner_idx on public.properties(owner_id);
create index if not exists properties_area_idx on public.properties(area);

-- ---------- rental posts (student posts, team verifies) ----------
create table if not exists public.rental_posts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  student_name text,
  title text not null,
  description text,
  rent integer not null check (rent > 0),
  location text,
  area text,
  type text,
  lat double precision,
  lng double precision,
  distance_km numeric,
  facilities jsonb not null default '[]'::jsonb,
  photos text[] not null default '{}',
  verification_photo text, -- storage path in private verification-docs bucket
  status text not null default 'pending' check (status in ('pending','accepted','rejected')),
  reject_reason text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- applications ----------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  owner_id uuid references public.profiles(id) on delete set null,
  student_name text,
  student_id_text text,
  department text,
  phone text,
  move_in_date date,
  message text,
  status text not null default 'pending'
    check (status in ('pending','under_review','approved','rejected','cancelled')),
  reject_reason text,
  confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, property_id)
);
create index if not exists applications_owner_idx on public.applications(owner_id);
create index if not exists applications_student_idx on public.applications(student_id);

-- ---------- saved ----------
create table if not exists public.saved (
  student_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (student_id, property_id)
);

-- ---------- conversations + messages ----------
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  landlord_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  context text,
  created_at timestamptz not null default now(),
  unique (student_id, landlord_id, property_id)
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_idx on public.messages(conversation_id, created_at);

-- ---------- notifications ----------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications(user_id, created_at desc);

-- ---------- wanted / roommates / community ----------
create table if not exists public.wanted_posts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  budget text,
  area text,
  type text,
  move_in text,
  roommates_needed integer not null default 0,
  preferences text,
  status text not null default 'open' check (status in ('open','paused','closed')),
  created_at timestamptz not null default now()
);
create table if not exists public.roommate_profiles (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null unique references public.profiles(id) on delete cascade,
  budget text, area text, type text, move_in text,
  roommates_needed integer not null default 1,
  study_routine text, cleanliness text, smoking text, about text,
  created_at timestamptz not null default now()
);
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'General discussion',
  body text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.community_likes (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (post_id, user_id)
);
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target text not null,
  reason text,
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);

-- ---------- payments (simulated/pending only until merchant integration) ----------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null,
  amount integer not null check (amount > 0),
  month text,
  method text,
  reference text,
  status text not null default 'simulated' check (status in ('simulated','pending','paid','failed','refunded')),
  created_at timestamptz not null default now()
);

-- ---------- maintenance ----------
create table if not exists public.maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null,
  issue text not null,
  category text,
  priority text not null default 'Normal',
  description text,
  photo text,
  status text not null default 'pending' check (status in ('pending','in_progress','resolved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.rental_posts enable row level security;
alter table public.applications enable row level security;
alter table public.saved enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.wanted_posts enable row level security;
alter table public.roommate_profiles enable row level security;
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.community_likes enable row level security;
alter table public.reports enable row level security;
alter table public.payments enable row level security;
alter table public.maintenance_requests enable row level security;

-- profiles: public read of basic profile (names/badges), own write, admin all.
-- NOTE: phone/student_id are in this table; keep show_phone=false by default
-- and treat profile reads as public directory data. For stricter privacy,
-- split private fields into a separate table later.
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select using (true);
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles for insert
  with check (auth.uid() = id and role in ('student','landlord'));
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());
drop policy if exists profiles_delete_admin on public.profiles;
create policy profiles_delete_admin on public.profiles for delete using (public.is_admin());

-- properties: public read published; owner manages own; admin all.
drop policy if exists properties_read on public.properties;
create policy properties_read on public.properties for select
  using (status = 'published' or owner_id = auth.uid() or public.is_admin());
drop policy if exists properties_insert on public.properties;
create policy properties_insert on public.properties for insert
  with check (auth.uid() = owner_id and public.my_role() in ('landlord','admin'));
drop policy if exists properties_update on public.properties;
create policy properties_update on public.properties for update
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());
drop policy if exists properties_delete on public.properties;
create policy properties_delete on public.properties for delete
  using (owner_id = auth.uid() or public.is_admin());

-- rental posts: student own; landlord/admin review.
drop policy if exists rental_posts_read on public.rental_posts;
create policy rental_posts_read on public.rental_posts for select
  using (student_id = auth.uid() or public.my_role() in ('landlord','admin'));
drop policy if exists rental_posts_insert on public.rental_posts;
create policy rental_posts_insert on public.rental_posts for insert
  with check (student_id = auth.uid());
drop policy if exists rental_posts_update on public.rental_posts;
create policy rental_posts_update on public.rental_posts for update
  using (student_id = auth.uid() or public.my_role() in ('landlord','admin'))
  with check (student_id = auth.uid() or public.my_role() in ('landlord','admin'));
drop policy if exists rental_posts_delete on public.rental_posts;
create policy rental_posts_delete on public.rental_posts for delete
  using (student_id = auth.uid() or public.is_admin());

-- applications: student own; landlord sees/updates applications to own properties.
drop policy if exists applications_read on public.applications;
create policy applications_read on public.applications for select
  using (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin());
drop policy if exists applications_insert on public.applications;
create policy applications_insert on public.applications for insert
  with check (student_id = auth.uid());
drop policy if exists applications_update on public.applications;
create policy applications_update on public.applications for update
  using (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin());
drop policy if exists applications_delete on public.applications;
create policy applications_delete on public.applications for delete
  using (student_id = auth.uid() or public.is_admin());

-- saved: own only.
drop policy if exists saved_all_own on public.saved;
create policy saved_all_own on public.saved for all
  using (student_id = auth.uid()) with check (student_id = auth.uid());

-- conversations/messages: participants only.
drop policy if exists conversations_read on public.conversations;
create policy conversations_read on public.conversations for select
  using (student_id = auth.uid() or landlord_id = auth.uid() or public.is_admin());
drop policy if exists conversations_insert on public.conversations;
create policy conversations_insert on public.conversations for insert
  with check (student_id = auth.uid() or landlord_id = auth.uid());
drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages for select using (
  exists (select 1 from public.conversations c
          where c.id = conversation_id
            and (c.student_id = auth.uid() or c.landlord_id = auth.uid()))
  or public.is_admin());
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages for insert with check (
  sender_id = auth.uid() and exists (
    select 1 from public.conversations c
    where c.id = conversation_id
      and (c.student_id = auth.uid() or c.landlord_id = auth.uid())));
drop policy if exists messages_update on public.messages;
create policy messages_update on public.messages for update using (
  exists (select 1 from public.conversations c
          where c.id = conversation_id
            and (c.student_id = auth.uid() or c.landlord_id = auth.uid())));

-- notifications: recipient reads/updates; authenticated users can notify others.
drop policy if exists notifications_read on public.notifications;
create policy notifications_read on public.notifications for select
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists notifications_insert on public.notifications;
create policy notifications_insert on public.notifications for insert
  with check (auth.uid() is not null);
drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- wanted / roommates / community: public read, own write, admin moderate.
drop policy if exists wanted_read on public.wanted_posts;
create policy wanted_read on public.wanted_posts for select using (true);
drop policy if exists wanted_write on public.wanted_posts;
create policy wanted_write on public.wanted_posts for all
  using (student_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or public.is_admin());

drop policy if exists roommates_read on public.roommate_profiles;
create policy roommates_read on public.roommate_profiles for select using (true);
drop policy if exists roommates_write on public.roommate_profiles;
create policy roommates_write on public.roommate_profiles for all
  using (student_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or public.is_admin());

drop policy if exists community_read on public.community_posts;
create policy community_read on public.community_posts for select using (true);
drop policy if exists community_write on public.community_posts;
create policy community_write on public.community_posts for all
  using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());

drop policy if exists comments_read on public.community_comments;
create policy comments_read on public.community_comments for select using (true);
drop policy if exists comments_write on public.community_comments;
create policy comments_write on public.community_comments for all
  using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());

drop policy if exists likes_read on public.community_likes;
create policy likes_read on public.community_likes for select using (true);
drop policy if exists likes_write on public.community_likes;
create policy likes_write on public.community_likes for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports for insert
  with check (auth.uid() is not null);
drop policy if exists reports_read on public.reports;
create policy reports_read on public.reports for select
  using (reporter_id = auth.uid() or public.is_admin());
drop policy if exists reports_update on public.reports;
create policy reports_update on public.reports for update
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists payments_read on public.payments;
create policy payments_read on public.payments for select
  using (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin());
drop policy if exists payments_insert on public.payments;
create policy payments_insert on public.payments for insert
  with check (student_id = auth.uid());
drop policy if exists payments_update on public.payments;
create policy payments_update on public.payments for update
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists maintenance_read on public.maintenance_requests;
create policy maintenance_read on public.maintenance_requests for select
  using (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin());
drop policy if exists maintenance_insert on public.maintenance_requests;
create policy maintenance_insert on public.maintenance_requests for insert
  with check (student_id = auth.uid());
drop policy if exists maintenance_update on public.maintenance_requests;
create policy maintenance_update on public.maintenance_requests for update
  using (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin());


-- ---------- anti-escalation triggers (RLS alone cannot compare OLD vs NEW) ----------
create or replace function public.guard_profile_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    if new.role is distinct from old.role then
      raise exception 'Only an admin can change account roles';
    end if;
    if new.verification_status is distinct from old.verification_status then
      raise exception 'Only an admin can change verification status';
    end if;
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_profile_change on public.profiles;
create trigger guard_profile_change before update on public.profiles
  for each row execute function public.guard_profile_change();

create or replace function public.guard_property_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.status = 'published' and old.status is distinct from 'published' then
      raise exception 'Only an admin can publish a property';
    end if;
    new.owner_verified = old.owner_verified;
    new.owner_id = old.owner_id;
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_property_change on public.properties;
create trigger guard_property_change before update on public.properties
  for each row execute function public.guard_property_change();

create or replace function public.guard_application_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then
    new.updated_at = now(); return new;
  end if;
  if auth.uid() = old.student_id and auth.uid() is distinct from old.owner_id then
    if new.status not in ('pending','cancelled') then
      raise exception 'Students can only cancel their own application';
    end if;
  end if;
  new.student_id = old.student_id;
  new.property_id = old.property_id;
  new.owner_id = old.owner_id;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_application_change on public.applications;
create trigger guard_application_change before update on public.applications
  for each row execute function public.guard_application_change();

create or replace function public.guard_rental_post_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() = old.student_id and public.my_role() not in ('landlord','admin') then
    if new.status is distinct from old.status then
      raise exception 'Only a reviewer can change rental post status';
    end if;
  end if;
  new.student_id = old.student_id;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_rental_post_change on public.rental_posts;
create trigger guard_rental_post_change before update on public.rental_posts
  for each row execute function public.guard_rental_post_change();

-- ============================================================================
-- Storage buckets
-- property-photos: public read, authenticated upload into own folder.
-- verification-docs: private; owner + landlord/admin reviewers only.
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('property-photos','property-photos',true),
       ('verification-docs','verification-docs',false)
on conflict (id) do nothing;

drop policy if exists property_photos_read on storage.objects;
create policy property_photos_read on storage.objects for select
  using (bucket_id = 'property-photos');
drop policy if exists property_photos_insert on storage.objects;
create policy property_photos_insert on storage.objects for insert
  with check (bucket_id = 'property-photos' and auth.uid() is not null
              and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists property_photos_update on storage.objects;
create policy property_photos_update on storage.objects for update
  using (bucket_id = 'property-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists property_photos_delete on storage.objects;
create policy property_photos_delete on storage.objects for delete
  using (bucket_id = 'property-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

drop policy if exists verification_docs_insert on storage.objects;
create policy verification_docs_insert on storage.objects for insert
  with check (bucket_id = 'verification-docs' and auth.uid() is not null
              and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists verification_docs_read on storage.objects;
create policy verification_docs_read on storage.objects for select
  using (bucket_id = 'verification-docs' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.my_role() in ('landlord','admin')));
drop policy if exists verification_docs_delete on storage.objects;
create policy verification_docs_delete on storage.objects for delete
  using (bucket_id = 'verification-docs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- ============================================================================
-- Seed: 11 published listings near UIU (owner null = platform seed).
-- Photos point at the GitHub Pages assets folder. Idempotent by title.
-- ============================================================================
insert into public.properties
  (owner_id, owner_name, owner_verified, title, description, rent, deposit, extra,
   type, area, address, lat, lng, beds, baths, facilities, rules, photos,
   available_from, featured, status)
select * from (values
  (null::uuid,'Farhana Ahmed',true,'Bashundhara Garden Studio','A furnished single room with a study desk and attached bath in Bashundhara R/A, 0.8 km from campus.',8500,8500,'Wi-Fi ৳ 500/mo','Single room','Bashundhara R/A','Bashundhara R/A, Dhaka',23.8025,90.4435,1,1,'["Wi-Fi","Furnished","Attached bath","Study desk","Lift"]'::jsonb,'["No smoking inside","Guests until 10 PM"]'::jsonb,array['assets/listing-01-bashundhara-garden-studio.jpg','assets/bathroom-1.jpg','assets/bedroom-3.jpg'],'2027-01-01'::date,true,'published'),
  (null::uuid,'Farhana Ahmed',true,'Vatara Shared Flat','A bright shared flat in Vatara with a shared kitchen and balcony, 1.2 km from campus.',6000,6000,'Utilities shared','Shared','Vatara','Vatara, Dhaka',23.8085,90.4470,2,1,'["Wi-Fi","Shared kitchen","Balcony","Furnished"]'::jsonb,'["Shared cleaning rota"]'::jsonb,array['assets/listing-02-vatara-shared-flat.jpg','assets/kitchen-1.jpg','assets/living-room-1.jpg'],'2027-01-01'::date,true,'published'),
  (null::uuid,'Arif Chowdhury',true,'Notun Bazar Student Mess','A friendly student mess in Notun Bazar with meals available, Wi-Fi and security.',4800,3000,'Meals ৳ 3,500/mo (optional)','Mess','Notun Bazar','Notun Bazar, Dhaka',23.7930,90.4335,4,2,'["Meals available","Wi-Fi","Security","Shared rooms","Water filter"]'::jsonb,'["Gate closes 11:30 PM"]'::jsonb,array['assets/listing-03-notun-bazar-student-mess.jpg','assets/dining-1.jpg','assets/bathroom-2.jpg'],'2027-01-01'::date,false,'published'),
  (null::uuid,'Farhana Ahmed',true,'Bashundhara Sky Apartment','A two-bedroom apartment near UIU. Great for two or three students sharing.',16000,32000,'Service charge ৳ 2,000/mo','Apartment','Bashundhara R/A','Bashundhara R/A, Dhaka',23.8015,90.4458,2,2,'["Wi-Fi","Furnished","Lift","Generator","Parking","Attached bath"]'::jsonb,'["No subletting without notice"]'::jsonb,array['assets/listing-04-bashundhara-sky-apartment.jpg','assets/kitchen-2.jpg','assets/bedroom-1.jpg'],'2027-02-01'::date,true,'published'),
  (null::uuid,'Rafiq Islam',false,'Vatara Cozy Sublet','Sublet for one semester. Furnished room in a calm Vatara lane, bills included.',7500,5000,'All bills included','Sublet','Vatara','Vatara, Dhaka',23.8090,90.4440,1,1,'["Wi-Fi","Furnished","Bills included"]'::jsonb,'["Semester sublet only"]'::jsonb,array['assets/listing-05-vatara-cozy-sublet.jpg','assets/living-room-2.jpg','assets/kitchen-3.jpg'],'2027-01-15'::date,false,'published'),
  (null::uuid,'Farhana Ahmed',true,'Bashundhara Room for Two','One seat in a two-person room near the Bashundhara gate.',5500,5500,'Wi-Fi included','Shared','Bashundhara R/A','Bashundhara R/A, Dhaka',23.8040,90.4425,2,1,'["Wi-Fi","Furnished","Study desk","Shared kitchen"]'::jsonb,'["Study hours respected after 10 PM"]'::jsonb,array['assets/listing-06-bashundhara-room-for-two.jpg','assets/dining-2.jpg','assets/bathroom-3.jpg'],'2027-01-01'::date,false,'published'),
  (null::uuid,'Arif Chowdhury',true,'Notun Bazar Single Seat','Budget-friendly single seat in a well-run mess.',4200,2000,'Meals optional','Mess','Notun Bazar','Notun Bazar, Dhaka',23.7900,90.4320,4,2,'["Wi-Fi","Security","Shared rooms"]'::jsonb,'["Gate closes 11:30 PM"]'::jsonb,array['assets/listing-07-notun-bazar-single-seat.jpg','assets/listing-11-badda-student-mess.jpg','assets/dining-3.jpg'],null,false,'published'),
  (null::uuid,'Farhana Ahmed',true,'Bashundhara Studio Sublet','Self-contained studio sublet for the spring semester, under a kilometre from campus.',9500,9500,'Wi-Fi ৳ 500/mo','Sublet','Bashundhara R/A','Bashundhara R/A, Dhaka',23.8030,90.4438,1,1,'["Wi-Fi","Furnished","Attached bath","Lift"]'::jsonb,'["No parties"]'::jsonb,array['assets/listing-09-bashundhara-studio-sublet.jpg','assets/bathroom-1.jpg','assets/living-room-3.jpg'],'2027-01-01'::date,false,'published'),
  (null::uuid,'Shirin Akter',true,'Aftabnagar Shared Room','One seat in a shared room in Aftabnagar, about 2.4 km from UIU.',5200,5200,'Wi-Fi included','Shared','Aftabnagar','Aftabnagar, Dhaka',23.7820,90.4370,2,1,'["Wi-Fi","Furnished","Shared kitchen","Security"]'::jsonb,'["Quiet after 11 PM"]'::jsonb,array['assets/listing-10-aftabnagar-shared-room.jpg','assets/kitchen-1.jpg','assets/balcony-building.jpg'],'2027-01-01'::date,false,'published'),
  (null::uuid,'Kamrul Hasan',true,'Badda Student Mess','Budget mess seat in Badda with meals available and a direct bus route toward UIU.',4000,2000,'Meals ৳ 3,000/mo (optional)','Mess','Badda','Badda, Dhaka',23.7950,90.4200,6,2,'["Meals available","Wi-Fi","Security","Water filter"]'::jsonb,'["Gate closes 11:30 PM"]'::jsonb,array['assets/listing-11-badda-student-mess.jpg','assets/dining-1.jpg','assets/building-exterior.jpg'],null,false,'published'),
  (null::uuid,'Shirin Akter',true,'Merul Single Room','Quiet single room in Merul with a balcony, 2.8 km from campus.',7000,7000,'Bills shared','Single room','Merul','Merul, Dhaka',23.7800,90.4300,1,1,'["Wi-Fi","Furnished","Study desk","Balcony"]'::jsonb,'["No smoking inside"]'::jsonb,array['assets/listing-12-merul-single-room.jpg','assets/bedroom-1.jpg','assets/living-room-1.jpg'],'2027-01-15'::date,false,'published')
) as seed(owner_id, owner_name, owner_verified, title, description, rent, deposit, extra,
          type, area, address, lat, lng, beds, baths, facilities, rules, photos,
          available_from, featured, status)
where not exists (select 1 from public.properties p where p.title = seed.title);

-- ============================================================================
-- Data API grants (required for PostgREST / supabase-js access).
-- Grants only allow reaching the tables; Row-Level Security policies above
-- still restrict which rows each role can see or change.
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select on public.properties, public.profiles, public.community_posts,
  public.community_comments, public.wanted_posts, public.roommate_profiles
  to anon;
grant select, insert, update, delete on public.profiles, public.properties, public.rental_posts, public.applications, public.saved, public.conversations, public.messages, public.notifications, public.wanted_posts, public.roommate_profiles, public.community_posts, public.community_comments, public.community_likes, public.reports, public.payments, public.maintenance_requests to authenticated;
grant all on public.profiles, public.properties, public.rental_posts, public.applications, public.saved, public.conversations, public.messages, public.notifications, public.wanted_posts, public.roommate_profiles, public.community_posts, public.community_comments, public.community_likes, public.reports, public.payments, public.maintenance_requests to service_role;

-- ============================================================================
-- Phase 2 additions (2026-12-21): ratings, feedback, roommate requests,
-- wanted offers, maintenance notes, report details, payment application link.
-- Idempotent: safe to run on the live project or a fresh one.
-- ============================================================================
alter table public.community_posts add column if not exists area text;
alter table public.reports add column if not exists details text;
alter table public.maintenance_requests add column if not exists notes jsonb not null default '[]'::jsonb;
alter table public.payments add column if not exists application_id uuid references public.applications(id) on delete set null;

create table if not exists public.ratings (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  owner_id uuid references public.profiles(id) on delete set null,
  property_stars integer not null check (property_stars between 1 and 5),
  owner_stars integer not null check (owner_stars between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (from_user, property_id)
);
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null default 'General',
  stars integer not null check (stars between 1 and 5),
  body text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.roommate_requests (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references public.profiles(id) on delete cascade,
  roommate_profile_id uuid not null references public.roommate_profiles(id) on delete cascade,
  to_user uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'sent' check (status in ('sent','accepted','declined')),
  created_at timestamptz not null default now(),
  unique (from_user, roommate_profile_id)
);
create table if not exists public.wanted_offers (
  id uuid primary key default gen_random_uuid(),
  wanted_id uuid not null references public.wanted_posts(id) on delete cascade,
  landlord_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  listing_title text,
  rent integer not null default 0 check (rent >= 0),
  note text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
alter table public.ratings enable row level security;
alter table public.feedback enable row level security;
alter table public.roommate_requests enable row level security;
alter table public.wanted_offers enable row level security;

drop policy if exists ratings_read on public.ratings;
create policy ratings_read on public.ratings for select using (true);
drop policy if exists ratings_write on public.ratings;
create policy ratings_write on public.ratings for all
  using (from_user = auth.uid() or public.is_admin())
  with check (from_user = auth.uid() or public.is_admin());

drop policy if exists feedback_read on public.feedback;
create policy feedback_read on public.feedback for select
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback for insert
  with check (user_id = auth.uid());
drop policy if exists feedback_delete on public.feedback;
create policy feedback_delete on public.feedback for delete
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists roommate_requests_read on public.roommate_requests;
create policy roommate_requests_read on public.roommate_requests for select
  using (from_user = auth.uid() or to_user = auth.uid() or public.is_admin());
drop policy if exists roommate_requests_insert on public.roommate_requests;
create policy roommate_requests_insert on public.roommate_requests for insert
  with check (from_user = auth.uid());
drop policy if exists roommate_requests_update on public.roommate_requests;
create policy roommate_requests_update on public.roommate_requests for update
  using (from_user = auth.uid() or to_user = auth.uid() or public.is_admin())
  with check (from_user = auth.uid() or to_user = auth.uid() or public.is_admin());

drop policy if exists wanted_offers_read on public.wanted_offers;
create policy wanted_offers_read on public.wanted_offers for select
  using (landlord_id = auth.uid() or student_id = auth.uid() or public.is_admin());
drop policy if exists wanted_offers_insert on public.wanted_offers;
create policy wanted_offers_insert on public.wanted_offers for insert
  with check (landlord_id = auth.uid());
drop policy if exists wanted_offers_update on public.wanted_offers;
create policy wanted_offers_update on public.wanted_offers for update
  using (landlord_id = auth.uid() or student_id = auth.uid() or public.is_admin())
  with check (landlord_id = auth.uid() or student_id = auth.uid() or public.is_admin());

-- messages: add WITH CHECK so mark-read updates stay participant-only.
drop policy if exists messages_update on public.messages;
create policy messages_update on public.messages for update using (
  exists (select 1 from public.conversations c
          where c.id = conversation_id
            and (c.student_id = auth.uid() or c.landlord_id = auth.uid()))
  or public.is_admin())
with check (
  exists (select 1 from public.conversations c
          where c.id = conversation_id
            and (c.student_id = auth.uid() or c.landlord_id = auth.uid()))
  or public.is_admin());

grant select on public.ratings, public.community_likes to anon;
grant select, insert, update, delete on public.ratings, public.feedback,
  public.roommate_requests, public.wanted_offers to authenticated;
grant all on public.ratings, public.feedback, public.roommate_requests,
  public.wanted_offers to service_role;
