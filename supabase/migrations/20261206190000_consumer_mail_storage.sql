-- Mountain Mail consumer mailbox storage on the shared Mesa development Supabase project.
-- Message ingestion and mailbox provisioning remain server-side only.
create table public.consumer_mailboxes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  address text not null,
  provider text not null default 'mxroute',
  status text not null default 'pending'
    check (status in ('pending', 'provisioning', 'active', 'disabled', 'failed')),
  provider_mailbox_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index consumer_mailboxes_address_lower_uidx
  on public.consumer_mailboxes (lower(address));

create table public.consumer_mail_inbox (
  id uuid primary key default gen_random_uuid(),
  mailbox_id uuid not null references public.consumer_mailboxes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  provider_message_id text not null,
  sender text not null,
  reply_address text not null default '',
  recipients text[] not null default '{}',
  subject text not null default '(No subject)',
  body_text text not null default '',
  attachment_metadata jsonb not null default '[]'::jsonb
    check (jsonb_typeof(attachment_metadata) = 'array'),
  authentication jsonb,
  received_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (mailbox_id, provider_message_id)
);
create index consumer_mail_inbox_user_received_idx
  on public.consumer_mail_inbox (user_id, received_at desc);

create table public.consumer_mail_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recipients text[] not null default '{}',
  subject text not null default '',
  body_text text not null default '',
  attachment_metadata jsonb not null default '[]'::jsonb
    check (jsonb_typeof(attachment_metadata) = 'array'),
  schedule_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index consumer_mail_drafts_user_created_idx
  on public.consumer_mail_drafts (user_id, updated_at desc);

create table public.consumer_mail_outbox (
  id uuid primary key default gen_random_uuid(),
  mailbox_id uuid not null references public.consumer_mailboxes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  draft_id uuid references public.consumer_mail_drafts(id) on delete set null,
  snapshot jsonb not null,
  status text not null default 'queued'
    check (status in ('queued', 'accepted', 'delivered', 'bounced', 'failed')),
  provider_message_id text,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  unique (provider_message_id)
);
create index consumer_mail_outbox_user_created_idx
  on public.consumer_mail_outbox (user_id, created_at desc);

create table public.consumer_mail_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  message_id uuid not null references public.consumer_mail_inbox(id) on delete cascade,
  is_read boolean not null default false,
  flagged boolean not null default false,
  favorite_color text not null default 'none'
    check (favorite_color in ('none', 'blue', 'green', 'orange')),
  is_spam boolean not null default false,
  folder text not null default 'inbox'
    check (folder in ('inbox', 'archive', 'trash', 'spam')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, message_id)
);
create index consumer_mail_preferences_user_idx
  on public.consumer_mail_preferences (user_id, message_id);

alter table public.consumer_mailboxes enable row level security;
alter table public.consumer_mail_inbox enable row level security;
alter table public.consumer_mail_drafts enable row level security;
alter table public.consumer_mail_outbox enable row level security;
alter table public.consumer_mail_preferences enable row level security;

create policy consumer_mailboxes_read_own
  on public.consumer_mailboxes for select to authenticated
  using ((select auth.uid()) = user_id);
create policy consumer_mail_inbox_read_own
  on public.consumer_mail_inbox for select to authenticated
  using ((select auth.uid()) = user_id);
create policy consumer_mail_drafts_read_own
  on public.consumer_mail_drafts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy consumer_mail_drafts_insert_own
  on public.consumer_mail_drafts for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy consumer_mail_drafts_update_own
  on public.consumer_mail_drafts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy consumer_mail_drafts_delete_own
  on public.consumer_mail_drafts for delete to authenticated
  using ((select auth.uid()) = user_id);
create policy consumer_mail_outbox_read_own
  on public.consumer_mail_outbox for select to authenticated
  using ((select auth.uid()) = user_id);
create policy consumer_mail_preferences_read_own
  on public.consumer_mail_preferences for select to authenticated
  using ((select auth.uid()) = user_id);
create policy consumer_mail_preferences_insert_own
  on public.consumer_mail_preferences for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy consumer_mail_preferences_update_own
  on public.consumer_mail_preferences for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy consumer_mail_preferences_delete_own
  on public.consumer_mail_preferences for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.consumer_mailboxes, public.consumer_mail_inbox,
  public.consumer_mail_drafts, public.consumer_mail_outbox,
  public.consumer_mail_preferences from anon, authenticated;
grant select on public.consumer_mailboxes, public.consumer_mail_inbox,
  public.consumer_mail_outbox to authenticated;
grant select, insert, update, delete on public.consumer_mail_drafts,
  public.consumer_mail_preferences to authenticated;
