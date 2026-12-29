# Lookout Cabin Portfolio

An interactive 3D portfolio set in a fire lookout cabin, with a day and night cycle outside the windows. Built with React, TypeScript, React Three Fiber and Vite.

The visual style is inspired by Firewatch by Campo Santo. Not affiliated.

## Run it

```sh
npm install
npm run dev
```

`npm run build` makes the production version in `dist`, and `npm run lint` checks the code.

## Make it yours

| What | Where |
| --- | --- |
| Name, bio, email, links, skills | `src/content/profile.ts` |
| Career stops on the map | `src/content/experience.ts` |
| Project books | `src/content/projects.ts` |
| Asset credits | `src/content/credits.ts` |
| Page title and link preview | `index.html`, `public/og.jpg` |

## Contact form

The form posts to `api/contact.ts`, which sends email through [Resend](https://resend.com). Copy `.env.example` to `.env` and fill in the three values. In production, set the same three as environment variables in Vercel.

## Deploy

1. Import the repository in Vercel. It detects Vite by itself.
2. Add `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL`.
3. Deploy, then send yourself a message through the form.

## Useful addresses

- `/?skipIntro=1` goes straight to the cabin.
- `/?debug` shows the frame rate and tuning sliders.

Keys: `1` to `4` open the stations, `L` lamp, `M` sound, `Esc` back.

`/tracker` shows the project tracker in development only.
