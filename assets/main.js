(() => {
  "use strict";
  const one = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const root = document.documentElement;
  const isEN = () => root.dataset.lang === "en";
  const local = (zh, en) => isEN() ? en : zh;
  const isCV = document.body.classList.contains("cv");

  function setLanguage(lang) {
    root.dataset.lang = lang;
    root.lang = isEN() ? "en" : "zh-CN";
    document.title = isCV ? local("徐新枫 | 学术简历", "Xinfeng Xu | Short CV") :
      local("徐新枫 Xinfeng Xu | 浙江大学天文学系", "Xinfeng Xu | Department of Astronomy, Zhejiang University");
    for (const [attr, key] of [["aria-label", "label"], ["alt", "alt"], ["href", "href"]]) {
      all("[data-en-" + key + "]").forEach(element => {
        const zh = "zh-" + key;
        if (!element.hasAttribute("data-" + zh)) element.setAttribute("data-" + zh, element.getAttribute(attr));
        element.setAttribute(attr, element.getAttribute("data-" + lang + "-" + key));
      });
    }
    all("[data-local]").forEach(a => {
      a.href = a.dataset.local + "?lang=" + lang + (a.dataset.anchor || "");
    });
    all("button[aria-label]").forEach(b => b.title = b.getAttribute("aria-label"));
  }

  // File previews can have per-file or disabled storage. Carry language on local links too.
  one(".lang").addEventListener("click", () => {
    // Preserve the part being read, even when translations above it wrap differently.
    const focusLine = Math.min(innerHeight * .28, 155);
    const anchors = all("section[id], .questions details, .programs, .lab-grid, .measurement, #projects, .work-grid article, #join, .directions li, .tools, #contact");
    const anchor = anchors.reverse().find(node => {
      const rect = node.getBoundingClientRect();
      return rect.height > 0 && rect.top <= focusLine && rect.bottom >= 0;
    });
    const before = anchor?.getBoundingClientRect().top;
    const lang = isEN() ? "zh" : "en";
    setLanguage(lang);
    try { localStorage.setItem("xfx-lang", lang); } catch {}
    try {
      const url = new URL(location.href);
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
    } catch {}
    if (anchor && scrollY > 0) {
      scrollBy({top: anchor.getBoundingClientRect().top - before, behavior: "instant"});
    }
    document.dispatchEvent(new Event("languagechange"));
  });
  setLanguage(root.dataset.lang);
  all('a[href^="https://"], a[href^="http://"]').forEach(a => {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });
  one(".write-mail").addEventListener("click", () => {
    const link = document.createElement("a");
    const name = ["xinfeng", "xu"].join(".");
    link.href = "mailto:" + name + "@" + ["zju", "edu", "cn"].join(".");
    link.click();
  });
  if (isCV) {
    one("#print").addEventListener("click", () => window.print());
    return;
  }

  const mast = one("#mast");
  const nav = one("#navigation");
  const menu = one(".menu-btn");
  const sections = all("#navigation a:not(.nav-contact)").map(a => [a, one(a.hash)]);
  function updateMast() {
    mast.classList.toggle("scrolled", scrollY > 25);
    const active = sections.filter(([, section]) => section.getBoundingClientRect().top <= innerHeight * .32).at(-1);
    const atContact = one("#contact").getBoundingClientRect().top <= innerHeight * .55;
    sections.forEach(([a]) => {
      if (active?.[0] === a && !atContact) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  function toggleNav(open) {
    mast.classList.toggle("menu-open", open);
    menu.setAttribute("aria-expanded", String(open));
  }
  menu.addEventListener("click", () => toggleNav(!mast.classList.contains("menu-open")));
  document.addEventListener("click", e => {
    if (e.target.closest("a") || !mast.contains(e.target)) toggleNav(false);
  });
  document.addEventListener("focusin", e => {
    if (!mast.contains(e.target)) toggleNav(false);
  });
  menu.addEventListener("keydown", e => {
    if (e.key === "Tab" && !e.shiftKey && mast.classList.contains("menu-open")) {
      e.preventDefault();
      one("a", nav).focus();
    }
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && mast.classList.contains("menu-open")) {
      toggleNav(false);
      menu.focus();
    }
  });
  addEventListener("resize", () => {
    if (innerWidth > 1050) toggleNav(false);
    updateMast();
  });
  addEventListener("scroll", updateMast, {passive: true});
  addEventListener("load", updateMast);
  document.addEventListener("languagechange", updateMast);
  updateMast();

  const details = all(".questions details");
  const scenes = all(".scene");
  const compact = matchMedia("(max-width:780px)");
  function placeFigures() {
    scenes.forEach((scene, i) => {
      if (compact.matches) one("summary", details[i]).after(scene);
      else one(".sci-art").append(scene);
    });
  }
  compact.addEventListener("change", placeFigures);
  placeFigures();
  details.forEach((item, index) => {
    one("summary", item).addEventListener("click", event => {
      event.preventDefault();
      const wasOpen = item.open;
      const oldTop = item.getBoundingClientRect().top;
      details.forEach((other, i) => {
        other.open = !wasOpen && i === index;
        scenes[i].hidden = i !== index;
      });
      const top = item.getBoundingClientRect().top;
      if (!wasOpen && (top < mast.offsetHeight || (compact.matches && oldTop > innerHeight * .36))) {
        item.scrollIntoView({block: "start", behavior: "instant"});
      }
    });
  });
  compact.addEventListener("change", () => {
    if (!compact.matches && !details.some(item => item.open)) {
      details[0].open = true;
      scenes.forEach((scene, i) => scene.hidden = i !== 0);
    }
  });

  const svs = "https://science.nasa.gov/svs/messier-82-cigar-galaxy-in-multiple-wavelengths/";
  const paper = "https://doi.org/10.3847/2041-8213/ae4508";
  const bands = {
    combined: {
      file: "1280", frame: "webb", url: "https://esawebb.org/images/weic2612a/",
      title: ["Webb + Hubble", "Webb + Hubble"],
      note: ["韦布的近红外图叠加哈勃 658 nm 窄带观测。橙红色细丝勾勒出尘埃，金黄色细丝来自电离气体。",
        "Hubble’s 658 nm image adds gold filaments of ionized gas to the orange strands of dust seen by Webb in the near infrared."]
    },
    webb: {
      file: "webb", frame: "webb", url: "https://esawebb.org/images/weic2612b/",
      title: ["Webb 近红外", "Webb near-IR"],
      note: ["NIRCam 的 1.15、2.00、3.35、4.44 μm 图像。星盘里有密集的恒星，盘外的橙色细丝主要来自多环芳烃的辐射。",
        "NIRCam at 1.15, 2.00, 3.35 and 4.44 μm reveals stars in the disk and orange filaments rich in small carbon molecules called PAHs."]
    },
    optical: {
      file: "hubble", frame: "svs", url: svs,
      title: ["Hubble 可见光", "Hubble optical"],
      note: ["哈勃在 435、555、658 和 814 nm 的观测。蓝白色星光间穿插着暗色尘埃带，发光的氢气在星盘两侧伸展。",
        "Hubble at 435, 555, 658 and 814 nm shows starlight crossed by dark dust lanes. Glowing hydrogen outlines plumes on either side of the disk."]
    },
    infrared: {
      file: "spitzer", frame: "svs", url: svs,
      title: ["Spitzer 红外", "Spitzer infrared"],
      note: ["在 3.6 至 8 μm 波段，恒星聚集的星盘呈蓝色。红色主要来自多环芳烃，显出随风延伸的尘埃。",
        "In this 3.6–8 μm view, stars trace the blue disk. Red light from polycyclic aromatic hydrocarbons (PAHs) reveals dust carried by the wind."]
    },
    xray: {
      file: "chandra", frame: "svs", url: svs,
      title: ["Chandra X 射线", "Chandra X-ray"],
      note: ["弥散的 X 射线来自数百万度的热气体。红、绿、蓝分别代表能量从低到高的 X 射线，亮点则是单个 X 射线源。",
        "Diffuse X-rays trace gas heated to millions of degrees. Red, green and blue represent increasing X-ray energies. Bright points are individual X-ray sources."]
    },
    co: {
      file: "co", frame: "map", tag: "CO (1–0)", url: paper,
      title: ["CO 分子气体", "CO (1–0)"],
      note: ["NOEMA 和 IRAM 30 米望远镜测到的一氧化碳 CO(1–0) 谱线，波长约 2.6 mm。冷分子氢很难直接看到，CO 能帮我们找到它。",
        "NOEMA and the IRAM 30 m telescope mapped the CO(1–0) line at 2.6 mm. Carbon monoxide traces cold molecular hydrogen, which is difficult to see directly."]
    },
    ha: {
      file: "ha", frame: "map", tag: "Hα", url: paper,
      title: ["Hubble Hα", "Hubble Hα"],
      note: ["哈勃记录的氢原子 Hα 谱线（656.3 nm）勾勒出约一万度的电离气体。亮丝之间的暗带有些是尘埃遮挡造成的。",
        "Hubble’s Hα map isolates light from hydrogen at 656.3 nm, tracing ionized gas at about 10,000 K. Dust obscures parts of the disk."]
    },
    pah: {
      file: "pah", frame: "map", tag: "8 μm", url: paper,
      title: ["Spitzer 8 μm", "Spitzer 8 μm"],
      note: ["Spitzer 的 8 μm 波段主要记录多环芳烃在 7.7 μm 附近发出的光。星盘上方，尘埃一直延伸到很远的地方。",
        "Spitzer’s 8 μm band is dominated by the 7.7 μm emission of polycyclic aromatic hydrocarbons. It traces dust far above the disk."]
    },
    hot: {
      file: "hot", frame: "map", tag: "0.5–7 keV", url: paper,
      title: ["弥散 X 射线", "Diffuse X-rays"],
      note: ["扣除点源后，Chandra 的 0.5–7 keV 图像显出约千万度的热气体。它在星盘两侧形成比尘埃更平滑的结构。",
        "After removal of point sources, Chandra’s 0.5–7 keV map reveals gas at roughly ten million degrees. The hot wind looks smoother than the dust."]
    }
  };
  const slider = one("#reveal");
  const menus = all(".pickers select");
  const pair = ["combined", "xray"];
  const layers = all(".layer img");
  const notes = all(".bands > div");
  function compare(value) {
    slider.value = value;
    one(".compare").style.setProperty("--split", value + "%");
    one(".compare").classList.toggle("single", value === 0 || value === 100);
    const mode = value === 100 || value === 0 ? value : 50;
    all("[data-reveal]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.reveal === mode));
    const names = pair.map(id => local(...bands[id].title));
    slider.setAttribute("aria-valuetext", names[0] + " " + value + "% / " + names[1] + " " + (100 - value) + "%");
  }
  function showPair() {
    pair.forEach((id, i) => {
      const band = bands[id];
      const label = local(...band.title);
      menus[i].value = id;
      const file = "assets/images/m82-" + band.file + ".webp";
      if (layers[i].getAttribute("src") !== file) layers[i].src = file;
      layers[i].className = band.frame;
      layers[i].alt = "M82 · " + label;
      const tag = layers[i].nextElementSibling;
      tag.hidden = !band.tag;
      tag.textContent = band.tag || "";
      const source = one("a", notes[i]);
      const expand = one("button", notes[i]);
      source.hidden = !!band.tag;
      expand.hidden = !band.tag;
      if (band.tag) {
        source.removeAttribute("href");
        one("span", expand).textContent = label;
        expand.title = local("放大", "Enlarge ") + label;
      } else {
        source.textContent = label;
        source.href = band.url;
      }
      one("dd", notes[i]).textContent = local(...band.note);
    });
    one("#contours").hidden = !pair.some(id => bands[id].tag);
    compare(+slider.value);
  }
  function fillOptions() {
    menus.forEach(menu => {
      const photos = document.createElement("optgroup");
      photos.label = local("望远镜彩色影像", "Telescope images");
      const maps = document.createElement("optgroup");
      maps.label = local("论文图 · Lopez 等 (2026)", "Maps · Lopez et al. (2026)");
      Object.entries(bands).forEach(([id, band]) => {
        const group = band.tag ? maps : photos;
        group.append(new Option(local(...band.title), id));
      });
      menu.replaceChildren(photos, maps);
    });
    showPair();
  }
  menus.forEach((menu, i) => menu.addEventListener("change", () => {
    if (menu.value === pair[1 - i]) pair[1 - i] = pair[i];
    pair[i] = menu.value;
    // A new selection must be visible even if that side was almost completely hidden.
    const share = i === 0 ? +slider.value : 100 - slider.value;
    if (share < 25) slider.value = "50";
    showPair();
  }));
  all("[data-reveal]").forEach(b => b.addEventListener("click", () => compare(+b.dataset.reveal)));
  slider.addEventListener("input", () => compare(+slider.value));
  document.addEventListener("languagechange", fillOptions);
  fillOptions();

  all('[role="tablist"]').forEach(list => {
    const tabs = all('[role="tab"]', list);
    function activate(index) {
      tabs.forEach((tab, i) => {
        tab.tabIndex = i === index ? 0 : -1;
        tab.setAttribute("aria-selected", i === index);
        document.getElementById(tab.getAttribute("aria-controls")).hidden = i !== index;
      });
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activate(i));
      tab.addEventListener("keydown", e => {
        const step = list.closest(".tools") && innerWidth <= 780 ? 2 : 1;
        const keys = {ArrowUp: i - step, ArrowLeft: i - 1, ArrowRight: i + 1, ArrowDown: i + step, Home: 0, End: tabs.length - 1};
        if (!Object.hasOwn(keys, e.key)) return;
        e.preventDefault();
        const index = (keys[e.key] + tabs.length) % tabs.length;
        activate(index);
        tabs[index].focus();
      });
    });
  });

  const m82source = "NASA, ESA, CSA, A. Smercina (STScI), T. Williams (University of Manchester). Image processing: A. Pagan (STScI).";
  const m82paper = "Xu, Heckman, Yoshida, Henry & Ohyama (2023). What Are the Radial Distributions of Density, Outflow Rates, and Cloud Structures in the M82 Wind? ApJ 956, 142.";
  const collection = [
    ["m82-2560", "M82 · 雪茄星系", "M82 · The Cigar Galaxy",
      "星盘两侧，黄色的亮丝勾勒出电离气体，橙色的亮丝勾勒出尘埃。韦布 NIRCam：1.15、2.00、3.35、4.44 μm；哈勃 ACS：658 nm。",
      "Filaments of ionized gas (yellow) and dust (orange) flank the disk. Webb NIRCam: 1.15, 2.00, 3.35 and 4.44 μm. Hubble ACS: 658 nm.",
      m82source, "weic2612a"],
    ["m82-core", "M82 · 催生星系风的地方", "M82 · Where the wind begins",
      "红色的多环芳烃辐射勾勒出星系中心的风。韦布 NIRCam：1.64、2.50、3.35 μm。",
      "Red emission from polycyclic aromatic hydrocarbons traces the wind in the heart of M82. Webb NIRCam: 1.64, 2.50 and 3.35 μm.",
      "NASA, ESA, CSA, STScI, A. Bolatto (UMD)", "weic2410b"],
    ["macs0308", "MACS J0308.9+2645 · 引力透镜", "MACS J0308.9+2645 · Gravitational lens",
      "星系团的引力把背景星系的光弯折成弧。更远处的 Cosmic Spear，正是借助这座天然望远镜才显出星团的细节。",
      "The cluster bends light from background galaxies into arcs. This natural telescope lets us see young star clusters in a much more distant galaxy, the Cosmic Spear.",
      "JWST/NIRCam · NASA, ESA, CSA, PI: S. Fujimoto. Image processing: Gavin Farley.", "https://aasnova.org/2026/01/08/aas-247-day-3/"]
  ];
  const charts = {
    phases: ["m82-phases", "M82 · 尘埃与气体", "M82 · Dust and gas",
      "左上：8 μm 尘埃辐射。右上：CO 示踪冷分子气体。左下：Hα 示踪暖电离气体。右下：X 射线示踪热气体。白色轮廓来自韦布的 7.7 μm 观测。",
      "Clockwise from upper left: dust at 8 μm, cold molecular gas traced by CO, hot gas in X-rays, and warm ionized gas in Hα. White contours trace the 7.7 μm Webb image.",
      "S. Lopez et al. (2026), ApJL 999, L7, Fig. 2.", "2041-8213/ae4508"],
    spear: ["cosmic-spear", "Cosmic Spear · 年轻星团", "Cosmic Spear · Young star clusters",
      "左图是 MACS J0308 天区，右下方黄框标出 Cosmic Spear。右上放大图中，编号 3a、3b 和 3c 是同一个星团被引力透镜放大的三个像。左图颜色来自 NIRCam 的 0.90、1.15、1.50、2.00、2.77 和 3.56 μm 波段。",
      "The lower-right yellow box in the left panel marks the Cosmic Spear. In the upper-right enlargement, 3a, 3b and 3c are images of a single cluster of stars. The field combines NIRCam bands at 0.90, 1.15, 1.50, 2.00, 2.77 and 3.56 μm.",
      "JWST/NIRCam · X. Xu & VENUS · Abdurro’uf et al. (2026). Fig. 1.", "aeab99"],
    density: ["density", "M82 · 电子密度", "M82 · Electron density",
      "横轴是离中心的距离。灰色是测量点，向下的箭头代表上限，红线是分箱结果，蓝色虚线是幂律拟合。",
      "Distance increases to the right. Gray symbols are measurements and downward arrows are upper limits. Red shows the binned profile; the blue dashed line is a power-law fit.",
      m82paper + " Fig. 2.", "acfa71"],
    flow: ["flow", "M82 · 流出率", "M82 · Outflow rates",
      "右上图的两条曲线都描述暖电离气体。黑线是质量流出率，读左轴；蓝线是修正投影后的速度，读右轴。",
      "In the top-right panel, read mass outflow rate in black on the left axis and deprojected velocity in blue on the right. Both describe the warm ionized gas.",
      m82paper + " Fig. 4.", "acfa71"],
    escape: ["lyc-escape", "电离光子如何逃出星系？", "How does ionizing light escape?",
      "从中央的年轻星团向外看：红褐色的气体云之间有空隙。黄色波浪箭头代表逃逸的电离光子，橙色箭头代表星团风。",
      "Start at the young cluster in the middle. Yellow wavy arrows show ionizing photons escaping between the reddish clouds. Orange arrows trace the cluster wind.",
      "Pascale, Dai, McKee & Tsang (2023). ApJ 957, 77.", "acf75c"],
    mg: ["mgii", "Mg II · 两条谱线", "Mg II · A pair of lines",
      "每个小图是一个星系。蓝色与红色虚线分别标出镁离子 2796 和 2803 埃两条谱线的零速度位置。",
      "One galaxy per panel. Blue and red dashed lines mark zero velocity for the Mg II lines at 2796 and 2803 angstroms.",
      "Xu et al. (2023). The Low-redshift Lyman Continuum Survey: Optically Thin and Thick Mg II Lines as Probes of Lyman Continuum Escape. ApJ 943, 94.", "aca89a"],
    baccus: ["baccus-fig1", "Caroline J. Baccus · JWST/NIRSpec", "Caroline J. Baccus · JWST/NIRSpec",
      "右图是红移 4.626 的一个例子。绿色窄线与蓝色宽线叠加，得到红色的总拟合曲线。",
      "An example at redshift 4.626. On the right the green narrow and blue broad components add up to the total fit in red.",
      "Baccus & Xu (2026). A Comprehensive JWST/NIRSpec Census of Broad-line Active Galactic Nuclei: Faint, Low-mass Accretors and a Population of Little Red Dots. ApJ 1006, 165. Fig. 1.", "ae7de7"],
    liou: ["liou-fig1", "Tiffany Liou · Keck/MOSFIRE", "Tiffany Liou · Keck/MOSFIRE",
      "每个星系都有两条谱线。左边星系的两条线都需要宽成分；右边星系的单、双高斯拟合效果相近。",
      "Two lines per galaxy. Both lines on the left require a broad component. On the right a single Gaussian works about as well as two.",
      "Liou et al. (2026). Scaling Relations of Galactic Outflows across Cosmic Time: New Insights from Cosmic Noon. ApJ 1008, 187. Fig. 1.", "ae930c"]
  };

  const dialog = one(".viewer");
  const imagePane = one(".view-image");
  const zoomButton = one(".zoom");
  const slides = all(".slide");
  const slideDetails = all(".slide-info");
  let slide = 0;
  let currentPhoto;

  const cover = slides[0];
  const starlight = one(".starlight");
  // [x, y, ray length, optional tint]. Bind tint to the point before clipping so it
  // stays the same in both languages. Image coordinates use the 1280 x 863 M82 crop.
  const imageStars = [
    [965, 534, 44, "ice"], [283, 199, 20], [164, 655, 21, "ice"], [884, 194, 17],
    [253, 705, 12, "ice"], [1009, 716, 17], [415, 51, 14, "ice"], [1064, 599, 12],
    [122, 311, 14], [823, 756, 13, "coral"], [852, 130, 11, "coral"], [1155, 562, 24, "ice"],
    [124, 76, 12], [855, 672, 15], [1175, 180, 17, "ice"], [335, 663, 13],
    [968, 186, 10], [477, 803, 12], [320, 134, 11, "gold"], [387, 754, 9, "gold"]
  ];
  // x/y percentages of the dark space; the narrow layout begins below the image.
  const wideStars = [
    [4.2, 30, 17, "ice"], [36.4, 56, 15, "coral"], [19, 90, 13], [31, 13, 14],
    [2.3, 62, 11], [41.8, 39, 18, "ice"], [7.2, 88, 10, "coral"], [37, 76, 12, "coral"],
    [13, 14, 9, "gold"], [5.4, 51, 10, "ice"], [30, 94, 17, "ice"], [37.6, 26, 13, "coral"],
    [3.1, 79, 16, "gold"], [24.5, 9, 12], [34.9, 49, 10, "gold"], [46.3, 87, 14, "gold"],
    [2, 18, 9], [11.9, 96, 11], [40, 65, 13, "ice"], [24.4, 84.7, 9],
    [28, 51, 12], [6, 43, 13], [33, 68, 9]
  ];
  const narrowStars = [
    [92, 14, 15, "ice"], [3, 27, 10], [89, 64, 13, "coral"], [2.8, 76, 11],
    [79, 44, 15], [95, 85, 11, "gold"], [60, 97, 10, "ice"], [92, 32, 9, "gold"],
    [3, 55, 8], [83, 81, 11, "ice"], [23, 96, 9], [76, 19, 10, "gold"],
    [95, 47, 9, "ice"], [4, 93, 9], [64, 9, 13, "gold"], [95, 72, 12, "coral"], [45, 95, 11]
  ];
  let coverVisible = false;
  function updateStarlight() {
    if (!starlight) return;
    starlight.hidden = !coverVisible || document.hidden || slide !== 0 || dialog.open || !cover.naturalWidth;
    if (starlight.hidden) return;

    // Match the image's object-fit: cover crop, including the mobile focal point.
    const frame = cover.getBoundingClientRect();
    const sky = cover.parentElement.getBoundingClientRect();
    const scale = Math.max(frame.width / cover.naturalWidth, frame.height / cover.naturalHeight);
    const width = cover.naturalWidth * scale;
    const height = cover.naturalHeight * scale;
    const [x, y] = getComputedStyle(cover).objectPosition.split(" ").map(v => parseFloat(v) / 100);
    const left = frame.left - sky.left + (frame.width - width) * x;
    const top = frame.top - sky.top + (frame.height - height) * y;
    // Compare with the fixed header at the top of the page, even on a scrolled reload.
    const foreground = all(".brand, #navigation a, .mast-actions > *, .kicker, .actions a, .gallery .gallery-controls, .readout")
      .flatMap(el => {
        const offset = mast.contains(el) ? 0 : sky.top;
        return Array.from(el.getClientRects(), r => ({
          left: r.left, right: r.right, top: r.top - offset, bottom: r.bottom - offset
        }));
      });
    // Actual line boxes leave room beside short lines in either language.
    const range = document.createRange();
    const text = document.createTreeWalker(one(".intro"), NodeFilter.SHOW_TEXT);
    while (text.nextNode()) {
      if (!text.currentNode.textContent.trim()) continue;
      range.selectNodeContents(text.currentNode);
      for (const r of range.getClientRects()) {
        foreground.push({left: r.left, right: r.right, top: r.top - sky.top, bottom: r.bottom - sky.top});
      }
    }
    const mobile = matchMedia("(max-width: 650px)").matches;
    const introTop = mobile ? one(".intro").getBoundingClientRect().top - sky.top : 0;
    const points = [];
    const separation = mobile ? 35 : 58;
    function place(px, py, length, tint = "pearl") {
      length = mobile ? Math.min(28, length * 1.35) : Math.min(52, length * 1.65);
      const gap = length / 2 + (mobile ? 3 : 7);
      if (px < gap || px > sky.width - gap || py < gap || py > sky.height - gap) return;
      if (foreground.some(r => px > r.left - gap && px < r.right + gap && py > r.top - gap && py < r.bottom + gap)) return;
      if (points.some(p => Math.hypot(px - p.x, py - p.y) < separation)) return;
      points.push({x: px, y: py, length, tint});
    }
    for (const [u, v, length, tint] of imageStars) {
      place(left + width * (u + .5) / 1280, top + height * (v + .5) / 863, length, tint);
    }
    const imageCount = points.length;
    const marginHeight = sky.height - introTop;
    for (const [u, v, length, tint] of mobile ? narrowStars : wideStars) {
      place(sky.width * u / 100, introTop + marginHeight * v / 100, length, tint);
    }

    // Four staggered phases per group keep several points visible at any instant.
    while (starlight.childElementCount < points.length) starlight.append(document.createElement("i"));
    Array.from(starlight.children).forEach((star, i) => {
      star.hidden = i >= points.length;
      if (star.hidden) return;
      const point = points[i];
      const n = i < imageCount ? i : i - imageCount;
      const group = Math.floor(n / 4) + (i < imageCount ? 0 : 1);
      const period = [4.2, 3.4, 4.7, 3.8, 4.4, 3.1][group % 6];
      star.dataset.tint = point.tint;
      star.style.left = point.x + "px";
      star.style.top = point.y + "px";
      star.style.setProperty("--length", point.length + "px");
      star.style.setProperty("--period", period + "s");
      star.style.setProperty("--delay", -period * ((.32 + group * .17 + n * .25) % 1) + "s");
    });
  }
  if (starlight && "ResizeObserver" in window && "IntersectionObserver" in window) {
    const resize = new ResizeObserver(updateStarlight);
    resize.observe(cover);
    resize.observe(cover.parentElement);
    cover.addEventListener("load", updateStarlight);
    document.addEventListener("languagechange", updateStarlight);
    new IntersectionObserver(([entry]) => {
      coverVisible = entry.isIntersecting;
      updateStarlight();
    }).observe(cover.parentElement);
    document.addEventListener("visibilitychange", updateStarlight);
    dialog.addEventListener("close", updateStarlight);
  }

  function showSlide(index) {
    slide = (index + slides.length) % slides.length;
    slides.forEach((image, i) => {
      image.classList.toggle("shown", i === slide);
      image.setAttribute("aria-hidden", String(i !== slide));
      slideDetails[i].hidden = i !== slide;
    });
    updateStarlight();
  }
  function zoom(on) {
    imagePane.classList.toggle("zoomed", on);
    const label = on ? local("缩小图像", "Zoom out") : local("放大图像", "Zoom in");
    zoomButton.setAttribute("aria-label", label);
    zoomButton.title = label;
    putIcon(one("i", zoomButton), on ? "ZoomOut" : "ZoomIn");
    imagePane.scrollTo(on ? (imagePane.scrollWidth - imagePane.clientWidth) / 2 : 0,
      on ? (imagePane.scrollHeight - imagePane.clientHeight) / 2 : 0);
  }
  function creditLink(url, label) {
    const a = document.createElement("a");
    a.href = url;
    a.textContent = label;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  }
  const panelNotes = {
    baccus: {
      left: ["左边较弱的峰是 Hβ。它右侧两个尖峰来自双电离氧，可以用来比较谱线的宽度。",
        "The weaker peak on the left is Hβ. Compare its width with the two sharp peaks of doubly ionized oxygen to the right."],
      right: ["Hα 的宽底很明显。绿色虚线只能解释峰顶附近的窄成分，蓝色的宽成分补上了两翼。",
        "The green narrow component alone cannot explain the wings of Hα. The broad blue component fills them in."]
    },
    liou: {
      left: ["Q2343-BX418：氧和氢的两条线都有较宽的翼。红线包含了蓝色宽成分，比橙色单高斯拟合得更好。",
        "Q2343-BX418: Both oxygen and hydrogen lines have wings. Adding the blue broad component improves the total fit (red) over a single Gaussian (orange)."],
      right: ["Q1009-BX146：单、双高斯拟合效果相近，这里的光谱没有给出明确的外流信号。",
        "Q1009-BX146: A single Gaussian fits about as well as a pair. The spectrum shows no clear outflow signature."]
    }
  };
  let studentKey;
  const panelControl = one(".panel-control");
  function choosePanel(side) {
    const [file, , , zhHint, enHint] = charts[studentKey];
    const img = one("img", imagePane);
    const full = side === "both";
    img.src = "assets/images/" + file + (full ? "" : "-" + side) + ".webp";
    img.alt = full ? local(zhHint, enHint) : local(...panelNotes[studentKey][side]);
    img.classList.toggle("wide-chart", full);
    img.classList.toggle("half-chart", !full);
    one(".view-bottom p").textContent = img.alt;
    all("[data-panel]").forEach(b => b.setAttribute("aria-pressed", b.dataset.panel === side));
    zoom(false);
  }
  all("[data-panel]").forEach(b => b.addEventListener("click", () => choosePanel(b.dataset.panel)));
  const mapControl = one(".map-control");
  function chooseMap(key) {
    const band = bands[key];
    const [file, cn, en, zh, english] = charts.phases;
    const img = one("img", imagePane);
    img.src = "assets/images/" + (band ? "m82-" + band.file : file) + ".webp";
    img.alt = band ? local(...band.note) : local(zh, english);
    one("#view-title").textContent = band ? "M82 · " + local(...band.title) : local(cn, en);
    one(".view-bottom p").textContent = img.alt;
    one(".view-bottom").scrollTop = 0;
    all("[data-map]", mapControl).forEach(b => b.setAttribute("aria-pressed", b.dataset.map === key));
    imagePane.classList.toggle("chart", !band);
    zoom(false);
  }
  all("[data-map]", mapControl).forEach(button => {
    button.addEventListener("click", () => chooseMap(button.dataset.map));
  });
  notes.forEach((note, i) => {
    one("button", note).addEventListener("click", () => showViewer("phases", true, pair[i]));
  });
  function showViewer(key, chart = false, map = "phases") {
    currentPhoto = chart ? null : Number(key);
    const [file, cn, en, hintZh, hintEn, credit, source] = chart ? charts[key] : collection[key];
    const img = one("img", imagePane);
    studentKey = Object.hasOwn(panelNotes, key) ? key : null;
    panelControl.hidden = !studentKey;
    mapControl.hidden = key !== "phases";
    if (studentKey) {
      choosePanel("both");
    } else {
      img.classList.remove("wide-chart", "half-chart");
      if (key !== "phases") {
        img.src = "assets/images/" + file + ".webp";
        img.alt = local(hintZh, hintEn);
      }
    }
    one("#view-title").textContent = local(cn, en);
    one(".view-bottom p").textContent = img.alt;
    const externalPhoto = source.startsWith("https://");
    const doi = chart ? "10.3847/" + (source.includes("/") ? source : "1538-4357/" + source) : null;
    const ref = chart ? creditLink("https://doi.org/" + doi, doi) :
      externalPhoto ? creditLink(source, "AAS Nova") :
        creditLink("https://esawebb.org/images/" + source + "/", "ESA/Webb");
    const credits = one(".view-bottom small");
    credits.replaceChildren(credit + " ", ref);
    if (!externalPhoto) credits.append(" · ", creditLink("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0"));
    if (key === "escape") {
      one(".view-bottom small").append(" · ", creditLink("https://arxiv.org/pdf/2507.01312#page=4", "Xu et al. (2025), HWO"));
    }
    one(".gallery-controls", dialog).hidden = chart;
    if (key === "phases") {
      chooseMap(map);
    } else {
      imagePane.classList.toggle("chart", chart && key !== "escape");
      zoom(false);
    }
    if (!dialog.open) dialog.showModal();
    updateStarlight();
  }
  function advance(delta) {
    if (dialog.open) {
      if (currentPhoto !== null) showViewer((currentPhoto + delta + collection.length) % collection.length);
    } else showSlide(slide + delta);
  }
  all("[data-photo]").forEach(b => b.addEventListener("click", () => showViewer(b.dataset.photo)));
  all("[data-figure]").forEach(b => b.addEventListener("click", () => showViewer(b.dataset.figure, true)));
  all(".prev").forEach(b => b.addEventListener("click", () => advance(-1)));
  all(".next").forEach(b => b.addEventListener("click", () => advance(1)));
  one(".close").addEventListener("click", () => dialog.close());
  function toggleZoom() { zoom(!imagePane.classList.contains("zoomed")); }
  zoomButton.addEventListener("click", toggleZoom);
  imagePane.addEventListener("click", toggleZoom);
  dialog.addEventListener("keydown", event => {
    if (imagePane.classList.contains("zoomed")) return;
    if (event.key === "ArrowRight") advance(1);
    if (event.key === "ArrowLeft") advance(-1);
  });
})();
