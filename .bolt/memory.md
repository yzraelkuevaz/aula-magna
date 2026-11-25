# Project memory

## Product intent & audience

- Teacher productivity app for managing students, attendance, observations, calendar, and reminders
- License-based activation model (teachers redeem codes to unlock accounts)
- Audience: individual teachers (one teacher per account, multi-tenant via RLS)
- App UI and database naming are in Spanish

## Brand personality & voice

- Practical, educator-focused; concise and task-oriented

## Visual design & UX direction

- Not yet inferred from UI work; awaiting design-specific user input
- Framework: Vite + React

## Decisions, constraints & rationale

- Database already provisioned (likely Supabase): 7 tables with RLS enabled
  - profiles (teacher profile: school, grade, group, schedule, avatar, preferences)
  - alumnos (students: name, photo, notes)
  - asistencia (daily attendance per student)
  - bitacoras (observation log: category, importance, status, follow-up)
  - agenda_eventos (calendar events/activities)
  - recordatorios (recurring reminders: days, time, message)
  - licencias (license codes; 10 demo codes seeded)
- Server-side function `redimir_licencia` redeems license codes for signed-in teachers
- Every table enforces ownership via `auth.uid() = user_id`; sign-in is already functional
- No new tables needed unless a new feature requires one (e.g., grades, lesson plans, messaging)

## Open questions & assumptions

- No `.bolt/prompt` authoritative instructions exist yet
- Auth provider assumed to be Supabase Auth (inferred from RLS and `auth.uid()`)
- Visual/design direction not yet established; current state only covers DB and auth
- App language assumed Spanish based on table/function names and UI context