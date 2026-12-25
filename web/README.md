# Offbeat Backpackers website

Next.js (static export), TypeScript and Tailwind, served by one Cloudflare Worker. The Worker also handles the two forms and stores them in a D1 database.

```
npm install
npm run dev        # fast editing, forms don't work here
npm run preview    # the real thing on http://localhost:8787, forms included
npm run check      # lint, types and build
npm run deploy     # build, update the database, publish
```

## Change the content

| To change | Edit |
|---|---|
| Contact email and social links | `src/lib/site.ts` |
| A hostel or a planned place | `src/lib/places.ts` |
| Journal posts | Add a `.md` file to `content/journal`, copying the top block of an existing one (`photo` is a name from `Photo.tsx`) |
| Page wording | `src/app/<page>/page.tsx` |
| Colours and type | the `@theme` block in `src/app/globals.css` |
| Photos | replace a file in `public/photos` (same name), and its description in `src/components/Photo.tsx` |

### Places and booking
Each place has a status: `dreaming`, `scouting`, `building` or `open`. The book button appears only when a place is `open` and has a `bookingUrl`. The build stops if a place that isn't open has a `bookingUrl`.

## The brand in six rules
1. Everything keeps time except one thing. One element per screen drops off the line, usually the third of four.
2. One colour owns each screen: rani `#D4106C`, bottle `#0C3B2E`, nimbu `#E3F04B`, sky `#A9D3F7` or chalk `#F7F7F2`.
3. White text goes on rani and bottle. Bottle text goes on everything else.
4. Anek Latin for headlines, Hanken Grotesk for reading. Stretch or squeeze a word only in a headline.
5. Movement snaps once, then stops.
6. Short sentences, real nouns, dry humour. No "tribe", "wanderlust", "hidden gems" or "vibes". Never claim what isn't true yet.

The photos are from Unsplash under its free licence. They are stand-ins: replace them with your own as soon as you have them, and never caption them as Offbeat hostels or guests.
