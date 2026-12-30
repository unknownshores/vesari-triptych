/* ==========================================================================
   UNKNOWN SHORES — EXACT PRODUCTION SITE CHROME INJECTOR
   Mounts on every page:
   1. Official Top Menu Bar (from shared-public-menu.mjs)
   2. Exact Finished World Anvil Left-Hand Compass Menu (.us-compass-atlas)
   3. Exact Like & Follow World Action Bar (USW_ARTICLE_FOLLOW_COMPACT_V2)
   4. Exact Verbatim Copyright, Art Disclaimer & SRD 5.2.1 Blurb
   5. Official Bottom Menu Bar (Get Lost in Unknown Shores)
   ========================================================================== */
(function () {
  "use strict";

  const SITE_BASE = "https://unknownshoresrpg.com";
  const WA_WORLD = "https://www.worldanvil.com/w/unknownshoresrpg";
  const WA_FOLLOW_URL = "https://www.worldanvil.com/world/19149165-319c-42f3-83c9-17b6f5247cf9/subscribe";
  const WA_COMPASS_IMG = "assets/canon/wa_compass_6982203.webp";

  const ARTICLE_CANON_URLS = {
    "silent-dark.html": WA_WORLD + "/a/the-silent-dark-location",
    "the-vesari.html": WA_WORLD + "/a/vesari-species",
    "goddess-vesari.html": WA_WORLD + "/a/the-goddess-vesari-person",
  };

  function resolveHref(href) {
    if (!href) return "#";
    if (/^https?:\/\//i.test(href)) return href;
    return SITE_BASE + (href.startsWith("/") ? href : "/" + href);
  }

  const MENUS = {
    leading: [
      { label: "World Home", href: WA_WORLD },
      { label: "Studio Home", href: SITE_BASE + "/" },
    ],
    groups: [
      {
        label: "Publications",
        links: [
          { label: "World Anvil Add-ons", href: "https://unknownshores-shop.fourthwall.com/collections/world-anvil-workshop" },
          { label: "Substack", href: "https://unknownshores.substack.com/" },
        ],
      },
      {
        label: "Studio Services",
        links: [
          { label: "Creative Services", href: "/work/services" },
          { label: "Studio Portfolio", href: "https://unknownshoresrpg.com/work/portfolio" },
          { label: "About the Studio", href: "https://unknownshoresrpg.com/work/about" },
          { label: "Project Inquiry", href: "https://unknownshoresrpg.com/work/contact" },
        ],
      },
      {
        label: "Free Tools",
        links: [
          { label: "All Free Tools", href: "/tools" },
          { label: "Festival Magic", href: "/tools/festival-magic" },
          { label: "Random Tables", href: "/tools/random-tables" },
          { label: "Forgemaster", href: "/tools/forgemaster" },
          { label: "Fantasy Name Generator", href: "https://casting.unknownshoresrpg.com/" },
          { label: "The Signwright", href: "https://places.unknownshoresrpg.com/" },
          { label: "The Tavern & NPC Workshop", href: "https://tavern.unknownshoresrpg.com/" },
          { label: "The Arena · Coming soon", disabled: true },
        ],
      },
      {
        label: "World of Aerith",
        links: [
          { label: "Introduction", href: WA_WORLD + "/a/worldintroduction" },
          { label: "World Overview", href: WA_WORLD },
          { label: "Maps", href: "/archive" },
          { label: "World History", href: WA_WORLD + "/c/history-category" },
          { label: "The Shattered Sphere", href: "https://unknownshoresrpg.com/atlas/space" },
          { label: "Reader Glossary", href: "https://unknownshoresrpg.com/library/glossary" },
          { label: "Ask Entaris", href: "https://ask.unknownshoresrpg.com/" },
          { label: "About the Author", href: WA_WORLD + "/a/AboutTheAuthor" },
          { label: "Credits and Acknowledgements", href: WA_WORLD + "/a/credits-26-acknowledgements-article" },
        ],
      },
      {
        label: "Support Us",
        links: [
          { label: "Patreon", href: "https://www.patreon.com/US323" },
          { label: "Ko-fi", href: "https://ko-fi.com/unknownshores" },
          { label: "Buy Me a Coffee", href: "https://buymeacoffee.com/unknownshores" },
        ],
      },
    ],
    trailing: [
      { label: "Cargo & Curios", href: "/shop", style: "is-shop" },
    ],
    footer: [
      {
        label: "Site information",
        links: [
          { label: "Contact Us", href: "/work/contact" },
          { label: "Community", href: "/community" },
          { label: "FAQ", href: "/faq" },
          { label: "Privacy", href: "/privacy" },
          { label: "World Anvil RSS", href: "https://www.worldanvil.com/w/unknownshoresrpg/opendata/rss" },
        ],
      },
      {
        label: "Social media",
        links: [
          { label: "Discord", href: "https://discord.com/invite/WqFtJphrbd" },
          { label: "Twitch", href: "https://www.twitch.tv/unknownshores" },
          { label: "YouTube", href: "https://www.youtube.com/@UnknownShoresRPG" },
          { label: "Bluesky", href: "https://bsky.app/profile/unknownshores.bsky.social" },
          { label: "Reddit", href: "https://www.reddit.com/r/unknownshoresrpg" },
          { label: "Substack", href: "https://unknownshores.substack.com/" },
        ],
      },
      {
        label: "Support Unknown Shores",
        links: [
          { label: "Patreon", href: "https://www.patreon.com/US323" },
          { label: "Ko-fi", href: "https://ko-fi.com/unknownshores" },
          { label: "Buy Me a Coffee", href: "https://buymeacoffee.com/unknownshores" },
        ],
      },
    ],
  };

  // Exact verbatim live #world-navigation-sidebar .us-compass-atlas structure from World Anvil
  const COMPASS_ATLAS = {
    explore: [
      { label: "History", href: WA_WORLD + "/c/history-category", icon: "✦" },
      { label: "Realms of Aerith", href: WA_WORLD + "/c/realms-of-aerith-test-category", icon: "✦" },
      { label: "Religion & Divinity", href: WA_WORLD + "/c/religion-26-divinity-test-category", icon: "✦" },
      { label: "Metaphysics & Cosmology", href: WA_WORLD + "/c/metaphysics-26-cosmology-test-category", icon: "✦" },
      { label: "Organizations & Factions", href: WA_WORLD + "/c/organization-26-factions-test-category", icon: "✦" },
      { label: "Natural Philosophy", href: WA_WORLD + "/c/natural-philosophy-test-category", icon: "✦" },
      { label: "Dragons of Aerith", href: WA_WORLD + "/c/dragons-of-aerith-test-category", icon: "✦" },
      { label: "Everyday Life", href: WA_WORLD + "/c/everyday-life-test-category", icon: "✦" },
      { label: "Vault of Wonders", href: WA_WORLD + "/c/vault-of-wonders-test-category", icon: "✦" },
      { label: "Dungeons & Dragons", href: WA_WORLD + "/c/aerith-5e-category", icon: "✦" },
    ],
    behind: [
      { label: "Introduction", href: WA_WORLD + "/a/worldintroduction", icon: "✦" },
      { label: "Credits", href: WA_WORLD + "/a/credits-26-acknowledgements-article", icon: "✦" },
      { label: "Inspiration", href: WA_WORLD + "/a/inspiration", icon: "✦" },
      { label: "Commissioned Art Gallery", href: WA_WORLD + "/a/commissionedart", icon: "✦" },
      { label: "About the Author", href: WA_WORLD + "/a/AboutTheAuthor", icon: "✦" },
    ],
    community: [
      { label: "Join The Adventure", href: "https://UnknownShoresRPG.com" },
      { label: "Discord", href: "https://discord.com/invite/WqFtJphrbd" },
      { label: "Patreon", href: "https://www.patreon.com/US323" },
      { label: "Ko-Fi", href: "https://www.ko-fi.com/unknownshores" },
      { label: "Substack", href: "https://unknownshoresrpg.substack.com/" },
      { label: "Twitch", href: "https://www.twitch.tv/unknownshores" },
      { label: "Reddit", href: "https://www.reddit.com/user/Busy-Cook3248" },
      { label: "YouTube", href: "https://youtube.com/@unknownshoresrpg" },
      { label: "Professional Services", href: WA_WORLD + "/c/professional-services-category" },
    ],
  };

  function buildTopBar() {
    const header = document.createElement("header");
    header.className = "shared-site-bar";
    header.setAttribute("role", "banner");

    const brand = document.createElement("a");
    brand.className = "shared-site-brand";
    brand.href = WA_WORLD;
    brand.target = "_blank";
    brand.rel = "noopener noreferrer";
    brand.setAttribute("aria-label", "Unknown Shores World Home");
    brand.innerHTML = `<img src="assets/canon/us_logo.webp" alt="Unknown Shores">`;
    header.appendChild(brand);

    const nav = document.createElement("nav");
    nav.className = "shared-site-primary";
    nav.setAttribute("aria-label", "Primary Unknown Shores navigation");

    MENUS.leading.forEach((item) => {
      const a = document.createElement("a");
      a.href = resolveHref(item.href);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = item.label;
      nav.appendChild(a);
    });

    MENUS.groups.forEach((group) => {
      const det = document.createElement("details");
      det.className = "menu";
      det.setAttribute("name", "horizon-primary");
      const sum = document.createElement("summary");
      sum.textContent = group.label;
      det.appendChild(sum);
      const ul = document.createElement("ul");
      group.links.forEach((lnk) => {
        const li = document.createElement("li");
        if (lnk.disabled) {
          const sp = document.createElement("span");
          sp.className = "menu-unavailable";
          sp.setAttribute("aria-disabled", "true");
          sp.textContent = lnk.label;
          li.appendChild(sp);
        } else {
          const a = document.createElement("a");
          a.href = resolveHref(lnk.href);
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = lnk.label;
          li.appendChild(a);
        }
        ul.appendChild(li);
      });
      det.appendChild(ul);
      nav.appendChild(det);
    });

    MENUS.trailing.forEach((item) => {
      const a = document.createElement("a");
      a.href = resolveHref(item.href);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      if (item.style) a.className = item.style;
      a.textContent = item.label;
      nav.appendChild(a);
    });

    header.appendChild(nav);

    document.addEventListener("click", (e) => {
      if (!header.contains(e.target)) {
        header.querySelectorAll("details.menu[open]").forEach((d) => d.removeAttribute("open"));
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        header.querySelectorAll("details.menu[open]").forEach((d) => d.removeAttribute("open"));
      }
    });

    return header;
  }

  function buildFinishedCompassMenu() {
    // Exact finished World Anvil spinning compass trigger (image 6982203)
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "world-navigation-palette-trigger";
    trigger.setAttribute("aria-label", "Toggle Unknown Shores Compass Atlas");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", "world-navigation-sidebar");
    const img = document.createElement("img");
    img.src = WA_COMPASS_IMG;
    img.alt = "Unknown Shores Navigation Compass";
    trigger.appendChild(img);

    const backdrop = document.createElement("div");
    backdrop.className = "us-compass-backdrop";

    // Exact finished .us-compass-atlas parchment panel
    const sidebar = document.createElement("div");
    sidebar.id = "world-navigation-sidebar";
    sidebar.setAttribute("role", "navigation");
    sidebar.setAttribute("aria-label", "Unknown Shores Compass Atlas");

    const atlas = document.createElement("div");
    atlas.className = "us-compass-atlas";

    const linksGrid = document.createElement("div");
    linksGrid.className = "us-compass-links";

    // Column 1: Explore Aerith + Get Lost fieldstamp
    const grpExplore = document.createElement("div");
    grpExplore.className = "us-compass-group";
    const lblExplore = document.createElement("span");
    lblExplore.className = "us-compass-label";
    lblExplore.textContent = "Explore Aerith";
    grpExplore.appendChild(lblExplore);
    COMPASS_ATLAS.explore.forEach((item) => {
      const a = document.createElement("a");
      a.href = item.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const ico = document.createElement("span");
      ico.className = "us-compass-ico";
      ico.setAttribute("aria-hidden", "true");
      ico.textContent = item.icon;
      a.appendChild(ico);
      a.appendChild(document.createTextNode(item.label));
      grpExplore.appendChild(a);
    });
    const stamp = document.createElement("div");
    stamp.className = "us-fieldstamp";
    stamp.innerHTML = `<a href="${WA_WORLD}" target="_blank" rel="noopener noreferrer"><div class="us-fieldstamp-inner"><span class="us-fieldstamp-mark">Get Lost</span><span class="us-fieldstamp-caption">in Unknown Shores</span></div></a>`;
    grpExplore.appendChild(stamp);
    linksGrid.appendChild(grpExplore);

    // Column 2 top: Behind the Setting
    const grpBehind = document.createElement("div");
    grpBehind.className = "us-compass-group";
    const lblBehind = document.createElement("span");
    lblBehind.className = "us-compass-label";
    lblBehind.textContent = "Behind the Setting";
    grpBehind.appendChild(lblBehind);
    COMPASS_ATLAS.behind.forEach((item) => {
      const a = document.createElement("a");
      a.href = item.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const ico = document.createElement("span");
      ico.className = "us-compass-ico";
      ico.setAttribute("aria-hidden", "true");
      ico.textContent = item.icon;
      a.appendChild(ico);
      a.appendChild(document.createTextNode(item.label));
      grpBehind.appendChild(a);
    });
    linksGrid.appendChild(grpBehind);

    // Column 2 bottom: Community & Links
    const grpComm = document.createElement("div");
    grpComm.className = "us-compass-group";
    COMPASS_ATLAS.community.forEach((item) => {
      const a = document.createElement("a");
      a.href = item.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = item.label;
      grpComm.appendChild(a);
    });
    linksGrid.appendChild(grpComm);

    atlas.appendChild(linksGrid);
    sidebar.appendChild(atlas);

    function setOpen(next) {
      sidebar.classList.toggle("is-open", next);
      backdrop.classList.toggle("is-open", next);
      trigger.setAttribute("aria-expanded", String(next));
    }

    trigger.addEventListener("click", () => {
      setOpen(!sidebar.classList.contains("is-open"));
    });
    backdrop.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidebar.classList.contains("is-open")) setOpen(false);
    });

    return { trigger, backdrop, sidebar };
  }

  function buildLikeFollowBar() {
    const curFile = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const canonUrl = ARTICLE_CANON_URLS[curFile];
    if (!canonUrl) return null;

    const bar = document.createElement("div");
    bar.className = "us-article-actions";
    bar.setAttribute("aria-label", "Article actions");

    // Like Article button (records local appreciation + links to World Anvil article)
    const likeLink = document.createElement("a");
    likeLink.className = "us-action-btn";
    likeLink.href = canonUrl + "#likes-indicator";
    likeLink.target = "_blank";
    likeLink.rel = "noopener noreferrer";
    likeLink.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>Like Article</span>`;
    likeLink.addEventListener("click", () => {
      likeLink.classList.add("is-liked");
    });

    // Follow World button (exact World Anvil world subscribe endpoint)
    const followLink = document.createElement("a");
    followLink.className = "us-action-btn";
    followLink.href = WA_FOLLOW_URL;
    followLink.target = "_blank";
    followLink.rel = "noopener noreferrer";
    followLink.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/></svg><span>Follow World</span>`;

    bar.appendChild(likeLink);
    bar.appendChild(followLink);
    return bar;
  }

  function buildLegalBlock() {
    // 100% VERBATIM Unknown Shores copyright, art disclaimer, and SRD 5.2.1 blurb
    const legal = document.createElement("section");
    legal.className = "us-legal-block";
    legal.setAttribute("aria-label", "Copyright, Art Disclaimer, and SRD Attribution");
    legal.innerHTML = `
      <p>Unless otherwise noted and displayed <a href="${WA_WORLD}/a/commissionedart" target="_blank" rel="noopener noreferrer">here</a>, all "art" is the creation of SolomonJack through Dall-E, Midjourney, Stable Diffusion &amp; LeonardoAI.</p>
      <p>&copy; Brian Laliberte 1993&ndash;2026. All rights reserved.</p>
      <p>Unknown Shores is an original fantasy setting. Unauthorized reproduction, distribution, or adaptation without permission is prohibited.</p>
      <p>This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at <a href="https://www.dndbeyond.com/srd?srsltid=AfmBOopwqijZI5dHTIcn7gZgxwEVqphKWRLI4mv0dGdv6x1YHk9bx-Di" target="_blank" rel="noopener noreferrer">D&amp;D Beyond</a>.</p>
    `;
    return legal;
  }

  function buildFooter() {
    const footer = document.createElement("footer");
    footer.id = "bottom-menu";
    footer.className = "shared-site-footer";
    footer.setAttribute("role", "contentinfo");

    const mark = document.createElement("a");
    mark.className = "shared-footer-mark";
    mark.href = SITE_BASE + "/";
    mark.target = "_blank";
    mark.rel = "noopener noreferrer";
    mark.setAttribute("aria-label", "Get Lost in Unknown Shores. Home");
    mark.innerHTML = `<img src="assets/canon/get_lost_footer.webp" alt="Get Lost" loading="lazy"><span>in Unknown Shores</span>`;
    footer.appendChild(mark);

    MENUS.footer.forEach((group) => {
      const nav = document.createElement("nav");
      nav.className = "shared-footer-group";
      nav.setAttribute("aria-label", group.label);
      const ul = document.createElement("ul");
      group.links.forEach((lnk) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = resolveHref(lnk.href);
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = lnk.label;
        li.appendChild(a);
        ul.appendChild(li);
      });
      nav.appendChild(ul);
      footer.appendChild(nav);
    });

    return footer;
  }

  function mountChrome() {
    const shell = document.querySelector(".us-shell") || document.body;

    // 1. Official Top Menu Bar
    const oldTop = shell.querySelector("header.us-topbar");
    const newTop = buildTopBar();
    if (oldTop) {
      const oldPause = oldTop.querySelector("#btn-pause");
      if (oldPause) {
        oldPause.style.display = "none";
        document.body.appendChild(oldPause);
      }
      oldTop.replaceWith(newTop);
    } else {
      shell.prepend(newTop);
    }

    // 2. Replace legacy placeholder .us-footer with Like/Follow + Verbatim Copyright/Art/SRD block
    const bottomWrap = document.createElement("div");
    bottomWrap.className = "us-page-colophon";

    const actionsBar = buildLikeFollowBar();
    if (actionsBar) bottomWrap.appendChild(actionsBar);

    const legal = buildLegalBlock();
    bottomWrap.appendChild(legal);

    const articleFooter = shell.querySelector("footer.us-footer");
    if (articleFooter) {
      articleFooter.replaceWith(bottomWrap);
    } else {
      shell.appendChild(bottomWrap);
    }

    // 3. Official Bottom Menu Bar
    const newFooter = buildFooter();
    shell.appendChild(newFooter);

    // 4. Exact Finished World Anvil Left-Hand Compass Menu (.us-compass-atlas)
    const compass = buildFinishedCompassMenu();
    document.body.appendChild(compass.backdrop);
    document.body.appendChild(compass.sidebar);
    document.body.appendChild(compass.trigger);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountChrome);
  } else {
    mountChrome();
  }
})();
