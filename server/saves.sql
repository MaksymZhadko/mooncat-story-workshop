-- SAVES is independent of the DB binding for identities, sessions and releases.
CREATE TABLE IF NOT EXISTS campaign_heads (
 owner INTEGER NOT NULL CHECK(owner > 0), campaign TEXT NOT NULL,
 revision INTEGER NOT NULL CHECK(revision > 0), generation TEXT NOT NULL,
 updated INTEGER NOT NULL, checksum TEXT NOT NULL, parts INTEGER NOT NULL,
 PRIMARY KEY(owner,campaign)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS campaign_chunks (
 owner INTEGER NOT NULL, campaign TEXT NOT NULL, part INTEGER NOT NULL,
 payload TEXT NOT NULL, PRIMARY KEY(owner,campaign,part),
 FOREIGN KEY(owner,campaign) REFERENCES campaign_heads(owner,campaign)
) WITHOUT ROWID;
