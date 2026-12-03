# Study Party online: design only

Friends play together, each on their own phone. **Nothing here is built.** It waits for Supabase access and the owner's OK.

## What players see

1. A signed-in student makes a party and gets a 6-character code and a link. The host picks Deep Dig or Quiz round and the subject.
2. 2 to 6 friends join with the code. Everyone taps Ready, and the host starts.
3. All phones show the same question at the same time. Nobody sees another answer until the round ends.
4. Round results, then the next round. Final table, then Rematch.

No chat and no typed messages: only four fixed reactions ("Nice", "So close", "Good game", "Rematch?"). Players show a first name and their fox.
In online Deep Dig, a typed answer is shown to the party only if it was right. Wrong answers show as "Not this time", so the answer box can't be used as a chat.

## Rules kept on the server

The same idea as `supabase/qotd_race.sql`: no client reads or writes the tables. Everything goes through functions that check `auth.uid()`.

| Function | What it does |
|---|---|
| `party_create(game, settings, name)` | Makes a code, picks the questions on the server, and joins the host. 10 a day per account. |
| `party_join(code, name)` | Joins if it hasn't started, isn't full and isn't over 2 hours old. 20 wrong codes an hour, then wait. |
| `party_ready()`, `party_start()` | Start is for the host only and needs at least 2 ready players. |
| `party_state()` | What this player may see now: no answers, checks or other players' answers until the round is over. |
| `party_answer(round, answer)` | One answer, only during that round. The server's clock decides. The second one is ignored. |
| `party_next()` | Closes a round when everyone answered or time is up, then scores it. Any player's phone may ask, so a lost host can't freeze it. |
| `party_leave()` | Leaves. If the host leaves, the next player becomes the host. |

### Tables

- `parties`: id, code (unique while open), host, game, settings, questions (with answers), round, round_ends_at, status, created_at.
- `party_players`: party_id, user_id, name, avatar, ready, joined_at, left_at. One open party per account.
- `party_answers`: party_id, round, user_id, answer, ok, points, at. One row per player per round.

Row level security is on with no policies, as with `qotd_days`. A daily job deletes parties older than 24 hours, so typed answers aren't kept.

### Grading

- **Quiz round:** compares the choice index, or the number for typed answers. Questions come from `ap_questions` and `questions`. The numbered SAT and ACT bank
  is made by code (`js/gen`), so a script would first save a set of those questions to a table, as `tools/qotd-fill.mjs` does.
- **Deep Dig:** Postgres can't run `js/dig-check.js`. Use one Supabase Edge Function, `party-grade`, that imports the same file, so phones and server never
  disagree. It runs when a round closes. Rewriting the checks in SQL would mean keeping two copies in step.
- Dig prompts stay in `content_settings` (`dig_prompts`). **That table can be read by anyone, so a player could look up answers.** For online play the prompts should move to a private table.

## Realtime

- One private Supabase Realtime channel per party, `party:<id>`. A policy on `realtime.messages` lets only its players in. (The party code isn't the channel name.)
- **Presence** shows who is connected. **Broadcast** only says "something changed". Each phone then calls `party_state()`. No answer or score travels over the channel.
- Reactions are sent as a number from 1 to 4. Anything else is ignored.
- If the connection drops, the phone calls `party_state()` every 3 seconds until it's back. A player who misses a round scores 0 for it and can still play on.
- Clocks: phones show time left from the server's `round_ends_at`, adjusted with the server's time in each reply. The server allows 1 extra second for slow connections.

## Safety and privacy

- Codes: 6 characters without 0, O, 1, I or L (about 900 million), valid for 2 hours, checked with a limit on wrong tries. No public list of parties and no matching with strangers.
- Names go through a word filter and are cut to 14 characters. The host can remove a player, who can't come back to that party.
- Signed in only, so 13 or older. The privacy page must say what's kept (name, fox, answers, for 24 hours) before launch.
- No peer tutoring.

## Cost and limits

Realtime messages and connections count toward the Supabase plan. A 4-player, 6-round game is roughly 60 broadcasts, delivered to each phone. The plan's real limits have to be checked
in the StudyFox project first. I haven't seen it.

## Needed before building

1. Access to StudyFox's Supabase project, and an OK for a new migration and one Edge Function.
2. Decide: should online answers count toward a student's skills? My suggestion is Quiz round yes, Deep Dig no.
3. Decide how "My answer should count" reaches us. Today it's only saved with the student's own progress. A `dig_suggestions` table would collect them.

## Tests to write

Two accounts and two phones. Answering late, twice, or in someone else's party. Reading answers early. Host leaves. Everyone leaves. A full party. A wrong-code storm. Airplane mode mid-round.
