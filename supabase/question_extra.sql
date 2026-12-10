-- Richer explanations for AP practice questions: one optional jsonb column, ap_questions.extra.
-- Run once in the Supabase SQL editor (StudyFox project). Safe to run twice. Nothing else changes:
-- the app reads `extra` when it is there and works exactly as before when it is not.
--
-- Shape (written by tools from js/content/em/bank.js toBank(); read by js/qextra.js):
--   {
--     "template": "em-gold-1",          -- remix template id, so "Try a remix" can make new versions
--     "seed": null,                     -- null for bank questions (remixes are made in the browser)
--     "ordered": false,                 -- true: number / table choices stay in order (no shuffling)
--     "figure": { "kind", "params", "alt" } | null,      -- picture above the question (js/content/em/figures.js)
--     "steps":   [{ "title", "figure" }],                -- one per entry of the existing `steps` column
--     "choices": [{ "short", "more", "mistake" }],       -- one per choice: one-line reason, Explain more, mistake id
--     "mistakes": [{ "id", "text" }],                    -- common mistakes box (ids from js/content/em/mistakes.js)
--     "more": "", "idea": "", "simple": "",              -- Explain more, the big idea, Explain it like I'm 10
--     "concepts": ["charge", "force"]                    -- key ideas (js/content/em/concepts.js)
--   }

alter table public.ap_questions add column if not exists extra jsonb;

comment on column public.ap_questions.extra is
  'Optional richer explanation: figure, step titles and figures, per-choice short/more/mistake, mistakes, idea, simple, more, concepts. See supabase/question_extra.sql.';
