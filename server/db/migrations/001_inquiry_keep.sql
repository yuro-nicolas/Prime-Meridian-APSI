-- 001_inquiry_keep.sql
-- Lets the admin mark a message to keep past the 1-year retention period.
ALTER TABLE inquiries
  ADD COLUMN IF NOT EXISTS keep BOOLEAN NOT NULL DEFAULT false;
