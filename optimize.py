"""Generate responsive WebP variants of everything in assets/.

The source photographs run up to 4600px wide and are shown at 318px on a phone,
so the browser was downloading roughly fifteen times the pixels it could use.

Run this after adding or replacing an image:

    python optimize.py

It writes <name>-480.webp, <name>-960.webp and <name>-1440.webp beside each
source, skipping any width that would upscale. build.mjs picks these up on its
own by reading the directory, so the site build itself stays dependency-free.
Needs Pillow; nothing else does.
"""

from pathlib import Path
from PIL import Image

WIDTHS = (480, 720, 960, 1440)

# The hero photographs run the full width of the window, so on a large or a
# high-density screen 1440 is drawn stretched and reads as soft — which is
# exactly what it looked like. They alone get the wider steps. Nothing else on
# the site is ever drawn above about 300px, so giving these widths to every
# asset would only add megabytes nobody fetches.
WIDE = (1920, 2560)
WIDE_PREFIXES = ("hero-",)

QUALITY = 72

# The heroes are compressed harder than everything else. Two thirds of a hero
# is under a scrim that is all but opaque, and none of it is a machine anybody
# is studying before buying — that is what the product photographs are for, and
# they keep the higher setting. At banner scale the difference is not visible;
# in bytes it is the difference between a phone fetching 256KB of backdrop and
# fetching 96KB of it.
HERO_QUALITY = 60

# One quality for everything. A lower setting for the gallery thumbnails did
# save bytes, but the difference was visible on the machines people are
# actually deciding whether to buy, which is the wrong trade on this site.
SOURCE_SUFFIXES = {".webp", ".jpg", ".jpeg", ".png"}

# Fixed-size assets that are referenced by their exact filename from <head> or
# from another site's link preview. Resizing them would both be pointless and
# make build.mjs drop the original as superseded, so the URL in the tag 404s.
FIXED = {"share-card", "apple-touch-icon"}

assets = Path(__file__).parent / "assets"


def is_variant(path: Path) -> bool:
    """True only for files this script wrote.

    Source names can end in digits of their own (tiller-130, tiller-95), so the
    trailing number has to be one of our widths, not merely numeric.
    """
    stem = path.stem
    if "-" not in stem or path.suffix.lower() != ".webp":
        return False
    tail = stem.rsplit("-", 1)[-1]
    return tail.isdigit() and int(tail) in WIDTHS + WIDE


def main() -> None:
    made = skipped = 0
    saved_from = saved_to = 0

    for src in sorted(assets.iterdir()):
        if src.suffix.lower() not in SOURCE_SUFFIXES or is_variant(src):
            continue
        if src.stem in FIXED:
            continue

        with Image.open(src) as im:
            im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
            original_width = im.width

            wanted = WIDTHS
            if src.stem.startswith(WIDE_PREFIXES):
                wanted = WIDTHS + WIDE

            for width in wanted:
                # Skip a variant that is barely smaller than the source. A
                # 320 copy of a 343px photograph saves nothing, re-compresses
                # an already-lossy file, and — because build.mjs drops any
                # original that has a smaller copy — throws the best version
                # away. That is what made the small tiller photographs look
                # worse than the originals they came from.
                if width > original_width * 0.85:
                    skipped += 1
                    continue

                out = src.with_name(f"{src.stem}-{width}.webp")
                height = round(im.height * width / original_width)
                quality = HERO_QUALITY if src.stem.startswith(WIDE_PREFIXES) else QUALITY
                im.resize((width, height), Image.LANCZOS).save(
                    out, "WEBP", quality=quality, method=6
                )
                made += 1
                if width == 960 or (width == 480 and original_width <= 960):
                    saved_from += src.stat().st_size
                    saved_to += out.stat().st_size

        print(f"{src.name:28} {original_width:>5}px wide")

    print(f"\n{made} variants written, {skipped} widths skipped as upscales")
    if saved_from:
        print(f"at 960w: {saved_from // 1024}KB of sources -> {saved_to // 1024}KB")


if __name__ == "__main__":
    main()
