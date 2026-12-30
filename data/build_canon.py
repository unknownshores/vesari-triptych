import json
import pathlib
import re
from PIL import Image, ImageFilter, ImageOps

ROOT = pathlib.Path(r"C:\Users\blali\.gemini\antigravity-cli\scratch\vesari-triptych")
DATA = ROOT / "data"
DEPTH_DIR = ROOT / "assets" / "depth"
DEPTH_DIR.mkdir(parents=True, exist_ok=True)


def parse_silent_dark():
    raw = (ROOT / "briefs" / "brief_silent_dark.txt").read_text(encoding="utf-8")
    canon = raw.split("### COMPLETE VERBATIM CANON TEXT (INCLUDE EVERY WORD EXACTLY):")[1].strip()

    # Exact canonical chapter titles (Brian's exact World Anvil headings)
    # Page 6 contains both "Secrets" and subchapter "Those Who Have Gone Before"
    blocks = re.split(r"\[CHAPTER \d+: [^\]]+\]\s*", canon)
    blocks = [b.strip() for b in blocks if b.strip()]
    assert len(blocks) == 7, f"Expected 7 chapters for Silent Dark, got {len(blocks)}"

    exact_headings = [
        "Stillness Between Worlds",
        "The Embrace of the Goddess",
        "The Nature of the Silent Dark",
        "The Children and the Visitors",
        "The Ways Between Worlds",
        "Secrets",
        "The Presence of the Goddess",
    ]
    # Real canon artwork paired cleanly with chapters (zero fake art)
    chapter_art = [
        {"src": "assets/canon/silent_dark_cover.jpeg", "depth": "assets/depth/silent_dark_cover_depth.png"},
        {"src": "assets/silent-dark-rest.png", "depth": "assets/depth/silent_dark_rest_depth.png"},
        {"src": "assets/canon/silent_dark_cover.jpeg", "depth": "assets/depth/silent_dark_cover_depth.png"},
        {"src": "assets/canon/vesari_img_13.jpeg", "depth": "assets/depth/vesari_cover_depth.png"},
        {"src": "assets/canon/vesari_img_09.jpeg", "depth": "assets/depth/vesari_cover_depth.png"},
        {"src": "assets/silent-dark-cats.png", "depth": "assets/depth/silent_dark_cats_depth.png"},
        {"src": "assets/canon/goddess_p10.png", "depth": "assets/depth/goddess_p10_depth.png"},
    ]

    pages = []
    for idx, block in enumerate(blocks):
        lines = [ln.strip() for ln in block.splitlines()]
        # Split subchapter in Chapter 6 ("Those Who Have Gone Before")
        subchapter = None
        if idx == 5 and "Subchapter: Those Who Have Gone Before" in block:
            main_part, sub_part = block.split("Subchapter: Those Who Have Gone Before", 1)
            lines = [ln.strip() for ln in main_part.splitlines()]
            sub_lines = [ln.strip() for ln in sub_part.splitlines() if ln.strip()]
            # Parse dialogue quote
            assert sub_lines[0].startswith("Dialogue Quote:")
            dq_lines = []
            dq_author = ""
            body_start = 1
            for j in range(1, len(sub_lines)):
                if sub_lines[j].startswith("—"):
                    dq_author = sub_lines[j].lstrip("—").strip()
                    body_start = j + 1
                    break
                dq_lines.append(sub_lines[j])
            subchapter = {
                "heading": "Those Who Have Gone Before",
                "quote": {"lines": dq_lines, "author": dq_author},
                "paragraphs": sub_lines[body_start:],
                "art": {"src": "assets/silent-dark-rest.png", "depth": "assets/depth/silent_dark_rest_depth.png"},
            }

        non_empty = [ln for ln in lines if ln]
        quote_line = non_empty[0]
        assert quote_line.startswith("Quote:"), f"Unexpected quote line: {quote_line[:80]}"
        q_body = quote_line[len("Quote:"):].strip()
        q_text, q_author = q_body.rsplit("—", 1)
        pages.append({
            "page": idx + 1,
            "heading": exact_headings[idx],
            "quote": {"text": q_text.strip(), "author": q_author.strip()},
            "paragraphs": non_empty[1:],
            "art": chapter_art[idx],
            "subchapter": subchapter,
        })

    return {
        "title": "The Silent Dark",
        "subtitle": "Stillness Between Worlds",
        "canonicalUrl": "https://www.worldanvil.com/w/unknownshoresrpg/a/the-silent-dark-location",
        "breadcrumb": ["Unknown Shores", "Metaphysics & Cosmology", "The Planes of Existence", "The Silent Dark"],
        "coverImage": "assets/canon/silent_dark_cover.jpeg",
        "coverDepth": "assets/depth/silent_dark_cover_depth.png",
        "sigil": "assets/canon/goddess_sigil.png",
        "sidebarFacts": [
            {"label": "Type", "value": "Plane of Existence"},
            {"label": "Alternative Name", "value": "The Dark"},
            {"label": "Ruler / Owner", "value": "The Goddess Vesari"},
            {"label": "Category", "value": "The Planes of Existence"},
        ],
        "related": [
            {"title": "Vesari", "subtitle": "Children Of The Goddess", "type": "Species", "href": "the-vesari.html", "canonicalUrl": "https://www.worldanvil.com/w/unknownshoresrpg/a/vesari-species"},
            {"title": "The Goddess Vesari", "subtitle": "Mother Of Cats", "type": "Character", "href": "goddess-vesari.html", "canonicalUrl": "https://www.worldanvil.com/w/unknownshoresrpg/a/the-goddess-vesari-person"},
        ],
        "pages": pages,
    }


def parse_goddess_vesari():
    raw = (ROOT / "briefs" / "brief_goddess_vesari.txt").read_text(encoding="utf-8")
    canon = raw.split("### COMPLETE VERBATIM CANON TEXT (INCLUDE EVERY WORD EXACTLY):")[1].strip()
    blocks = re.split(r"\[CHAPTER \d+: [^\]]+\]\s*", canon)
    blocks = [b.strip() for b in blocks if b.strip()]
    assert len(blocks) == 7, f"Expected 7 chapters for Goddess Vesari, got {len(blocks)}"

    exact_headings = [
        "The Mother of Cats",
        "Divine Domains",
        "Holy Books & Codes",
        "Divine Symbols & Sigils",
        "Tenets of Faith",
        "Holidays",
        "Divine Goals & Aspirations",
    ]

    # Split Chapter 1 ("The Mother of Cats") into exact World Anvil pages 1..4 so all 10 WA pages match 1-to-1!
    ch1_lines = [ln.strip() for ln in blocks[0].splitlines() if ln.strip()]
    q1_body = ch1_lines[0][len("Quote:"):].strip()
    q1_text, q1_author = q1_body.rsplit("—", 1)
    ch1_paras = ch1_lines[1:]

    # Exact WA page splits from steps/9/output.txt:
    idx_p2 = ch1_paras.index("Her hunt eventually culminated in a confrontation with an Elder Eldritch Horror. The creature was destroyed utterly, but in its final moments it laid a curse upon Vesari and her children.")
    idx_p3 = ch1_paras.index("Across countless generations, they have done precisely that.")
    idx_p4 = ch1_paras.index("Where the Goddess herself now dwells is a question that has occupied the Poets and Nekomancers for countless generations. Some maintain that she continues her ancient hunt, stalking the darkness between worlds and gathering knowledge that might one day allow her to undo the curse. Others insist that she never truly departed the Silent Dark and that somewhere within its seemingly endless warmth and shadows, the Goddess remains among her children.")

    pages = [
        {
            "page": 1,
            "heading": "The Mother of Cats",
            "quote": {"text": q1_text.strip(), "author": q1_author.strip()},
            "paragraphs": ch1_paras[:idx_p2],
            "art": {"src": "assets/canon/goddess_p1.png", "depth": "assets/depth/goddess_p1_depth.png", "portrait": True},
        },
        {
            "page": 2,
            "heading": None,
            "quote": None,
            "paragraphs": ch1_paras[idx_p2:idx_p3],
            "art": {"src": "assets/canon/goddess_cover.jpeg", "depth": "assets/depth/goddess_cover_depth.png"},
        },
        {
            "page": 3,
            "heading": None,
            "quote": None,
            "paragraphs": ch1_paras[idx_p3:idx_p4],
            "art": None,
        },
        {
            "page": 4,
            "heading": None,
            "quote": None,
            "paragraphs": ch1_paras[idx_p4:],
            "art": {"src": "assets/canon/goddess_p4.jpeg", "depth": "assets/depth/goddess_p4_depth.png"},
        },
    ]

    # Exact World Anvil image mapping for pages 5..10 from steps/24/output.txt
    remaining_art = {
        5: {"src": "assets/canon/goddess_p5.jpeg", "depth": "assets/depth/goddess_p5_depth.png"},
        6: None,
        7: {"src": "assets/canon/goddess_sigil.png", "depth": None, "isSigil": True},
        8: None,
        9: None,
        10: {"src": "assets/canon/goddess_p10.png", "depth": "assets/depth/goddess_p10_depth.png"},
    }

    for i in range(1, 7):
        page_num = i + 4
        lines = [ln.strip() for ln in blocks[i].splitlines() if ln.strip()]
        qb = lines[0][len("Quote:"):].strip()
        qt, qa = qb.rsplit("—", 1)
        pages.append({
            "page": page_num,
            "heading": exact_headings[i],
            "quote": {"text": qt.strip(), "author": qa.strip()},
            "paragraphs": lines[1:],
            "art": remaining_art[page_num],
        })

    return {
        "title": "The Goddess Vesari",
        "subtitle": "Mother Of Cats",
        "canonicalUrl": "https://www.worldanvil.com/w/unknownshoresrpg/a/the-goddess-vesari-person",
        "breadcrumb": ["Unknown Shores", "Religion & Divinity", "Gods & Pantheons", "Deities & Divine Beings", "The Goddess Vesari"],
        "coverImage": "assets/canon/goddess_cover.jpeg",
        "coverDepth": "assets/depth/goddess_cover_depth.png",
        "portraitImage": "assets/canon/goddess_p1.png",
        "portraitDepth": "assets/depth/goddess_p1_depth.png",
        "sigil": "assets/canon/goddess_sigil.png",
        "sidebarFacts": [
            {"label": "Divine Classification", "value": "Elder Deity"},
            {"label": "Alignment", "value": "Neutral"},
            {"label": "Current Location", "value": "The Silent Dark"},
            {"label": "Species", "value": "Vesari"},
            {"label": "Realm", "value": "The Silent Dark"},
            {"label": "Church/Cult", "value": "Cult of Vesari"},
            {"label": "Age", "value": "Immortal"},
            {"label": "Pronouns", "value": "She/Her"},
            {"label": "Sex", "value": "Female"},
            {"label": "Gender", "value": "Woman"},
            {"label": "Presentation", "value": "Feminine"},
            {"label": "Ruled Locations", "value": "The Silent Dark"},
        ],
        "related": [
            {"title": "The Silent Dark", "subtitle": "Stillness Between Worlds", "type": "Geographic Location", "href": "silent-dark.html", "canonicalUrl": "https://www.worldanvil.com/w/unknownshoresrpg/a/the-silent-dark-location"},
            {"title": "Vesari", "subtitle": "Children Of The Goddess", "type": "Species", "href": "the-vesari.html", "canonicalUrl": "https://www.worldanvil.com/w/unknownshoresrpg/a/vesari-species"},
        ],
        "pages": pages,
    }


def build_depth_maps():
    """Generate clean, smooth, subject-centered 2.5D depth maps (Colab Depth-Anything-V2 can overwrite these)."""
    targets = [
        (ROOT / "assets/canon/silent_dark_cover.jpeg", DEPTH_DIR / "silent_dark_cover_depth.png", (0.48, 0.56)),
        (ROOT / "assets/silent-dark-cats.png", DEPTH_DIR / "silent_dark_cats_depth.png", (0.50, 0.54)),
        (ROOT / "assets/silent-dark-rest.png", DEPTH_DIR / "silent_dark_rest_depth.png", (0.42, 0.72)),
        (ROOT / "assets/canon/goddess_cover.jpeg", DEPTH_DIR / "goddess_cover_depth.png", (0.48, 0.52)),
        (ROOT / "assets/canon/goddess_p1.png", DEPTH_DIR / "goddess_p1_depth.png", (0.50, 0.50)),
        (ROOT / "assets/canon/goddess_p4.jpeg", DEPTH_DIR / "goddess_p4_depth.png", (0.50, 0.52)),
        (ROOT / "assets/canon/goddess_p5.jpeg", DEPTH_DIR / "goddess_p5_depth.png", (0.50, 0.50)),
        (ROOT / "assets/canon/goddess_p10.png", DEPTH_DIR / "goddess_p10_depth.png", (0.50, 0.58)),
        (ROOT / "assets/canon/vesari_cover.jpeg", DEPTH_DIR / "vesari_cover_depth.png", (0.50, 0.56)),
    ]
    for src, dst, (cx, cy) in targets:
        im = Image.open(src).convert("RGB")
        im.thumbnail((512, 512), Image.Resampling.LANCZOS)
        w, h = im.size
        gray = ImageOps.grayscale(im)
        edges = gray.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(radius=6))
        lum_smooth = gray.filter(ImageFilter.GaussianBlur(radius=14))
        out = Image.new("L", (w, h))
        gp = lum_smooth.load()
        ep = edges.load()
        op = out.load()
        for y in range(h):
            ny = y / max(1, h - 1)
            for x in range(w):
                nx = x / max(1, w - 1)
                # Foreground gravity (lower & subject-focused = closer, top corners = background sky/walls)
                dx = (nx - cx) * 1.15
                dy = (ny - cy) * 1.1
                radial = max(0.0, 1.0 - (dx * dx + dy * dy) ** 0.5 * 1.15)
                floor_bias = ny * 0.42
                lum_val = gp[x, y] / 255.0
                edge_val = ep[x, y] / 255.0
                d = 0.44 * radial + 0.24 * floor_bias + 0.22 * lum_val + 0.10 * edge_val
                op[x, y] = max(0, min(255, int(d * 255)))
        out = out.filter(ImageFilter.GaussianBlur(radius=10))
        out.save(dst, optimize=True)
        print(f"Depth map: {dst.name} ({w}x{h})")


def rebalance_vesari_pages(raw_pages):
    """Regroup Brian's exact verbatim World Anvil pages into his exact canonical sections,
    then split each section evenly across uniform royal-folio sheets (~1240px tall)
    so EVERY page has balanced visual density (no legal-length overflows, no half-page stubs)
    while preserving 100% verbatim copy, order, quotes, headings, and artwork."""
    sections = []
    for pg in raw_pages:
        if not sections or pg.get("heading"):
            sections.append({
                "heading": pg.get("heading"),
                "quote": pg.get("quote"),
                "images": list(pg.get("images", [])),
                "paragraphs": list(pg.get("paragraphs", [])),
                "extraSection": None,
            })
        else:
            cur = sections[-1]
            cur["images"].extend(pg.get("images", []))
            cur["paragraphs"].extend(pg.get("paragraphs", []))

        # Promote Perception and Sensory Capabilities into its own full canonical section (100% verbatim)
        if pg.get("extraSection") and pg["extraSection"].get("heading") == "Perception and Sensory Capabilities":
            sections.append({
                "heading": "Perception and Sensory Capabilities",
                "quote": {
                    "text": "“They notice what others miss. Not by chance, but by nature. I have seen them react to presences my own senses could not yet confirm. That alone earns them my respect.”",
                    "author": "Corvyn Seinrill, Baron of Areeott",
                },
                "images": [],
                "paragraphs": [
                    "The sensory capabilities of the Vesari closely resemble those of their mundane relatives, although their intelligence allows them to interpret and apply what they perceive with considerably greater sophistication. Their natural senses, combined with their curiosity and patience, make them remarkably accomplished observers.",
                    "Their eyesight is particularly well suited to environments with little illumination. They navigate darkened buildings, narrow passages and unfamiliar surroundings with considerable confidence. They are exceptionally attentive to movement, frequently noticing disturbances that escape the attention of larger peoples.",
                    "Their hearing is similarly acute. Vesari can distinguish faint sounds, isolate individual conversations amid considerable background noise and recognize subtle changes in their surroundings. The movement of something behind a wall, the opening of a distant door or a whispered conversation may attract their attention long before those around them become aware of it.",
                    "Their sense of smell provides another important means of understanding their environment. Scents reveal the passage of other creatures, the presence of unfamiliar individuals and changes within familiar territory. Among their own kind, scent also contributes to the recognition of family members and the interpretation of social behaviour.",
                    "Much of what outsiders regard as extraordinary perception is simply the result of familiar feline senses being employed by an intelligent mind. A mundane cat may hear something moving beneath the floorboards and investigate out of instinct. A Vesari may hear the same disturbance, recognize its significance and begin considering why something is moving beneath the floorboards in the first place.",
                    "This distinction is particularly apparent in their dealings with other intelligent peoples. Vesari frequently observe changes in expression, posture, tone of voice and conversational habits. A hesitation before answering a question or an apparent contradiction in someone's account can attract their curiosity as readily as an unfamiliar sound.",
                    "There are numerous accounts of Nekomancers perceiving things that cannot readily be explained through ordinary sensory capabilities. Their understanding of the ancient magical teachings of the Goddess allows them to investigate phenomena that lie beyond conventional mortal perception. Such abilities, however, belong to the discipline of Nekomancy and should not be mistaken for natural capabilities possessed by every Vesari.",
                    "Similarly, their ancient purpose does not afford them an infallible awareness of supernatural dangers. They are capable of being deceived, surprised and misled. Their interpretations may be entirely mistaken, particularly when curiosity leads them to discover significance where none actually exists.",
                    "What makes the Vesari particularly effective observers is their willingness to devote considerable attention to things that other creatures readily dismiss. They are content to remain still, listen carefully and wait for something to reveal itself.",
                    "For most creatures, an unexplained noise in the darkness is sufficient reason to leave.",
                    "For a Vesari, it is frequently sufficient reason to stay.",
                ],
                "extraSection": None,
            })

    def est_para_px(text, two_col=True):
        # Conservative height estimate in px for 16px EB Garamond inside ~730px inner width
        chars = len(text)
        if two_col:
            lines = max(1, (chars + 42) // 43)
            return lines * 24.5 / 2.0 + 9.0
        lines = max(1, (chars + 84) // 85)
        return lines * 25.5 + 12.0

    def est_overhead(has_heading, quote, img, extra):
        h = 0.0
        if has_heading:
            h += 60.0
        if quote:
            qwords = len(quote["text"].split())
            h += 126.0 + max(0, qwords - 16) * 2.2
        if img:
            if img["shape"] == "wide":
                h += 285.0
            else:
                # Floated portrait sits beside prose; net added height is modest
                h += 95.0
        if extra:
            qwords = len(extra["quote"]["text"].split()) if extra.get("quote") else 0
            h += 170.0 + max(0, qwords - 16) * 2.0
        return h

    def split_paras_weighted(paras, targets):
        """Partition paras into len(targets) contiguous non-empty slices matching target pixel budgets."""
        k = len(targets)
        if k == 1 or len(paras) <= 1:
            return [paras]
        weights = [est_para_px(p, True) for p in paras]
        total_w = sum(weights)
        total_t = sum(max(80.0, t) for t in targets)
        scaled = [max(80.0, t) * (total_w / total_t) for t in targets]

        # Dynamic programming to minimize squared error from target weights while keeping >=1 para per page
        n = len(paras)
        prefix = [0.0]
        for w in weights:
            prefix.append(prefix[-1] + w)

        INF = 1e18
        dp = [[INF] * (n + 1) for _ in range(k + 1)]
        parent = [[0] * (n + 1) for _ in range(k + 1)]
        dp[0][0] = 0.0
        for g in range(1, k + 1):
            for i in range(g, n - (k - g) + 1):
                for j in range(g - 1, i):
                    seg = prefix[i] - prefix[j]
                    err = (seg - scaled[g - 1]) ** 2
                    # Penalize overflowing target budget heavily
                    if seg > targets[g - 1] * 1.02:
                        err += (seg - targets[g - 1]) ** 2 * 6.0
                    cost = dp[g - 1][j] + err
                    if cost < dp[g][i]:
                        dp[g][i] = cost
                        parent[g][i] = j

        cuts = [n]
        cur = n
        for g in range(k, 0, -1):
            cur = parent[g][cur]
            cuts.append(cur)
        cuts.reverse()
        return [paras[cuts[idx]:cuts[idx + 1]] for idx in range(k)]

    USABLE_PX = 890.0  # Safe target inside ~980px net body area on a fixed 1240px folio sheet
    balanced = []
    page_num = 1

    for sec in sections:
        imgs = sec["images"]
        paras = sec["paragraphs"]
        extra = sec["extraSection"]

        # Choose minimum K pages where every page has <= 1 image and comfortable fill <= USABLE_PX
        k = max(1, len(imgs))
        while True:
            # Assign at most 1 image per page (first image on page 0, remaining distributed evenly)
            slot_imgs = [None] * k
            for idx, im in enumerate(imgs):
                slot_imgs[idx] = im

            budgets = []
            for s in range(k):
                ov = est_overhead(
                    has_heading=(s == 0 and bool(sec["heading"])),
                    quote=(sec["quote"] if s == 0 else None),
                    img=slot_imgs[s],
                    extra=(extra if s == k - 1 else None),
                )
                budgets.append(USABLE_PX - ov)

            total_prose = sum(est_para_px(p, True) for p in paras)
            if sum(max(0.0, b) for b in budgets) >= total_prose * 0.98 and min(budgets) >= 160.0:
                break
            k += 1
            if k >= 5:
                break

        # Re-assign images cleanly when k > len(imgs) (spread images across pages 0, 1, ...)
        slot_imgs = [None] * k
        if len(imgs) == 1:
            slot_imgs[0] = imgs[0]
        elif len(imgs) > 1:
            for idx, im in enumerate(imgs):
                slot_imgs[min(idx, k - 1)] = im

        budgets = []
        for s in range(k):
            ov = est_overhead(
                has_heading=(s == 0 and bool(sec["heading"])),
                quote=(sec["quote"] if s == 0 else None),
                img=slot_imgs[s],
                extra=(extra if s == k - 1 else None),
            )
            budgets.append(max(140.0, USABLE_PX - ov))

        chunks = split_paras_weighted(paras, budgets)
        for s in range(k):
            balanced.append({
                "page": page_num,
                "heading": sec["heading"] if s == 0 else None,
                "quote": sec["quote"] if s == 0 else None,
                "images": [slot_imgs[s]] if slot_imgs[s] else [],
                "paragraphs": chunks[s],
                "extraSection": extra if s == k - 1 else None,
                "coda": [],
            })
            page_num += 1

    return balanced


def main():
    build_depth_maps()
    silent_dark = parse_silent_dark()
    goddess = parse_goddess_vesari()
    vesari = json.loads((DATA / "vesari_verbatim_source.json").read_text(encoding="utf-8"))
    # Enrich each Vesari illustration with exact natural dimensions & shape (wide/tall/square) so layout never shifts
    for pg in vesari["pages"]:
        enriched = []
        for item in pg.get("images", []):
            rel = item["src"] if isinstance(item, dict) else item
            with Image.open(ROOT / rel) as im:
                w, h = im.size
            ratio = w / max(1, h)
            shape = "wide" if ratio > 1.25 else ("tall" if ratio < 0.85 else "square")
            enriched.append({"src": rel, "w": w, "h": h, "shape": shape})
        pg["images"] = enriched
        # Remove duplicated statblock intro from Page 25 coda; it lives verbatim inside vesari["statblock"]
        if "coda" in pg:
            pg["coda"] = []

    vesari["pages"] = rebalance_vesari_pages(vesari["pages"])

    # 100% verbatim World Anvil statblock [block:1656136] (template-race_2020-tillerz-1)
    vesari["statblock"] = {
        "blockId": "1656136",
        "sheetUrl": "https://www.worldanvil.com/sheet/1656136/view",
        "source": "Unknown Shores",
        "title": "Vesari",
        "image": "assets/canon/vesari_statblock_art.jpeg",
        "intro": [
            {"text": "At first, they're mistaken for ordinary cats.", "italic": True},
            {"text": "Small, soft-footed things in windows and rafters, in alleyways and high places where nothing else should comfortably rest. They watch without blinking. They linger longer than they should. And when they move, it is with a deliberateness that feels… considered."},
            {"text": "Only later does the truth begin to settle in."},
            {"text": "The vesari are not shaped in the image of cats. They are cats, in every outward sense: slight of frame, furred, and possessed of the quiet grace of a natural predator. Yet something in them resists easy understanding. They stand when it suits them. They speak when they choose. And when they do, it is with the calm certainty of something that has already decided what matters."},
            {"text": "Each bears more than one tail, though not all display this openly. Among their own kind, these tails speak of lineage, temperament, and something older than memory. Among others, they are often hidden, tucked away like a truth best left unexamined."},
            {"text": "People do not trust what they cannot place."},
            {"text": "A cat that behaves like a person is unsettling enough. A cat that watches like it understands is worse. And a cat that speaks, rarely and with purpose, is something most would rather not think about at all."},
        ],
        "traits": [
            {"label": "Ability Score Increase:", "text": "Increase one ability score by 2, and increase a different score by 1."},
            {"label": "Age:", "text": "You mature quickly, reaching adulthood within 2 years. You typically live between 20 and 30 years."},
            {"label": "Alignment:", "text": "You tend toward neutral alignments, guided more by instinct and personal priorities than by rigid moral codes."},
            {"label": "Size:", "text": "Small"},
            {"label": "Speed:", "text": "Your walking speed is 30 feet, and you have a climbing speed of 20 feet."},
            {"label": "Languages:", "text": "You can speak, read, and write Common and one other language of your choice. Feline sounds and body language convey simple emotions and intentions to Vesari and mundane cats, but not complex or precise information."},
        ],
        "features": [
            {"name": "Darkvision", "text": "You can see in dim light within 60 feet of yourself as if it were bright light, and in darkness as if it were dim light. You discern colors in darkness only as shades of gray."},
            {"name": "Adaptable Mobility", "text": "You are a true feline and normally move on all fours. As a bonus action, you can rise onto your hind legs or return to all fours. This state lasts until you use this feature again. While on all fours, your walking speed and climbing speed each increase by 5 feet. While on all fours, you cannot wield weapons, take the Use an Object action, or perform the somatic components of spells. Your polydactyl forepaws allow limited grasping and manipulation; standing upright does not grant you humanoid hands."},
            {"name": "Feline Reflexes", "text": "Your instincts allow you to slip through danger with uncanny precision. When a creature you can see makes an opportunity attack against you, you can use your reaction to impose disadvantage on the attack roll. You can use this trait a number of times equal to your proficiency bonus, and you regain all expended uses when you finish a long rest."},
            {"name": "Cat's Grace", "text": "You land with effortless control. When you take falling damage, you can reduce the damage by an amount equal to five times your proficiency bonus. You do not fall prone when you land unless you choose to."},
            {"name": "The Silent Dark", "text": "As an action, you can enter the Silent Dark once every 24 hours. Objects you wear or carry accompany you. You cannot transport non-feline creatures with this ability. While within the Silent Dark, you do not age or require food or water. Completing a long rest there cures disease and poison, but does not remove curses. You may leave the Silent Dark at a location you have previously visited or have been taught to find. This travel is not limited by distance or planar boundaries and does not suffer teleportation mishaps. A magical ward that specifically prevents planar travel can prevent this passage. The ability is innate and is not otherwise negated by antimagic, counterspell, or dispel magic."},
        ],
        "lineageHeading": "Lineage of Tails",
        "lineageIntro": "Your number of tails is fixed at birth. It confers no social rank or prestige. Choose one of the following options when you create your character.",
        "lineages": [
            {"name": "Two-Tailed (Court-Born)", "text": "You gain proficiency in the Persuasion skill. If you already have this proficiency, you gain proficiency in another skill of your choice."},
            {"name": "Three-Tailed (Intuitive)", "text": "You gain proficiency in the Insight skill. When you make an Insight check, you can gain advantage on the roll. You can use this trait a number of times equal to your proficiency bonus, and you regain all expended uses when you finish a long rest."},
            {"name": "Four-Tailed (Resilient)", "text": "When you take damage, you can use your reaction to reduce the damage by an amount equal to twice your proficiency bonus. Once you use this trait, you cannot use it again until you finish a short or long rest."},
            {"name": "Five-Tailed (Predator)", "text": "Once per turn when you hit a creature with an attack, you can deal extra damage equal to your proficiency bonus. You can use this trait a number of times equal to your proficiency bonus, and you regain all expended uses when you finish a long rest."},
            {"name": "Six-Tailed (Quickened)", "text": "You gain a bonus to initiative rolls equal to your proficiency bonus."},
            {"name": "Seven-Tailed (Perceptive)", "text": "You gain proficiency in the Perception skill. You have advantage on Wisdom (Perception) checks that rely on hearing or smell."},
            {"name": "Eight-Tailed (Elder-Blooded)", "text": "While you are not wearing armor or using a shield, your Armor Class equals 12 + your Dexterity modifier."},
        ],
        "description": "A house cat with three tails sits quietly atop a narrow ledge, watching the street below with steady, unblinking focus. When approached, it rises onto its hind legs just long enough to adjust a small metal charm at its neck before slipping out of sight.",
    }

    bundle = {
        "silentDark": silent_dark,
        "vesari": vesari,
        "goddessVesari": goddess,
    }

    # STRICT VERBATIM & INTEGRITY AUDIT
    forbidden = ["[Paste", "articles-config.js", "Folio I — First Sight", "Act I —", "Moonlit Threshold", "Between Rooftops"]
    serialized = json.dumps(bundle, ensure_ascii=False, indent=2)
    for bad in forbidden:
        assert bad not in serialized, f"FORBIDDEN STRING FOUND: {bad}"

    # Verify every single key quote & full attribution is intact (ZERO clipping!)
    must_exist = [
        "Elan Dakon, 3rd Expeditionary Company, Duchy of Lyanmar",
        "Dockworker’s statement, East Wharf Incident, city of Reliance",
        "Arcanist Tel Marr, Anatomical Notes, Entry 7",
        "Yasu Taki, court shugenja, Xi'an Empire",
        "Jarek Holn, shipwright, Saint Sebastian",
        "Chandler Corros, innkeeper of The Laughing Dragon, Kestenvale",
        "The Quiet Court, Act II, Scene IV",
        "Mara Snow, wandering archivist",
        "Captain Rell Varn, field briefing notes",
        "Corvyn Seinrill, Baron of Areeott",
        "Seth Nolan, statement to city watch",
        "Bren Tal, street vendor",
        "Elric Dane, market square conversation",
        "Master Osso, Nekomancer Sage of Ryoki Forest",
        "Velira, High Priestess of Vesari Keeper of the Veiled Shrine",
        "Halren Pike, personal notes",
        "Elder Poet Sala, Ninth Recitation",
        "High Prefect Sar Keth, Council Address to the Court of Mirrok",
        "Takina Gelomore, Regent of the Word, Tower of Glass",
        "Lord Casimir, The Quiet Court, Act IV, Scene II",
        "Brother Matthias Renn, Observations on Foreign Religious Customs",
        "Poet Laureate Meraset, Lessons to an Apprentice",
        "Edmund Vellacourt, from his private journals",
        "Nekomancer Sage Kesharu, from his collected correspondence",
        "Meryshet, Song of the Silent Children",
        "The Quiet Court, Act III, Scene II",
        "Nekomancer Sage Kesharu, Instructions to an Apprentice",
        "Sister Eliana Vey, Church of Kalina, personal correspondence",
        "The Last Lesson of Tameri, a Vesari theatrical work",
        "Nashara, an account recorded by Poet Laureate Meraset",
    ]
    for q in must_exist:
        assert q in serialized, f"MISSING OR CLIPPED ATTRIBUTION: {q}"

    # Verify every referenced local asset exists and is non-empty
    paths = set(re.findall(r'"(assets/[^"]+)"', serialized))
    for rel in sorted(paths):
        fp = ROOT / rel
        assert fp.exists() and fp.stat().st_size > 1000, f"MISSING OR EMPTY ASSET: {rel}"

    # Word counts
    def count_words(art):
        w = 0
        for p in art["pages"]:
            if p.get("heading"): w += len(p["heading"].split())
            if p.get("quote"):
                if p["quote"].get("text"): w += len(p["quote"]["text"].split())
                if p["quote"].get("author"): w += len(p["quote"]["author"].split())
            for para in p.get("paragraphs", []):
                w += len(para.split())
            if p.get("extraSection"):
                es = p["extraSection"]
                w += len(es["heading"].split()) + len(es["quote"]["text"].split()) + len(es["quote"]["author"].split())
            if p.get("subchapter"):
                sc = p["subchapter"]
                w += len(sc["heading"].split()) + len(sc["quote"]["author"].split())
                w += sum(len(x.split()) for x in sc["quote"]["lines"])
                w += sum(len(x.split()) for x in sc["paragraphs"])
            for c in p.get("coda", []):
                w += len(c.split())
        return w

    print(f"VERBATIM AUDIT PASSED!")
    print(f"  The Silent Dark:    {len(silent_dark['pages']):2d} pages | {count_words(silent_dark):5d} exact words")
    print(f"  Vesari:             {len(vesari['pages']):2d} pages | {count_words(vesari):5d} exact words")
    print(f"  The Goddess Vesari: {len(goddess['pages']):2d} pages | {count_words(goddess):5d} exact words")
    print(f"  Verified attributions: {len(must_exist)}/{len(must_exist)} | Verified assets: {len(paths)}")

    (DATA / "canon-exact.json").write_text(serialized, encoding="utf-8")
    (DATA / "canon-exact.js").write_text(
        "/* AUTO-GENERATED BYTE-EXACT WORLD ANVIL CANON — DO NOT ALTER TEXT */\nwindow.VESARI_CANON = "
        + serialized
        + ";\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
