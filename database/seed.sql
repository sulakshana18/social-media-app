-- =========================================
-- SOCIAL MEDIA APP SEED DATA
-- database/seed.sql
-- =========================================


-- =========================================
-- USERS
-- =========================================

insert into users (

  id,
  full_name,
  username,
  email,
  bio,
  avatar_url,
  website,
  location,
  is_admin

)

values

(
  gen_random_uuid(),

  'John Doe',

  'johndoe',

  'john@example.com',

  '