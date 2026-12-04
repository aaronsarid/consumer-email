# Mountain Mail account signup setup

The signup screen uses a dedicated Supabase Auth project and remains disabled until both public client settings are configured. It never accepts a service-role key.

## Required before enabling accounts

1. Create a separate Supabase project for Mountain Mail. Do not reuse Mesa Business.
2. Enable email and password sign-in and require email confirmation.
3. Set the project site URL and confirmation redirect allowlist to the Mountain Mail web origin.
4. Configure `VITE_MOUNTAIN_MAIL_SUPABASE_URL` and `VITE_MOUNTAIN_MAIL_SUPABASE_PUBLISHABLE_KEY` in the Mountain Mail deployment environment. Keep `VITE_MOUNTAIN_MAIL_SIGNUP_ENABLED=false` until the remaining launch checks below are complete.
5. Connect and verify mailbox provisioning for `@mountmesa.com` separately. Auth signup creates a sign-in identity only; it does not provision a mailbox or charge a subscription.
6. Implement and review server-side age eligibility enforcement and account recovery/support flows.
7. Set `VITE_MOUNTAIN_MAIL_SIGNUP_ENABLED=true` only after all required checks are complete.

The signup form does not send the date of birth to Supabase and does not save it in browser storage. The existing date screen is only a front-end gate until server-side eligibility is ready. Keep public registrations disabled until the remaining setup is complete.

