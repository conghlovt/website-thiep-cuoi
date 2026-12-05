-- Optional Google account photo; existing email accounts retain a null avatar.
ALTER TABLE users ADD COLUMN avatar_url VARCHAR(2048);
