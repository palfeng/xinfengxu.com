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
      local("徐新枫 Xinfeng Xu | 浙江大学天文研究所", "Xinfeng Xu | Astronomy at Zhejiang University");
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
    const anchors = all("section[id], .questions details, .programs, .lab-grid, .measurement, #course, #projects, .work-grid article, #join, .directions article, .tools, #contact");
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

  const slider = one("#reveal");
  function compare(value) {
    slider.value = value;
    one(".compare").style.setProperty("--split", value + "%");
    const mode = value === 100 || value === 0 ? value : 50;
    all("[data-reveal]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.reveal === mode));
    slider.setAttribute("aria-valuetext", "Webb " + value + "% / Webb + Hubble " + (100 - value) + "%");
  }
  all("[data-reveal]").forEach(b => b.addEventListener("click", () => compare(+b.dataset.reveal)));
  slider.addEventListener("input", () => compare(+slider.value));
  compare(+slider.value);

  all('[role="tablist"]').forEach(list => {
    const tabs = all('[role="tab"]', list);
    const isLab = list.classList.contains("lab-switch");
    function activate(index, save = true) {
      tabs.forEach((tab, i) => {
        tab.tabIndex = i === index ? 0 : -1;
        tab.setAttribute("aria-selected", i === index);
        document.getElementById(tab.getAttribute("aria-controls")).hidden = i !== index;
      });
      if (isLab && save) {
        const tabHash = "#" + tabs[index].id;
        try { history.replaceState(null, "", tabHash); } catch {}
      }
    }
    if (isLab) {
      function syncTab() {
        const index = tabs.findIndex(tab => "#" + tab.id === location.hash);
        if (index >= 0) activate(index, false);
      }
      syncTab();
      addEventListener("hashchange", syncTab);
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

  // Replot only the two measured S4 centroids from Xu et al. (2020), Table 1.
  const v2011 = -19500;
  const v2017 = -21050;
  const trial = one("#delta");
  const velocity = one(".velocity");
  const position = v => (v + 22000) / 4000 * 100 + "%";
  velocity.style.setProperty("--first", position(v2011));
  velocity.style.setProperty("--second", position(v2017));
  function shift(value) {
    const separation = Math.abs(v2011 + value - v2017);
    trial.value = value;
    velocity.style.setProperty("--trial", position(v2011 + value));
    velocity.classList.toggle("aligned", separation === 0);
    const signed = value.toLocaleString("en-US").replace("-", "−") + " km/s";
    one("#shift-readout").textContent = signed;
    trial.setAttribute("aria-valuetext", signed);
    one("#separation").textContent = separation === 0 ? local("0 · 已对齐", "0 · Aligned") :
      separation.toLocaleString("en-US") + " km/s";
  }
  trial.addEventListener("input", () => shift(+trial.value));
  one("#align").addEventListener("click", () => shift(v2017 - v2011));
  one("#restart").addEventListener("click", () => shift(0));
  document.addEventListener("languagechange", () => shift(+trial.value));
  shift(+trial.value);

  one("#copy").addEventListener("click", async e => {
    const button = e.currentTarget;
    const email = one(".email a").getAttribute("href").slice(7);
    const status = one("#status");
    try {
      await navigator.clipboard.writeText(email);
      putIcon(one("i", button), "Check");
      status.textContent = local("邮箱已复制", "Email copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(one(".email a"));
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = local("邮箱地址已选中", "Email address selected");
    }
    setTimeout(() => {
      putIcon(one("i", button), "Copy");
      status.textContent = "";
    }, 2600);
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
    ["smacs-0723", "SMACS 0723 · 韦伯深场", "SMACS 0723 · Webb’s First Deep Field",
      "前景星系团的引力把背景星系的像拉成细长的弧。韦布 NIRCam：0.90、1.50、2.00、2.77、3.56、4.44 μm。",
      "The cluster’s gravity stretches the images of background galaxies into thin arcs. Webb NIRCam: 0.90, 1.50, 2.00, 2.77, 3.56 and 4.44 μm.",
      "NASA, ESA, CSA, and STScI", "weic2209a"]
  ];
  const charts = {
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
      "Pascale, Dai, McKee & Tsang (2023). ApJ 957, 77. Fig. 1.", "acf75c"],
    mg: ["mgii", "Mg II · 两条谱线", "Mg II · A pair of lines",
      "每个小图是一个星系。蓝色与红色虚线分别标出镁离子 2796 和 2803 埃两条谱线的零速度位置。",
      "One galaxy per panel. Blue and red dashed lines mark zero velocity for the Mg II lines at 2796 and 2803 angstroms.",
      "Xu et al. (2023). The Low-redshift Lyman Continuum Survey: Optically Thin and Thick Mg II Lines as Probes of Lyman Continuum Escape. ApJ 943, 94. Fig. 1.", "aca89a"],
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
  function showSlide(index) {
    slide = (index + slides.length) % slides.length;
    slides.forEach((image, i) => {
      image.classList.toggle("shown", i === slide);
      image.setAttribute("aria-hidden", String(i !== slide));
      slideDetails[i].hidden = i !== slide;
    });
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
  function showViewer(key, chart = false) {
    currentPhoto = chart ? null : Number(key);
    const [file, cn, en, hintZh, hintEn, credit, source] = chart ? charts[key] : collection[key];
    const img = one("img", imagePane);
    studentKey = Object.hasOwn(panelNotes, key) ? key : null;
    panelControl.hidden = !studentKey;
    if (studentKey) {
      choosePanel("both");
    } else {
      img.classList.remove("wide-chart", "half-chart");
      img.src = "assets/images/" + file + ".webp";
      img.alt = local(hintZh, hintEn);
    }
    one("#view-title").textContent = local(cn, en);
    one(".view-bottom p").textContent = img.alt;
    const doi = "10.3847/1538-4357/" + source;
    const ref = chart ? creditLink("https://doi.org/" + doi, doi) :
      creditLink("https://esawebb.org/images/" + source + "/", "ESA/Webb");
    one(".view-bottom small").replaceChildren(credit + " ", ref, " · ",
      creditLink("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0"));
    if (key === "escape") {
      one(".view-bottom small").append(" · ", creditLink("https://arxiv.org/pdf/2507.01312#page=4", "Xu et al. (2025), HWO Fig. 2"));
    }
    one(".gallery-controls", dialog).hidden = chart;
    imagePane.classList.toggle("chart", chart && key !== "escape");
    zoom(false);
    if (!dialog.open) dialog.showModal();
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
