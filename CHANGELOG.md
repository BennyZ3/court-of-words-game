# How Court of Words has grown

What changed for players, newest first. Links lead to the code behind each update.

## 29 December 2026

- **Adaptive difficulty** now comes down as easily as it goes up. If nobody solves the word, the next
  one is easier. It only stays put after a last-minute solve, a miss by one letter, or a quick solve
  by a bot.

## 27 December 2026

- With **Guess any word** on, the button that adds the starting letters is back. The box still starts
  empty.
- A **Clear** button empties the guess box in one tap, starting letters included.

## 26 December 2026

### A guess box that waits for you

- Solved letters no longer get in the way while you type. A letter solved just as you type it is
  counted once, and an emptied box stays empty until you ask for the letters back.
- In shared courts, you can start the next guess before the last one has been answered.

### More words, and a difficulty that follows you

- 400 new words: Familiar and Challenging now have 200 each, and Curious has 300. That makes 900.
- **Adaptive difficulty** for The Royal Oracle and Rival Houses. Solve comfortably and the next word
  is harder. Find too little and it is easier. Close calls stay put.
- **Harder words are worth more** in those two modes: 10% extra for each level above Familiar, up to
  40% for Expert.
- Words you have seen lately come up about a tenth as often, even in a new court.
- This changelog.

### Guesser assistance

Six optional helpers for the host to switch on. ([296e6a7], [c1979ef])

- **Colour clues** mark each letter green, gold or grey, and turn green ones over wherever they are.
- **Letter tracker** lists the gold letters still to place and the grey ones ruled out.
- **Guess any word** drops the rule that guesses begin with the letters shown.
- **Rescue letter** turns one over after 25 seconds without a new letter.
- **Opening category** shows what kind of word it is from the start.
- **So close!** privately tells you when you are one letter away.

### Bots in shared courts

- The host can fill empty seats with bots, in every mode. ([7614637])

## 25 December 2026

### Two can play

- Matches start from two players instead of four. ([0063a62])

### Easier on the eyes

- Larger small print, and darker gold in the light theme. ([93b9795])
- In Rival Houses, the board takes your house's colour.
- Long words stay whole when choosing on a phone.

### Dressing up

- Six accessories: glasses, monocle, moustache, jester hat, bow tie and flower. ([c2ccbd3])
- Six expressions, a random look when you join, and faces that react as you play. The Monarch wears
  the crown. ([584c659])

### 500 words and Royal Honours

- 100 words in each of five levels, all with categories and definitions. ([584c659])
- Eleven Royal Honours, shown as medals with descriptions at the end of a match.

### Freer rules

- Any dictionary word is allowed. Only names and chat are still filtered. ([d6442f4])
- Matches can be any length from 1 to 12 rounds, odd numbers included.
- Rival Houses scores are plain totals, whatever the size of each house. ([b887ac2])

### Friendlier to newcomers

- How to play, a lobby that says what it is waiting for, and feedback on every guess. ([48c10b9])
- The host chooses how rare suggested words are. ([e48e4fe])
- A clearer celebration when someone solves the word, and a board that fits above a phone's keyboard.
- Guessing time went up to two minutes, and typed-in words gained definitions and categories.
  ([f6d018d])

### Live on the internet

- Court of Words moved to Cloudflare, so friends can join from anywhere, not just the same Wi-Fi.
  ([2fbe538])

### Real multiplayer

- All four modes became playable together: Seize the Crown, Royal Rotation, The Royal Oracle and
  Rival Houses. ([6a923a2])
- People can leave, return or join late, and courts survive a restart.
- The first shared courts ran on home Wi-Fi, joined by QR code, alongside practice against bots.
  ([fce3d40])

### The first sketch

- An interactive prototype made with Lovable set the look that remains today: emerald and gold,
  chunky letter tiles, colourful faces, and guesses and chat in one feed. ([382c237])

[296e6a7]: https://github.com/BennyZ3/court-of-words-game/commit/296e6a7
[c1979ef]: https://github.com/BennyZ3/court-of-words-game/commit/c1979ef
[7614637]: https://github.com/BennyZ3/court-of-words-game/commit/7614637
[0063a62]: https://github.com/BennyZ3/court-of-words-game/commit/0063a62
[93b9795]: https://github.com/BennyZ3/court-of-words-game/commit/93b9795
[c2ccbd3]: https://github.com/BennyZ3/court-of-words-game/commit/c2ccbd3
[584c659]: https://github.com/BennyZ3/court-of-words-game/commit/584c659
[d6442f4]: https://github.com/BennyZ3/court-of-words-game/commit/d6442f4
[b887ac2]: https://github.com/BennyZ3/court-of-words-game/commit/b887ac2
[48c10b9]: https://github.com/BennyZ3/court-of-words-game/commit/48c10b9
[e48e4fe]: https://github.com/BennyZ3/court-of-words-game/commit/e48e4fe
[f6d018d]: https://github.com/BennyZ3/court-of-words-game/commit/f6d018d
[2fbe538]: https://github.com/BennyZ3/court-of-words-game/commit/2fbe538
[6a923a2]: https://github.com/BennyZ3/court-of-words-game/commit/6a923a2
[fce3d40]: https://github.com/BennyZ3/court-of-words-game/commit/fce3d40
[382c237]: https://github.com/BennyZ3/court-of-words-game/commit/382c237
