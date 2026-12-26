# Court of Words

See [how the game has grown](CHANGELOG.md).

Plan Court of Words, a mobile-first, real-time social word game for 4-10 guests. Read the attached game brief or project instructions first. If unavailable, ask for the brief. The visual reference is a local scripted demo, not multiplayer. Preserve its dark emerald board, crown, tactile letter tiles, colourful faces and combined guess/chat feed. Use the brief where demo behaviour differs.

Do not write code yet. Walk through four strangers joining by QR, finishing a Royal Rotation round and discovering matching guesses. Propose the smallest playable slice and a phased plan covering all four modes, including split-board Rival Houses. Explain how Lovable Cloud or another compatible backend can keep answers private, settle simultaneous guesses, advance deadlines without a host tab, isolate team feeds and recover disconnected players. List any external service, licensing, usage cost or hosting constraint before proceeding. Flag unresolved choices separately from agreed rules. Wait for approval.

I have attached screenshots of an existing interactive
prototype that represents my preferred visual direction.

Please preserve:

- The dark emerald and gold colour palette.
- The playful royal identity and crown branding.
- Physical-looking letter tiles with dimensional shadows.
- Colourful geometric player avatars.
- The combined guessing and chat interface.
- The responsive desktop and mobile layouts.
- The collapsible mobile leaderboard.
- The visual distinction between game modes.

Treat these screenshots as the visual foundation for the
entire application, including screens not yet designed.

You may improve polish, spacing, accessibility and usability
without fundamentally changing the established identity.

Do not reproduce prototype-only controls such as the
Solo Demo label, pause button, restart button or in-game
mode selector in production multiplayer rooms.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d4abaccd-e140-4e55-95c5-32b39e228b79).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Play on phones at home

```sh
npm run dev:lan
```

1. Open `http://127.0.0.1:5173` on this computer, enter a name and choose **Create a Court**.
2. Scan the QR code with phones on the same Wi-Fi. No internet service is involved.
3. If Windows asks, allow Node.js on **private** networks. If phones cannot connect, check that the
   Wi-Fi is set to Private in Windows and is not a guest network, which often blocks devices from
   reaching each other.

Courts are saved in `.court/rooms.json`, so a restart carries on where it left off. That file holds
answers and seat tokens: keep it private. `dev:lan` is a development server that also serves the
project's source files, so use it only on a network you trust.

## Run it without the development server

```sh
npm run build:host
npm run start:host
```

This builds one ordinary Node server with shared courts included. Set `PORT` (default 3000) and
`COURT_DATA` (where to save courts) as needed. Several copies cannot share courts.

## Clues for typed-in words

When a Monarch types their own word, the game looks up a definition in
[Datamuse](https://www.datamuse.com/api/) (free, no key, 100,000 requests a day) and suggests a
category, which the Monarch can change. Only the word is sent, and only if it is in the dictionary.
If nothing suitable is found, those Decrees are left out. See `src/lib/court/lookup.ts`.

## Play anywhere, on Cloudflare

Live at <https://court-of-words.bennyz3.workers.dev>. To publish changes:

```sh
npx wrangler login
npm run deploy
```

The site and every shared court run on Cloudflare's free plan. Courts live in one Durable Object
(`cloud/worker.js`, `src/lib/court/cloud.server.ts`), which saves changes about every five seconds.
Each phone keeps one connection open, so the daily free allowance goes a long way. If it does run
out, the game pauses until midnight UTC rather than costing anything. `npm run dev:cloud` runs the
same thing on this computer.

## Game modes

All four work with bots and with 2-10 people: Seize the Crown, Royal Rotation, The Royal Oracle and
Rival Houses. The host can add bots to a shared court, in the lobby or mid-match. A house scores the sum of its players' points, whatever its size.

The Royal Oracle and Rival Houses can use adaptive difficulty: a comfortable solve steps the next word
up a level, a close call stays put and a word left mostly hidden steps down (`src/lib/court/adaptive.ts`).
Those two modes also pay 10% more points for each level above Familiar.
Suggested words are in `src/lib/court/word-list.ts`. A court never repeats one, and words a player's
device has seen revealed lately come up about a tenth as often.

Guesser assistance is optional in every mode: colour clues, a letter tracker, guessing any word, rescue
letters, an opening category and a "so close" nudge. The tracker and any-word guesses need colour clues: letters guessed in the right place turn over anywhere on the
board, and each guess is coloured letter by letter.

## Checks

`npm test`, `npm run lint` and `npx tsc --noEmit`. `npm run dev:preview` shows the sample-screen
navigator.
