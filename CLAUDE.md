# Supper Twice: project brief

## App
Supper Twice is a shared food log for couples. They log a restaurant dish, each rate it, save ones they both loved to a "make it at home" list, cook it, compare it to the original and see what they saved.

## Users
Me and my wife first, later other couples. Prices in CAD.

## Stack
- Plain HTML, CSS and JavaScript (no framework)
- Supabase: auth, Postgres, storage
- Hosted on GitHub Pages

## Rules
- Keep it simple and readable for a beginner.
- Mobile-first.
- One feature at a time.
- Explain changes in plain words.
- Don't add features I didn't ask for. Suggest them instead.
- Don't commit or push until I say so.

## Security
- Every table must have row-level security (RLS) so a household only sees its own data. Test this whenever you add a table.
- Never put secret keys in front-end code.
- Never commit `.env` files or the Supabase `service_role` key.

## Standards
- CAD and YYYY-MM-DD dates.
- Semantic HTML, labelled form fields, good colour contrast, everything usable by keyboard.

## v1 shortcuts
- No receipt scanning, no grocery prices, no budgeting, no nutrition notes, no achievements, no social feed.

## Tone
Warm and encouraging. Never shame people for eating out.

## Response style
Be brief. After a change, reply with files changed and what to test.

## Learning
I'm a UX designer becoming a UX engineer. When you introduce a new technical concept, end with "New concept:" plus a 1-2 sentence plain-language explanation, ending with why it matters for UX.
