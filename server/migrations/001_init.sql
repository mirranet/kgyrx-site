CREATE TABLE users (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL, key text NOT NULL UNIQUE, salt text NOT NULL, hash text NOT NULL,
  is_admin boolean NOT NULL DEFAULT false);
CREATE TABLE sessions (
  token_hash text PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires timestamptz NOT NULL);
CREATE TABLE comments (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post text NOT NULL, user_id integer REFERENCES users(id) ON DELETE SET NULL,
  name text NOT NULL, text text NOT NULL,
  approved boolean NOT NULL DEFAULT false, created timestamptz NOT NULL DEFAULT now());
CREATE TABLE rate_hits (key text NOT NULL, at timestamptz NOT NULL DEFAULT now());
CREATE INDEX comments_post ON comments (post, id);
CREATE INDEX comments_recent ON comments (created);
CREATE INDEX sessions_expires ON sessions (expires);
CREATE INDEX rate_hits_key ON rate_hits (key, at);
