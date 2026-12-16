-- Lebanon-relevant Source Spectrum snapshot from public/data/framing-per-word.json.
-- A positive included count identifies the filtered snapshot to API consumers.
ALTER TABLE public.source_framing_totals
  ADD COLUMN IF NOT EXISTS total_messages_included integer,
  ADD COLUMN IF NOT EXISTS total_messages_all integer,
  ADD COLUMN IF NOT EXISTS pct_included real;

INSERT INTO public.source_framing_totals (
  source_id, total_words, total_messages_included, total_messages_all, pct_included,
  terror_framing_per_1k_words, civilian_casualties_per_1k_words,
  human_shields_per_1k_words, weapons_procurement_per_1k_words,
  self_defense_per_1k_words, unifil_per_1k_words, resistance_framing_per_1k_words
)
VALUES
  ('al_jadeed_ar', 2785908, 126270, 166350, 75.9, 0.08, 0.49, 0, 0.0, 0, 0, 0.04),
  ('al_jazeera_ar', 3367459, 54214, 54508, 99.5, 0.07, 0.37, 0, 0.0, 0, 0, 0.02),
  ('al_jazeera_en', 278527, 10170, 10340, 98.4, 0.22, 0.01, 0, 0.05, 0.01, 0.02, 0.03),
  ('al_mayadeen_ar', 1870497, 60246, 62311, 96.7, 0.13, 0.66, 0, 0.01, 0, 0, 0.08),
  ('al_mayadeen_en', 2042854, 23598, 23942, 98.6, 0.24, 0.04, 0.01, 0.08, 0.04, 0.05, 1.32),
  ('almanar_ar', 3243448, 120673, 146142, 82.6, 0.08, 1.38, 0.0, 0.0, 0, 0, 0.09),
  ('almanar_en', 550561, 30459, 31935, 95.4, 0.24, 0.04, 0.01, 0.14, 0.03, 0.17, 9.09),
  ('channel_14_he', 1515454, 56935, 93654, 60.8, 1.87, 0, 0.0, 0.05, 0.01, 0.0, 0),
  ('cnn_en', 3468924, 97262, 190863, 51.0, 0.24, 0.01, 0.0, 0.04, 0.01, 0.0, 0.04),
  ('haaretz_en', 1071312, 22774, 22774, 100.0, 0.52, 0.03, 0.02, 0.05, 0.02, 0.02, 0.06),
  ('haaretz_he', 105677, 7287, 12698, 57.4, 0.86, 0, 0, 0.09, 0.01, 0, 0),
  ('iltv_en', 338090, 5486, 6167, 89.0, 2.57, 0.03, 0.04, 0.09, 0.07, 0.01, 0.11),
  ('lbci_ar', 3531918, 179155, 193856, 92.4, 0.11, 0.46, 0.0, 0.0, 0, 0, 0.02),
  ('middle_east_eye_en', 1537033, 17016, 17198, 98.9, 0.33, 0.04, 0.02, 0.05, 0.05, 0.01, 0.14),
  ('times_of_israel_en', 242829, 8103, 9140, 88.7, 1.22, 0.04, 0.02, 0.11, 0.05, 0.01, 0.06),
  ('ynet_he', 487926, 35630, 46425, 76.7, 1.69, 0, 0.0, 0.13, 0.01, 0, 0)
ON CONFLICT (source_id) DO UPDATE SET
  total_words = EXCLUDED.total_words,
  total_messages_included = EXCLUDED.total_messages_included,
  total_messages_all = EXCLUDED.total_messages_all,
  pct_included = EXCLUDED.pct_included,
  terror_framing_per_1k_words = EXCLUDED.terror_framing_per_1k_words,
  civilian_casualties_per_1k_words = EXCLUDED.civilian_casualties_per_1k_words,
  human_shields_per_1k_words = EXCLUDED.human_shields_per_1k_words,
  weapons_procurement_per_1k_words = EXCLUDED.weapons_procurement_per_1k_words,
  self_defense_per_1k_words = EXCLUDED.self_defense_per_1k_words,
  unifil_per_1k_words = EXCLUDED.unifil_per_1k_words,
  resistance_framing_per_1k_words = EXCLUDED.resistance_framing_per_1k_words,
  updated_at = now();
