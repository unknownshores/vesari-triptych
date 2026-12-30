# Unknown Shores — The Vesari Triptych

Three bespoke, standalone WebGL interactive iframe experiences built for World Anvil `Generic, Webpage (iFrame)` embeds, using **100% byte-for-byte verbatim World Anvil canon text, quotes, attributions, headings, and real artwork**.

## Pages

1. **`silent-dark.html` — The Silent Dark (*Stillness Between Worlds*)**
   - 7 exact canonical chapters + *Those Who Have Gone Before* (2,557 verbatim words).
   - Full-viewport WebGL **Planar Threshold** shader transitioning from the outer coastal storm (`journey-weather-v5.js`) into warm amethyst-and-gold stillness, with slow-blinking amber feline eyes and 2.5D WebGL depth-parallax exhibition plates.
2. **`the-vesari.html` — Vesari (*Children Of The Goddess*)**
   - All 25 exact World Anvil pages / 17 exact canonical headings + closing coda + *Felis Multicauda* dossier (10,642 verbatim words) and all 29 real World Anvil body illustrations.
   - Real Unknown Shores WebGL **Storm Sky + Lightning + Mist** backdrop (`journey-weather-v5.js`) behind a layered physical parchment codex (`wa_parchment.png`) with a real **WebGL Cylindrical Paper-Curl** page-turn shader ported from `Scroll-Curl Image Peel (jEmNgLL)`.
3. **`goddess-vesari.html` — The Goddess Vesari (*Mother Of Cats*)**
   - All 10 exact World Anvil pages / 7 exact canonical headings + full divine dossier (2,741 verbatim words) and all 6 real artworks.
   - Real procedural **WebGL Altar Candle Flames** ported from `John Dee's Candlelight` (four-stage heat ramp + blue combustion base + FBM sway) + incense smoke + 3D perspective theatrical altar rig with 2.5D WebGL depth-parallax.
4. **`index.html` — Triptych Hub**

## Colab Pro+ GPU Depth-Map Upgrade

Open `colab/vesari_triptych_motion_lab.ipynb` in Google Colab Pro+ (`L4`/`A100`/`T4` GPU) and run all cells to generate neural `Depth-Anything-V2-Large` depth maps (`vesari_triptych_depth_maps.zip`) and drop `assets/depth/*.png` directly into this folder to upgrade every 2.5D WebGL stage to neural depth parallax.

## Verbatim Integrity Verification

Run `python data/build_canon.py` at any time to re-audit all 30 canonical attributions, 42 pages, and 49 local assets.
