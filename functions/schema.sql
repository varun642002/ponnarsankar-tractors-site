CREATE TABLE IF NOT EXISTS clicks (
  day   TEXT NOT NULL,             -- 2026-12-31, in India
  kind  TEXT NOT NULL,             -- call, whatsapp, enquiry
  about TEXT NOT NULL DEFAULT '',  -- the number called, or the machine asked about
  page  TEXT NOT NULL,
  n     INTEGER NOT NULL,
  PRIMARY KEY (day, kind, about, page)
) WITHOUT ROWID;
