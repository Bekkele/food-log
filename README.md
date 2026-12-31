# Supper Twice

A shared food log for couples: log a restaurant dish, each rate it, and save the ones you both loved to make at home.

**Status:** just getting started. Your journal opens on a month calendar, with a photo on each day you ate something. You can create an account, add your name and picture, invite your partner with a code (or leave a log you share), sign in, reset a forgotten password, log dishes (with an optional photo) that your household shares, and each rate them from 1 to 5 with a short comment. Either of you can edit a dish, or your homemade version of it, later. Dishes you want to cook go on a shared "Make it at home" list, with a recipe link and ingredients. When you cook one, you can log your version, each rate it, and see it beside the original with what you saved. The Cookbook gathers everything you've cooked, and you can mark the ones you'd make again. You can also add recipes of your own there, with ingredients and steps.

## Built with

- Plain HTML, CSS and JavaScript
- Supabase (sign-in, database and private photo storage)
- Fraunces for big headings and Manrope for everything else (from Google Fonts)
- Cloudflare Turnstile (checks for bots when you sign in, sign up or reset a password)
- GitHub Pages: https://bekkele.github.io/food-log/

## Open it

Open `index.html` in your browser. There is nothing to install.

## Files

- `index.html`: the page
- `styles.css`: how it looks
- `app.js`: how it behaves
- `images/`: our drawings of dishes, used when there's no photo
- `supabase/migrations/`: the database tables and privacy rules
- `CLAUDE.md`: the project brief for Claude Code
