# CABINA · Madrid DJ radar

[Open the original Spanish-language pilot](https://cabina-madrid.netlify.app/app/) · [Explore the listing filters](src/components/RadarView.tsx)

A DJ sees a great venue, sends a mix and then learns that the set clashes with another booking. How much of that conversation could the listing handle?

In my Low Code, No Code and Generative AI course, I worked on CABINA, a marketplace for DJs and promoters in Madrid. The first decision a DJ makes is whether a set is worth applying for. That’s why the ticket puts the fee, time and equipment together.

## Try a booking decision

The pilot uses React, TypeScript and Supabase for listings, applications and conversations. Its live board can be empty. This smaller demo uses six fictional venues so you can try the search without an account or database.

1. Filter for **Vinyl only**. Two venues have turntables.
2. Choose the fee range from **€300 to under €600**. Only **Doble Fondo** remains.
3. Click **Escuchar ritmo** to hear a short synthesized beat and click **Guardar** to save the set. The selection lasts until you reload.

The previews use Web Audio. The demo never contacts a promoter. The original pilot has a separate application flow.

## Run the demo

Use Node.js 22.12 or newer and npm. From this folder, run the following commands.

```sh
npm install
npm test
npm run dev
```

Run `npm run build` to type-check the code and create the production bundle. The tests cover Madrid dates, weekend cutoffs, closed listings and rendering a ticket.

## What I’d test next

I’d ask DJs to shortlist one gig they could actually play. I’d compare how long it takes with the fee and set time visible on the ticket versus tucked inside a detail page. I’d also check how often they have to undo their choice because they missed a constraint.

I used Google AI Studio for the initial design and Codex to help implement and test the app and prepare this demo.
