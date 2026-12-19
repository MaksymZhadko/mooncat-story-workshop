CREATE TABLE IF NOT EXISTS linked_google(member INTEGER PRIMARY KEY REFERENCES members(id),subject TEXT UNIQUE NOT NULL);
CREATE TABLE IF NOT EXISTS ooc_profile(member INTEGER PRIMARY KEY REFERENCES members(id),payload TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS ooc_runs(member INTEGER NOT NULL REFERENCES members(id),run TEXT NOT NULL,summary TEXT NOT NULL,PRIMARY KEY(member,run));
CREATE TABLE IF NOT EXISTS ooc_chunks(member INTEGER NOT NULL,run TEXT NOT NULL,part INTEGER NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(member,run,part),FOREIGN KEY(member,run) REFERENCES ooc_runs(member,run));
CREATE TABLE IF NOT EXISTS google_app(slot INTEGER PRIMARY KEY CHECK(slot=1),payload TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS ooc_budget(member INTEGER PRIMARY KEY REFERENCES members(id),general INTEGER NOT NULL DEFAULT 0 CHECK(general BETWEEN 0 AND 5000),adult INTEGER NOT NULL DEFAULT 0 CHECK(adult BETWEEN 0 AND 5000),revision INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS ooc_tests(member INTEGER NOT NULL REFERENCES ooc_budget(member),target TEXT NOT NULL,receipt TEXT NOT NULL,bucket TEXT NOT NULL CHECK(bucket IN ('general','adult')),cost INTEGER NOT NULL CHECK(cost BETWEEN 0 AND 5000),payload TEXT NOT NULL,PRIMARY KEY(member,receipt));
CREATE INDEX IF NOT EXISTS ooc_tests_target ON ooc_tests(member,target);
CREATE TRIGGER IF NOT EXISTS ooc_test_charge AFTER INSERT ON ooc_tests BEGIN
 UPDATE ooc_budget SET general=general+CASE WHEN NEW.bucket='general' THEN NEW.cost ELSE 0 END,adult=adult+CASE WHEN NEW.bucket='adult' THEN NEW.cost ELSE 0 END,revision=revision+1 WHERE member=NEW.member;
END;
