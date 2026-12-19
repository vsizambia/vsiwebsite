-- Add sex- and age-disaggregated participant targets to 2027 activity events.
-- Children: 0-17; Youth: 18-35; Adults: 36+.
ALTER TABLE vsi_2027_activity_events
  ADD COLUMN IF NOT EXISTS target_female_children INTEGER NOT NULL DEFAULT 0 CHECK (target_female_children >= 0),
  ADD COLUMN IF NOT EXISTS target_male_children INTEGER NOT NULL DEFAULT 0 CHECK (target_male_children >= 0),
  ADD COLUMN IF NOT EXISTS target_female_youth INTEGER NOT NULL DEFAULT 0 CHECK (target_female_youth >= 0),
  ADD COLUMN IF NOT EXISTS target_male_youth INTEGER NOT NULL DEFAULT 0 CHECK (target_male_youth >= 0),
  ADD COLUMN IF NOT EXISTS target_female_adults INTEGER NOT NULL DEFAULT 0 CHECK (target_female_adults >= 0),
  ADD COLUMN IF NOT EXISTS target_male_adults INTEGER NOT NULL DEFAULT 0 CHECK (target_male_adults >= 0);
