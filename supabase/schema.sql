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

-- ============================================================================
-- Phase 3 additions (2026-12-21): auth-profile trigger, profile privacy,
-- approval-bypass hardening, contact messages, user blocks, price alerts.
-- Idempotent: safe to re-run the WHOLE file (earlier blocks recreate the
-- looser Phase 1/2 policies, this block then re-applies the strict ones,
-- so the final state is always the Phase 3 state). Compatible with live
-- data (admin-owned published seed listings, existing admin profile).
--
-- Conventions used by every guard below:
--   * auth.uid() IS NULL means direct SQL / service_role (SQL Editor, seed
--     inserts, admin promotion by hand) and is allowed through. Anon API
--     callers also have a null uid, but they hold no INSERT/UPDATE grants
--     on the protected tables (only contact_messages INSERT), so RLS +
--     grants still block them.
--   * public.is_admin() may do anything a guard restricts for others.
-- ============================================================================

-- ---------- new columns on existing tables ----------
alter table public.notifications
  add column if not exists sender_id uuid references public.profiles(id) on delete set null;
create index if not exists notifications_sender_idx on public.notifications(sender_id);
alter table public.messages
  add column if not exists read_at timestamptz;

-- ============================================================================
-- 1. Auto-create public.profiles row when an auth user signs up.
--    Role comes from raw_user_meta_data but ONLY student/landlord are
--    honoured -- 'admin' in metadata is downgraded to 'student'.
--    verification_status always starts 'pending'.
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles
    (id, role, name, phone, student_id, ownership_info, verification_status)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' in ('student','landlord')
         then new.raw_user_meta_data ->> 'role'
         else 'student' end,
    coalesce(new.raw_user_meta_data ->> 'name',
             new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'student_id',
    new.raw_user_meta_data ->> 'ownership_info',
    'pending'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill any auth user who somehow has no profile yet (no-op if none).
insert into public.profiles (id, role, name, verification_status)
select u.id,
       case when u.raw_user_meta_data ->> 'role' in ('student','landlord')
            then u.raw_user_meta_data ->> 'role' else 'student' end,
       coalesce(u.raw_user_meta_data ->> 'name',
                u.raw_user_meta_data ->> 'full_name', ''),
       'pending'
from auth.users u
on conflict (id) do nothing;

-- ============================================================================
-- 2. Profile privacy.
--    public.profiles (phone, student_id, ownership_info, ...) is readable
--    ONLY by its owner or an admin. Everyone else (including anon) reads
--    the safe directory columns through public.public_profiles.
--    The view is security_invoker=false (the default): it runs as its
--    owner (postgres) and therefore bypasses profiles RLS, but it only
--    ever exposes the columns listed here. It is read-only for API roles.
-- ============================================================================
create or replace view public.public_profiles
with (security_invoker = false, security_barrier = true) as
  select id, role, name, area, bio, avatar_url, verification_status,
         show_phone, show_email, created_at
  from public.profiles;

revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated;
grant select on public.public_profiles to service_role;

drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select
  using (auth.uid() = id or public.is_admin());
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles for insert
  with check (auth.uid() = id
              and role in ('student','landlord')
              and verification_status = 'pending');
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());
-- profiles_delete_admin (Phase 1) is unchanged.

-- Anon must not reach the base table at all; authenticated keeps table
-- SELECT but RLS above limits it to own row / admin, so other users'
-- phone/student_id are never exposed. Directory reads use the view.
revoke select on public.profiles from public, anon;
grant select, insert, update, delete on public.profiles to authenticated;

-- guard_profile_change: allow direct SQL (auth.uid() null) so the owner
-- can promote/verify by hand, exactly like guard_property_change.
create or replace function public.guard_profile_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.id is distinct from old.id then
      raise exception 'Profile id cannot be changed';
    end if;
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

-- Insert guard: a self-inserted profile can never start verified/admin.
-- (The auth trigger inserts with auth.uid() null and already forces
-- student/landlord + pending; this covers direct API inserts.)
create or replace function public.guard_profile_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.id is distinct from auth.uid() then
      raise exception 'You can only create your own profile';
    end if;
    if new.role not in ('student','landlord') then
      raise exception 'Role must be student or landlord';
    end if;
    new.verification_status := 'pending';
  end if;
  return new;
end $$;
drop trigger if exists guard_profile_insert on public.profiles;
create trigger guard_profile_insert before insert on public.profiles
  for each row execute function public.guard_profile_insert();

-- ============================================================================
-- 3. Properties: new listings start pending/unfeatured/unverified and
--    owned by the creator (admin excepted). Only admin publishes,
--    features, or marks owner_verified.
-- ============================================================================
drop policy if exists properties_insert on public.properties;
create policy properties_insert on public.properties for insert
  with check (
    public.is_admin()
    or (auth.uid() = owner_id
        and public.my_role() = 'landlord'
        and status = 'pending'
        and featured = false
        and owner_verified = false));
-- properties_read / properties_update / properties_delete unchanged
-- (published public; owner or admin update/delete).

create or replace function public.guard_property_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.owner_id is distinct from auth.uid() then
      raise exception 'You can only create listings for yourself';
    end if;
    if public.my_role() <> 'landlord' then
      raise exception 'Only landlords can create listings';
    end if;
    new.status := 'pending';
    new.featured := false;
    new.owner_verified := false;
  end if;
  return new;
end $$;
drop trigger if exists guard_property_insert on public.properties;
create trigger guard_property_insert before insert on public.properties
  for each row execute function public.guard_property_insert();

create or replace function public.guard_property_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.owner_id is distinct from old.owner_id then
      raise exception 'Listing owner cannot be changed';
    end if;
    if new.featured is distinct from old.featured then
      raise exception 'Only an admin can feature a listing';
    end if;
    if new.owner_verified is distinct from old.owner_verified then
      raise exception 'Only an admin can change owner verification';
    end if;
    if new.status is distinct from old.status then
      -- Owners may pause/rent/resubmit, never publish or reject.
      if not (
        (old.status = 'published' and new.status in ('paused','rented'))
        or (old.status = 'paused'   and new.status in ('pending','rented'))
        or (old.status = 'rented'   and new.status = 'pending')
        or (old.status = 'rejected' and new.status = 'pending')
        or (old.status = 'pending'  and new.status = 'paused')
      ) then
        raise exception 'Only an admin can publish or reject a listing';
      end if;
    end if;
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_property_change on public.properties;
create trigger guard_property_change before update on public.properties
  for each row execute function public.guard_property_change();

-- ============================================================================
-- 4. Applications: start pending + unconfirmed, student = self,
--    owner_id is derived from the property (never trusted from client),
--    property must be published. Transitions:
--      student: pending/under_review/approved(unconfirmed) -> cancelled;
--               approved + confirmed false -> true (confirm rental).
--      owner/admin: pending -> under_review/approved/rejected, etc.
--    A student can never approve/reject/confirm-before-approval.
-- ============================================================================
drop policy if exists applications_insert on public.applications;
create policy applications_insert on public.applications for insert
  with check (public.is_admin()
              or (student_id = auth.uid()
                  and status = 'pending'
                  and confirmed = false));
drop policy if exists applications_update on public.applications;
create policy applications_update on public.applications for update
  using (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or owner_id = auth.uid() or public.is_admin());
drop policy if exists applications_delete on public.applications;
create policy applications_delete on public.applications for delete
  using (public.is_admin()
         or (student_id = auth.uid()
             and status in ('pending','cancelled','rejected')));

create or replace function public.guard_application_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
  v_status text;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only apply for yourself';
    end if;
    select owner_id, status into v_owner, v_status
    from public.properties where id = new.property_id;
    if not found then
      raise exception 'Property not found';
    end if;
    if v_status <> 'published' then
      raise exception 'You can only apply to a published listing';
    end if;
    if v_owner is not distinct from auth.uid() then
      raise exception 'You cannot apply to your own listing';
    end if;
    new.owner_id := v_owner;          -- derived, client value ignored
    new.status := 'pending';
    new.confirmed := false;
    new.reject_reason := null;
  end if;
  return new;
end $$;
drop trigger if exists guard_application_insert on public.applications;
create trigger guard_application_insert before insert on public.applications
  for each row execute function public.guard_application_insert();

create or replace function public.guard_application_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    new.updated_at = now(); return new;
  end if;
  -- Identity fields are immutable for everyone via the API.
  if new.student_id is distinct from old.student_id
     or new.property_id is distinct from old.property_id
     or new.owner_id is distinct from old.owner_id then
    raise exception 'Application student/property/owner cannot be changed';
  end if;
  if new.confirmed and new.status <> 'approved' then
    raise exception 'Only an approved application can be confirmed';
  end if;

  if public.is_admin() then
    new.updated_at = now(); return new;
  end if;

  if auth.uid() = old.owner_id then
    -- Owner decides; cannot touch the student's fields or confirmation.
    if new.confirmed is distinct from old.confirmed
       or new.student_name is distinct from old.student_name
       or new.student_id_text is distinct from old.student_id_text
       or new.department is distinct from old.department
       or new.phone is distinct from old.phone
       or new.move_in_date is distinct from old.move_in_date
       or new.message is distinct from old.message then
      raise exception 'Owners can only change application status/reject reason';
    end if;
    if new.status is distinct from old.status and not (
         (old.status = 'pending'      and new.status in ('under_review','approved','rejected'))
      or (old.status = 'under_review' and new.status in ('pending','approved','rejected'))
      or (old.status = 'approved' and not old.confirmed and new.status = 'rejected')
      or (old.status = 'rejected'     and new.status = 'under_review')
    ) then
      raise exception 'Invalid application status change';
    end if;
  elsif auth.uid() = old.student_id then
    if new.reject_reason is distinct from old.reject_reason then
      raise exception 'Students cannot change the reject reason';
    end if;
    -- Confirm rental: the one forward step a student may take,
    -- and only after the owner/admin approved.
    if new.confirmed is distinct from old.confirmed then
      if not (old.confirmed = false and new.confirmed = true
              and old.status = 'approved' and new.status = 'approved') then
        raise exception 'You can only confirm an approved application';
      end if;
    end if;
    if new.status is distinct from old.status then
      if not (new.status = 'cancelled' and not old.confirmed
              and old.status in ('pending','under_review','approved')) then
        raise exception 'Students can only cancel their own application';
      end if;
    end if;
    -- Application details freeze once decided.
    if old.status not in ('pending','under_review') and (
         new.student_name is distinct from old.student_name
      or new.student_id_text is distinct from old.student_id_text
      or new.department is distinct from old.department
      or new.phone is distinct from old.phone
      or new.move_in_date is distinct from old.move_in_date
      or new.message is distinct from old.message) then
      raise exception 'Application details cannot be edited after a decision';
    end if;
  else
    raise exception 'Not allowed to change this application';
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_application_change on public.applications;
create trigger guard_application_change before update on public.applications
  for each row execute function public.guard_application_change();

-- ============================================================================
-- 5. Rental posts (student-posted rentals): start pending, review is
--    ADMIN-ONLY (landlords no longer review or see pending posts /
--    verification photos). Accepted posts are publicly readable so they
--    can appear in Explore; pending/rejected only student + admin.
--    Students may edit their own post only while it is still pending.
-- ============================================================================
drop policy if exists rental_posts_read on public.rental_posts;
create policy rental_posts_read on public.rental_posts for select
  using (status = 'accepted' or student_id = auth.uid() or public.is_admin());
drop policy if exists rental_posts_insert on public.rental_posts;
create policy rental_posts_insert on public.rental_posts for insert
  with check (public.is_admin()
              or (student_id = auth.uid() and status = 'pending'));
drop policy if exists rental_posts_update on public.rental_posts;
create policy rental_posts_update on public.rental_posts for update
  using (student_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or public.is_admin());
-- rental_posts_delete (own or admin) unchanged.
grant select on public.rental_posts to anon;

create or replace function public.guard_rental_post_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only post a rental for yourself';
    end if;
    new.status := 'pending';
    new.reject_reason := null;
    new.reviewed_by := null;
  end if;
  return new;
end $$;
drop trigger if exists guard_rental_post_insert on public.rental_posts;
create trigger guard_rental_post_insert before insert on public.rental_posts
  for each row execute function public.guard_rental_post_insert();

create or replace function public.guard_rental_post_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    new.updated_at = now(); return new;
  end if;
  if new.student_id is distinct from old.student_id then
    raise exception 'Rental post student cannot be changed';
  end if;
  if public.is_admin() then
    if new.status is distinct from old.status
       and new.status in ('accepted','rejected') then
      new.reviewed_by := auth.uid();
    end if;
    new.updated_at = now(); return new;
  end if;
  -- Student editing own post: no status/review fields, pending only.
  if auth.uid() is distinct from old.student_id then
    raise exception 'Only an admin can review rental posts';
  end if;
  if old.status <> 'pending' then
    raise exception 'A reviewed rental post cannot be edited';
  end if;
  if new.status is distinct from old.status
     or new.reject_reason is distinct from old.reject_reason
     or new.reviewed_by is distinct from old.reviewed_by then
    raise exception 'Only an admin can review rental posts';
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_rental_post_change on public.rental_posts;
create trigger guard_rental_post_change before update on public.rental_posts
  for each row execute function public.guard_rental_post_change();

-- ============================================================================
-- 6. Payments: payer (student_id) = self, start 'pending' (the table has
--    no 'confirmed' status; admin confirm = 'paid', reject = 'failed').
--    owner_id derived from the property; application must be the payer's.
--    Only admin updates. Duplicate guard: one active payment per
--    application+month (and per student+property+month).
-- ============================================================================
drop policy if exists payments_insert on public.payments;
create policy payments_insert on public.payments for insert
  with check (public.is_admin()
              or (student_id = auth.uid() and status = 'pending'));
drop policy if exists payments_update on public.payments;
create policy payments_update on public.payments for update
  using (public.is_admin()) with check (public.is_admin());
-- payments_read unchanged (student / owner / admin).

create or replace function public.guard_payment_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_app_student uuid;
  v_app_property uuid;
  v_owner uuid;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only record payments for yourself';
    end if;
    new.status := 'pending';
    if new.application_id is not null then
      select student_id, property_id into v_app_student, v_app_property
      from public.applications where id = new.application_id;
      if not found or v_app_student is distinct from auth.uid() then
        raise exception 'Payment application must be your own';
      end if;
      if new.property_id is not null
         and new.property_id is distinct from v_app_property then
        raise exception 'Payment property does not match the application';
      end if;
      new.property_id := coalesce(new.property_id, v_app_property);
    end if;
    if new.property_id is not null then
      select owner_id into v_owner
      from public.properties where id = new.property_id;
      new.owner_id := v_owner;        -- derived, client value ignored
    else
      new.owner_id := null;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_payment_insert on public.payments;
create trigger guard_payment_insert before insert on public.payments
  for each row execute function public.guard_payment_insert();

create or replace function public.guard_payment_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if not public.is_admin() then
    raise exception 'Only an admin can confirm or reject a payment';
  end if;
  if new.student_id is distinct from old.student_id
     or new.property_id is distinct from old.property_id
     or new.owner_id is distinct from old.owner_id
     or new.application_id is distinct from old.application_id
     or new.amount is distinct from old.amount
     or new.month is distinct from old.month
     or new.method is distinct from old.method
     or new.reference is distinct from old.reference then
    raise exception 'Payment details cannot be edited; only its status';
  end if;
  if new.status is distinct from old.status and not (
       (old.status in ('pending','simulated') and new.status in ('paid','failed'))
    or (old.status = 'paid'   and new.status = 'refunded')
    or (old.status = 'failed' and new.status = 'pending')
  ) then
    raise exception 'Invalid payment status change';
  end if;
  return new;
end $$;
drop trigger if exists guard_payment_change on public.payments;
create trigger guard_payment_change before update on public.payments
  for each row execute function public.guard_payment_change();

-- One active payment per application + month. 'simulated' is included
-- alongside pending/paid so legacy simulated rows also block duplicates;
-- there is no 'confirmed' payment status in this schema.
create unique index if not exists payments_one_active_per_application_month
  on public.payments (application_id, month)
  where application_id is not null and month is not null
    and status in ('pending','paid','simulated');
create unique index if not exists payments_one_active_per_student_property_month
  on public.payments (student_id, property_id, month)
  where property_id is not null and month is not null
    and status in ('pending','paid','simulated');

-- ============================================================================
-- 7. Reports: reporter = self, start 'open'; admin resolves/dismisses.
-- ============================================================================
drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports for insert
  with check (reporter_id = auth.uid() and status = 'open');
drop policy if exists reports_update on public.reports;
create policy reports_update on public.reports for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists reports_delete on public.reports;
create policy reports_delete on public.reports for delete
  using (public.is_admin());
-- reports_read unchanged (reporter or admin).

create or replace function public.guard_report_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if not public.is_admin() then
    raise exception 'Only an admin can update a report';
  end if;
  if new.reporter_id is distinct from old.reporter_id
     or new.target is distinct from old.target
     or new.reason is distinct from old.reason
     or new.details is distinct from old.details then
    raise exception 'Report details cannot be edited; only its status';
  end if;
  if new.status is distinct from old.status and not (
       (old.status = 'open' and new.status in ('resolved','dismissed'))
    or (old.status in ('resolved','dismissed') and new.status = 'open')
  ) then
    raise exception 'Invalid report status change';
  end if;
  return new;
end $$;
drop trigger if exists guard_report_change on public.reports;
create trigger guard_report_change before update on public.reports
  for each row execute function public.guard_report_change();

-- ============================================================================
-- 8. Notifications: sender_id must be the caller (admin announcements
--    send with sender_id = the admin's own id). Recipient may only flip
--    is_read; title/body/recipient/sender are immutable.
-- ============================================================================
drop policy if exists notifications_insert on public.notifications;
create policy notifications_insert on public.notifications for insert
  with check (sender_id = auth.uid());
drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists notifications_delete on public.notifications;
create policy notifications_delete on public.notifications for delete
  using (user_id = auth.uid() or public.is_admin());
-- notifications_read unchanged (recipient or admin).

create or replace function public.guard_notification_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if new.user_id is distinct from old.user_id
     or new.sender_id is distinct from old.sender_id
     or new.title is distinct from old.title
     or new.body is distinct from old.body
     or new.created_at is distinct from old.created_at then
    raise exception 'Only the read flag of a notification can be changed';
  end if;
  return new;
end $$;
drop trigger if exists guard_notification_change on public.notifications;
create trigger guard_notification_change before update on public.notifications
  for each row execute function public.guard_notification_change();

-- ============================================================================
-- 9. Messages: sender = self + participant (Phase 1/2 policies kept);
--    body/sender/conversation immutable -- only the recipient may flip
--    is_read / read_at. A blocked sender cannot message the blocker.
-- ============================================================================
create or replace function public.guard_message_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_student uuid;
  v_landlord uuid;
  v_other uuid;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.sender_id is distinct from auth.uid() then
      raise exception 'You can only send messages as yourself';
    end if;
    select student_id, landlord_id into v_student, v_landlord
    from public.conversations where id = new.conversation_id;
    if found then
      v_other := case when auth.uid() = v_student then v_landlord
                      else v_student end;
      if exists (select 1 from public.user_blocks b
                 where b.blocker_id = v_other
                   and b.blocked_id = auth.uid()) then
        raise exception 'You cannot message this user';
      end if;
    end if;
    new.is_read := false;
    new.read_at := null;
  end if;
  return new;
end $$;
-- Trigger is created after user_blocks exists (section 13).

create or replace function public.guard_message_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if new.conversation_id is distinct from old.conversation_id
     or new.sender_id is distinct from old.sender_id
     or new.body is distinct from old.body
     or new.created_at is distinct from old.created_at then
    raise exception 'Messages cannot be edited; only marked read';
  end if;
  if (new.is_read is distinct from old.is_read
      or new.read_at is distinct from old.read_at)
     and auth.uid() = old.sender_id and not public.is_admin() then
    raise exception 'Only the recipient can mark a message read';
  end if;
  if new.is_read and new.read_at is null then
    new.read_at := now();
  end if;
  if not new.is_read then
    new.read_at := null;
  end if;
  return new;
end $$;
drop trigger if exists guard_message_change on public.messages;
create trigger guard_message_change before update on public.messages
  for each row execute function public.guard_message_change();

-- Conversations: the two parties must differ (insert policy already
-- requires the caller to be one of them).
create or replace function public.guard_conversation_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin()
     and new.student_id is not distinct from new.landlord_id then
    raise exception 'A conversation needs two different users';
  end if;
  return new;
end $$;
drop trigger if exists guard_conversation_insert on public.conversations;
create trigger guard_conversation_insert before insert on public.conversations
  for each row execute function public.guard_conversation_insert();

-- ============================================================================
-- 10. Maintenance: student = self, starts pending, owner derived from
--     the property. Student edits the issue; only owner/admin move the
--     status. Notes may be appended by student, owner, or admin.
-- ============================================================================
drop policy if exists maintenance_insert on public.maintenance_requests;
create policy maintenance_insert on public.maintenance_requests for insert
  with check (public.is_admin()
              or (student_id = auth.uid() and status = 'pending'));
-- maintenance_read / maintenance_update (student/owner/admin) unchanged;
-- the guard below separates who may change what.

create or replace function public.guard_maintenance_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only raise maintenance requests for yourself';
    end if;
    new.status := 'pending';
    if new.property_id is not null then
      select owner_id into v_owner
      from public.properties where id = new.property_id;
      new.owner_id := v_owner;        -- derived, client value ignored
    else
      new.owner_id := null;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_maintenance_insert on public.maintenance_requests;
create trigger guard_maintenance_insert before insert on public.maintenance_requests
  for each row execute function public.guard_maintenance_insert();

create or replace function public.guard_maintenance_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then
    new.updated_at = now(); return new;
  end if;
  if new.student_id is distinct from old.student_id
     or new.property_id is distinct from old.property_id
     or new.owner_id is distinct from old.owner_id then
    raise exception 'Maintenance student/property/owner cannot be changed';
  end if;
  if auth.uid() = old.owner_id and auth.uid() is distinct from old.student_id then
    -- Owner: status + notes only.
    if new.issue is distinct from old.issue
       or new.category is distinct from old.category
       or new.priority is distinct from old.priority
       or new.description is distinct from old.description
       or new.photo is distinct from old.photo then
      raise exception 'Owners can only change maintenance status/notes';
    end if;
    if new.status is distinct from old.status and not (
         (old.status = 'pending'     and new.status in ('in_progress','resolved','rejected'))
      or (old.status = 'in_progress' and new.status in ('pending','resolved','rejected'))
      or (old.status = 'resolved'    and new.status = 'in_progress')
      or (old.status = 'rejected'    and new.status = 'pending')
    ) then
      raise exception 'Invalid maintenance status change';
    end if;
  elsif auth.uid() = old.student_id then
    if new.status is distinct from old.status then
      raise exception 'Only the owner or an admin can change maintenance status';
    end if;
  else
    raise exception 'Not allowed to change this maintenance request';
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_maintenance_change on public.maintenance_requests;
create trigger guard_maintenance_change before update on public.maintenance_requests
  for each row execute function public.guard_maintenance_change();

-- ============================================================================
-- 11. Wanted offers + roommate requests: sender = self, start
--     pending/sent, counterpart derived from the wanted post / roommate
--     profile; only the receiver accepts or rejects/declines.
-- ============================================================================
drop policy if exists wanted_offers_insert on public.wanted_offers;
create policy wanted_offers_insert on public.wanted_offers for insert
  with check (landlord_id = auth.uid() and status = 'pending'
              and exists (select 1 from public.wanted_posts w
                          where w.id = wanted_offers.wanted_id
                            and w.student_id = wanted_offers.student_id));
drop policy if exists wanted_offers_update on public.wanted_offers;
create policy wanted_offers_update on public.wanted_offers for update
  using (student_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or public.is_admin());

create or replace function public.guard_wanted_offer_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_student uuid;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.landlord_id is distinct from auth.uid() then
      raise exception 'You can only make offers as yourself';
    end if;
    select student_id into v_student
    from public.wanted_posts where id = new.wanted_id;
    if not found then
      raise exception 'Wanted post not found';
    end if;
    if v_student is not distinct from auth.uid() then
      raise exception 'You cannot make an offer on your own wanted post';
    end if;
    new.student_id := v_student;      -- derived, client value ignored
    new.status := 'pending';
  end if;
  return new;
end $$;
drop trigger if exists guard_wanted_offer_insert on public.wanted_offers;
create trigger guard_wanted_offer_insert before insert on public.wanted_offers
  for each row execute function public.guard_wanted_offer_insert();

create or replace function public.guard_wanted_offer_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if auth.uid() is distinct from old.student_id then
    raise exception 'Only the wanted-post owner can accept or reject an offer';
  end if;
  if new.wanted_id is distinct from old.wanted_id
     or new.landlord_id is distinct from old.landlord_id
     or new.student_id is distinct from old.student_id
     or new.listing_title is distinct from old.listing_title
     or new.rent is distinct from old.rent
     or new.note is distinct from old.note then
    raise exception 'Only the offer status can be changed';
  end if;
  if new.status is distinct from old.status and not (
    old.status = 'pending' and new.status in ('approved','rejected')
  ) then
    raise exception 'Invalid offer status change';
  end if;
  return new;
end $$;
drop trigger if exists guard_wanted_offer_change on public.wanted_offers;
create trigger guard_wanted_offer_change before update on public.wanted_offers
  for each row execute function public.guard_wanted_offer_change();

drop policy if exists roommate_requests_insert on public.roommate_requests;
create policy roommate_requests_insert on public.roommate_requests for insert
  with check (from_user = auth.uid() and status = 'sent'
              and from_user is distinct from to_user
              and exists (select 1 from public.roommate_profiles rp
                          where rp.id = roommate_requests.roommate_profile_id
                            and rp.student_id = roommate_requests.to_user));
drop policy if exists roommate_requests_update on public.roommate_requests;
create policy roommate_requests_update on public.roommate_requests for update
  using (to_user = auth.uid() or public.is_admin())
  with check (to_user = auth.uid() or public.is_admin());

create or replace function public.guard_roommate_request_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_to uuid;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.from_user is distinct from auth.uid() then
      raise exception 'You can only send roommate requests as yourself';
    end if;
    select student_id into v_to
    from public.roommate_profiles where id = new.roommate_profile_id;
    if not found then
      raise exception 'Roommate profile not found';
    end if;
    if v_to is not distinct from auth.uid() then
      raise exception 'You cannot send a roommate request to yourself';
    end if;
    new.to_user := v_to;              -- derived, client value ignored
    new.status := 'sent';
  end if;
  return new;
end $$;
drop trigger if exists guard_roommate_request_insert on public.roommate_requests;
create trigger guard_roommate_request_insert before insert on public.roommate_requests
  for each row execute function public.guard_roommate_request_insert();

create or replace function public.guard_roommate_request_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if auth.uid() is distinct from old.to_user then
    raise exception 'Only the receiver can accept or decline a roommate request';
  end if;
  if new.from_user is distinct from old.from_user
     or new.to_user is distinct from old.to_user
     or new.roommate_profile_id is distinct from old.roommate_profile_id then
    raise exception 'Only the request status can be changed';
  end if;
  if new.status is distinct from old.status and not (
    old.status = 'sent' and new.status in ('accepted','declined')
  ) then
    raise exception 'Invalid roommate request status change';
  end if;
  return new;
end $$;
drop trigger if exists guard_roommate_request_change on public.roommate_requests;
create trigger guard_roommate_request_change before update on public.roommate_requests
  for each row execute function public.guard_roommate_request_change();

-- ============================================================================
-- 12. Ratings: only a student with an APPROVED application for that
--     property may rate it (confirmed rentals keep status 'approved'
--     with confirmed=true, so they are covered). owner_id is derived.
--     Community: type 'Announcement' is admin-only to create or set.
-- ============================================================================
drop policy if exists ratings_write on public.ratings;
drop policy if exists ratings_insert on public.ratings;
create policy ratings_insert on public.ratings for insert
  with check (public.is_admin()
              or (from_user = auth.uid() and exists (
                    select 1 from public.applications a
                    where a.student_id = auth.uid()
                      and a.property_id = ratings.property_id
                      and a.status = 'approved')));
drop policy if exists ratings_update on public.ratings;
create policy ratings_update on public.ratings for update
  using (from_user = auth.uid() or public.is_admin())
  with check (public.is_admin()
              or (from_user = auth.uid() and exists (
                    select 1 from public.applications a
                    where a.student_id = auth.uid()
                      and a.property_id = ratings.property_id
                      and a.status = 'approved')));
drop policy if exists ratings_delete on public.ratings;
create policy ratings_delete on public.ratings for delete
  using (from_user = auth.uid() or public.is_admin());
-- ratings_read (public) unchanged.

create or replace function public.guard_rating_write()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
begin
  if auth.uid() is null or public.is_admin() then
    if tg_op = 'UPDATE' then new.updated_at = now(); end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.from_user is distinct from auth.uid() then
      raise exception 'You can only rate as yourself';
    end if;
    if not exists (select 1 from public.applications a
                   where a.student_id = auth.uid()
                     and a.property_id = new.property_id
                     and a.status = 'approved') then
      raise exception 'Only students with an approved application can rate this property';
    end if;
    select owner_id into v_owner
    from public.properties where id = new.property_id;
    new.owner_id := v_owner;          -- derived, client value ignored
  else
    if new.from_user is distinct from old.from_user
       or new.property_id is distinct from old.property_id
       or new.owner_id is distinct from old.owner_id then
      raise exception 'Rating author/property/owner cannot be changed';
    end if;
    new.updated_at = now();
  end if;
  return new;
end $$;
drop trigger if exists guard_rating_write on public.ratings;
create trigger guard_rating_write before insert or update on public.ratings
  for each row execute function public.guard_rating_write();

drop policy if exists community_write on public.community_posts;
drop policy if exists community_insert on public.community_posts;
create policy community_insert on public.community_posts for insert
  with check (author_id = auth.uid()
              and (lower(type) <> 'announcement' or public.is_admin()));
drop policy if exists community_update on public.community_posts;
create policy community_update on public.community_posts for update
  using (author_id = auth.uid() or public.is_admin())
  with check ((author_id = auth.uid() or public.is_admin())
              and (lower(type) <> 'announcement' or public.is_admin()));
drop policy if exists community_delete on public.community_posts;
create policy community_delete on public.community_posts for delete
  using (author_id = auth.uid() or public.is_admin());
-- community_read (public) unchanged.

create or replace function public.guard_community_post_write()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' and new.author_id is distinct from auth.uid() then
      raise exception 'You can only post as yourself';
    end if;
    if tg_op = 'UPDATE' and new.author_id is distinct from old.author_id then
      raise exception 'Post author cannot be changed';
    end if;
    if lower(coalesce(new.type,'')) = 'announcement' then
      raise exception 'Only an admin can publish announcements';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_community_post_write on public.community_posts;
create trigger guard_community_post_write before insert or update
  on public.community_posts
  for each row execute function public.guard_community_post_write();

-- ============================================================================
-- 13. New tables: contact_messages, user_blocks, price_alerts.
-- ============================================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.profiles(id) on delete set null,
  name text not null check (length(btrim(name)) > 0),
  email text not null check (email like '%@%'),
  subject text,
  message text not null check (length(btrim(message)) > 0),
  status text not null default 'open' check (status in ('open','resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists contact_messages_status_idx
  on public.contact_messages(status, created_at desc);

create table if not exists public.user_blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (blocker_id <> blocked_id),
  unique (blocker_id, blocked_id)
);
create index if not exists user_blocks_blocker_idx on public.user_blocks(blocker_id);

create table if not exists public.price_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.properties(id) on delete cascade,
  target_rent integer not null check (target_rent > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, listing_id)
);
create index if not exists price_alerts_user_idx on public.price_alerts(user_id);
create index if not exists price_alerts_listing_idx on public.price_alerts(listing_id);

alter table public.contact_messages enable row level security;
alter table public.user_blocks enable row level security;
alter table public.price_alerts enable row level security;

-- Contact form: anyone may send (sender_id null for guests, or own id
-- when logged in); only admin reads / resolves / deletes.
drop policy if exists contact_messages_insert on public.contact_messages;
create policy contact_messages_insert on public.contact_messages for insert
  with check (status = 'open'
              and (sender_id is null or sender_id = auth.uid()));
drop policy if exists contact_messages_read on public.contact_messages;
create policy contact_messages_read on public.contact_messages for select
  using (public.is_admin());
drop policy if exists contact_messages_update on public.contact_messages;
create policy contact_messages_update on public.contact_messages for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists contact_messages_delete on public.contact_messages;
create policy contact_messages_delete on public.contact_messages for delete
  using (public.is_admin());

create or replace function public.guard_contact_message_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    if not public.is_admin() then
      raise exception 'Only an admin can update contact messages';
    end if;
    if new.sender_id is distinct from old.sender_id
       or new.name is distinct from old.name
       or new.email is distinct from old.email
       or new.subject is distinct from old.subject
       or new.message is distinct from old.message
       or new.created_at is distinct from old.created_at then
      raise exception 'Only the contact message status can be changed';
    end if;
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_contact_message_change on public.contact_messages;
create trigger guard_contact_message_change before update on public.contact_messages
  for each row execute function public.guard_contact_message_change();

-- Blocks + price alerts: strictly own rows.
drop policy if exists user_blocks_all_own on public.user_blocks;
create policy user_blocks_all_own on public.user_blocks for all
  using (blocker_id = auth.uid())
  with check (blocker_id = auth.uid() and blocker_id <> blocked_id);

drop policy if exists price_alerts_all_own on public.price_alerts;
create policy price_alerts_all_own on public.price_alerts for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create or replace function public.guard_price_alert_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null
     and (new.user_id is distinct from old.user_id
          or new.listing_id is distinct from old.listing_id) then
    raise exception 'Price alert user/listing cannot be changed';
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_price_alert_change on public.price_alerts;
create trigger guard_price_alert_change before update on public.price_alerts
  for each row execute function public.guard_price_alert_change();

-- Now that user_blocks exists, wire the message-insert block check.
drop trigger if exists guard_message_insert on public.messages;
create trigger guard_message_insert before insert on public.messages
  for each row execute function public.guard_message_insert();

-- ============================================================================
-- 14. Storage: verification-docs readable by uploader + ADMIN only
--     (landlords removed). Property photos: update must stay in the
--     uploader's own folder.
-- ============================================================================
drop policy if exists verification_docs_read on storage.objects;
create policy verification_docs_read on storage.objects for select
  using (bucket_id = 'verification-docs' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()));

drop policy if exists property_photos_update on storage.objects;
create policy property_photos_update on storage.objects for update
  using (bucket_id = 'property-photos'
         and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'property-photos'
              and (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================================================
-- 15. Grants for Phase 3 objects (RLS above still restricts rows).
-- ============================================================================
revoke all on public.contact_messages, public.user_blocks, public.price_alerts
  from public, anon;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant select, insert, update, delete on public.user_blocks, public.price_alerts
  to authenticated;
grant all on public.contact_messages, public.user_blocks, public.price_alerts
  to service_role;
-- Re-assert profile privacy after any earlier grant in this file.
revoke select on public.profiles from public, anon;
grant select on public.public_profiles to anon, authenticated;

-- ============================================================================
-- Phase 4 additions (2026-12-21): owner-approved student roommate posts
-- with picture, and profile pictures for every role.
-- Idempotent: safe to re-run the WHOLE file (earlier blocks recreate the
-- looser Phase 1/2 roommate policies, this block then re-applies the
-- strict ones, so the final state is always the Phase 4 state).
-- Conventions as Phase 3: auth.uid() IS NULL = direct SQL / service_role
-- and is allowed through guards; public.is_admin() is the site owner.
-- ============================================================================

-- ---------- roommate post columns ----------
alter table public.roommate_profiles add column if not exists photo_url text;
alter table public.roommate_profiles add column if not exists status text;
alter table public.roommate_profiles add column if not exists rejection_reason text;
alter table public.roommate_profiles add column if not exists reviewed_by uuid
  references public.profiles(id) on delete set null;
alter table public.roommate_profiles add column if not exists reviewed_at timestamptz;
alter table public.roommate_profiles
  add column if not exists updated_at timestamptz not null default now();

-- Existing posts were already public: keep them visible as approved.
-- (New rows get the 'pending' default set below; re-running this file
-- never re-approves a post that is pending/rejected, because only
-- NULL-status rows are touched here.)
update public.roommate_profiles set status = 'approved' where status is null;

alter table public.roommate_profiles alter column status set default 'pending';
alter table public.roommate_profiles alter column status set not null;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'roommate_profiles_status_check'
      and conrelid = 'public.roommate_profiles'::regclass
  ) then
    alter table public.roommate_profiles
      add constraint roommate_profiles_status_check
      check (status in ('pending','approved','rejected'));
  end if;
end $$;
create index if not exists roommate_profiles_status_idx
  on public.roommate_profiles(status);
create index if not exists roommate_profiles_student_idx
  on public.roommate_profiles(student_id);

-- ---------- profile picture column (exists since Phase 1; re-assert) ----------
alter table public.profiles add column if not exists avatar_url text;

-- Directory view must keep exposing avatar_url for community / roommate /
-- inbox avatars (recreate in case the column was just added).
create or replace view public.public_profiles
with (security_invoker = false, security_barrier = true) as
  select id, role, name, area, bio, avatar_url, verification_status,
         show_phone, show_email, created_at
  from public.profiles;
revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated;
grant select on public.public_profiles to service_role;

-- ============================================================================
-- Roommate post RLS:
--   SELECT  approved posts are public; a student also sees their own post
--           in any status; the owner/admin sees all (approval queue).
--   INSERT  students only, own row, starts pending (guard forces it).
--   UPDATE  own row (edit -> back to pending, guard) or admin (approve /
--           reject with reason).
--   DELETE  own row or admin.
-- ============================================================================
alter table public.roommate_profiles enable row level security;

drop policy if exists roommates_read on public.roommate_profiles;
drop policy if exists roommates_write on public.roommate_profiles;
drop policy if exists roommates_select on public.roommate_profiles;
create policy roommates_select on public.roommate_profiles for select
  using (status = 'approved'
         or student_id = auth.uid()
         or public.is_admin());
drop policy if exists roommates_insert on public.roommate_profiles;
create policy roommates_insert on public.roommate_profiles for insert
  with check (student_id = auth.uid()
              and public.my_role() = 'student'
              and status = 'pending'
              and rejection_reason is null
              and reviewed_by is null
              and reviewed_at is null);
drop policy if exists roommates_update on public.roommate_profiles;
create policy roommates_update on public.roommate_profiles for update
  using (student_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or public.is_admin());
drop policy if exists roommates_delete on public.roommate_profiles;
create policy roommates_delete on public.roommate_profiles for delete
  using (student_id = auth.uid() or public.is_admin());

-- Insert guard: a student post can never start approved/reviewed, even if
-- the client sends those fields (upsert INSERT path included).
create or replace function public.guard_roommate_post_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only post a roommate need as yourself';
    end if;
    if public.my_role() is distinct from 'student' then
      raise exception 'Only students can post a roommate need';
    end if;
    new.status := 'pending';
    new.rejection_reason := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists guard_roommate_post_insert on public.roommate_profiles;
create trigger guard_roommate_post_insert before insert on public.roommate_profiles
  for each row execute function public.guard_roommate_post_insert();

-- Update guard:
--   * student editing own post -> forced back to pending, review cleared
--     (re-approval after every edit; cannot self-approve).
--   * admin deciding -> status pending->approved/rejected only, rejection
--     needs a reason, reviewed_by/at stamped by the trigger.
--   * identity columns are immutable for everyone via the API.
create or replace function public.guard_roommate_post_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    new.updated_at := now();
    return new;
  end if;
  if new.id is distinct from old.id
     or new.student_id is distinct from old.student_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Roommate post owner cannot be changed';
  end if;
  if public.is_admin() then
    if new.status is distinct from old.status then
      if old.status is distinct from 'pending'
         or new.status not in ('approved','rejected') then
        raise exception 'Only a pending roommate post can be approved or rejected';
      end if;
      if new.status = 'rejected'
         and coalesce(btrim(new.rejection_reason), '') = '' then
        raise exception 'A rejection reason is required';
      end if;
      if new.status = 'approved' then
        new.rejection_reason := null;
      end if;
      new.reviewed_by := auth.uid();
      new.reviewed_at := now();
    end if;
  else
    if auth.uid() is distinct from old.student_id then
      raise exception 'You can only edit your own roommate post';
    end if;
    new.status := 'pending';
    new.rejection_reason := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists guard_roommate_post_change on public.roommate_profiles;
create trigger guard_roommate_post_change before update on public.roommate_profiles
  for each row execute function public.guard_roommate_post_change();

-- ============================================================================
-- Roommate requests: only to APPROVED posts.
-- ============================================================================
drop policy if exists roommate_requests_insert on public.roommate_requests;
create policy roommate_requests_insert on public.roommate_requests for insert
  with check (from_user = auth.uid() and status = 'sent'
              and from_user is distinct from to_user
              and exists (select 1 from public.roommate_profiles rp
                          where rp.id = roommate_requests.roommate_profile_id
                            and rp.student_id = roommate_requests.to_user
                            and rp.status = 'approved'));

create or replace function public.guard_roommate_request_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_to uuid;
  v_status text;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.from_user is distinct from auth.uid() then
      raise exception 'You can only send roommate requests as yourself';
    end if;
    select student_id, status into v_to, v_status
    from public.roommate_profiles where id = new.roommate_profile_id;
    if not found then
      raise exception 'Roommate profile not found';
    end if;
    if v_status is distinct from 'approved' then
      raise exception 'This roommate post is not approved yet';
    end if;
    if v_to is not distinct from auth.uid() then
      raise exception 'You cannot send a roommate request to yourself';
    end if;
    new.to_user := v_to;              -- derived, client value ignored
    new.status := 'sent';
  end if;
  return new;
end $$;
drop trigger if exists guard_roommate_request_insert on public.roommate_requests;
create trigger guard_roommate_request_insert before insert on public.roommate_requests
  for each row execute function public.guard_roommate_request_insert();

-- ============================================================================
-- Storage: profile + roommate pictures live in the public property-photos
-- bucket, uploaded into the user's own folder (auth.uid()/...). Re-assert
-- the policies so avatar/roommate uploads work for every role.
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('property-photos','property-photos',true)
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
  using (bucket_id = 'property-photos'
         and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'property-photos'
              and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists property_photos_delete on storage.objects;
create policy property_photos_delete on storage.objects for delete
  using (bucket_id = 'property-photos'
         and ((storage.foldername(name))[1] = auth.uid()::text
              or public.is_admin()));

-- ============================================================================
-- Grants (RLS above still restricts rows).
-- ============================================================================
grant select on public.roommate_profiles to anon;
grant select, insert, update, delete on public.roommate_profiles to authenticated;
grant all on public.roommate_profiles to service_role;
grant select on public.public_profiles to anon, authenticated;

-- ===========================================================================
-- Phase 5 additions (2026-12-21): 2nd-QA schema fixes.
-- Idempotent: safe to re-run the WHOLE file (earlier blocks recreate the
-- looser Phase 1-4 policies/grants/guards, this block then re-applies the
-- strict Phase 5 state, so the final state is always the Phase 5 state).
-- Compatible with live data (11 admin-owned published listings, 1 admin
-- user, roommate_profiles with status/photo_url).
-- Conventions as Phase 3/4: auth.uid() IS NULL = direct SQL / service_role
-- and is allowed through guards; public.is_admin() is the site owner.
--
-- APP WIRING REQUIRED BY THIS BLOCK (see per-section comments):
--   * properties: NEVER select * / contact. Select explicit columns
--     (contact is not readable by anon/authenticated at all -- column
--     privileges). Reveal contact via rpc get_property_contact(id).
--     Insert/update may still WRITE contact, but RETURNING must not
--     include contact or * (use .select('id')).
--   * rental_posts: NEVER select * / verification_photo. Select explicit
--     columns; admin/uploader get the storage path via rpc
--     get_rental_verification_photo(id), then createSignedUrl as before.
--     On accept, set listing_id to the created property id in the same
--     update that sets status='accepted'.
--   * categories table now persists admin categories (shape in section 7).
--   * maintenance photos: upload to PRIVATE bucket 'maintenance-photos',
--     store the storage PATH in maintenance_requests.photo, display via
--     createSignedUrl (student/owner/admin can read).
-- ===========================================================================

-- ---------- helpers ----------
-- True when two users have a real relationship through the marketplace.
-- Used to gate notification inserts (no notifying strangers).
create or replace function public.users_related(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select a is not null and b is not null and a <> b and (
    exists (select 1 from public.applications x
            where (x.student_id = a and x.owner_id = b)
               or (x.student_id = b and x.owner_id = a))
    or exists (select 1 from public.conversations x
               where (x.student_id = a and x.landlord_id = b)
                  or (x.student_id = b and x.landlord_id = a))
    or exists (select 1 from public.maintenance_requests x
               where (x.student_id = a and x.owner_id = b)
                  or (x.student_id = b and x.owner_id = a))
    or exists (select 1 from public.wanted_offers x
               where (x.landlord_id = a and x.student_id = b)
                  or (x.landlord_id = b and x.student_id = a))
    or exists (select 1 from public.roommate_requests x
               where (x.from_user = a and x.to_user = b)
                  or (x.from_user = b and x.to_user = a))
    or exists (select 1 from public.ratings x
               where (x.from_user = a and x.owner_id = b)
                  or (x.from_user = b and x.owner_id = a))
    or exists (select 1 from public.community_comments c
               join public.community_posts p on p.id = c.post_id
               where (c.author_id = a and p.author_id = b)
                  or (c.author_id = b and p.author_id = a))
    or exists (select 1 from public.community_likes l
               join public.community_posts p on p.id = l.post_id
               where (l.user_id = a and p.author_id = b)
                  or (l.user_id = b and p.author_id = a))
  );
$$;
revoke all on function public.users_related(uuid, uuid) from public, anon;
grant execute on function public.users_related(uuid, uuid) to authenticated;

-- Light-touch image reference validation (section 10): https URL, seed
-- asset path (assets/...), or a relative storage path (uid/file.jpg).
-- Rejects http:, data:, javascript:, protocol-relative and traversal.
create or replace function public.is_valid_image_ref(ref text)
returns boolean language sql immutable as $$
  select ref is null
      or btrim(ref) = ''
      or ref ~ '^https://[^[:space:]]+$'
      or (ref ~ '^[A-Za-z0-9][A-Za-z0-9._/-]*$'
          and ref not like '%..%' and ref not like '%//%');
$$;
create or replace function public.image_refs_valid(refs text[])
returns boolean language plpgsql immutable as $$
declare r text;
begin
  if refs is null then return true; end if;
  foreach r in array refs loop
    if not public.is_valid_image_ref(r) then return false; end if;
  end loop;
  return true;
end $$;

-- ===========================================================================
-- 1. Applications: a student may RESUBMIT their own rejected/cancelled
--    application back to pending with updated fields (unique student+
--    property means resubmit is an UPDATE, not a new INSERT). Resubmit
--    clears reject_reason/confirmed and requires the listing to still be
--    published. Self-approve / self-confirm stay blocked.
-- ===========================================================================
create or replace function public.guard_application_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_resubmit boolean := false;
  v_prop_status text;
begin
  if auth.uid() is null then
    new.updated_at = now(); return new;
  end if;
  if new.student_id is distinct from old.student_id
     or new.property_id is distinct from old.property_id
     or new.owner_id is distinct from old.owner_id then
    raise exception 'Application student/property/owner cannot be changed';
  end if;
  if new.confirmed and new.status <> 'approved' then
    raise exception 'Only an approved application can be confirmed';
  end if;

  if public.is_admin() then
    new.updated_at = now(); return new;
  end if;

  if auth.uid() = old.owner_id then
    if new.confirmed is distinct from old.confirmed
       or new.student_name is distinct from old.student_name
       or new.student_id_text is distinct from old.student_id_text
       or new.department is distinct from old.department
       or new.phone is distinct from old.phone
       or new.move_in_date is distinct from old.move_in_date
       or new.message is distinct from old.message then
      raise exception 'Owners can only change application status/reject reason';
    end if;
    if new.status is distinct from old.status and not (
         (old.status = 'pending'      and new.status in ('under_review','approved','rejected'))
      or (old.status = 'under_review' and new.status in ('pending','approved','rejected'))
      or (old.status = 'approved' and not old.confirmed and new.status = 'rejected')
      or (old.status = 'rejected'     and new.status = 'under_review')
    ) then
      raise exception 'Invalid application status change';
    end if;
  elsif auth.uid() = old.student_id then
    v_resubmit := old.status in ('rejected','cancelled')
                  and new.status = 'pending';
    if v_resubmit then
      select status into v_prop_status
      from public.properties where id = old.property_id;
      if v_prop_status is distinct from 'published' then
        raise exception 'You can only resubmit to a published listing';
      end if;
      if new.confirmed then
        raise exception 'A resubmitted application cannot be confirmed';
      end if;
      new.confirmed := false;
      new.reject_reason := null;   -- cleared by trigger, not by student
    elsif new.reject_reason is distinct from old.reject_reason then
      raise exception 'Students cannot change the reject reason';
    end if;
    if new.confirmed is distinct from old.confirmed then
      if not (old.confirmed = false and new.confirmed = true
              and old.status = 'approved' and new.status = 'approved') then
        raise exception 'You can only confirm an approved application';
      end if;
    end if;
    if new.status is distinct from old.status and not v_resubmit then
      if not (new.status = 'cancelled' and not old.confirmed
              and old.status in ('pending','under_review','approved')) then
        raise exception 'Students can only cancel or resubmit their own application';
      end if;
    end if;
    -- Details freeze once decided, except on resubmit (updated fields).
    if not v_resubmit and old.status not in ('pending','under_review') and (
         new.student_name is distinct from old.student_name
      or new.student_id_text is distinct from old.student_id_text
      or new.department is distinct from old.department
      or new.phone is distinct from old.phone
      or new.move_in_date is distinct from old.move_in_date
      or new.message is distinct from old.message) then
      raise exception 'Application details cannot be edited after a decision';
    end if;
  else
    raise exception 'Not allowed to change this application';
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_application_change on public.applications;
create trigger guard_application_change before update on public.applications
  for each row execute function public.guard_application_change();

-- ===========================================================================
-- 2. Property contact privacy.
--    Mechanism: COLUMN privileges. A table-level SELECT grant would
--    override any column revoke, so table SELECT is revoked from
--    anon/authenticated and re-granted column-by-column EXCLUDING
--    properties.contact. PostgREST therefore rejects select=* and
--    select=contact for API roles; explicit column lists work. INSERT /
--    UPDATE stay table-level so owners can still write contact, but
--    RETURNING contact/* fails -- app must use .select('id').
--    NOTE: any FUTURE properties column needs an explicit column grant
--    here or the app cannot read it.
--    Reveal path: rpc get_property_contact(p_property_id) returns text
--    or null. Allowed: property owner, admin, approved applicant, or
--    (owner profile show_phone=true AND requester is a verified student
--    AND listing published). Anon always gets null (copy: log in).
--    public_profiles verified: id/role/name/area/bio/avatar_url/
--    verification_status/show_phone/show_email/created_at only -- no
--    email, phone or student_id. Email lives only in auth.users;
--    get_user_contact() below respects show_phone/show_email.
-- ===========================================================================
create or replace view public.public_profiles
with (security_invoker = false, security_barrier = true) as
  select id, role, name, area, bio, avatar_url, verification_status,
         show_phone, show_email, created_at
  from public.profiles;
revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated;
grant select on public.public_profiles to service_role;
revoke select on public.profiles from public, anon;

create or replace function public.get_property_contact(p_property_id uuid)
returns text language plpgsql stable security definer
set search_path = public as $$
declare
  v_contact text;
  v_owner uuid;
  v_status text;
begin
  if auth.uid() is null then
    return null;                     -- anon: log in to see contact
  end if;
  select contact, owner_id, status into v_contact, v_owner, v_status
  from public.properties where id = p_property_id;
  if not found or v_contact is null then
    return null;
  end if;
  if public.is_admin() or v_owner is not distinct from auth.uid() then
    return v_contact;
  end if;
  if exists (select 1 from public.applications a
             where a.property_id = p_property_id
               and a.student_id = auth.uid()
               and a.status = 'approved') then
    return v_contact;
  end if;
  if v_status = 'published'
     and exists (select 1 from public.profiles o
                 where o.id = v_owner and o.show_phone)
     and exists (select 1 from public.profiles me
                 where me.id = auth.uid()
                   and me.role = 'student'
                   and me.verification_status = 'verified') then
    return v_contact;
  end if;
  return null;
end $$;
revoke all on function public.get_property_contact(uuid) from public;
grant execute on function public.get_property_contact(uuid)
  to anon, authenticated;

-- Phone/email reveal respecting the owner's show_phone/show_email.
-- Self/admin: both. Verified student: phone iff show_phone, email iff
-- show_email. Everyone else: nulls. No row if the user does not exist.
create or replace function public.get_user_contact(p_user_id uuid)
returns table(phone text, email text)
language plpgsql stable security definer set search_path = public as $$
declare
  v_phone text;
  v_email text;
  v_show_phone boolean;
  v_show_email boolean;
  v_verified_student boolean;
begin
  if auth.uid() is null then
    return;
  end if;
  select p.phone, u.email, p.show_phone, p.show_email
    into v_phone, v_email, v_show_phone, v_show_email
  from public.profiles p
  left join auth.users u on u.id = p.id
  where p.id = p_user_id;
  if not found then
    return;
  end if;
  if public.is_admin() or p_user_id = auth.uid() then
    phone := v_phone; email := v_email; return next; return;
  end if;
  select exists (select 1 from public.profiles me
                 where me.id = auth.uid()
                   and me.role = 'student'
                   and me.verification_status = 'verified')
    into v_verified_student;
  phone := case when v_show_phone and v_verified_student
                then v_phone else null end;
  email := case when v_show_email and v_verified_student
                then v_email else null end;
  return next;
end $$;
revoke all on function public.get_user_contact(uuid) from public, anon;
grant execute on function public.get_user_contact(uuid) to authenticated;

revoke select on public.properties from public, anon, authenticated;
grant select (id, owner_id, owner_name, owner_verified, title, description,
              rent, deposit, extra, type, area, address, lat, lng, beds,
              baths, facilities, rules, photos, available_from, featured,
              status, created_at, updated_at)
  on public.properties to anon, authenticated;
grant insert, update, delete on public.properties to authenticated;
grant all on public.properties to service_role;

-- ===========================================================================
-- 3. Rental posts: verification_photo is not API-readable (same column-
--    privilege mechanism as properties.contact). App must select explicit
--    columns (no *, no verification_photo); admin/uploader fetch the
--    private storage path via rpc get_rental_verification_photo(id) and
--    then createSignedUrl('verification-docs', path) as before.
--    listing_id links an accepted post to the property created from it:
--    students can never set it; the admin accept update sets it together
--    with status='accepted' (FK validates the property exists).
-- ===========================================================================
alter table public.rental_posts
  add column if not exists listing_id uuid
  references public.properties(id) on delete set null;
create index if not exists rental_posts_listing_idx
  on public.rental_posts(listing_id);

create or replace function public.get_rental_verification_photo(p_post_id uuid)
returns text language plpgsql stable security definer
set search_path = public as $$
declare
  v_photo text;
  v_student uuid;
begin
  if auth.uid() is null then
    return null;
  end if;
  select verification_photo, student_id into v_photo, v_student
  from public.rental_posts where id = p_post_id;
  if not found then
    return null;
  end if;
  if public.is_admin() or v_student is not distinct from auth.uid() then
    return v_photo;
  end if;
  return null;
end $$;
revoke all on function public.get_rental_verification_photo(uuid)
  from public, anon;
grant execute on function public.get_rental_verification_photo(uuid)
  to authenticated;

create or replace function public.guard_rental_post_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only post a rental for yourself';
    end if;
    new.status := 'pending';
    new.reject_reason := null;
    new.reviewed_by := null;
    new.listing_id := null;
  end if;
  return new;
end $$;
drop trigger if exists guard_rental_post_insert on public.rental_posts;
create trigger guard_rental_post_insert before insert on public.rental_posts
  for each row execute function public.guard_rental_post_insert();

create or replace function public.guard_rental_post_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    new.updated_at = now(); return new;
  end if;
  if new.student_id is distinct from old.student_id then
    raise exception 'Rental post student cannot be changed';
  end if;
  if public.is_admin() then
    if new.status is distinct from old.status
       and new.status in ('accepted','rejected') then
      new.reviewed_by := auth.uid();
    end if;
    -- listing_id may be set by admin on accept (FK-checked); clearing it
    -- is allowed so a wrong link can be fixed.
    new.updated_at = now(); return new;
  end if;
  if auth.uid() is distinct from old.student_id then
    raise exception 'Only an admin can review rental posts';
  end if;
  if old.status <> 'pending' then
    raise exception 'A reviewed rental post cannot be edited';
  end if;
  if new.status is distinct from old.status
     or new.reject_reason is distinct from old.reject_reason
     or new.reviewed_by is distinct from old.reviewed_by
     or new.listing_id is distinct from old.listing_id then
    raise exception 'Only an admin can review rental posts';
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_rental_post_change on public.rental_posts;
create trigger guard_rental_post_change before update on public.rental_posts
  for each row execute function public.guard_rental_post_change();

revoke select on public.rental_posts from public, anon, authenticated;
grant select (id, student_id, student_name, title, description, rent,
              location, area, type, lat, lng, distance_km, facilities,
              photos, status, reject_reason, reviewed_by, listing_id,
              created_at, updated_at)
  on public.rental_posts to anon, authenticated;
grant insert, update, delete on public.rental_posts to authenticated;
grant all on public.rental_posts to service_role;

-- ===========================================================================
-- 4. Roommate posts: picture is REQUIRED. Student insert/edit without a
--    photo_url is rejected; admin approval requires a photo. Existing
--    approved rows with no photo go back to pending for re-review
--    (only those rows; re-running is a no-op once photos are added,
--    because approval without a photo is now impossible).
--    Admin approve/reject only from pending (Phase 4, kept).
-- ===========================================================================
create or replace function public.guard_roommate_post_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only post a roommate need as yourself';
    end if;
    if public.my_role() is distinct from 'student' then
      raise exception 'Only students can post a roommate need';
    end if;
    if coalesce(btrim(new.photo_url), '') = '' then
      raise exception 'A picture is required for a roommate post';
    end if;
    new.status := 'pending';
    new.rejection_reason := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
  elsif auth.uid() is not null and new.status = 'approved'
        and coalesce(btrim(new.photo_url), '') = '' then
    raise exception 'A roommate post cannot be approved without a picture';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists guard_roommate_post_insert on public.roommate_profiles;
create trigger guard_roommate_post_insert before insert on public.roommate_profiles
  for each row execute function public.guard_roommate_post_insert();

create or replace function public.guard_roommate_post_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    new.updated_at := now();
    return new;
  end if;
  if new.id is distinct from old.id
     or new.student_id is distinct from old.student_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Roommate post owner cannot be changed';
  end if;
  if public.is_admin() then
    if new.status is distinct from old.status then
      if old.status is distinct from 'pending'
         or new.status not in ('approved','rejected') then
        raise exception 'Only a pending roommate post can be approved or rejected';
      end if;
      if new.status = 'approved'
         and coalesce(btrim(new.photo_url), '') = '' then
        raise exception 'A roommate post cannot be approved without a picture';
      end if;
      if new.status = 'rejected'
         and coalesce(btrim(new.rejection_reason), '') = '' then
        raise exception 'A rejection reason is required';
      end if;
      if new.status = 'approved' then
        new.rejection_reason := null;
      end if;
      new.reviewed_by := auth.uid();
      new.reviewed_at := now();
    end if;
  else
    if auth.uid() is distinct from old.student_id then
      raise exception 'You can only edit your own roommate post';
    end if;
    if coalesce(btrim(new.photo_url), '') = '' then
      raise exception 'A picture is required for a roommate post';
    end if;
    new.status := 'pending';
    new.rejection_reason := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists guard_roommate_post_change on public.roommate_profiles;
create trigger guard_roommate_post_change before update on public.roommate_profiles
  for each row execute function public.guard_roommate_post_change();

update public.roommate_profiles
set status = 'pending', rejection_reason = null,
    reviewed_by = null, reviewed_at = null
where status = 'approved'
  and coalesce(btrim(photo_url), '') = '';

-- ===========================================================================
-- 5. API eligibility guards.
--    notifications: sender must be the caller AND (admin, OR recipient is
--    admin, OR sender/recipient are related, OR self-notification).
--    No type column exists, so relationship replaces the system-type list.
--    conversations: caller is a party (or admin) AND a real relationship
--    exists (published property of the landlord / application / wanted
--    offer / accepted roommate request / admin party).
--    payments: approved application required, amount > 0, starts pending.
--    maintenance: approved-application tenancy required; notes append-only.
--    wanted offers: landlord (or admin) + wanted post open.
--    roommate requests: student only + target post approved.
-- ===========================================================================
drop policy if exists notifications_insert on public.notifications;
create policy notifications_insert on public.notifications for insert
  with check (sender_id = auth.uid()
              and (public.is_admin()
                   or user_id = auth.uid()
                   or exists (select 1 from public.profiles p
                              where p.id = notifications.user_id
                                and p.role = 'admin')
                   or public.users_related(auth.uid(), user_id)));

create or replace function public.guard_notification_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.sender_id is distinct from auth.uid() then
      raise exception 'You can only send notifications as yourself';
    end if;
    if new.user_id is distinct from auth.uid()
       and not exists (select 1 from public.profiles p
                       where p.id = new.user_id and p.role = 'admin')
       and not public.users_related(auth.uid(), new.user_id) then
      raise exception 'You can only notify users you are connected with';
    end if;
    new.is_read := false;
  end if;
  return new;
end $$;
drop trigger if exists guard_notification_insert on public.notifications;
create trigger guard_notification_insert before insert on public.notifications
  for each row execute function public.guard_notification_insert();

drop policy if exists conversations_insert on public.conversations;
create policy conversations_insert on public.conversations for insert
  with check (public.is_admin()
              or student_id = auth.uid()
              or landlord_id = auth.uid());

create or replace function public.guard_conversation_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if new.student_id is not distinct from new.landlord_id then
    raise exception 'A conversation needs two different users';
  end if;
  if auth.uid() is distinct from new.student_id
     and auth.uid() is distinct from new.landlord_id then
    raise exception 'You can only start conversations you are part of';
  end if;
  if exists (select 1 from public.profiles p
             where p.id in (new.student_id, new.landlord_id)
               and p.role = 'admin') then
    return new;                       -- admin party (support thread)
  end if;
  -- Property enquiry / application: the STUDENT may message the owner
  -- about a published listing; the owner may message back once the
  -- student has applied to it (any status).
  if new.property_id is not null and exists (
       select 1 from public.properties pr
       where pr.id = new.property_id
         and pr.owner_id = new.landlord_id
         and ((pr.status = 'published' and auth.uid() = new.student_id)
              or exists (select 1 from public.applications a
                         where a.property_id = pr.id
                           and a.student_id = new.student_id))) then
    return new;
  end if;
  -- Any application between the two parties.
  if exists (select 1 from public.applications a
             where a.student_id = new.student_id
               and a.owner_id = new.landlord_id) then
    return new;
  end if;
  -- Wanted offer from this landlord to this student.
  if exists (select 1 from public.wanted_offers w
             where w.landlord_id = new.landlord_id
               and w.student_id = new.student_id) then
    return new;
  end if;
  -- Accepted roommate request (either direction; party columns reused).
  if exists (select 1 from public.roommate_requests r
             where r.status = 'accepted'
               and ((r.from_user = new.student_id and r.to_user = new.landlord_id)
                 or (r.from_user = new.landlord_id and r.to_user = new.student_id))) then
    return new;
  end if;
  raise exception 'You need a listing, application, offer or accepted roommate request to message this user';
end $$;
drop trigger if exists guard_conversation_insert on public.conversations;
create trigger guard_conversation_insert before insert on public.conversations
  for each row execute function public.guard_conversation_insert();

create or replace function public.guard_payment_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_app_id uuid;
  v_app_property uuid;
  v_owner uuid;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only record payments for yourself';
    end if;
    if coalesce(new.amount, 0) <= 0 then
      raise exception 'Payment amount must be greater than zero';
    end if;
    new.status := 'pending';
    if new.application_id is not null then
      select id, property_id into v_app_id, v_app_property
      from public.applications
      where id = new.application_id
        and student_id = auth.uid()
        and status = 'approved';
      if not found then
        raise exception 'Payments need your approved application';
      end if;
      if new.property_id is not null
         and new.property_id is distinct from v_app_property then
        raise exception 'Payment property does not match the application';
      end if;
      new.property_id := v_app_property;
    else
      if new.property_id is null then
        raise exception 'Payments need an approved application and property';
      end if;
      select id into v_app_id
      from public.applications
      where student_id = auth.uid()
        and property_id = new.property_id
        and status = 'approved';
      if not found then
        raise exception 'Payments need your approved application for this property';
      end if;
      new.application_id := v_app_id;  -- derived, client value ignored
    end if;
    select owner_id into v_owner
    from public.properties where id = new.property_id;
    new.owner_id := v_owner;          -- derived, client value ignored
  end if;
  return new;
end $$;
drop trigger if exists guard_payment_insert on public.payments;
create trigger guard_payment_insert before insert on public.payments
  for each row execute function public.guard_payment_insert();

create or replace function public.guard_maintenance_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only raise maintenance requests for yourself';
    end if;
    if new.property_id is null then
      raise exception 'Maintenance requests need your rented property';
    end if;
    if not exists (select 1 from public.applications a
                   where a.student_id = auth.uid()
                     and a.property_id = new.property_id
                     and a.status = 'approved') then
      raise exception 'Only tenants with an approved application can raise maintenance requests';
    end if;
    if new.notes is null or jsonb_typeof(new.notes) <> 'array' then
      new.notes := '[]'::jsonb;
    end if;
    new.status := 'pending';
    select owner_id into v_owner
    from public.properties where id = new.property_id;
    new.owner_id := v_owner;          -- derived, client value ignored
  end if;
  return new;
end $$;
drop trigger if exists guard_maintenance_insert on public.maintenance_requests;
create trigger guard_maintenance_insert before insert on public.maintenance_requests
  for each row execute function public.guard_maintenance_insert();

-- Maintenance notes are APPEND-ONLY for everyone via the API (admin
-- included): the old array must be an exact prefix of the new array.
create or replace function public.guard_maintenance_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    new.updated_at = now(); return new;
  end if;
  if jsonb_typeof(coalesce(new.notes, '[]'::jsonb)) <> 'array'
     or jsonb_array_length(coalesce(new.notes, '[]'::jsonb))
        < jsonb_array_length(coalesce(old.notes, '[]'::jsonb))
     or exists (select 1
                from jsonb_array_elements(coalesce(old.notes, '[]'::jsonb))
                     with ordinality as o(elem, idx)
                where new.notes -> (o.idx - 1)::int is distinct from o.elem) then
    raise exception 'Maintenance notes are append-only';
  end if;
  if public.is_admin() then
    new.updated_at = now(); return new;
  end if;
  if new.student_id is distinct from old.student_id
     or new.property_id is distinct from old.property_id
     or new.owner_id is distinct from old.owner_id then
    raise exception 'Maintenance student/property/owner cannot be changed';
  end if;
  if auth.uid() = old.owner_id and auth.uid() is distinct from old.student_id then
    if new.issue is distinct from old.issue
       or new.category is distinct from old.category
       or new.priority is distinct from old.priority
       or new.description is distinct from old.description
       or new.photo is distinct from old.photo then
      raise exception 'Owners can only change maintenance status/notes';
    end if;
    if new.status is distinct from old.status and not (
         (old.status = 'pending'     and new.status in ('in_progress','resolved','rejected'))
      or (old.status = 'in_progress' and new.status in ('pending','resolved','rejected'))
      or (old.status = 'resolved'    and new.status = 'in_progress')
      or (old.status = 'rejected'    and new.status = 'pending')
    ) then
      raise exception 'Invalid maintenance status change';
    end if;
  elsif auth.uid() = old.student_id then
    if new.status is distinct from old.status then
      raise exception 'Only the owner or an admin can change maintenance status';
    end if;
  else
    raise exception 'Not allowed to change this maintenance request';
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_maintenance_change on public.maintenance_requests;
create trigger guard_maintenance_change before update on public.maintenance_requests
  for each row execute function public.guard_maintenance_change();

drop policy if exists wanted_offers_insert on public.wanted_offers;
create policy wanted_offers_insert on public.wanted_offers for insert
  with check (public.is_admin()
              or (landlord_id = auth.uid()
                  and public.my_role() = 'landlord'
                  and status = 'pending'
                  and exists (select 1 from public.wanted_posts w
                              where w.id = wanted_offers.wanted_id
                                and w.student_id = wanted_offers.student_id
                                and w.status = 'open')));

create or replace function public.guard_wanted_offer_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_student uuid;
  v_status text;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.landlord_id is distinct from auth.uid() then
      raise exception 'You can only make offers as yourself';
    end if;
    if public.my_role() is distinct from 'landlord' then
      raise exception 'Only landlords can make wanted offers';
    end if;
    select student_id, status into v_student, v_status
    from public.wanted_posts where id = new.wanted_id;
    if not found then
      raise exception 'Wanted post not found';
    end if;
    if v_status is distinct from 'open' then
      raise exception 'This wanted post is not open';
    end if;
    if v_student is not distinct from auth.uid() then
      raise exception 'You cannot make an offer on your own wanted post';
    end if;
    new.student_id := v_student;      -- derived, client value ignored
    new.status := 'pending';
  end if;
  return new;
end $$;
drop trigger if exists guard_wanted_offer_insert on public.wanted_offers;
create trigger guard_wanted_offer_insert before insert on public.wanted_offers
  for each row execute function public.guard_wanted_offer_insert();

drop policy if exists roommate_requests_insert on public.roommate_requests;
create policy roommate_requests_insert on public.roommate_requests for insert
  with check (from_user = auth.uid()
              and public.my_role() = 'student'
              and status = 'sent'
              and from_user is distinct from to_user
              and exists (select 1 from public.roommate_profiles rp
                          where rp.id = roommate_requests.roommate_profile_id
                            and rp.student_id = roommate_requests.to_user
                            and rp.status = 'approved'));

create or replace function public.guard_roommate_request_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_to uuid;
  v_status text;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.from_user is distinct from auth.uid() then
      raise exception 'You can only send roommate requests as yourself';
    end if;
    if public.my_role() is distinct from 'student' then
      raise exception 'Only students can send roommate requests';
    end if;
    select student_id, status into v_to, v_status
    from public.roommate_profiles where id = new.roommate_profile_id;
    if not found then
      raise exception 'Roommate profile not found';
    end if;
    if v_status is distinct from 'approved' then
      raise exception 'This roommate post is not approved yet';
    end if;
    if v_to is not distinct from auth.uid() then
      raise exception 'You cannot send a roommate request to yourself';
    end if;
    new.to_user := v_to;              -- derived, client value ignored
    new.status := 'sent';
  end if;
  return new;
end $$;
drop trigger if exists guard_roommate_request_insert on public.roommate_requests;
create trigger guard_roommate_request_insert before insert on public.roommate_requests
  for each row execute function public.guard_roommate_request_insert();

-- ===========================================================================
-- 6. Published-listing edits go back to pending; verified identity lock.
--    A non-admin editing substantive fields of a PUBLISHED listing (status
--    left as published) demotes it to pending + unfeatured for admin
--    re-approval. Pause/rent status changes alone do not demote. Admin
--    edits keep status. A verified user changing name/student_id/
--    ownership_info drops back to verification pending (admin excepted);
--    avatar/bio/area/phone/show_* edits stay free.
-- ===========================================================================
create or replace function public.guard_property_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.owner_id is distinct from old.owner_id then
      raise exception 'Listing owner cannot be changed';
    end if;
    if new.featured is distinct from old.featured then
      raise exception 'Only an admin can feature a listing';
    end if;
    if new.owner_verified is distinct from old.owner_verified then
      raise exception 'Only an admin can change owner verification';
    end if;
    if new.status is distinct from old.status then
      if not (
        (old.status = 'published' and new.status in ('paused','rented'))
        or (old.status = 'paused'   and new.status in ('pending','rented'))
        or (old.status = 'rented'   and new.status = 'pending')
        or (old.status = 'rejected' and new.status = 'pending')
        or (old.status = 'pending'  and new.status = 'paused')
      ) then
        raise exception 'Only an admin can publish or reject a listing';
      end if;
    elsif old.status = 'published' and (
         new.title is distinct from old.title
      or new.description is distinct from old.description
      or new.rent is distinct from old.rent
      or new.deposit is distinct from old.deposit
      or new.extra is distinct from old.extra
      or new.type is distinct from old.type
      or new.area is distinct from old.area
      or new.address is distinct from old.address
      or new.lat is distinct from old.lat
      or new.lng is distinct from old.lng
      or new.beds is distinct from old.beds
      or new.baths is distinct from old.baths
      or new.facilities is distinct from old.facilities
      or new.rules is distinct from old.rules
      or new.photos is distinct from old.photos
      or new.contact is distinct from old.contact
      or new.available_from is distinct from old.available_from
      or new.owner_name is distinct from old.owner_name) then
      new.status := 'pending';        -- edited live listing: re-approve
      new.featured := false;
    end if;
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_property_change on public.properties;
create trigger guard_property_change before update on public.properties
  for each row execute function public.guard_property_change();

create or replace function public.guard_profile_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.id is distinct from old.id then
      raise exception 'Profile id cannot be changed';
    end if;
    if new.role is distinct from old.role then
      raise exception 'Only an admin can change account roles';
    end if;
    if old.verification_status = 'verified'
       and (new.name is distinct from old.name
         or new.student_id is distinct from old.student_id
         or new.ownership_info is distinct from old.ownership_info) then
      new.verification_status := 'pending';  -- identity changed: re-verify
    elsif new.verification_status is distinct from old.verification_status then
      raise exception 'Only an admin can change verification status';
    end if;
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_profile_change on public.profiles;
create trigger guard_profile_change before update on public.profiles
  for each row execute function public.guard_profile_change();

-- ===========================================================================
-- 7. Categories persist. Shape: id uuid, name text unique, description
--    text, sort int, active boolean, created_at, updated_at.
--    Public read of ACTIVE categories (admin also sees inactive so they
--    can re-enable); admin-only write. Seeded with the app's current
--    categories (app.js seed) -- on conflict do nothing, so admin edits
--    survive re-runs. properties.type stays free text (filter label),
--    it is not a foreign key.
-- ===========================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(btrim(name)) > 0),
  description text,
  sort integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.categories enable row level security;

drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select
  using (active or public.is_admin());
drop policy if exists categories_insert on public.categories;
create policy categories_insert on public.categories for insert
  with check (public.is_admin());
drop policy if exists categories_update on public.categories;
create policy categories_update on public.categories for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists categories_delete on public.categories;
create policy categories_delete on public.categories for delete
  using (public.is_admin());

create or replace function public.touch_category()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists touch_category on public.categories;
create trigger touch_category before update on public.categories
  for each row execute function public.touch_category();

insert into public.categories (name, description, sort, active) values
  ('Single room', 'A private room for an individual tenant.', 1, true),
  ('Shared',      'A room or flat shared with other tenants.', 2, true),
  ('Mess',        'A student boarding arrangement with shared services.', 3, true),
  ('Sublet',      'A rental offered for part of an existing lease.', 4, true),
  ('Apartment',   'A full flat rented to one tenant or a group.', 5, true)
on conflict (name) do nothing;

revoke all on public.categories from public, anon;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;

-- ===========================================================================
-- 8. Storage: 5 MB + image-only limits on all buckets; NEW private
--    'maintenance-photos' bucket (maintenance photos were uploaded to
--    the public property-photos bucket). App wiring: upload maintenance
--    photos to maintenance-photos under auth.uid()/..., store the PATH
--    in maintenance_requests.photo, display with createSignedUrl.
--    Read: uploader, admin, or the property owner of the maintenance
--    request whose photo column matches the object path.
-- ===========================================================================
insert into storage.buckets
  (id, name, public, file_size_limit, allowed_mime_types)
values
  ('property-photos', 'property-photos', true, 5242880,
   array['image/jpeg','image/png','image/webp']),
  ('verification-docs', 'verification-docs', false, 5242880,
   array['image/jpeg','image/png','image/webp']),
  ('maintenance-photos', 'maintenance-photos', false, 5242880,
   array['image/jpeg','image/png','image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists property_photos_read on storage.objects;
create policy property_photos_read on storage.objects for select
  using (bucket_id = 'property-photos');
drop policy if exists property_photos_insert on storage.objects;
create policy property_photos_insert on storage.objects for insert
  with check (bucket_id = 'property-photos' and auth.uid() is not null
              and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists property_photos_update on storage.objects;
create policy property_photos_update on storage.objects for update
  using (bucket_id = 'property-photos'
         and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'property-photos'
              and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists property_photos_delete on storage.objects;
create policy property_photos_delete on storage.objects for delete
  using (bucket_id = 'property-photos'
         and ((storage.foldername(name))[1] = auth.uid()::text
              or public.is_admin()));

drop policy if exists verification_docs_insert on storage.objects;
create policy verification_docs_insert on storage.objects for insert
  with check (bucket_id = 'verification-docs' and auth.uid() is not null
              and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists verification_docs_read on storage.objects;
create policy verification_docs_read on storage.objects for select
  using (bucket_id = 'verification-docs' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()));
drop policy if exists verification_docs_delete on storage.objects;
create policy verification_docs_delete on storage.objects for delete
  using (bucket_id = 'verification-docs' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()));

drop policy if exists maintenance_photos_insert on storage.objects;
create policy maintenance_photos_insert on storage.objects for insert
  with check (bucket_id = 'maintenance-photos' and auth.uid() is not null
              and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists maintenance_photos_read on storage.objects;
create policy maintenance_photos_read on storage.objects for select
  using (bucket_id = 'maintenance-photos' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
    or exists (select 1 from public.maintenance_requests m
               where m.owner_id = auth.uid()
                 and (m.photo = storage.objects.name
                      or m.photo = 'maintenance-photos/' || storage.objects.name))));
drop policy if exists maintenance_photos_update on storage.objects;
create policy maintenance_photos_update on storage.objects for update
  using (bucket_id = 'maintenance-photos'
         and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'maintenance-photos'
              and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists maintenance_photos_delete on storage.objects;
create policy maintenance_photos_delete on storage.objects for delete
  using (bucket_id = 'maintenance-photos' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()));

-- ===========================================================================
-- 9. Contact messages / user blocks / price alerts (verified + tightened).
--    contact_messages.status already exists ('open'/'resolved'); admin
--    resolve/delete policies re-applied, resolved_at stamped by guard.
--    user_blocks: own select/insert/delete only (blocked user cannot see
--    or remove the block; no update). price_alerts: own CRUD.
-- ===========================================================================
alter table public.contact_messages
  add column if not exists resolved_at timestamptz;

drop policy if exists contact_messages_insert on public.contact_messages;
create policy contact_messages_insert on public.contact_messages for insert
  with check (status = 'open'
              and (sender_id is null or sender_id = auth.uid()));
drop policy if exists contact_messages_read on public.contact_messages;
create policy contact_messages_read on public.contact_messages for select
  using (public.is_admin());
drop policy if exists contact_messages_update on public.contact_messages;
create policy contact_messages_update on public.contact_messages for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists contact_messages_delete on public.contact_messages;
create policy contact_messages_delete on public.contact_messages for delete
  using (public.is_admin());

create or replace function public.guard_contact_message_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    if not public.is_admin() then
      raise exception 'Only an admin can update contact messages';
    end if;
    if new.sender_id is distinct from old.sender_id
       or new.name is distinct from old.name
       or new.email is distinct from old.email
       or new.subject is distinct from old.subject
       or new.message is distinct from old.message
       or new.created_at is distinct from old.created_at then
      raise exception 'Only the contact message status can be changed';
    end if;
    if new.status is distinct from old.status
       and not ((old.status = 'open' and new.status = 'resolved')
             or (old.status = 'resolved' and new.status = 'open')) then
      raise exception 'Invalid contact message status change';
    end if;
  end if;
  if new.status = 'resolved' and old.status is distinct from 'resolved' then
    new.resolved_at := now();
  elsif new.status = 'open' then
    new.resolved_at := null;
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_contact_message_change on public.contact_messages;
create trigger guard_contact_message_change before update on public.contact_messages
  for each row execute function public.guard_contact_message_change();

drop policy if exists user_blocks_all_own on public.user_blocks;
drop policy if exists user_blocks_select on public.user_blocks;
create policy user_blocks_select on public.user_blocks for select
  using (blocker_id = auth.uid());
drop policy if exists user_blocks_insert on public.user_blocks;
create policy user_blocks_insert on public.user_blocks for insert
  with check (blocker_id = auth.uid() and blocker_id <> blocked_id);
drop policy if exists user_blocks_delete on public.user_blocks;
create policy user_blocks_delete on public.user_blocks for delete
  using (blocker_id = auth.uid());

drop policy if exists price_alerts_all_own on public.price_alerts;
drop policy if exists price_alerts_select on public.price_alerts;
create policy price_alerts_select on public.price_alerts for select
  using (user_id = auth.uid());
drop policy if exists price_alerts_insert on public.price_alerts;
create policy price_alerts_insert on public.price_alerts for insert
  with check (user_id = auth.uid());
drop policy if exists price_alerts_update on public.price_alerts;
create policy price_alerts_update on public.price_alerts for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists price_alerts_delete on public.price_alerts;
create policy price_alerts_delete on public.price_alerts for delete
  using (user_id = auth.uid());

revoke all on public.contact_messages, public.user_blocks, public.price_alerts
  from public, anon;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;
grant select, insert, delete on public.user_blocks to authenticated;
revoke update on public.user_blocks from authenticated;
grant select, insert, update, delete on public.price_alerts to authenticated;
grant all on public.contact_messages, public.user_blocks, public.price_alerts
  to service_role;

-- ===========================================================================
-- 10. Image URL validation (light-touch). Added NOT VALID so existing
--     rows can never break this run; every new/updated row is checked.
--     Seed assets/... paths, https URLs and storage paths pass.
--     Validate later, once data is known clean, with e.g.
--       alter table public.properties
--         validate constraint properties_photos_image_ref_check;
-- ===========================================================================
do $$
begin
  if not exists (select 1 from pg_constraint
                 where conname = 'properties_photos_image_ref_check'
                   and conrelid = 'public.properties'::regclass) then
    alter table public.properties
      add constraint properties_photos_image_ref_check
      check (public.image_refs_valid(photos)) not valid;
  end if;
  if not exists (select 1 from pg_constraint
                 where conname = 'rental_posts_photos_image_ref_check'
                   and conrelid = 'public.rental_posts'::regclass) then
    alter table public.rental_posts
      add constraint rental_posts_photos_image_ref_check
      check (public.image_refs_valid(photos)) not valid;
  end if;
  if not exists (select 1 from pg_constraint
                 where conname = 'rental_posts_verification_image_ref_check'
                   and conrelid = 'public.rental_posts'::regclass) then
    alter table public.rental_posts
      add constraint rental_posts_verification_image_ref_check
      check (public.is_valid_image_ref(verification_photo)) not valid;
  end if;
  if not exists (select 1 from pg_constraint
                 where conname = 'profiles_avatar_image_ref_check'
                   and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles
      add constraint profiles_avatar_image_ref_check
      check (public.is_valid_image_ref(avatar_url)) not valid;
  end if;
  if not exists (select 1 from pg_constraint
                 where conname = 'roommate_profiles_photo_image_ref_check'
                   and conrelid = 'public.roommate_profiles'::regclass) then
    alter table public.roommate_profiles
      add constraint roommate_profiles_photo_image_ref_check
      check (public.is_valid_image_ref(photo_url)) not valid;
  end if;
  if not exists (select 1 from pg_constraint
                 where conname = 'maintenance_requests_photo_image_ref_check'
                   and conrelid = 'public.maintenance_requests'::regclass) then
    alter table public.maintenance_requests
      add constraint maintenance_requests_photo_image_ref_check
      check (public.is_valid_image_ref(photo)) not valid;
  end if;
end $$;

-- ===========================================================================
-- 11. Wanted posts: public select only OPEN posts; paused/closed are
--     visible only to their owner and admin.
-- ===========================================================================
drop policy if exists wanted_read on public.wanted_posts;
create policy wanted_read on public.wanted_posts for select
  using (status = 'open'
         or student_id = auth.uid()
         or public.is_admin());
drop policy if exists wanted_write on public.wanted_posts;
drop policy if exists wanted_insert on public.wanted_posts;
create policy wanted_insert on public.wanted_posts for insert
  with check (student_id = auth.uid() or public.is_admin());
drop policy if exists wanted_update on public.wanted_posts;
create policy wanted_update on public.wanted_posts for update
  using (student_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or public.is_admin());
drop policy if exists wanted_delete on public.wanted_posts;
create policy wanted_delete on public.wanted_posts for delete
  using (student_id = auth.uid() or public.is_admin());
grant select on public.wanted_posts to anon;
grant select, insert, update, delete on public.wanted_posts to authenticated;
grant all on public.wanted_posts to service_role;

-- ===========================================================================
-- 12. Ratings still require an approved application (Phase 3, re-applied
--     verbatim so a whole-file re-run ends in the strict state), and the
--     payment duplicate guard excludes 'failed' (and 'refunded'), so a
--     rejected payment can be retried for the same month. 'simulated'
--     stays in the active set so legacy simulated rows block duplicates.
--     Indexes are dropped/recreated so the live definition is exactly
--     this one; existing data already satisfies it (the Phase 3 index
--     was at least as strict on active statuses).
-- ===========================================================================
drop policy if exists ratings_write on public.ratings;
drop policy if exists ratings_insert on public.ratings;
create policy ratings_insert on public.ratings for insert
  with check (public.is_admin()
              or (from_user = auth.uid() and exists (
                    select 1 from public.applications a
                    where a.student_id = auth.uid()
                      and a.property_id = ratings.property_id
                      and a.status = 'approved')));
drop policy if exists ratings_update on public.ratings;
create policy ratings_update on public.ratings for update
  using (from_user = auth.uid() or public.is_admin())
  with check (public.is_admin()
              or (from_user = auth.uid() and exists (
                    select 1 from public.applications a
                    where a.student_id = auth.uid()
                      and a.property_id = ratings.property_id
                      and a.status = 'approved')));
drop policy if exists ratings_delete on public.ratings;
create policy ratings_delete on public.ratings for delete
  using (from_user = auth.uid() or public.is_admin());

create or replace function public.guard_rating_write()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_owner uuid;
begin
  if auth.uid() is null or public.is_admin() then
    if tg_op = 'UPDATE' then new.updated_at = now(); end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.from_user is distinct from auth.uid() then
      raise exception 'You can only rate as yourself';
    end if;
    if not exists (select 1 from public.applications a
                   where a.student_id = auth.uid()
                     and a.property_id = new.property_id
                     and a.status = 'approved') then
      raise exception 'Only students with an approved application can rate this property';
    end if;
    select owner_id into v_owner
    from public.properties where id = new.property_id;
    new.owner_id := v_owner;          -- derived, client value ignored
  else
    if new.from_user is distinct from old.from_user
       or new.property_id is distinct from old.property_id
       or new.owner_id is distinct from old.owner_id then
      raise exception 'Rating author/property/owner cannot be changed';
    end if;
    new.updated_at = now();
  end if;
  return new;
end $$;
drop trigger if exists guard_rating_write on public.ratings;
create trigger guard_rating_write before insert or update on public.ratings
  for each row execute function public.guard_rating_write();

drop index if exists public.payments_one_active_per_application_month;
create unique index payments_one_active_per_application_month
  on public.payments (application_id, month)
  where application_id is not null and month is not null
    and status in ('pending','paid','simulated');
drop index if exists public.payments_one_active_per_student_property_month;
create unique index payments_one_active_per_student_property_month
  on public.payments (student_id, property_id, month)
  where property_id is not null and month is not null
    and status in ('pending','paid','simulated');

-- ---------- final Phase 5 grant re-assertions ----------
-- (In case any earlier block in a whole-file re-run loosened these.)
grant usage on schema public to anon, authenticated;
revoke select on public.profiles from public, anon;
grant select on public.public_profiles to anon, authenticated;
grant select on public.categories to anon, authenticated;
-- properties.contact / rental_posts.verification_photo stay unreadable:
-- column grants only, exactly as set in sections 2 and 3 above.

-- ============================================================================
-- Phase 10 additions (2026-12-21): audit fixes.
-- Idempotent: safe to re-run the WHOLE file (earlier blocks recreate looser
-- policies/guards, this block re-applies the strict Phase 10 state).
-- Conventions: auth.uid() IS NULL = direct SQL / service_role (allowed);
-- public.is_admin() is the site owner. App wiring notes per section.
-- ============================================================================

-- 1. Agreed-rent snapshot on applications + strict payment guard.
--    agreed_rent is snapshotted from properties.rent at apply/resubmit and
--    refreshed when the owner approves; payments must equal it exactly.
alter table public.applications add column if not exists agreed_rent integer;
update public.applications a set agreed_rent = p.rent
  from public.properties p
  where p.id = a.property_id and a.agreed_rent is null;

create or replace function public.guard_application_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_owner uuid; v_status text; v_rent integer; v_name text;
begin
  select owner_id, status, rent into v_owner, v_status, v_rent
    from public.properties where id = new.property_id;
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only apply for yourself';
    end if;
    if public.my_role() is distinct from 'student' then
      raise exception 'Only students can apply for a rental';
    end if;
    if not found then raise exception 'Property not found'; end if;
    if v_status <> 'published' then
      raise exception 'You can only apply to a published listing';
    end if;
    if v_owner is not distinct from auth.uid() then
      raise exception 'You cannot apply to your own listing';
    end if;
    select name into v_name from public.profiles where id = auth.uid();
    new.student_name := coalesce(nullif(btrim(v_name), ''), new.student_name);
    new.owner_id := v_owner;
    new.agreed_rent := v_rent;
    new.status := 'pending'; new.confirmed := false; new.reject_reason := null;
  else
    new.agreed_rent := coalesce(new.agreed_rent, v_rent);
  end if;
  return new;
end $$;
drop trigger if exists guard_application_insert on public.applications;
create trigger guard_application_insert before insert on public.applications
  for each row execute function public.guard_application_insert();

-- Application change guard: Phase 5 rules + agreed_rent snapshot refresh on
-- resubmit/approve, confirm marks property rented, cancelling a confirmed
-- tenancy frees it back to published (only if still rented for this tenant).
create or replace function public.guard_application_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_resubmit boolean := false; v_prop_status text; v_rent integer;
begin
  if auth.uid() is null then new.updated_at = now(); return new; end if;
  if new.student_id is distinct from old.student_id
     or new.property_id is distinct from old.property_id
     or new.owner_id is distinct from old.owner_id then
    raise exception 'Application student/property/owner cannot be changed';
  end if;
  if new.confirmed and new.status <> 'approved' then
    raise exception 'Only an approved application can be confirmed';
  end if;
  -- agreed_rent is system-managed; client edits are ignored.
  new.agreed_rent := old.agreed_rent;
  if public.is_admin() then
    if new.status = 'approved' and old.status is distinct from 'approved' then
      select rent into v_rent from public.properties where id = old.property_id;
      new.agreed_rent := coalesce(v_rent, old.agreed_rent);
    end if;
    new.updated_at = now(); return new;
  end if;
  if auth.uid() = old.owner_id then
    if new.confirmed is distinct from old.confirmed
       or new.student_name is distinct from old.student_name
       or new.student_id_text is distinct from old.student_id_text
       or new.department is distinct from old.department
       or new.phone is distinct from old.phone
       or new.move_in_date is distinct from old.move_in_date
       or new.message is distinct from old.message then
      raise exception 'Owners can only change application status/reject reason';
    end if;
    if new.status is distinct from old.status and not (
         (old.status = 'pending'      and new.status in ('under_review','approved','rejected'))
      or (old.status = 'under_review' and new.status in ('pending','approved','rejected'))
      or (old.status = 'approved' and not old.confirmed and new.status = 'rejected')
      or (old.status = 'rejected'     and new.status = 'under_review')
    ) then raise exception 'Invalid application status change'; end if;
    if new.status = 'approved' and old.status is distinct from 'approved' then
      select rent into v_rent from public.properties where id = old.property_id;
      new.agreed_rent := coalesce(v_rent, old.agreed_rent);
    end if;
  elsif auth.uid() = old.student_id then
    v_resubmit := old.status in ('rejected','cancelled') and new.status = 'pending';
    if v_resubmit then
      select status, rent into v_prop_status, v_rent
        from public.properties where id = old.property_id;
      if v_prop_status is distinct from 'published' then
        raise exception 'You can only resubmit to a published listing';
      end if;
      if new.confirmed then
        raise exception 'A resubmitted application cannot be confirmed';
      end if;
      new.confirmed := false; new.reject_reason := null;
      new.agreed_rent := coalesce(v_rent, old.agreed_rent);
    elsif new.reject_reason is distinct from old.reject_reason then
      raise exception 'Students cannot change the reject reason';
    end if;
    if new.confirmed is distinct from old.confirmed then
      if not (old.confirmed = false and new.confirmed = true
              and old.status = 'approved' and new.status = 'approved') then
        raise exception 'You can only confirm an approved application';
      end if;
    end if;
    if new.status is distinct from old.status and not v_resubmit then
      if not (new.status = 'cancelled'
              and old.status in ('pending','under_review','approved')) then
        raise exception 'Students can only cancel or resubmit their own application';
      end if;
      if new.status = 'cancelled' then new.confirmed := false; end if;
    end if;
    if not v_resubmit and old.status not in ('pending','under_review') and (
         new.student_name is distinct from old.student_name
      or new.student_id_text is distinct from old.student_id_text
      or new.department is distinct from old.department
      or new.phone is distinct from old.phone
      or new.move_in_date is distinct from old.move_in_date
      or new.message is distinct from old.message) then
      raise exception 'Application details cannot be edited after a decision';
    end if;
  else
    raise exception 'Not allowed to change this application';
  end if;
  new.updated_at = now(); return new;
end $$;
drop trigger if exists guard_application_change on public.applications;
create trigger guard_application_change before update on public.applications
  for each row execute function public.guard_application_change();

create or replace function public.sync_property_tenancy()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.confirmed and not old.confirmed and new.status = 'approved' then
    update public.properties set status = 'rented', updated_at = now()
      where id = new.property_id and status in ('published','paused');
  elsif old.confirmed and new.status = 'cancelled' then
    update public.properties set status = 'published', updated_at = now()
      where id = new.property_id and status = 'rented'
        and not exists (select 1 from public.applications a
                        where a.property_id = new.property_id
                          and a.id <> new.id and a.confirmed
                          and a.status = 'approved');
  end if;
  return new;
end $$;
drop trigger if exists sync_property_tenancy on public.applications;
create trigger sync_property_tenancy after update on public.applications
  for each row execute function public.sync_property_tenancy();

-- Payments: amount must equal agreed rent, month YYYY-MM, method whitelist.
create or replace function public.guard_payment_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_app_id uuid; v_app_property uuid; v_owner uuid;
        v_agreed integer; v_rent integer; v_expected integer;
begin
  if new.month is null or new.month !~ '^\d{4}-(0[1-9]|1[0-2])$' then
    raise exception 'Payment month must be YYYY-MM';
  end if;
  if new.method is null or new.method not in
     ('bKash','Nagad','Rocket','Bank transfer','Cash') then
    raise exception 'Payment method is not supported';
  end if;
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only record payments for yourself';
    end if;
    if public.my_role() is distinct from 'student' then
      raise exception 'Only students can record rent payments';
    end if;
    new.status := 'pending';
    if new.application_id is not null then
      select id, property_id, agreed_rent into v_app_id, v_app_property, v_agreed
      from public.applications
      where id = new.application_id and student_id = auth.uid()
        and status = 'approved';
      if not found then raise exception 'Payments need your approved application'; end if;
      if new.property_id is not null
         and new.property_id is distinct from v_app_property then
        raise exception 'Payment property does not match the application';
      end if;
      new.property_id := v_app_property;
    else
      if new.property_id is null then
        raise exception 'Payments need an approved application and property';
      end if;
      select id, agreed_rent into v_app_id, v_agreed
      from public.applications
      where student_id = auth.uid() and property_id = new.property_id
        and status = 'approved';
      if not found then
        raise exception 'Payments need your approved application for this property';
      end if;
      new.application_id := v_app_id;
    end if;
    select owner_id, rent into v_owner, v_rent
      from public.properties where id = new.property_id;
    new.owner_id := v_owner;
    v_expected := coalesce(v_agreed, v_rent);
    if v_expected is null or new.amount is distinct from v_expected then
      raise exception 'Payment amount must equal the agreed rent (%)', v_expected;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists guard_payment_insert on public.payments;
create trigger guard_payment_insert before insert on public.payments
  for each row execute function public.guard_payment_insert();

-- 2. Admin OUT of private conversations/messages (participant-only, always).
--    Privacy copy "admin cannot read private inbox" is now true in RLS.
drop policy if exists conversations_read on public.conversations;
create policy conversations_read on public.conversations for select
  using (student_id = auth.uid() or landlord_id = auth.uid());
drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages for select using (
  exists (select 1 from public.conversations c
          where c.id = conversation_id
            and (c.student_id = auth.uid() or c.landlord_id = auth.uid())));
drop policy if exists messages_update on public.messages;
create policy messages_update on public.messages for update using (
  exists (select 1 from public.conversations c
          where c.id = conversation_id
            and (c.student_id = auth.uid() or c.landlord_id = auth.uid())))
with check (
  exists (select 1 from public.conversations c
          where c.id = conversation_id
            and (c.student_id = auth.uid() or c.landlord_id = auth.uid())));

-- 3. Notification sender attribution + system flag.
alter table public.notifications
  add column if not exists sender_name text,
  add column if not exists is_system boolean not null default false;
create or replace function public.guard_notification_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_name text;
begin
  if auth.uid() is not null then
    if new.sender_id is distinct from auth.uid() then
      raise exception 'You can only send notifications as yourself';
    end if;
    if not public.is_admin()
       and new.user_id is distinct from auth.uid()
       and not exists (select 1 from public.profiles p
                       where p.id = new.user_id and p.role = 'admin')
       and not public.users_related(auth.uid(), new.user_id) then
      raise exception 'You can only notify users you are connected with';
    end if;
    select name into v_name from public.profiles where id = auth.uid();
    new.sender_name := coalesce(nullif(btrim(v_name), ''), 'UIU Rent user');
    new.is_system := public.is_admin() and new.user_id is distinct from auth.uid();
    new.is_read := false;
  end if;
  return new;
end $$;
drop trigger if exists guard_notification_insert on public.notifications;
create trigger guard_notification_insert before insert on public.notifications
  for each row execute function public.guard_notification_insert();

-- 4. show_email defaults false; public_profiles minimal (no show_* flags,
--    no created_at). Existing explicit choices are left untouched.
alter table public.profiles alter column show_email set default false;
drop view if exists public.public_profiles;
create view public.public_profiles
with (security_invoker = false, security_barrier = true) as
  select id, role, name, area, bio, avatar_url, verification_status
  from public.profiles;
revoke all on public.public_profiles from public, anon, authenticated;
grant select on public.public_profiles to anon, authenticated;
grant select on public.public_profiles to service_role;

-- 5. Role checks + derived names on inserts.
-- Properties: landlord-only (admin excepted), owner_name from profile.
create or replace function public.guard_property_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_name text; v_verified boolean;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.owner_id is distinct from auth.uid() then
      raise exception 'You can only create listings for yourself';
    end if;
    if public.my_role() is distinct from 'landlord' then
      raise exception 'Only landlords can create listings';
    end if;
    select name, verification_status = 'verified' into v_name, v_verified
      from public.profiles where id = auth.uid();
    new.owner_name := coalesce(nullif(btrim(v_name), ''), new.owner_name);
    new.owner_verified := coalesce(v_verified, false);
    new.status := 'pending'; new.featured := false;
  end if;
  return new;
end $$;
drop trigger if exists guard_property_insert on public.properties;
create trigger guard_property_insert before insert on public.properties
  for each row execute function public.guard_property_insert();
drop policy if exists properties_insert on public.properties;
create policy properties_insert on public.properties for insert
  with check (public.is_admin()
              or (auth.uid() = owner_id and public.my_role() = 'landlord'
                  and status = 'pending' and featured = false));

-- Rental posts: student-only, student_name from profile.
create or replace function public.guard_rental_post_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_name text;
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only post a rental for yourself';
    end if;
    if public.my_role() is distinct from 'student' then
      raise exception 'Only students can post a rental';
    end if;
    select name into v_name from public.profiles where id = auth.uid();
    new.student_name := coalesce(nullif(btrim(v_name), ''), new.student_name);
    new.status := 'pending'; new.reject_reason := null;
    new.reviewed_by := null; new.listing_id := null;
  end if;
  return new;
end $$;
drop trigger if exists guard_rental_post_insert on public.rental_posts;
create trigger guard_rental_post_insert before insert on public.rental_posts
  for each row execute function public.guard_rental_post_insert();

-- Wanted posts: student-only insert.
drop policy if exists wanted_insert on public.wanted_posts;
create policy wanted_insert on public.wanted_posts for insert
  with check (public.is_admin()
              or (student_id = auth.uid() and public.my_role() = 'student'));
create or replace function public.guard_wanted_post_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.student_id is distinct from auth.uid() then
      raise exception 'You can only post wanted ads for yourself';
    end if;
    if public.my_role() is distinct from 'student' then
      raise exception 'Only students can post wanted ads';
    end if;
    new.status := 'open';
  end if;
  return new;
end $$;
drop trigger if exists guard_wanted_post_insert on public.wanted_posts;
create trigger guard_wanted_post_insert before insert on public.wanted_posts
  for each row execute function public.guard_wanted_post_insert();

-- Applications insert policy: student role required.
drop policy if exists applications_insert on public.applications;
create policy applications_insert on public.applications for insert
  with check (public.is_admin()
              or (student_id = auth.uid() and public.my_role() = 'student'
                  and status = 'pending' and confirmed = false));

-- 6. Atomic rental-post accept RPC (admin only): property insert + post
--    accepted in one transaction. Attribution "Posted by student".
--    Contact: student phone only when show_phone consented, else an honest
--    placeholder (never a fake number).
create or replace function public.accept_rental_post(p_post_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare r public.rental_posts%rowtype; v_id uuid; v_contact text;
        v_name text; v_show boolean; v_phone text;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only the site owner can accept rental posts';
  end if;
  select * into r from public.rental_posts where id = p_post_id for update;
  if not found then raise exception 'Rental post not found'; end if;
  if r.status = 'accepted' and r.listing_id is not null then
    return r.listing_id;  -- idempotent retry
  end if;
  if r.status is distinct from 'pending' then
    raise exception 'Only a pending rental post can be accepted';
  end if;
  select name, show_phone, phone into v_name, v_show, v_phone
    from public.profiles where id = r.student_id;
  v_contact := case when v_show and coalesce(btrim(v_phone), '') <> ''
                    then v_phone
                    else 'Contact via UIU Rent inbox (posted by student)' end;
  insert into public.properties
    (owner_id, owner_name, owner_verified, title, description, rent,
     deposit, extra, type, area, address, lat, lng, beds, baths,
     facilities, rules, photos, contact, available_from, featured, status)
  values
    (r.student_id,
     coalesce(nullif(btrim(v_name), ''), r.student_name, 'UIU student')
       || ' (posted by student)',
     false, r.title,
     coalesce(r.description, '') ||
       E'\n\nPosted by a UIU student and verified by the site owner.',
     r.rent, 0, 'Posted by student', coalesce(r.type, 'Single room'),
     coalesce(r.area, 'Bashundhara R/A'), r.location, r.lat, r.lng, 1, 1,
     coalesce(r.facilities, '[]'::jsonb), '[]'::jsonb,
     coalesce(r.photos, '{}'), v_contact, null, false, 'published')
  returning id into v_id;
  update public.rental_posts
     set status = 'accepted', listing_id = v_id,
         reviewed_by = auth.uid(), reject_reason = null, updated_at = now()
   where id = p_post_id;
  return v_id;
end $$;
revoke all on function public.accept_rental_post(uuid) from public, anon;
grant execute on function public.accept_rental_post(uuid) to authenticated;

-- 7. Roommate requests: declined rows can be re-sent (update back to sent
--    by the original sender); status set already includes 'declined'.
create or replace function public.guard_roommate_request_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.is_admin() then return new; end if;
  if new.from_user is distinct from old.from_user
     or new.to_user is distinct from old.to_user
     or new.roommate_profile_id is distinct from old.roommate_profile_id then
    raise exception 'Roommate request parties cannot be changed';
  end if;
  if auth.uid() = old.to_user then
    if new.status is distinct from old.status and not (
         old.status = 'sent' and new.status in ('accepted','declined')) then
      raise exception 'Invalid roommate request status change';
    end if;
  elsif auth.uid() = old.from_user then
    if new.status is distinct from old.status and not (
         old.status = 'declined' and new.status = 'sent') then
      raise exception 'You can only re-send a declined roommate request';
    end if;
  else
    raise exception 'Not allowed to change this roommate request';
  end if;
  return new;
end $$;
drop trigger if exists guard_roommate_request_change on public.roommate_requests;
create trigger guard_roommate_request_change before update on public.roommate_requests
  for each row execute function public.guard_roommate_request_change();

-- Final Phase 10 grant re-assertions.
grant usage on schema public to anon, authenticated;
revoke select on public.profiles from public, anon;
grant select on public.public_profiles to anon, authenticated;
grant select on public.categories to anon, authenticated;

-- Phase 10b: allow system tenancy freeing (rented -> published) when a
-- confirmed tenancy is cancelled and no other confirmed tenant remains.
-- guard_property_change otherwise unchanged from Phase 5.
create or replace function public.guard_property_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.owner_id is distinct from old.owner_id then
      raise exception 'Listing owner cannot be changed';
    end if;
    if new.featured is distinct from old.featured then
      raise exception 'Only an admin can feature a listing';
    end if;
    if new.owner_verified is distinct from old.owner_verified then
      raise exception 'Only an admin can change owner verification';
    end if;
    if new.status is distinct from old.status then
      if not (
        (old.status = 'published' and new.status in ('paused','rented'))
        or (old.status = 'paused'   and new.status in ('pending','rented'))
        or (old.status = 'rented'   and new.status = 'pending')
        or (old.status = 'rejected' and new.status = 'pending')
        or (old.status = 'pending'  and new.status = 'paused')
        or (old.status = 'rented'   and new.status = 'published'
            and not exists (select 1 from public.applications a
                            where a.property_id = old.id
                              and a.status = 'approved' and a.confirmed))
      ) then
        raise exception 'Only an admin can publish or reject a listing';
      end if;
    elsif old.status = 'published' and (
         new.title is distinct from old.title
      or new.description is distinct from old.description
      or new.rent is distinct from old.rent
      or new.deposit is distinct from old.deposit
      or new.extra is distinct from old.extra
      or new.type is distinct from old.type
      or new.area is distinct from old.area
      or new.address is distinct from old.address
      or new.lat is distinct from old.lat
      or new.lng is distinct from old.lng
      or new.beds is distinct from old.beds
      or new.baths is distinct from old.baths
      or new.facilities is distinct from old.facilities
      or new.rules is distinct from old.rules
      or new.photos is distinct from old.photos
      or new.contact is distinct from old.contact
      or new.available_from is distinct from old.available_from
      or new.owner_name is distinct from old.owner_name) then
      new.status := 'pending';
      new.featured := false;
    end if;
  end if;
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists guard_property_change on public.properties;
create trigger guard_property_change before update on public.properties
  for each row execute function public.guard_property_change();
