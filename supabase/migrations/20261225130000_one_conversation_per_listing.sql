-- Tells the API that a listing has exactly one conversation, so it returns an
-- object and not a list. It also covers the foreign key to listings.
alter table public.conversations
  add constraint conversations_listing_owner_key unique (listing_id, user_id);

notify pgrst, 'reload schema';
