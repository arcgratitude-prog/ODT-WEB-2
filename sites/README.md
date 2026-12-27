# Splitting ODT into a classes site and a socials site

Everything is ready but switched off. While `splitIsLive` in `sites/config.json`
is `false`, the main build is the same combined site as before.

| | Classes site | Socials site |
|---|---|---|
| Address | officialdancetheory.com (existing) | `socialsUrl` in `sites/config.json` (placeholder until Antonio confirms) |
| Vercel project | the existing one | a new one, Root Directory `sites/socials` |
| Build | `npm run build:classes` | `npm run build:socials` |
| Home page | `ClassPage.tsx` | `SocialPage.tsx`, events in `src/data/socialEvents.ts` |
| Title, share preview, robots | `index.html`, `public/` | `sites/socials/index.html`, `sites/socials/public/` |
| Only here | open house RSVP, staff pages, tickets, password reset, referrals, reviews | event links `/invasion` `/locura` `/labnight` |

Shared by both: checkout, member accounts, My passes, calendar (each site shows
only its own events), styles, and the whole `api/` folder. `src/site.ts` tells
the code which site it is and forwards addresses that belong to the other one.

The socials site has no server code or secret keys of its own. Its
`vercel.json` passes `/api/*` through to www.officialdancetheory.com, so there
is one database, one Stripe webhook and one set of prices. Keep the `www`: the
address without it redirects, which breaks checkout requests.

## Go day (only when Antonio says go)

1. Bring this branch up to date with `main`, build all three versions, merge
   with `splitIsLive` still `false`. The live site does not change.
2. If the socials address is not the placeholder, change it in
   `sites/config.json`, `sites/socials/public/robots.txt` and `sitemap.xml`.
3. In Vercel: Add New Project, same GitHub repo, Root Directory `sites/socials`,
   keep "Include files outside the root directory" on. No environment variables.
4. Add the socials domain to that project.
5. In Stripe: Settings, Payment method domains, add the socials domain
   (needed for Apple Pay and Google Pay there).
6. On the socials site check: the page opens, sign in works, a ticket checkout
   reaches the payment step (needs an event that is on sale).
7. Set `splitIsLive` to `true` and push. The main site becomes the classes site
   and old social links forward to the new one.

To undo: set `splitIsLive` back to `false` and push.

## Good to know

- Members use the same account on both sites but sign in once on each.
- "My passes" is saved per site on the phone. Emailed tickets always work.
