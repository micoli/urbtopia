# Sending function

Status: ready-for-human - needs the VAPID keys as Supabase secrets
Blocked by: 01
Spec: ../spec.md

## What to build

Table of due reminders, Edge Function sending Web Push, `pg_cron` job every 15 minutes, daily cap and quiet hours, cleanup of 410 Gone subscriptions.

## Acceptance criteria

- [ ] At most one notification per account and day, none in quiet hours (a due reminder waits for 09:00).
- [ ] A reminder already sent is never sent again.
- [ ] Gone subscriptions are deleted.
