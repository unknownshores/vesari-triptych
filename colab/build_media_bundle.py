"""
Compile all 4 verified paintings + 4 computed 2.5D depth maps + 240x136 veil field
into data/media-bundle.js as zero-CORS, file://-safe data URIs so WebGL shaders
work identically whether double-clicked via file:/// OR hosted on GitHub Pages / World Anvil iframe.
"""
import base64
import io
import json
from pathlib import Path
from PIL import Image

ROOT = Path(r"C:\Users\blali\.gemini\antigravity-cli\scratch\vesari-triptych")
ASSETS = ROOT / "assets"

def encode_jpg(path: Path, max_w: int = 1280, quality: int = 86) -> str:
    im = Image.open(path).convert("RGB")
    if im.width > max_w:
        nh = int(round(im.height * (max_w / im.width)))
        im = im.resize((max_w, nh), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=quality, optimize=True, progressive=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")

def encode_png(path: Path) -> str:
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode("ascii")

bundle = {
    "silentCats": encode_jpg(ASSETS / "silent-dark-cats.png", 1280, 88),
    "silentRest": encode_jpg(ASSETS / "silent-dark-rest.png", 1280, 88),
    "vesariRooftop": encode_jpg(ASSETS / "vesari-rooftop.jpg", 1280, 88),
    "goddessVesari": encode_jpg(ASSETS / "goddess-vesari.jpg", 1280, 88),
    "depthSilentCats": encode_png(ASSETS / "depth-silent-cats.png"),
    "depthSilentRest": encode_png(ASSETS / "depth-silent-rest.png"),
    "depthVesari": encode_png(ASSETS / "depth-vesari.png"),
    "depthGoddess": encode_png(ASSETS / "depth-goddess.png"),
    "veilField": encode_png(ASSETS / "veil-field-240x136.png"),
}

out = ROOT / "data" / "media-bundle.js"
out.write_text("window.VESARI_MEDIA = " + json.dumps(bundle) + ";\n", encoding="utf-8")
print(f"Wrote {out.name}: {out.stat().st_size:,} bytes")
for k, v in bundle.items():
    print(f"  {k:18s}: {len(v):,} chars")
