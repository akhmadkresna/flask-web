"""Episode catalogue. Each slug has a matching static/js/episodes/<slug>.js that builds the 3D animation."""

EPISODES = [
    {
        "slug": "runaway-pizza",
        "number": 1,
        "title": "Pete dan Pizza Raksasa yang Kabur",
        "blurb": "Koki Pete membuat pizza terbesar di Kota Brick... lalu pizzanya menggelinding kabur!",
        "length": "21:31",
        "color": "#ff8a1c",
        "emoji": "🍕",
    },
    {
        "slug": "rocket-pup",
        "number": 2,
        "title": "Zoe, Comet, dan Bata Bintang yang Hilang",
        "blurb": "Seorang astronot, anjingnya, dan alien yang tersesat: bisakah mereka menemukan bata terakhir?",
        "length": "25:58",
        "color": "#0a5ac2",
        "emoji": "🚀",
    },
    {
        "slug": "dino-party",
        "number": 3,
        "title": "Rex Ingin Ikut Pesta",
        "blurb": "Tamu hijau yang BESAR datang ke pesta. Dia seram... atau cuma pemalu?",
        "length": "22:31",
        "color": "#2a9d4a",
        "emoji": "🦖",
    },
    {
        "slug": "new-year",
        "number": 4,
        "title": "Hitung Mundur Tahun Baru yang Seru",
        "blurb": "Jam Besar berhenti tiga jam sebelum tengah malam. Bisakah Otto dan Ruby menyelamatkan kembang api?",
        "length": "26:28",
        "color": "#5b3fb5",
        "emoji": "🎆",
    },
]
BY_SLUG = {e["slug"]: e for e in EPISODES}

import os
if os.environ.get("BRICK_DEV"):  # character line-up used while developing; not listed on the home page
    BY_SLUG["_lab"] = {"slug": "_lab", "number": 0, "title": "Lab", "blurb": "", "length": "0:10", "color": "#888", "emoji": "🧪"}
