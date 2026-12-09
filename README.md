# Art of Living – Sobha Dream Acres website

A responsive public meditation website with an admin-only session manager.

## Features
- Public pages: home, upcoming sessions, benefits, community links.
- Admin sign-in with Supabase Auth (email/password).
- Admin-only create, edit, publish/unpublish and delete sessions.
- Public visitors can only read published sessions.
- Mobile responsive layout.

## 1. Create Supabase project
1. Create a free project at https://supabase.com.
2. Open **Project Settings → API** and copy the Project URL and `anon` / publishable key.
3. In the project **SQL Editor**, run all contents of `supabase/schema.sql`.

## 2. Create the admin account
1. In Supabase, open **Authentication → Users → Add user**.
2. Create the administrator using an email and a strong password.
3. In SQL Editor, replace `YOUR_ADMIN_EMAIL` in the final INSERT statement in `schema.sql` with that email and run it:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@example.com';
   ```
4. Keep admin sign-up disabled. Only create admin accounts yourself in the Supabase dashboard.
5. Do not share the admin password or Supabase service-role key.

## 3. Configure and run locally
```bash
npm install
cp .env.example .env.local
```
Edit `.env.local`:
```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```
Then:
```bash
npm run dev
```
Open the local URL printed by Vite.

## 4. Build
```bash
npm run build
```
The production website is generated in `dist/`.

## 5. Deploy free on Netlify or Vercel
- Push this folder to a private GitHub repository.
- Import the repository into Netlify or Vercel.
- Build command: `npm run build`
- Publish/output directory: `dist`
- Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting dashboard.
- Redeploy.

## 6. Using the website
- Public visitors use the main website without logging in.
- Admin opens the small **Admin** link in the footer and signs in.
- Add sessions with title, date, time, venue, benefits and registration / WhatsApp URLs.
- Uncheck “Publish on website” to save a draft.
- Published sessions appear automatically on the public page.

## Important notes
- The first card shown before Supabase is configured is sample preview content only. It is not saved to the database.
- The sample date is intentionally blank. Add confirmed upcoming dates through the admin dashboard.
- The default venue, community link and contact numbers are editable per session.
- The website does not collect participant registrations itself; the registration button opens the external registration URL you enter.
- RLS policies protect session management. Never put the Supabase service-role key in frontend environment variables.
- For production, use a custom domain and enable appropriate Supabase Auth security settings.
