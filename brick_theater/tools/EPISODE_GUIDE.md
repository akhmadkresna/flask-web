# Making an episode that is right the first time

Everything the audience has complained about so far, turned into rules. They apply to **every** episode and
**every** character, not only the one where the problem was found.

## 1. Write the story in Indonesian, never in English first

Read each line aloud. Would an Indonesian five-year-old, or their grandmother, really say it like that?

- **Say what happens, the way people say it.** Translate the situation, never the sentence. If a joke only works in English, write another joke.
- **No one-word English fragments** ("Mostly." "Almost." "Best. Day. Ever.").
- **Dialogue uses little words:** ya, dong, deh, kok, sih, nih, tuh, lho, yuk, kan. At least half the lines have one.
- **Everyday words:** nggak, mau, banget, cuma, lagi, gimana, kenapa, makasih. Not tidak, ingin, sangat, hanya, sedang, bagaimana, mengapa.
- **Children talk to adults politely:** Nek, Paman, Bapak, Kak.
- **The narrator is a storyteller, not a book:** short full sentences, "Namanya Rex.", "Eh, ada yang mengintip!"
- **One idea per sentence**, 14 words at most. Things children know: kerupuk, kelereng, layangan, balap karung.

| Terdengar seperti terjemahan | Begini orang bicara |
|---|---|
| Rex tinggal sendirian. Dia suka. Kebanyakan. | Rex tinggal sendirian. Nggak punya teman main. |
| Petualangan. Terbaik. Sepanjang masa! | Seru banget, ya, hari ini! |
| Aku nggak tahu bagaimana mengatakan betapa senangnya aku. | Aku senang banget! Aku bisa pulang! |
| Tahu nggak, aku belum pernah selapar ini! | Aku lapar banget. Perutku sudah bunyi! |
| Aku lihat dengan mata kecilku... | Main tebak-tebakan, yuk! |
| Pengendalian mutu! Itu pekerjaan yang sangat serius! | Hehe, bercanda! Aku bantu, deh. |
| Hitungan ketiga! | Aku hitung, ya! |

`node tools/script.mjs <slug>` prints the script as plain text, which is the best way to read it through once, start to end.
`node tools/language.mjs` catches the usual suspects, but it cannot hear: the read-through is what matters.

## 2. Pictures

- The camera shows whoever speaks **and** whatever they talk about. Register props with `D.subject(obj, 'word', …)`,
  using the words the script really uses ("-nya" is matched automatically).
- People face the one they talk to. `polish.js` repairs most of this; `qa.mjs` must report 0 left.

## 3. Timing

At least 10 minutes. Every caption can be read comfortably, and there is never a silent gap over 4.5 s.

## 4. Voices

- Kak Brik and the narrator share one voice; Kakak and Adik keep theirs in every episode. Side characters reuse an existing voice where it fits.
- Every character gets a lively, casual `style` in `voices.json` **from the first recording**. Big characters also get `deep`. Flat or formal is wrong.
- Words are never cut: `make_voice.py` marks such a take `CUT` and tries again. Read its log for `CUT`, `ODD` and `wrong 3` or more. If a line stays unclear, change the wording instead of recording it again and again.
- Spelling is one flowing breath, then syllables.
- Voice audio and real names of children stay out of git.

## 5. Order of work

1. Script (`script.mjs`, `language.mjs`), finished **before** anything is recorded.
2. Record: `voice_lines.mjs`, then `make_voice.py`.
3. `node tools/bake.mjs <slug>`, then **`node tools/check.mjs <slug>`**. Show the episode only when it says `SIAP DITONTON`.
4. Watch one minute at the start, one lesson and the ending yourself, and set the length in `episodes.py`.
