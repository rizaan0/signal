-- Let a signed-in Supabase user read and write only their own rows.

drop policy if exists "users_own" on users;
create policy "users_own" on users for all to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "gmail_accounts_own" on gmail_accounts;
create policy "gmail_accounts_own" on gmail_accounts for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "conversations_own" on conversations;
create policy "conversations_own" on conversations for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "conversation_messages_own" on conversation_messages;
create policy "conversation_messages_own" on conversation_messages for all to authenticated
  using (
    exists (
      select 1 from conversations
      where conversations.id = conversation_messages.conversation_id
        and conversations.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from conversations
      where conversations.id = conversation_messages.conversation_id
        and conversations.user_id = auth.uid()
    )
  );

drop policy if exists "audit_logs_own" on audit_logs;
create policy "audit_logs_own" on audit_logs for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "user_preferences_own" on user_preferences;
create policy "user_preferences_own" on user_preferences for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
