"""Episode catalogue. Each slug has a matching static/js/episodes/<slug>.js that builds the 3D animation."""

EPISODES = [
    {
        "slug": "runaway-pizza",
        "number": 1,
        "title": "Pete dan Pizza Raksasa yang Kabur",
        "blurb": "Pete bikin pizza paling besar di Kota Brick. Eh, pizzanya malah kabur!",
        "length": "22:11",
        "color": "#ff8a1c",
        "emoji": "🍕",
    },
    {
        "slug": "rocket-pup",
        "number": 2,
        "title": "Zoe, Comet, dan Bata Bintang yang Hilang",
        "blurb": "Zoe dan anjingnya, Comet, pergi ke bulan. Di sana ada Blip yang nggak bisa pulang. Yuk, bantu cari bata bintangnya!",
        "length": "26:07",
        "color": "#0a5ac2",
        "emoji": "🚀",
    },
    {
        "slug": "dino-party",
        "number": 3,
        "title": "Rex Ingin Ikut Pesta",
        "blurb": "Ada dinosaurus besar datang ke pesta! Eh, ternyata dia pemalu...",
        "length": "18:26",
        "color": "#2a9d4a",
        "emoji": "🦖",
    },
    {
        "slug": "new-year",
        "number": 4,
        "title": "Hitung Mundur Tahun Baru yang Seru",
        "blurb": "Jam Besar tiba-tiba mati, padahal sebentar lagi tahun baru! Otto dan Ruby harus cari roda giginya.",
        "length": "25:41",
        "color": "#5b3fb5",
        "emoji": "🎆",
    },
]
BY_SLUG = {e["slug"]: e for e in EPISODES}

import os
if os.environ.get("BRICK_DEV"):  # character line-up used while developing; not listed on the home page
    BY_SLUG["_lab"] = {"slug": "_lab", "number": 0, "title": "Lab", "blurb": "", "length": "0:10", "color": "#888", "emoji": "🧪"}
