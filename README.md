# Digital_Era — Lead Manager (demo)

A frontend-only demo for real estate agents in Lahore. There is no backend, login or API.
All leads are sample data, kept in the browser's localStorage.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

Use `npm run build` and `npm start` for a production run, and `npm run lint` to check the code.

## Deploy

Push to GitHub and import the repository in Vercel. No settings or environment variables are needed.

## Where things are

- `app/` routes, theme colours (`globals.css`) and the bundled fonts
- `components/` UI by feature, with shared pieces in `components/ui`
- `components/dashboard/society-map.tsx` the plot map: size shows the property, colour shows the status
- `lib/data.ts` the 20 sample leads, follow-ups, visits, 6 listings, matching rule and WhatsApp templates
- `lib/store.tsx` the context store, saved to localStorage

## Good to know

- "Reset demo data" in the sidebar (or the phone menu) restores the original leads, with an Undo.
- Times move forward while the demo is closed, so "8 min ago" still looks fresh next week.
- A listing matches open leads in the same area (all DHA phases count as one) whose budget is 90% to 175% of the price.
- Moving a lead to Visit booked asks for the visit date. "Book later" keeps the move without a date.
- The first reply to a New lead moves it to Contacted.
- Listing photos load from Unsplash (free licence). Without internet, a drawing shows instead.
