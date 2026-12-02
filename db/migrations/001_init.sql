-- Portfolio schema. Applied by `npm run db:migrate`.

CREATE TABLE admin_users (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE login_attempts (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip         text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX login_attempts_ip_created_idx ON login_attempts (ip, created_at);

-- Single-row table (id is always 1).
CREATE TABLE profiles (
  id            integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name     text NOT NULL,
  job_title     text NOT NULL,
  hero_text     text,
  bio           text,
  location      text,
  email         text,
  phone         text,
  whatsapp      text,
  linkedin_url  text,
  github_url    text,
  photo_url     text,
  photo_alt     text,
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE settings (
  key        text PRIMARY KEY,
  value      jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE social_links (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  label         text NOT NULL,
  url           text NOT NULL,
  icon          text,
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE skills (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          text NOT NULL,
  category      text NOT NULL,
  icon          text,
  description   text,
  level         text,
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX skills_public_idx ON skills (is_published, display_order);

CREATE TABLE experiences (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  position      text NOT NULL,
  company       text NOT NULL,
  start_date    text,
  end_date      text,
  is_current    boolean NOT NULL DEFAULT false,
  description   text,
  highlights    text[] NOT NULL DEFAULT '{}',
  technologies  text[] NOT NULL DEFAULT '{}',
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX experiences_public_idx ON experiences (is_published, display_order);

CREATE TABLE education (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  institution   text NOT NULL,
  degree        text,
  field         text,
  start_date    text,
  end_date      text,
  grade         text,
  description   text,
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX education_public_idx ON education (is_published, display_order);

CREATE TABLE certifications (
  id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title           text NOT NULL,
  organization    text,
  issued_date     text,
  image_url       text,
  image_alt       text,
  certificate_url text,
  display_order   integer NOT NULL DEFAULT 0,
  is_published    boolean NOT NULL DEFAULT true,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX certifications_public_idx ON certifications (is_published, display_order);

CREATE TABLE projects (
  id                integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug              text NOT NULL UNIQUE,
  name              text NOT NULL,
  short_description text,
  full_description  text,
  category          text,
  role              text,
  client_project    boolean NOT NULL DEFAULT false,
  main_image_url    text,
  main_image_alt    text,
  live_url          text,
  github_url        text,
  challenge         text,
  approach          text,
  outcome           text,
  features          text[] NOT NULL DEFAULT '{}',
  is_featured       boolean NOT NULL DEFAULT false,
  is_published      boolean NOT NULL DEFAULT false,
  display_order     integer NOT NULL DEFAULT 0,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX projects_public_idx ON projects (is_published, is_featured, display_order);

CREATE TABLE project_images (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id    integer NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  url           text NOT NULL,
  alt           text,
  caption       text,
  display_order integer NOT NULL DEFAULT 0
);
CREATE INDEX project_images_project_idx ON project_images (project_id, display_order);

CREATE TABLE project_technologies (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_id    integer NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name          text NOT NULL,
  display_order integer NOT NULL DEFAULT 0
);
CREATE INDEX project_technologies_project_idx ON project_technologies (project_id, display_order);

-- Every uploaded file (images and PDFs). Files live in Vercel Blob; only the URL and metadata live here.
CREATE TABLE media (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  url          text NOT NULL UNIQUE,
  pathname     text NOT NULL,
  filename     text NOT NULL,
  content_type text NOT NULL,
  size_bytes   integer NOT NULL,
  alt_text     text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE resume (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  media_id    integer REFERENCES media(id) ON DELETE SET NULL,
  file_url    text NOT NULL,
  file_name   text,
  size_bytes  integer,
  is_active   boolean NOT NULL DEFAULT true,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);
-- At most one active CV at a time.
CREATE UNIQUE INDEX resume_one_active_idx ON resume (is_active) WHERE is_active;
