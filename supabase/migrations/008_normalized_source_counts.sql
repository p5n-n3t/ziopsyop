-- Counts of normalized records in the December 2026 export. Four existing
-- values counted raw input records and two channel totals were missing.
-- Match the previous values so replay cannot overwrite a later inventory.
UPDATE public.source_metadata AS source
SET total_messages = correction.normalized_count
FROM (VALUES
  ('al_arabiya_en',      117435, 116118),
  ('arab48_ar',          186349, 171455),
  ('jerusalem_post_en',   18753,  18095),
  ('kan11_he',           117313, 113553),
  ('haaretz_en',           NULL,  22774),
  ('haaretz_he',           NULL,  12698)
) AS correction(source_id, previous_count, normalized_count)
WHERE source.source_id = correction.source_id
  AND source.total_messages IS NOT DISTINCT FROM correction.previous_count;
