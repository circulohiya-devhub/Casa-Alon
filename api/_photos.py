"""
Photos the assistant can show guests.

Where photos come from:
  1. The live knowledge base (Google Doc). Any line with a photo link counts,
     written as "what it shows: link", for example
         Deluxe Room, king bed: https://example.com/deluxe-1.jpg
         Saltwater pool at sunset: https://drive.google.com/file/d/FILE_ID/view
     Links ending in .jpg/.jpeg/.png/.webp/.gif, images.unsplash.com links and
     Google Drive file links all work. Drive photos must be shared as
     "Anyone with the link: Viewer". Staff can add, change or remove photos
     in the Doc and the assistant picks them up on its next refresh.
  2. The photos already on the Casa Alon website (below), so there is always
     something to show for every room type and the main facilities.

The assistant never writes photo links itself: its show_photos tool picks
matching photos from this list, and the chat channels show them as pictures
(website widget, Messenger image messages, images in Gmail replies). So it
can't invent a photo that doesn't exist.
"""
import re
from dataclasses import dataclass

MAX_PHOTOS = 4


@dataclass(frozen=True)
class Photo:
    url: str
    caption: str

    def as_dict(self) -> dict:
        return {"url": self.url, "caption": self.caption}


def _unsplash(photo_id: str) -> str:
    return f"https://images.unsplash.com/{photo_id}?auto=format&fit=crop&w=1200&q=80"


# The photos on the Casa Alon website (components/photos.ts on the site).
# Keywords help match what guests ask for.
WEBSITE_PHOTOS: list[tuple[Photo, str]] = [
    (Photo(_unsplash("photo-1702255489644-392758161f1f"), "Deluxe Room"), "deluxe room king twin bed bedroom"),
    (Photo(_unsplash("photo-1616137356540-b13b2a04a507"), "One Bedroom: living area"), "one bedroom 1br living area sofa suite unit"),
    (Photo(_unsplash("photo-1680210851458-b7dc5685e06e"), "Two Bedroom"), "two bedroom 2br family beds unit"),
    (Photo(_unsplash("photo-1585803114088-cd027272106a"), "Three Bedroom: living area"), "three bedroom 3br group family living unit"),
    (Photo(_unsplash("photo-1729606188713-814d1b7bf893"), "Penthouse Suite: bedroom and balcony"), "penthouse suite balcony view sea luxury top"),
    (Photo(_unsplash("photo-1678434701613-384d4f9d7587"), "Saltwater pool"), "pool swimming saltwater swim amenities facilities"),
    (Photo(_unsplash("photo-1696522627202-4b9a36078087"), "Breakfast on the terrace"), "breakfast food dining restaurant terrace meal eat"),
    (Photo(_unsplash("photo-1752892730981-0c0ef804777a"), "Kayaks for guests"), "kayak kayaks beach water activities sea"),
    (Photo(_unsplash("photo-1676123648517-005f71a03bcf"), "Alimanguan Beach, San Vicente, Palawan"), "beach palawan coast around area nearby san vicente"),
    (Photo(_unsplash("photo-1714746977531-6be2235cb63a"), "Sunrise in El Nido, Palawan"), "sunrise el nido palawan around area view"),
]

_IMAGE_EXT = re.compile(r"\.(?:jpe?g|png|webp|gif)(?:\?[^\s]*)?$", re.I)
_DRIVE_ID = re.compile(r"drive\.google\.com/(?:file/d/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})")
_URL = re.compile(r"https?://[^\s<>\"')\]]+")


def display_url(url: str) -> str | None:
    """A link a browser, Messenger or Gmail can show as a picture, or None if
    the link isn't a photo."""
    m = _DRIVE_ID.search(url)
    if m:
        return f"https://drive.google.com/thumbnail?id={m.group(1)}&sz=w1600"
    if url.startswith("https://images.unsplash.com/"):
        return url
    if url.startswith("https://") and _IMAGE_EXT.search(url):
        return url
    return None


def from_text(text: str) -> list[tuple[Photo, str]]:
    """Photos listed in the knowledge base: 'what it shows: link' lines."""
    found = []
    for line in text.splitlines():
        for raw in _URL.findall(line):
            url = display_url(raw.rstrip(".,;"))
            if not url:
                continue
            label = line.split(raw)[0]
            label = re.sub(r"^[\s\-*•\d.)]+", "", label).strip(" :-–—|\t")
            label = re.sub(r"\s+", " ", label)[:120] or "Casa Alon"
            found.append((Photo(url, label), label.lower()))
    return found


def _words(text: str) -> set[str]:
    words = set(re.findall(r"[a-z0-9]+", text.lower()))
    # one/two/three bedroom are often written 1/2/3
    for digit, word in (("1", "one"), ("2", "two"), ("3", "three")):
        if digit in words or f"{digit}br" in words:
            words.add(word)
    return words - {"the", "a", "of", "and", "photo", "photos", "picture", "pictures", "pics", "pic",
                    "show", "me", "your", "our", "some", "can", "i", "see", "images", "image", "at", "in"}


def find(subject: str, kb_text: str = "") -> list[Photo]:
    """Up to MAX_PHOTOS photos matching what the guest asked to see.
    Photos from the knowledge base come first; a general request ("the hotel",
    "the property") gets one of each main room type and facility."""
    catalog = from_text(kb_text) + WEBSITE_PHOTOS
    wanted = _words(subject)
    general = not wanted or wanted & {"hotel", "property", "place", "resort", "all", "everything", "casa", "alon"}

    scored = []
    for order, (photo, keywords) in enumerate(catalog):
        have = _words(keywords + " " + photo.caption)
        score = len(wanted & have)
        if score:
            scored.append((-score, order, photo))
    scored.sort()
    picks = [photo for _, _, photo in scored]
    if general and len(picks) < MAX_PHOTOS:
        picks += [p for p, _ in catalog]

    seen, result = set(), []
    for photo in picks:
        if photo.url not in seen:
            seen.add(photo.url)
            result.append(photo)
        if len(result) == MAX_PHOTOS:
            break
    return result


# Photos chosen during the current reply, per guest conversation. The
# show_photos tool adds to it; rag.answer() takes them when the reply is done.
_pending: dict[str, list[Photo]] = {}


def queue(thread_id: str, photos: list[Photo]) -> None:
    current = _pending.setdefault(thread_id, [])
    for photo in photos:
        if photo not in current and len(current) < MAX_PHOTOS:
            current.append(photo)


def take(thread_id: str) -> list[Photo]:
    return _pending.pop(thread_id, [])
