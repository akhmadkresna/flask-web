# Brick Theater 🧱🎬

A kid-friendly web app of **brick-style 3D animated episodes**. Pick an episode, press play, and
**film your reaction** — the app records the episode, your face (a little camera bubble), the
episode sound and your laughing into one video you can keep, download, or watch again.

| | |
|---|---|
| **Ep 1** 🍕 Pete dan Pizza Raksasa yang Kabur (~21 min) | a chef, a giant pizza, a garden, a cheese king and a very bad rolling problem |
| **Ep 2** 🚀 Zoe, Comet, dan Bata Bintang yang Hilang (~26 min) | astronaut + dog build a rocket, cross space and help a lost alien on the Moon |
| **Ep 3** 🦖 Rex Ingin Ikut Pesta (~22 min) | a huge dinosaur crosses the jungle to a party (he's just shy) |
| **Ep 4** 🎆 Hitung Mundur Tahun Baru yang Seru (~26 min) | the Big Clock stops three hours before midnight; two kids, a dog and a snowman's missing belly button save the fireworks |

The app, the captions and the on-screen signs are in **Bahasa Indonesia**. The captions were written to
sound natural when read aloud (jokes, "nggak", "yuk"), not translated word for word. There is **no
voice-over**, so nothing is synthesised; everything is read from the captions.

### Kata Hari Ini (spelling lessons)

Each episode pauses a few times for a short spelling lesson with the mascot **Kak Brik**, in a little
theatre of its own (`static/js/spelling.js`, pictures in `static/js/icons.js`):

1. A picture of a word from the story appears and Kak Brik asks what it is.
2. The word is spelled letter by letter in studded brick letters, with each letter name (a, be, ce…)
   in the caption and a rising note.
3. A missing-letter game: one letter turns into a **?** with a 3‑2‑1 countdown before the answer.
4. The word is split into syllables (pi-zza, ba-lon), each syllable in its own colour.
5. A fun fact, then back to the story. The last chapter ends with a recap ("Hebat! Hari ini kita belajar…").

Add one in an episode with `const SP = makeSpelling({ stage, tl, D, scene })` and
`SP.lesson({ word: 'KEJU', syl: ['KE', 'JU'], icon: 'keju', say: 'keju', fact: '…' })` before a chapter,
and `SP.recap()` before the ending. Lessons add about 5–6 minutes per episode.

Every episode is **over 10 minutes**, split into chapters in several locations. Captions stay on screen
long enough to read (about 12 characters a second) with no long silent gaps, and the webcam bubble is a
rounded square.

## Run it

```bash
cd brick_theater
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
python app.py                  # → http://localhost:5050
```

Everything (including the 3D library) is bundled — **no internet needed** once it's running.

### On a tablet / phone / TV browser on your home Wi-Fi

Browsers only allow the **camera and microphone on `localhost` or `https://`**. Watching works over
plain http, but to film reactions from another device run it with HTTPS:

```bash
pip install -r requirements-https.txt      # one time (adds `cryptography`)
HOST=0.0.0.0 HTTPS=1 python app.py         # prints https://<your-computer-ip>:5050
```

Open that address on the tablet. The certificate is self-signed, so the browser shows a warning once:
choose *Advanced → Proceed*. Then tap **Rekam reaksiku** and allow the camera.

## How a reaction is made

1. Open an episode and switch on **🎥 Rekam reaksiku** (allow camera + mic).
2. Press ▶ — a **3‑2‑1** countdown, then the episode plays from the start while it films.
3. When the episode ends (or you tap **Stop & save**) you get a preview. Type who's in it, then
   **Simpan** (goes in *Reaksiku*), **Unduh**, or throw it away (**Buang**).

Reaction videos are stored **only on the computer running the app**, in `brick_theater/reactions/`
(set `REACTIONS_DIR` to move it). Nothing is sent anywhere. If `ffmpeg` is installed the server
also tidies each file (no re-encode) so seeking works in every player.

Keyboard: `Space` play/pause · `←` `→` ±5 s · `F` fullscreen.

## How it works

The episodes aren't pre-rendered video files — they are **real-time 3D animations** (Three.js) that
play in the browser, scripted as timelines. That's what lets the app record your reaction on top
of them, and it means a new episode is just a small JS file.

```
brick_theater/
  app.py                  Flask: pages + reaction upload/list/delete API
  episodes.py             episode catalogue (title, blurb, colour, length)
  templates/              home, watch, reactions pages
  static/js/
    bricks.js             brick/plate/minifig/dog/T‑rex/rocket/pizza… toolkit (glossy plastic look)
    engine.js             Timeline (seekable keyframes), Stage (lights/shadows/camera), Player
    audio.js              synthesized sound effects + music (no audio files)
    music.js              music presets (playful, space, chase, lullaby…) switched per chapter
    director.js           script-style authoring: the cursor times every caption for you
    spelling.js, icons.js the "Kata Hari Ini" spelling lessons (Kak Brik, brick letters, word pictures)
    polish.js             camera/facing audit + auto-repair that runs at the end of every episode
    props.js              sets & props (kitchen, market, cockpit, cave, bridge, river…)
    recorder.js           episode + webcam bubble + captions + mic → MediaRecorder video
    watch.js              the watch page: controls, countdown, review/save
    episodes/<slug>.js    one file per episode
  static/vendor/three/    Three.js (MIT) so it works offline
  tools/                  dev helpers (screenshots, thumbnails, end-to-end test)
```

### Adding an episode

1. Copy `static/js/episodes/dino-party.js` to `static/js/episodes/<new-slug>.js` and edit it.
   An episode exports `build(stage, tl)`. The easiest way to write a long one is the **Director**:
   a cursor (`D.t`) moves forward as lines are spoken, so each caption gets the time it needs.

   ```js
   const D = new Director(stage, tl);
   D.music('playful'); D.place(kitchenGroup);       // chapter music + switch location
   D.chapter('Chapter 1', 'Kneading Time');         // title card
   D.say(pete, 'First, the dough!');                // caption + talking pose, auto-timed
   D.go(max, 4, 6, 2.0);                            // walk without waiting
   D.frame([pete, max]);                            // camera shot
   D.end();                                         // sets the episode length
   ```

   Or script by absolute time with the lower-level `tl` calls:

   ```js
   tl.walk(pete, -18, 3, 1.2, 2.6);              // walk to x,z starting at 1.2s for 2.6s
   tl.say('Pete', 'Behold! The BIGGEST pizza!', 4.6, 3);   // caption (+ talking animation via tl.act)
   tl.pop(brick, 5, 0.4);                         // brick pops into place
   tl.cam([x, y, z], [lookX, lookY, lookZ], 4.6, 2.2);     // camera move
   tl.sfx('boing', 10.8);                         // sound effect
   ```
   Everything is a pure function of time, so pausing, scrubbing and replaying always look identical.
   Add tweens for one object **in time order**.
2. Add an entry to `episodes.py` with the same slug.
3. `tools/make_thumbs.sh` (needs the app running + Playwright) makes the card picture — add the slug
   and a poster time at the top of that script.

**Read `tools/EPISODE_GUIDE.md` first** when writing or changing an episode, and run `node tools/check.mjs <slug>` before showing it.

Dev extras: `BRICK_DEV=1 python app.py` adds a hidden `/watch/_lab` page showing every character;
`node tools/shoot.mjs <slug> 5,12,30 outdir` screenshots an episode at those seconds;
`node tools/e2e.mjs` runs the whole watch → record → save → delete flow with a fake webcam;
`node tools/pacing.mjs` checks every episode is ≥ 10 minutes, captions are readable (≤ 14 chars/s,
never overlapping) and there is no silent gap over 4.5 s (exits non-zero if not).
`node tools/qa.mjs [slug …]` checks the camera work caption by caption: is the speaker in frame, big enough and
not hidden behind scenery; are they facing their listener (and not turned away from the camera); is anything the
line talks about (a person, or a prop registered with `D.subject(obj, 'word', …)`) in shot; are two people standing
inside each other. It reports the raw script and the result after `static/js/polish.js`, which runs automatically
at the end of every episode script (`D.end()`) and repairs what it can with extra camera cuts and turns
(set `globalThis.__NOPOLISH = true` to see the unrepaired script). Exits non-zero if anything is left, so run it
after editing an episode.
`node tools/bake.mjs` records those repairs into `static/js/episodes/<slug>.baked.js` so a phone replays them
instead of re-auditing on every load (about 2× faster to start). **Run it after editing an episode**; a stale baked file
is detected and ignored (the episode then audits live and logs a console warning).

## Notes

- Needs a browser with WebGL and `MediaRecorder`: current Chrome, Edge, Firefox or Safari 15+.
  Recordings are WebM (MP4 on Safari).
- "Brick" is just a style here — the models are drawn from simple boxes and cylinders in code and
  aren't official LEGO® parts. LEGO® is a trademark of the LEGO Group, which doesn't sponsor this project.
- Anyone on your network who can open the page can watch, record and delete reactions — run it at home,
  not on the public internet.

## Voice-over

An episode with `tl.voiceCast` (who reads which captions) plays recorded voices. Captions are timed to the real length of each
clip, the music dips while someone speaks, and 🗣️ switches the voices off. So far: `dino-party`.

**The audio is not in git** (`static/voice/**/*.mp3` is ignored) because some voices are copies of a real person. Keep the clips on
the machine that serves the app; without them the episode plays silently with the same timing.

To record again after changing captions (Mac with Apple silicon, `mlx-audio`, `scipy` and `ffmpeg`):

```bash
node tools/voice_lines.mjs dino-party > tools/voice/dino-party.json      # app running
python tools/make_voice.py tools/voice/dino-party.json voices.json static/voice/dino-party
node tools/bake.mjs dino-party && node tools/qa.mjs dino-party && node tools/pacing.mjs dino-party
```

`voices.json` (kept outside the repo) points each voice at a reference recording; `tools/make_voice.py` explains the format.
Only changed lines are recorded again. Use only voices you have permission to copy.
