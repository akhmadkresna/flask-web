"""Episode catalogue. Each slug has a matching static/js/episodes/<slug>.js that builds the 3D animation."""

EPISODES = [
    {
        "slug": "runaway-pizza",
        "number": 1,
        "title": "Pizza Pete and the Runaway Pizza",
        "blurb": "Chef Pete tosses the biggest pizza in Brick City... and it rolls away!",
        "length": "15:13",
        "color": "#ff8a1c",
        "emoji": "🍕",
    },
    {
        "slug": "rocket-pup",
        "number": 2,
        "title": "Zoe, Comet and the Missing Star Brick",
        "blurb": "An astronaut, her dog and a lost alien: can they find the last brick?",
        "length": "19:02",
        "color": "#0a5ac2",
        "emoji": "🚀",
    },
    {
        "slug": "dino-party",
        "number": 3,
        "title": "Rex Wants to Party",
        "blurb": "A BIG green guest crashes the party. Is he scary... or just shy?",
        "length": "15:55",
        "color": "#2a9d4a",
        "emoji": "🦖",
    },
    {
        "slug": "new-year",
        "number": 4,
        "title": "The Great New Year Countdown",
        "blurb": "The Big Clock stops three hours before midnight. Can Otto and Ruby save the fireworks?",
        "length": "19:54",
        "color": "#5b3fb5",
        "emoji": "🎆",
    },
]
BY_SLUG = {e["slug"]: e for e in EPISODES}

import os
if os.environ.get("BRICK_DEV"):  # character line-up used while developing; not listed on the home page
    BY_SLUG["_lab"] = {"slug": "_lab", "number": 0, "title": "Lab", "blurb": "", "length": "0:10", "color": "#888", "emoji": "🧪"}
