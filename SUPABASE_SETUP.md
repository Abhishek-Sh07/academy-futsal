# Supabase Setup

This app uses one simple table: `academy_students`.

## 1. Create a Supabase project

Create a project at https://database.new.

## 2. Run the SQL

Open the Supabase SQL Editor and run the contents of:

```txt
supabase/schema.sql
```

This creates the `academy_students` table, demo policies, and starter student rows.

## 3. Add environment variables

Copy `.env.local.example` to `.env.local` and fill in:

```txt
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

You can find these in Supabase Dashboard > Project Settings / Connect.

## 4. Restart the app

```bash
npm run dev
```

When connected, the dashboard shows:

```txt
Connected to Supabase
```

## Security note

The SQL uses open demo policies so the app can read, insert, and update data with the publishable key while you test. Before using this with real academy data, add real admin authentication and replace the demo policies with admin-only Row Level Security.
