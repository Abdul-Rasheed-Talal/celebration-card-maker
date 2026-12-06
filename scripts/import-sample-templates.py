import argparse
import base64
import json
from collections import Counter
from html.parser import HTMLParser
from io import BytesIO
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]

SAMPLE_OCCASIONS = {
    "anniversary": "anniversary-cards",
    "birthday": "birthday-cards",
    "christmas": "christmas-cards",
    "congratulations": "congratulations-cards",
    "diwali": "diwali-cards",
    "easter": "easter-cards",
    "eid": "eid-cards",
    "fathers": "fathers-day-cards",
    "freedom": "freedom-day-cards",
    "getwell": "get-well-cards",
    "graduation": "graduation-cards",
    "halloween": "halloween-cards",
    "mothers": "mothers-day-cards",
    "newbaby": "new-baby-cards",
    "newyear": "new-year-cards",
    "sympathy": "sympathy-cards",
    "thanksgiving": "thanksgiving-cards",
    "thankyou": "thank-you-cards",
    "thinking": "thinking-of-you-cards",
    "valentines": "valentines-day-cards",
    "wedding": "wedding-cards",
}

DESIGNS = [
    ("ornate-floral-frame", "Ornate Floral Frame", "oval", 60, 44),
    ("gold-portrait-frame", "Golden Portrait Frame", "circle", 58, 42),
    ("botanical-photo", "Botanical Photo", "rounded", 62, 45),
    ("classic-photo-border", "Classic Photo Border", "rounded", 64, 46),
    ("celebration-portrait", "Celebration Portrait", "oval", 60, 44),
]

MESSAGES = {
    "anniversary-cards": "Wishing you more laughter, love, and happy memories.",
    "birthday-cards": "Wishing you a day filled with joy and good surprises.",
    "christmas-cards": "Sending warmth and good wishes to you this Christmas.",
    "congratulations-cards": "Congratulations on all the care and effort behind this moment.",
    "diwali-cards": "Wishing you a bright and joyful Diwali.",
    "easter-cards": "Wishing you a peaceful and cheerful Easter.",
    "eid-cards": "Eid Mubarak. Wishing you peace, joy, and many blessings.",
    "fathers-day-cards": "Thank you for the care and encouragement you give.",
    "freedom-day-cards": "Wishing you a meaningful day of community and hope.",
    "get-well-cards": "Thinking of you and wishing you comfort and brighter days.",
    "graduation-cards": "Congratulations on reaching this well-earned milestone.",
    "halloween-cards": "Wishing you a fun Halloween full of treats and good memories.",
    "mothers-day-cards": "Sending love and gratitude for all that you do.",
    "new-baby-cards": "Wishing your family gentle days and many joyful moments.",
    "new-year-cards": "Wishing you a hopeful start and a happy year ahead.",
    "sympathy-cards": "Holding you in our thoughts and sending heartfelt care.",
    "thanksgiving-cards": "Wishing you a warm day and time with those you care about.",
    "thank-you-cards": "Thank you for your kindness. It means a great deal.",
    "thinking-of-you-cards": "Just a note to say you are on my mind.",
    "valentines-day-cards": "Sending love and appreciation your way.",
    "wedding-cards": "Wishing you a lifetime of care, laughter, and partnership.",
}


class SampleCards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "figure" and "card" in attributes.get("class", "").split():
            self.current = {
                "occasion": attributes.get("data-occ", ""),
                "source_file": attributes.get("data-file", ""),
                "image_data": "",
            }
        elif self.current and tag == "img":
            self.current["image_data"] = attributes.get("src", "")

    def handle_endtag(self, tag):
        if tag == "figure" and self.current:
            self.cards.append(self.current)
            self.current = None


def save_webp(data, destination):
    image = Image.open(BytesIO(data)).convert("RGB")
    output = BytesIO()
    for quality in (88, 84, 80, 76, 72):
        output.seek(0)
        output.truncate()
        image.save(output, "WEBP", quality=quality, method=6)
        if output.tell() < 150_000:
            break
    if output.tell() >= 150_000:
        raise ValueError(f"{destination.name} could not be compressed below 150 KB")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(output.getvalue())
    return image.width, image.height


def main():
    parser = argparse.ArgumentParser(description="Import the supplied finished card samples.")
    parser.add_argument("sample_html", type=Path)
    args = parser.parse_args()

    categories = json.loads(
        (ROOT / "data" / "content" / "categories.json").read_text(encoding="utf-8")
    )
    categories_by_slug = {category["slug"]: category for category in categories}
    sample_parser = SampleCards()
    sample_parser.feed(args.sample_html.read_text(encoding="utf-8", errors="replace"))
    counts = Counter()
    imported = 0

    for sample in sample_parser.cards:
        category_slug = SAMPLE_OCCASIONS.get(sample["occasion"])
        if category_slug not in categories_by_slug:
            raise ValueError(f"Unknown sample occasion: {sample['occasion']}")
        if not sample["image_data"].startswith("data:image/jpeg;base64,"):
            raise ValueError(f"Missing JPEG background for {sample['source_file']}")

        category = categories_by_slug[category_slug]
        counts[category_slug] += 1
        index = counts[category_slug]
        style_slug, style_name, photo_shape, photo_width, photo_height = DESIGNS[index - 1]
        occasion_slug = category_slug.removesuffix("-cards")
        template_id = f"{occasion_slug}-{style_slug}-{index:02}"
        image_path = f"/templates/{category_slug}/{template_id}.webp"
        template_path = ROOT / "data" / "templates" / category_slug / f"{template_id}.json"
        if not template_path.is_file():
            raise ValueError(
                f"Missing measured photoWindow for {template_id}; add its template JSON first"
            )
        existing_template = json.loads(template_path.read_text(encoding="utf-8"))
        if "photoWindow" not in existing_template:
            raise ValueError(
                f"Missing measured photoWindow for {template_id}; import would overwrite its geometry"
            )
        image_data = base64.b64decode(sample["image_data"].split(",", 1)[1], validate=True)
        width, height = save_webp(
            image_data,
            ROOT / "public" / image_path.lstrip("/").replace("/", "\\"),
        )

        template = {
            "id": template_id,
            "occasion": category["event"],
            "category": category_slug,
            "title": f"{category['event']} {style_name} Card {index}",
            "isPremium": False,
            "background": image_path,
            "width": width,
            "height": height,
            "texts": [
                {
                    "key": "title",
                    "default": "",
                    "x": 50,
                    "y": 14,
                    "font": "Playfair Display",
                    "size": 58,
                    "color": "#FFF7E5",
                    "align": "center",
                },
                {
                    "key": "name",
                    "default": "Your Name",
                    "x": 50,
                    "y": 82,
                    "font": "Playfair Display",
                    "size": 34,
                    "color": "#F5D17A",
                    "align": "center",
                },
                {
                    "key": "message",
                    "default": MESSAGES[category_slug],
                    "x": 50,
                    "y": 89,
                    "font": "Inter",
                    "size": 22,
                    "color": "#FFFFFF",
                    "align": "center",
                },
                {
                    "key": "date",
                    "default": "",
                    "x": 50,
                    "y": 95,
                    "font": "Inter",
                    "size": 18,
                    "color": "#FFF7E5",
                    "align": "center",
                },
            ],
            "photo": {
                "x": 50,
                "y": 45,
                "width": photo_width,
                "height": photo_height,
                "shape": photo_shape,
            },
            "photoWindow": existing_template["photoWindow"],
            "alt": f"{category['event']} greeting card featuring {style_name.lower()}, design {index}",
        }
        template_path.write_text(
            json.dumps(template, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        imported += 1

    if imported != 105 or len(counts) != 21 or any(count != 5 for count in counts.values()):
        raise ValueError(f"Expected 21 occasions × 5 designs; got {dict(counts)}")
    print(f"Imported {imported} finished card backgrounds across {len(counts)} occasions.")


if __name__ == "__main__":
    main()
