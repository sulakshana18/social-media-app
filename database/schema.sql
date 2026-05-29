-- =========================================
-- SOCIAL MEDIA APP DATABASE SCHEMA
-- SUPABASE POSTGRESQL
-- =========================================


-- =========================================
-- EXTENSIONS
-- =========================================

create extension if not exists
"pgcrypto";


-- =========================================
-- USERS TABLE
-- =========================================

create table if not exists users (

  id uuid primary key
  references auth.users(id)
  on delete cascade,

  full_name text,

  username text unique,

  email text unique,

  bio text,

  avatar_url text,

  website text,

  location text,

  is_admin boolean
  default false,

  created_at timestamp
  default now()

);


-- =========================================
-- POSTS TABLE
-- =========================================

create table if not exists posts (

  id uuid default gen_random_uuid()
  primary key,

  user_id uuid
  references users(id)
  on delete cascade,

  content text,

  image_url text,

  video_url text,

  likes_count integer
  default 0,

  comments_count integer
  default 0,

  created_at timestamp
  default now()

);


-- =========================================
-- COMMENTS TABLE
-- =========================================

create table if not exists comments (

  id uuid default gen_random_uuid()
  primary key,

  post_id uuid
  references posts(id)
  on delete cascade,

  user_id uuid
  references users(id)
  on delete cascade,

  comment text not null,

  created_at timestamp
  default now()

);


-- =========================================
-- LIKES TABLE
-- =========================================

create table if not exists likes (

  id uuid default gen_random_uuid()
  primary key,

  post_id uuid
  references posts(id)
  on delete cascade,

  user_id uuid
  references users(id)
  on delete cascade,

  created_at timestamp
  default now(),

  unique(post_id, user_id)

);


-- =========================================
-- FOLLOWERS TABLE
-- =========================================

create table if not exists followers (

  id uuid default gen_random_uuid()
  primary key,

  follower_id uuid
  references users(id)
  on delete cascade,

  following_id uuid
  references users(id)
  on delete cascade,

  created_at timestamp
  default now(),

  unique(follower_id, following_id)

);


-- =========================================
-- MESSAGES TABLE
-- =========================================

create table if not exists messages (

  id uuid default gen_random_uuid()
  primary key,

  sender_id uuid
  references users(id)
  on delete cascade,

  receiver_id uuid
  references users(id)
  on delete cascade,

  message text,

  image_url text,

  is_read boolean
  default false,

  created_at timestamp
  default now()

);


-- =========================================
-- NOTIFICATIONS TABLE
-- =========================================

create table if not exists notifications (

  id uuid default gen_random_uuid()
  primary key,

  sender_id uuid
  references users(id)
  on delete cascade,

  receiver_id uuid
  references users(id)
  on delete cascade,

  type text,

  message text,

  is_read boolean
  default false,

  created_at timestamp
  default now()

);


-- =========================================
-- BOOKMARKS TABLE
-- =========================================

create table if not exists bookmarks (

  id uuid default gen_random_uuid()
  primary key,

  user_id uuid
  references users(id)
  on delete cascade,

  post_id uuid
  references posts(id)
  on delete cascade,

  created_at timestamp
  default now(),

  unique(user_id, post_id)

);


-- =========================================
-- STORIES TABLE
-- =========================================

create table if not exists stories (

  id uuid default gen_random_uuid()
  primary key,

  user_id uuid
  references users(id)
  on delete cascade,

  image_url text,

  expires_at timestamp,

  created_at timestamp
  default now()

);


-- =========================================
-- REELS TABLE
-- =========================================

create table if not exists reels (

  id uuid default gen_random_uuid()
  primary key,

  user_id uuid
  references users(id)
  on delete cascade,

  caption text,

  video_url text,

  likes_count integer
  default 0,

  comments_count integer
  default 0,

  created_at timestamp
  default now()

);


-- =========================================
-- REEL COMMENTS TABLE
-- =========================================

create table if not exists reel_comments (

  id uuid default gen_random_uuid()
  primary key,

  reel_id uuid
  references reels(id)
  on delete cascade,

  user_id uuid
  references users(id)
  on delete cascade,

  comment text,

  created_at timestamp
  default now()

);


-- =========================================
-- REEL LIKES TABLE
-- =========================================

create table if not exists reel_likes (

  id uuid default gen_random_uuid()
  primary key,

  reel_id uuid
  references reels(id)
  on delete cascade,

  user_id uuid
  references users(id)
  on delete cascade,

  created_at timestamp
  default now(),

  unique(reel_id, user_id)

);


-- =========================================
-- REPORTS TABLE
-- =========================================

create table if not exists reports (

  id uuid default gen_random_uuid()
  primary key,

  reported_by uuid
  references users(id)
  on delete cascade,

  post_id uuid
  references posts(id)
  on delete cascade,

  reason text,

  created_at timestamp
  default now()

);


-- =========================================
-- ENABLE RLS
-- =========================================

alter table users
enable row level security;

alter table posts
enable row level security;

alter table comments
enable row level security;

alter table likes
enable row level security;

alter table followers
enable row level security;

alter table messages
enable row level security;

alter table notifications
enable row level security;

alter table bookmarks
enable row level security;

alter table stories
enable row level security;

alter table reels
enable row level security;

alter table reel_comments
enable row level security;

alter table reel_likes
enable row level security;

alter table reports
enable row level security;


-- =========================================
-- USERS POLICIES
-- =========================================

create policy "Public users"

on users

for select

using (true);


create policy "Users can insert profile"

on users

for insert

with check (
  auth.uid() = id
);


create policy "Users can update own profile"

on users

for update

using (
  auth.uid() = id
);


-- =========================================
-- POSTS POLICIES
-- =========================================

create policy "Anyone can view posts"

on posts

for select

using (true);


create policy "Users can create posts"

on posts

for insert

with check (
  auth.uid() = user_id
);


create policy "Users can update own posts"

on posts

for update

using (
  auth.uid() = user_id
);


create policy "Users can delete own posts"

on posts

for delete

using (
  auth.uid() = user_id
);


-- =========================================
-- COMMENTS POLICIES
-- =========================================

create policy "Anyone can view comments"

on comments

for select

using (true);


create policy "Users can create comments"

on comments

for insert

with check (
  auth.uid() = user_id
);


create policy "Users can delete own comments"

on comments

for delete

using (
  auth.uid() = user_id
);


-- =========================================
-- LIKES POLICIES
-- =========================================

create policy "Anyone can view likes"

on likes

for select

using (true);


create policy "Users can like posts"

on likes

for insert

with check (
  auth.uid() = user_id
);


create policy "Users can unlike posts"

on likes

for delete

using (
  auth.uid() = user_id
);


-- =========================================
-- FOLLOWERS POLICIES
-- =========================================

create policy "Anyone can view followers"

on followers

for select

using (true);


create policy "Users can follow"

on followers

for insert

with check (
  auth.uid() = follower_id
);


create policy "Users can unfollow"

on followers

for delete

using (
  auth.uid() = follower_id
);


-- =========================================
-- MESSAGES POLICIES
-- =========================================

create policy "Users can view chats"

on messages

for select

using (

  auth.uid() = sender_id

  or

  auth.uid() = receiver_id

);


create policy "Users can send messages"

on messages

for insert

with check (
  auth.uid() = sender_id
);


-- =========================================
-- NOTIFICATIONS POLICIES
-- =========================================

create policy "Users can view notifications"

on notifications

for select

using (
  auth.uid() = receiver_id
);


-- =========================================
-- STORAGE BUCKETS
-- =========================================

insert into storage.buckets
(id, name, public)

values
('avatars', 'avatars', true),

('post-images', 'post-images', true),

('post-videos', 'post-videos', true),

('stories', 'stories', true),

('reels', 'reels', true);


-- =========================================
-- STORAGE POLICIES
-- =========================================

create policy "Avatar Upload"

on storage.objects

for insert

to authenticated

with check (
  bucket_id = 'avatars'
);


create policy "Post Image Upload"

on storage.objects

for insert

to authenticated

with check (
  bucket_id = 'post-images'
);


create policy "Reels Upload"

on storage.objects

for insert

to authenticated

with check (
  bucket_id = 'reels'
);


-- =========================================
-- REALTIME ENABLE
-- =========================================

alter publication supabase_realtime
add table posts;

alter publication supabase_realtime
add table comments;

alter publication supabase_realtime
add table messages;

alter publication supabase_realtime
add table notifications;

alter publication supabase_realtime
add table reels;