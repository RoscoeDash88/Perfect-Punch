import { pool } from "./db";

export async function ensureSchema() {
  await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL UNIQUE,
      password text NOT NULL,
      first_name text,
      last_name text,
      fight_name text,
      profile_image_url text,
      skill_level text DEFAULT 'beginner',
      subscription_tier text DEFAULT 'free',
      subscription_status text DEFAULT 'active',
      subscription_start_date timestamp,
      subscription_end_date timestamp,
      stripe_customer_id text,
      stripe_subscription_id text,
      weekly_workouts_count integer DEFAULT 0,
      weekly_workouts_reset_date timestamp,
      member_since timestamp DEFAULT now(),
      created_at timestamp DEFAULT now(),
      updated_at timestamp DEFAULT now()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS workouts (
      id serial PRIMARY KEY,
      user_id varchar NOT NULL REFERENCES users(id),
      start_time timestamp NOT NULL,
      end_time timestamp,
      settings jsonb,
      rounds_completed integer DEFAULT 0,
      combinations text[],
      rating integer,
      is_favorite boolean DEFAULT false,
      is_saved boolean DEFAULT false,
      title text,
      description text,
      created_at timestamp DEFAULT now()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS session_playlists (
      id serial PRIMARY KEY,
      user_id varchar NOT NULL REFERENCES users(id),
      title text NOT NULL,
      description text,
      settings jsonb,
      combinations_used text[],
      is_public boolean DEFAULT false,
      usage_count integer DEFAULT 0,
      tags text[],
      created_at timestamp DEFAULT now()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS session (
      sid varchar PRIMARY KEY,
      sess jsonb NOT NULL,
      expire timestamp(6) NOT NULL
    )
  `);

  await pool.query(`CREATE INDEX IF NOT EXISTS IDX_session_expire ON session (expire)`);
}
