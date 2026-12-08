CREATE TABLE stage_inquiries (
  id TEXT PRIMARY KEY NOT NULL,
  type TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  client_hash TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX stage_inquiries_client_time ON stage_inquiries (client_hash, created_at);
