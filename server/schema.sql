CREATE TABLE IF NOT EXISTS app (slot INTEGER PRIMARY KEY CHECK(slot=1),client TEXT NOT NULL,secret TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS members (id INTEGER PRIMARY KEY,login TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN('new','pending','approved','denied','revoked')),changed INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY,member INTEGER NOT NULL REFERENCES members(id),expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS by_expiry ON sessions(expires);
CREATE TABLE IF NOT EXISTS releases (name TEXT PRIMARY KEY,payload TEXT NOT NULL);
-- Read-only, time-limited snapshots. The database never stores the link URL.
CREATE TABLE IF NOT EXISTS story_links (
 digest TEXT PRIMARY KEY, owner INTEGER NOT NULL REFERENCES members(id),
 created INTEGER NOT NULL, expires INTEGER NOT NULL, payload TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS story_links_owner ON story_links(owner,created);
CREATE INDEX IF NOT EXISTS story_links_expiry ON story_links(expires);
