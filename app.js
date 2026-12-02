(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

  /* ---------- theme ---------- */

  const readStoredTheme = () => {
    try {
      return localStorage.getItem("sonic-theme");
    } catch {
      return null;
    }
  };

  const writeStoredTheme = (value) => {
    try {
      localStorage.setItem("sonic-theme", value);
    } catch {
      /* storage off — theme still works for this load */
    }
  };

  const root = document.documentElement;
  const themeToggle = $("#themeToggle");
  root.dataset.theme = readStoredTheme() === "light" ? "light" : "dark";

  const syncThemeLabel = () => {
    themeToggle.setAttribute(
      "aria-label",
      root.dataset.theme === "dark" ? "فعّل المظهر الفاتح" : "فعّل المظهر الغامق"
    );
  };

  syncThemeLabel();
  themeToggle.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    writeStoredTheme(root.dataset.theme);
    syncThemeLabel();
  });

  /* ---------- scroll polish ---------- */

  const scrollProgress = $("#scrollProgress");
  const floatingOrder = $("#floatingOrder");
  let scrollTicking = false;

  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;
    floatingOrder.classList.toggle("is-visible", window.scrollY > 620);
    root.style.setProperty("--scroll-progress", ratio.toFixed(4));
    root.style.setProperty("--scroll-y", `${window.scrollY}px`);

    $$(".section-heading, .installment-banner, .service-card, .voices-card, .visit-card, .product-card").forEach((element, index) => {
      const rect = element.getBoundingClientRect();
      const centerOffset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      element.style.setProperty("--scroll-depth", Math.max(-1, Math.min(1, centerOffset)).toFixed(3));
      element.style.setProperty("--motion-index", String(index % 6));
    });

    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(updateScroll);
    },
    { passive: true }
  );
  updateScroll();

  /* ---------- mobile nav ---------- */

  const navToggle = $("#navToggle");
  const siteNav = $("#siteNav");

  const closeNav = () => {
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "افتح القائمة");
  };

  navToggle.addEventListener("click", () => {
    const willOpen = !siteNav.classList.contains("is-open");
    siteNav.classList.toggle("is-open", willOpen);
    navToggle.setAttribute("aria-expanded", String(willOpen));
    navToggle.setAttribute("aria-label", willOpen ? "اقفل القائمة" : "افتح القائمة");
  });

  $$("#siteNav a").forEach((link) => link.addEventListener("click", closeNav));

  /* ---------- reveal ---------- */

  let revealObserver = null;

  const observeReveal = (element) => {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      element.classList.add("is-visible");
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );
    }

    revealObserver.observe(element);
  };

  $$(".reveal").forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${Math.min(index, 8) * 55}ms`);
    observeReveal(item);
  });

  /* ---------- product catalogue ---------- */

  const SPEC_ICONS = {
    phone: `
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <rect x="26" y="8" width="44" height="80" rx="12" stroke="currentColor" stroke-width="3" />
        <rect x="32" y="17" width="32" height="58" rx="5" stroke="currentColor" stroke-width="2.2" opacity=".55" />
        <path d="M41 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
        <circle cx="48" cy="81" r="3" fill="currentColor" />
        <path d="M63 30c6 4 6 12 0 16M69 24c10 7 10 21 0 28" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".6" />
      </svg>`,
    audio: `
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <rect x="20" y="30" width="34" height="52" rx="12" stroke="currentColor" stroke-width="3" />
        <path d="M33 30V22a5 5 0 0 1 10 0v8" stroke="currentColor" stroke-width="3" />
        <circle cx="37" cy="52" r="7" stroke="currentColor" stroke-width="2.6" />
        <path d="M64 24a11 11 0 0 1 11 11v14a7 7 0 0 1-7 7h-2" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        <circle cx="68" cy="48" r="7" stroke="currentColor" stroke-width="2.6" />
        <path d="M18 48h-5M18 58h-7M18 68h-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".6" />
      </svg>`,
    charger: `
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <rect x="24" y="26" width="48" height="54" rx="12" stroke="currentColor" stroke-width="3" />
        <path d="M38 26V14M58 26V14" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        <path d="M40 56h16M48 48v16" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        <path d="M34 70h28" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".55" />
        <path d="M79 42l-6 10h5l-4 10 11-13h-6l4-7" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" opacity=".7" />
      </svg>`,
    power: `
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <rect x="20" y="22" width="56" height="58" rx="14" stroke="currentColor" stroke-width="3" />
        <path d="M35 22v-5a5 5 0 0 1 5-5h16a5 5 0 0 1 5 5v5" stroke="currentColor" stroke-width="3" />
        <path d="M52 36 38 56h10l-4 18 18-24H51l1-14Z" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" />
        <path d="M28 68h40" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".5" />
      </svg>`,
    case: `
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <rect x="24" y="8" width="48" height="80" rx="14" stroke="currentColor" stroke-width="3" />
        <rect x="33" y="19" width="17" height="17" rx="5" stroke="currentColor" stroke-width="2.4" />
        <circle cx="37.5" cy="24" r="2.5" fill="currentColor" />
        <circle cx="45.5" cy="31" r="2.5" fill="currentColor" />
        <path d="M63 44c5 5 5 14-3 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".55" />
        <path d="M32 72h32" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".5" />
      </svg>`,
    watch: `
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <path d="M36 18h24l4 12H32l4-12ZM36 78h24l4-12H32l4 12Z" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
        <rect x="26" y="28" width="44" height="40" rx="12" stroke="currentColor" stroke-width="3" />
        <path d="M70 42v12" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
        <circle cx="48" cy="48" r="10" stroke="currentColor" stroke-width="2.4" opacity=".7" />
        <path d="M48 42v6l4 3" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
      </svg>`,
    glass: `
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <rect x="24" y="8" width="48" height="80" rx="14" stroke="currentColor" stroke-width="3" />
        <path d="M32 28h32L56 48H40L32 28Z" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" />
        <path d="M40 62h16M43 70h10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" opacity=".6" />
        <path d="M74 24l6-6M78 34h8M64 16l-4-8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".55" />
      </svg>`,
    tablet: `
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <rect x="16" y="12" width="64" height="72" rx="11" stroke="currentColor" stroke-width="3" />
        <rect x="25" y="21" width="46" height="48" rx="4" stroke="currentColor" stroke-width="2.2" opacity=".55" />
        <circle cx="48" cy="76" r="2.6" fill="currentColor" />
        <path d="M40 18h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".5" />
      </svg>`,
    laptop: `
      <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <rect x="23" y="20" width="50" height="38" rx="5" stroke="currentColor" stroke-width="3" />
        <rect x="30" y="27" width="36" height="24" rx="3" stroke="currentColor" stroke-width="2.2" opacity=".5" />
        <path d="M12 64h72l-6 10a4 4 0 0 1-3.4 2H21.4A4 4 0 0 1 18 74l-6-10Z" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
        <path d="M40 69h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".6" />
      </svg>`
  };

  let products = [
    {
      id: "iphone-17-pro",
      brand: "Apple",
      name: "iPhone 17 Pro",
      category: "phone",
      categoryLabel: "هواتف",
      price: 54900,
      oldPrice: 57900,
      badge: "جديد",
      icon: "phone",
      specs: ["256GB", "شريحة A19 Pro", "كاميرا 48MP"],
      description:
        "أحدث آيفون بشريحة A19 Pro وشاشة 120Hz. جسم تيتانيوم، كاميرا احترافية، وبطارية بتقعد معاك يوم كامل."
    },
    {
      id: "galaxy-s25-ultra",
      brand: "Samsung",
      name: "Samsung Galaxy S25 Ultra",
      category: "phone",
      categoryLabel: "هواتف",
      price: 49500,
      badge: "الأكثر طلباً",
      badgeHot: true,
      icon: "phone",
      specs: ["512GB", "S Pen", "كاميرا 200MP"],
      description:
        "شاشة Dynamic AMOLED 2X، قلم S Pen، وكاميرا 200MP. الجهاز اللي بيخلص شغل وويرجّعك تصوّر زي المحترفين."
    },
    {
      id: "nothing-phone-3",
      brand: "Nothing",
      name: "Nothing Phone (3)",
      category: "phone",
      categoryLabel: "هواتف",
      price: 28900,
      icon: "phone",
      specs: ["256GB", "Glyph Matrix", "120Hz"],
      description:
        "تصميم شفاف وGlyph Matrix بيلمع مع الإشعارات. أداء سريع وتجربة نضيفة من غير زحمة تطبيقات."
    },
    {
      id: "xiaomi-15t-pro",
      brand: "Xiaomi",
      name: "Xiaomi 15T Pro",
      category: "phone",
      categoryLabel: "هواتف",
      price: 24900,
      icon: "phone",
      specs: ["512GB", "144Hz", "5500mAh"],
      description:
        "شاشة 144Hz وبطارية 5500mAh وشحن سريع. أفضل قيمة في فئة الفلاجشيب المتوسط."
    },
    {
      id: "airpods-pro-3",
      brand: "Apple",
      name: "AirPods Pro 3",
      category: "audio",
      categoryLabel: "سماعات",
      price: 12900,
      badge: "جديد",
      icon: "audio",
      specs: ["ANC", "صوت مكاني", "6 ساعات"],
      description:
        "إلغاء ضوضاء أقوى، صوت مكاني، وحجم أصغر. بتتبدّل بين الأجهزة من غير ما تلمس الموبايل."
    },
    {
      id: "sony-wf-1000xm6",
      brand: "Sony",
      name: "Sony WF-1000XM6",
      category: "audio",
      categoryLabel: "سماعات",
      price: 11500,
      icon: "audio",
      specs: ["Hi-Res", "ANC", "8 ساعات"],
      description:
        "أفضل عزل ضوضاء في الفئة، وصوت Hi-Res مع تفاصيل بتسمعها لأول مرة. مريحة لساعات."
    },
    {
      id: "jbl-tune-beam",
      brand: "JBL",
      name: "JBL Tune Beam",
      category: "audio",
      categoryLabel: "سماعات",
      price: 2900,
      icon: "audio",
      specs: ["بطارية 48 ساعة", "ANC", "IP54"],
      description:
        "سماعة يومية ببطارية طويلة وعزل ضوضاء معقول. مقاس مريح وسعر مش بيوجع."
    },
    {
      id: "anker-65w",
      brand: "Anker",
      name: "Anker 65W GaN",
      category: "charger",
      categoryLabel: "شواحن",
      price: 1850,
      badge: "أفضل قيمة",
      icon: "charger",
      specs: ["65W", "3 منافذ", "GaN"],
      description:
        "شاحن صغير بيشحن لابتوب وموبايل وسماعة في نفس الوقت. تقنية GaN بتخلّيه بارد وخفيف."
    },
    {
      id: "magsafe-charger",
      brand: "Apple",
      name: "شاحن MagSafe لاسلكي",
      category: "charger",
      categoryLabel: "شواحن",
      price: 1250,
      icon: "charger",
      specs: ["15W", "لاسلكي", "مغناطيسي"],
      description:
        "بيلتصق بالآيفون وبيشحن 15W. كابل مجدول طويل ومغناطيس قوي مش بيسيب الجهاز."
    },
    {
      id: "powerbank-20k",
      brand: "Anker",
      name: "Power Bank 20,000mAh",
      category: "charger",
      categoryLabel: "شواحن",
      price: 2400,
      icon: "power",
      specs: ["20,000mAh", "30W", "USB-C"],
      description:
        "بطارية احتياطية بتشحن موبايلك 4 مرات. شاشة بتوريك النسبة، وحجم ينفع في الشنطة."
    },
    {
      id: "magsafe-case",
      brand: "SONIC",
      name: "كفر MagSafe شفاف",
      category: "accessory",
      categoryLabel: "إكسسوارات",
      price: 850,
      icon: "case",
      specs: ["آيفون 17", "مغناطيسي", "حماية 2m"],
      description:
        "كفر شفاف بيوريك لون الجهاز، بمغناطيس MagSafe وحماية من السقوط لمسافة مترين."
    },
    {
      id: "ceramic-glass",
      brand: "SONIC",
      name: "حماية شاشة سيراميك",
      category: "accessory",
      categoryLabel: "إكسسوارات",
      price: 450,
      icon: "glass",
      specs: ["9H", "سيراميك", "تركيب مجاني"],
      description:
        "حماية سيراميك 9H بتحافظ على حساسية اللمس. بنركبها لك في الفرع من غير فقاعات."
    },
    {
      id: "apple-watch-11",
      brand: "Apple",
      name: "Apple Watch Series 11",
      category: "watch",
      categoryLabel: "ساعات",
      price: 18900,
      icon: "watch",
      specs: ["44mm", "GPS", "Always-On"],
      description:
        "ساعة آبل بقياس 44mm وشاشة Always-On. تتابع صحتك وإشعاراتك من غير ما تطلّع الموبايل."
    },
    {
      id: "galaxy-watch-8",
      brand: "Samsung",
      name: "Samsung Galaxy Watch 8",
      category: "watch",
      categoryLabel: "ساعات",
      price: 10900,
      icon: "watch",
      specs: ["44mm", "GPS", "5ATM"],
      description:
        "ساعة أندرويد خفيفة بمقاومة ماء 5ATM وتتبع نوم ورياضة دقيق. بطارية بتقعد يومين."
    },
    {
      id: "honor-magic7-lite",
      name: "HONOR Magic 7 Lite",
      brand: "HONOR",
      category: "phone",
      categoryLabel: "هواتف",
      price: 21900,
      icon: "phone",
      specs: ["256GB", "كاميرا 108MP", "5300mAh"],
      description:
        "بطارية ضخمة وشاشة منحنية، وكاميرا 108MP بتصوّر تفاصيل حقيقية في الإضاءة الواطية. بديل قوي في فئة المتوسط."
    },
    {
      id: "realme-14-pro",
      name: "realme 14 Pro",
      brand: "realme",
      category: "phone",
      categoryLabel: "هواتف",
      price: 17500,
      icon: "phone",
      specs: ["256GB", "120Hz", "6000mAh"],
      description:
        "شاشة 120Hz وبطارية 6000mAh وشحن سريع 45W. الجهاز اللي بيقعد معاك يومين من غير ما تدور على شاحن."
    },
    {
      id: "infinix-note-50-pro",
      name: "Infinix Note 50 Pro",
      brand: "Infinix",
      category: "phone",
      categoryLabel: "هواتف",
      price: 11900,
      badge: "أفضل سعر",
      icon: "phone",
      specs: ["256GB", "144Hz", "5200mAh"],
      description:
        "أحسن مواصفات في سعره: شاشة 144Hz، شحن 45W، وكاميرا 108MP. مناسب للدراسة واللعب والتصوير."
    },
    {
      id: "tecno-camon-40-pro",
      name: "TECNO Camon 40 Pro",
      brand: "TECNO",
      category: "phone",
      categoryLabel: "هواتف",
      price: 13900,
      icon: "phone",
      specs: ["256GB", "50MP", "5200mAh"],
      description:
        "كاميرا سيلفي قوية وتصميم رفيع. بطارية بتقعد يوم كامل مع استخدام تقيل وشحن سريع."
    },
    {
      id: "oppo-reno-13",
      name: "OPPO Reno 13",
      brand: "OPPO",
      category: "phone",
      categoryLabel: "هواتف",
      price: 23900,
      icon: "phone",
      specs: ["256GB", "120Hz", "5600mAh"],
      description:
        "جسم رفيع ومقاوم للماء، شاشة AMOLED 120Hz، وكاميرا بورتريه ممتازة. جهاز أنيق وخفيف في الإيد."
    },
    {
      id: "vivo-v50",
      name: "vivo V50",
      brand: "vivo",
      category: "phone",
      categoryLabel: "هواتف",
      price: 24900,
      icon: "phone",
      specs: ["256GB", "كاميرا Zeiss", "6000mAh"],
      description:
        "كاميرا Zeiss وإضاءة استوديو للسيلفي، مع بطارية 6000mAh وشحن 90W. موبايل التصوير بجد."
    },
    {
      id: "huawei-nova-13",
      name: "HUAWEI nova 13",
      brand: "HUAWEI",
      category: "phone",
      categoryLabel: "هواتف",
      price: 19900,
      icon: "phone",
      specs: ["256GB", "OLED 120Hz", "5000mAh"],
      description:
        "تصميم خفيف وشاشة OLED نضيفة، وكاميرا أمامية 60MP. تجربة استخدام سلسة وبطارية محترمة."
    },
    {
      id: "ipad-air-m3",
      name: "iPad Air M3 11″",
      brand: "Apple",
      category: "tablet",
      categoryLabel: "تابلت",
      price: 38900,
      badge: "جديد",
      icon: "tablet",
      specs: ["128GB", "شريحة M3", "11 بوصة"],
      description:
        "تابلت خفيف بشريحة M3، مناسب للرسم والملاحظات والشغل. بيدعم Apple Pencil Pro وقلم بيلتصق مغناطيسي."
    },
    {
      id: "galaxy-tab-s10-fe",
      name: "Galaxy Tab S10 FE",
      brand: "Samsung",
      category: "tablet",
      categoryLabel: "تابلت",
      price: 24900,
      icon: "tablet",
      specs: ["128GB", "10.9 بوصة", "S Pen"],
      description:
        "شاشة 10.9 بوصة مع قلم S Pen في العلبة. مثالي للمذاكرة وتعديل الفيديوهات على الطاير."
    },
    {
      id: "xiaomi-pad-7",
      name: "Xiaomi Pad 7",
      brand: "Xiaomi",
      category: "tablet",
      categoryLabel: "تابلت",
      price: 15900,
      icon: "tablet",
      specs: ["256GB", "11.2 بوصة", "144Hz"],
      description:
        "شاشة 3K بمعدل 144Hz وأربع سماعات. أحسن تابلت في سعره للأفلام واللعب."
    },
    {
      id: "lenovo-tab-plus",
      name: "Lenovo Tab Plus",
      brand: "Lenovo",
      category: "tablet",
      categoryLabel: "تابلت",
      price: 11900,
      badge: "أفضل قيمة",
      icon: "tablet",
      specs: ["128GB", "11.5 بوصة", "8 سماعات"],
      description:
        "ثمانية سماعات JBL وصوت أعلى من أي تابلت في فئته. بيتحول لستاند لوحده، مثالي للمشاهدة."
    },
    {
      id: "macbook-air-m4",
      name: "MacBook Air 13″ M4",
      brand: "Apple",
      category: "laptop",
      categoryLabel: "لابتوب",
      price: 79900,
      badge: "الأكثر طلباً",
      badgeHot: true,
      icon: "laptop",
      specs: ["M4", "16GB / 512GB", "18 ساعة"],
      description:
        "مروحة مش موجودة، صوت مش موجود، وبطارية 18 ساعة. أقوى لابتوب خفيف للشغل والتصميم."
    },
    {
      id: "lenovo-loq-15",
      name: "Lenovo LOQ 15",
      brand: "Lenovo",
      category: "laptop",
      categoryLabel: "لابتوب",
      price: 42900,
      icon: "laptop",
      specs: ["RTX 4060", "16GB / 1TB", "144Hz"],
      description:
        "لابتوب جيمنج بكرت RTX 4060 وشاشة 144Hz. بيشغّل الألعاب الحديثة على إعدادات عالية."
    },
    {
      id: "asus-vivobook-15",
      name: "ASUS Vivobook 15",
      brand: "ASUS",
      category: "laptop",
      categoryLabel: "لابتوب",
      price: 28900,
      icon: "laptop",
      specs: ["Core i5", "16GB / 512GB", "OLED"],
      description:
        "شاشة OLED وأداء ثابت للشغل المكتبي والدراسة. لابتوب عملي بحجم مناسب للشنطة."
    },
    {
      id: "hp-pavilion-14",
      name: "HP Pavilion 14",
      brand: "HP",
      category: "laptop",
      categoryLabel: "لابتوب",
      price: 32900,
      icon: "laptop",
      specs: ["Ryzen 7", "16GB / 512GB", "14 بوصة"],
      description:
        "لابتوب 14 بوصة خفيف بمعالج Ryzen 7، مناسب للشغل اليومي والاجتماعات ومكالمات الزووم."
    }
  ];

  const supabaseConfig = window.SONIC_SUPABASE || {};
  const supabase = supabaseConfig.url && supabaseConfig.anonKey
    ? window.supabase?.createClient(supabaseConfig.url, supabaseConfig.anonKey)
    : null;

  const loadSupabaseProducts = async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true });

    if (error || !data?.length) return;

    products = data.map((item) => ({
      id: item.id,
      brand: item.brand,
      name: item.name,
      category: item.category,
      categoryLabel: item.category_label,
      price: item.price,
      oldPrice: item.old_price,
      badge: item.badge,
      badgeHot: item.badge_hot,
      icon: item.icon,
      specs: item.specs || [],
      description: item.description || "",
      image_url: item.image_url
    }));
    productById = new Map(products.map((product) => [product.id, product]));
    renderProducts();
  };

  const saveSupabaseOrder = async (orderNumber, items, total) => {
    if (!supabase) return;
    await supabase.from("orders").insert({
      order_number: orderNumber,
      items,
      total
    });
  };

  let productById = new Map(products.map((product) => [product.id, product]));

  const productGrid = $("#productGrid");
  const emptyState = $("#emptyState");
  const searchInput = $("#searchInput");
  const sortSelect = $("#sortSelect");
  const filterButtons = $$(".filter-btn");

  const state = {
    filter: "all",
    brand: null,
    search: "",
    sort: "featured"
  };

  const brandChip = $("#brandChip");
  const brandChipName = $("#brandChipName");
  const activeFilters = $("#activeFilters");

  const updateBrandChip = () => {
    const active = Boolean(state.brand);
    activeFilters.hidden = !active;
    brandChipName.textContent = state.brand || "";
    brandChip.setAttribute("aria-label", active ? `شيل فلتر ${state.brand}` : "شيل فلتر البراند");
  };

  const iconFor = (product) => SPEC_ICONS[product.icon] || SPEC_ICONS.phone;

  // One place to swap artwork: drop real photography in assets/products and change this extension.
  const PHOTO_EXT = "jpg";
  const photoFor = (product) => `assets/products/${product.id}.${PHOTO_EXT}`;

  const productCard = (product, index) => {
    const badge = product.badge
      ? `<span class="product-badge${product.badgeHot ? " is-hot" : ""}">${product.badge}</span>`
      : "";
    const oldPrice = product.oldPrice
      ? `<s>${numberFormat.format(product.oldPrice)} ج.م</s>`
      : "";

    return `
      <article class="product-card" data-id="${product.id}" style="--i:${index}">
        <div class="product-visual${product.category === "phone" ? " is-tappable" : ""}"${product.category === "phone" ? ` data-quick="${product.id}" role="button" tabindex="0" aria-label="شوف مواصفات وسعر ${product.name}"` : ""}>
          ${badge}
          <span class="product-icon">${iconFor(product)}</span>
          ${product.image_url ? `<img class="product-photo" src="${product.image_url}" alt="${product.name}" loading="lazy" decoding="async" onerror="this.remove(); this.parentElement?.classList.add('no-photo');" />` : ""}
        </div>
        <div class="product-body">
          <span class="product-category">${product.categoryLabel}</span>
          <h3>${product.name}</h3>
          <p class="product-specs">${product.specs.join(" · ")}</p>
          <div class="product-foot">
            <span class="product-price">${oldPrice}<strong>${numberFormat.format(product.price)}</strong></span>
            <button class="add-btn" type="button" data-add="${product.id}" aria-label="أضف ${product.name} للسلة">أضف <span>+</span></button>
          </div>
        </div>
      </article>`;
  };

  const renderProducts = () => {
    const query = state.search.trim().toLowerCase();

    let visible = products.filter((product) => {
      const inCategory = state.filter === "all" || product.category === state.filter;
      const inBrand = !state.brand || product.brand === state.brand;
      const haystack = [product.name, product.brand, product.categoryLabel, ...product.specs]
        .join(" ")
        .toLowerCase();
      return inCategory && inBrand && (!query || haystack.includes(query));
    });

    if (state.sort === "price-asc") visible = [...visible].sort((a, b) => a.price - b.price);
    if (state.sort === "price-desc") visible = [...visible].sort((a, b) => b.price - a.price);
    if (state.sort === "name") visible = [...visible].sort((a, b) => a.name.localeCompare(b.name, "ar"));

    productGrid.innerHTML = visible.map(productCard).join("");
    productGrid.hidden = visible.length === 0;
    emptyState.hidden = visible.length > 0;
  };

  const syncFilterButtons = () => {
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === state.filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };

  const setFilter = (filter) => {
    state.filter = filter;
    state.brand = null;
    syncFilterButtons();
    updateBrandChip();
    renderProducts();
  };

  const applyBrand = (brand, category) => {
    state.filter = category;
    state.brand = brand;
    syncFilterButtons();
    updateBrandChip();
    renderProducts();
    $("#shop").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setFilter(button.dataset.filter));
  });

  searchInput.addEventListener("input", () => {
    state.search = searchInput.value;
    renderProducts();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    renderProducts();
  });

  $$("[data-filter-link]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      setFilter(link.dataset.filterLink);
      $("#shop").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  /* ---------- mega menu ---------- */

  const MEGA_SECTIONS = [
    { key: "phone", label: "موبايلات", icon: "phone", title: "الموبايلات" },
    { key: "tablet", label: "تابلت", icon: "tablet", title: "التابلت" },
    { key: "laptop", label: "لابتوب", icon: "laptop", title: "اللابتوبات" },
    { key: "audio", label: "سماعات", icon: "audio", title: "السماعات" },
    { key: "watch", label: "ساعات", icon: "watch", title: "الساعات" },
    { key: "charger", label: "شواحن", icon: "charger", title: "الشواحن" },
    { key: "accessory", label: "إكسسوارات", icon: "case", title: "الإكسسوارات" }
  ];

  const header = $(".site-header");
  const megaMenu = $("#megaMenu");
  const navCats = $("#navCats");
  const siteNavEl = $("#siteNav");
  const megaBrands = $("#megaBrands");
  const megaTitle = $("#megaTitle");
  const megaAll = $("#megaAll");
  const megaPicks = $("#megaPicks");
  let megaSection = MEGA_SECTIONS[0].key;
  let megaTrigger = null;
  let megaCloseTimer = 0;

  const inSection = (key) => products.filter((product) => product.category === key);

  const brandsIn = (key) =>
    Array.from(new Set(inSection(key).map((product) => product.brand)));

  const setMegaSection = (key) => {
    const section = MEGA_SECTIONS.find((item) => item.key === key) || MEGA_SECTIONS[0];
    megaSection = section.key;

    Array.from(navCats.children).forEach((button) => {
      const active = button.dataset.section === section.key;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-expanded", String(active && !megaMenu.hidden));
    });

    megaTitle.textContent = section.title;
    megaAll.textContent = `شوف كل ${section.label}`;

    megaBrands.replaceChildren(
      ...brandsIn(section.key).map((brand) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "mega-brand";
        button.dataset.brand = brand;
        const count = inSection(section.key).filter((product) => product.brand === brand).length;
        const name = document.createElement("span");
        name.textContent = brand;
        const badge = document.createElement("small");
        badge.textContent = numberFormat.format(count);
        button.append(name, badge);
        button.addEventListener("click", () => {
          closeMega();
          applyBrand(brand, section.key);
        });
        return button;
      })
    );

    megaPicks.replaceChildren(
      ...inSection(section.key)
        .slice(0, 3)
        .map((product) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "mega-pick";
          const icon = document.createElement("span");
          icon.className = "mega-pick-icon";
          icon.innerHTML = iconFor(product);
          const text = document.createElement("span");
          text.className = "mega-pick-text";
          const strong = document.createElement("strong");
          strong.textContent = product.name;
          const price = document.createElement("small");
          price.textContent = `${numberFormat.format(product.price)} ج.م`;
          text.append(strong, price);
          button.append(icon, text);
          button.addEventListener("click", () => {
            closeMega();
            openQuick(product.id);
          });
          return button;
        })
    );
  };

  MEGA_SECTIONS.forEach((section) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "nav-cat";
    button.dataset.section = section.key;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "megaMenu");

    const label = document.createElement("span");
    label.textContent = section.label;
    const chevron = document.createElement("span");
    chevron.className = "nav-chevron";
    chevron.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>';

    button.append(label, chevron);
    button.addEventListener("mouseenter", () => {
      setMegaSection(section.key);
      openMega(button);
    });
    button.addEventListener("focus", () => {
      setMegaSection(section.key);
      openMega(button);
    });
    button.addEventListener("click", () => {
      const sameSection = !megaMenu.hidden && megaSection === section.key;
      setMegaSection(section.key);
      if (sameSection) closeMega();
      else openMega(button);
    });
    navCats.append(button);
  });

  function syncMegaState() {
    Array.from(navCats.children).forEach((button) => {
      const active = !megaMenu.hidden && button.dataset.section === megaSection;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-expanded", String(active));
      if (active) megaTrigger = button;
    });
    if (megaMenu.hidden) megaTrigger = null;
  }

  function openMega(trigger) {
    window.clearTimeout(megaCloseTimer);
    if (trigger) megaTrigger = trigger;
    if (!megaMenu.hidden) {
      syncMegaState();
      return;
    }
    megaMenu.hidden = false;
    if (siteNavEl.classList.contains("is-open")) closeNav();
    syncMegaState();
  }

  function closeMega() {
    window.clearTimeout(megaCloseTimer);
    if (megaMenu.hidden) return;
    megaMenu.hidden = true;
    syncMegaState();
  }

  if (window.matchMedia("(hover: hover)").matches) {
    header.addEventListener("mouseenter", () => window.clearTimeout(megaCloseTimer));
    header.addEventListener("mouseleave", () => {
      megaCloseTimer = window.setTimeout(closeMega, 180);
    });
  }

  header.addEventListener("focusout", (event) => {
    if (megaMenu.hidden) return;
    const next = event.relatedTarget;
    if (next && header.contains(next)) return;
    closeMega();
  });

  megaAll.addEventListener("click", () => {
    closeMega();
    setFilter(megaSection);
    $("#shop").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  $("#megaClose").addEventListener("click", () => {
    closeMega();
    $("#navToggle").focus();
  });

  document.addEventListener("click", (event) => {
    if (megaMenu.hidden) return;
    if (event.target.closest("#megaMenu") || event.target.closest("#navCats")) return;
    closeMega();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || megaMenu.hidden) return;
    const target = megaTrigger;
    closeMega();
    if (target) target.focus();
  });

  brandChip.addEventListener("click", () => {
    state.brand = null;
    updateBrandChip();
    renderProducts();
  });

  updateBrandChip();
  setMegaSection(MEGA_SECTIONS[0].key);

  /* ---------- cart ---------- */

  const cart = new Map();
  const cartBtn = $("#cartBtn");
  const cartCount = $("#cartCount");
  const cartItems = $("#cartItems");
  const cartTotal = $("#cartTotal");
  const cartDrawer = $("#cartDrawer");
  const cartBackdrop = $("#cartBackdrop");
  const cartClose = $("#cartClose");
  const checkoutBtn = $("#checkoutBtn");
  const toast = $("#toast");
  let toastTimer = 0;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  };

  const renderCart = () => {
    cartItems.replaceChildren();

    if (cart.size === 0) {
      const empty = document.createElement("p");
      empty.className = "cart-empty";
      empty.textContent = "السلة لسه فاضية. اختار جهازك من المتجر.";
      cartItems.append(empty);
    } else {
      cart.forEach((item) => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const thumb = document.createElement("span");
        thumb.className = "cart-thumb cart-icon-thumb";
        thumb.innerHTML = iconFor(productById.get(item.id) || item);

        const info = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = item.name;
        const unit = document.createElement("small");
        unit.textContent = `${numberFormat.format(item.price)} ج.م / قطعة`;

        const qty = document.createElement("div");
        qty.className = "qty";

        const minus = document.createElement("button");
        minus.type = "button";
        minus.dataset.action = "dec";
        minus.dataset.id = item.id;
        minus.setAttribute("aria-label", `شيل قطعة من ${item.name}`);
        minus.textContent = "−";

        const value = document.createElement("span");
        value.textContent = numberFormat.format(item.qty);

        const plus = document.createElement("button");
        plus.type = "button";
        plus.dataset.action = "inc";
        plus.dataset.id = item.id;
        plus.setAttribute("aria-label", `ضيف قطعة من ${item.name}`);
        plus.textContent = "+";

        qty.append(minus, value, plus);
        info.append(name, unit, qty);

        const price = document.createElement("span");
        price.className = "item-price";
        price.textContent = `${numberFormat.format(item.price * item.qty)} ج.م`;

        row.append(thumb, info, price);
        cartItems.append(row);
      });
    }

    const count = Array.from(cart.values()).reduce((sum, item) => sum + item.qty, 0);
    const total = Array.from(cart.values()).reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCount.textContent = numberFormat.format(count);
    cartTotal.textContent = `${numberFormat.format(total)} ج.م`;
    cartBtn.setAttribute("aria-label", `افتح السلة، ${numberFormat.format(count)} منتج`);
  };

  const openCart = () => {
    cartBackdrop.hidden = false;
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartBtn.setAttribute("aria-expanded", "true");
    document.body.classList.add("cart-open");
    cartClose.focus();
  };

  const closeCart = () => {
    cartBackdrop.hidden = true;
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartBtn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("cart-open");
    cartBtn.focus();
  };

  const bumpCount = () => {
    cartCount.classList.remove("pop");
    void cartCount.offsetWidth;
    cartCount.classList.add("pop");
  };

  const addToCart = (id) => {
    const product = productById.get(id);
    if (!product) return;

    const existing = cart.get(id);
    if (existing) existing.qty += 1;
    else cart.set(id, { id, name: product.name, price: product.price, qty: 1 });

    renderCart();
    bumpCount();
    openCart();
    showToast(`ضفنا ${product.name} للسلة`);
  };

  productGrid.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add]");
    if (add) {
      addToCart(add.dataset.add);
      return;
    }

    const quick = event.target.closest("[data-quick]");
    if (quick) openQuick(quick.dataset.quick);
  });

  productGrid.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const quick = event.target.closest("[data-quick]");
    if (quick) {
      event.preventDefault();
      openQuick(quick.dataset.quick);
    }
  });

  cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const item = cart.get(button.dataset.id);
    if (!item) return;

    if (button.dataset.action === "inc") item.qty += 1;
    else {
      item.qty -= 1;
      if (item.qty <= 0) cart.delete(item.id);
    }

    renderCart();
  });

  cartBtn.addEventListener("click", openCart);
  cartClose.addEventListener("click", closeCart);
  cartBackdrop.addEventListener("click", closeCart);

  checkoutBtn.addEventListener("click", () => {
    if (cart.size === 0) {
      showToast("السلة فاضية. اختار منتج الأول.");
      return;
    }

    const items = Array.from(cart.values());
    const count = items.reduce((sum, item) => sum + item.qty, 0);
    const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const orderNumber = `SN-${Date.now().toString().slice(-6)}`;

    const lines = items.map((item) =>
      `• ${item.name}\n  الكمية: ${numberFormat.format(item.qty)} — ${numberFormat.format(item.price * item.qty)} ج.م`
    );

    const message = [
      "مرحباً SONIC 👋",
      "عايز أكّد الطلب التالي:",
      "",
      `رقم الطلب: ${orderNumber}`,
      `عدد المنتجات: ${numberFormat.format(count)} قطعة`,
      "",
      ...lines,
      "",
      `الإجمالي: ${numberFormat.format(total)} ج.م`,
      "",
      "المطلوب تأكيد البيانات والتوصيل."
    ].join("\n");

    const whatsappUrl = `https://wa.me/201062199451?text=${encodeURIComponent(message)}`;

    saveSupabaseOrder(orderNumber, items, total);

    cart.clear();
    renderCart();
    closeCart();
    showToast(`جارٍ فتح واتساب لتأكيد الطلب ${orderNumber}.`);
    window.setTimeout(() => {
      window.location.href = whatsappUrl;
    }, 120);
  });

  /* ---------- quick view ---------- */

  const quickModal = $("#quickModal");
  const quickClose = $("#quickClose");
  const quickVisual = $("#quickVisual");
  const quickCategory = $("#quickCategory");
  const quickTitle = $("#quickTitle");
  const quickDesc = $("#quickDesc");
  const quickSpecs = $("#quickSpecs");
  const quickPrice = $("#quickPrice");
  const quickAdd = $("#quickAdd");
  let quickProductId = null;
  let quickLastFocus = null;

  const openQuick = (id) => {
    const product = productById.get(id);
    if (!product) return;

    quickProductId = id;
    quickLastFocus = document.activeElement;
    quickVisual.innerHTML = `${product.image_url ? `<img class="quick-product-photo" src="${product.image_url}" alt="${product.name}" decoding="async" />` : `<span class="product-icon">${iconFor(product)}</span>`}`;
    quickCategory.textContent = product.categoryLabel;
    quickTitle.textContent = product.name;
    quickDesc.textContent = product.description;
    quickSpecs.replaceChildren(
      ...product.specs.map((spec) => {
        const item = document.createElement("li");
        item.textContent = spec;
        return item;
      })
    );
    quickPrice.textContent = numberFormat.format(product.price);

    quickModal.hidden = false;
    document.body.classList.add("modal-open");
    quickClose.focus();
  };

  const closeQuick = () => {
    quickModal.hidden = true;
    document.body.classList.remove("modal-open");
    quickProductId = null;
    if (quickLastFocus && typeof quickLastFocus.focus === "function") quickLastFocus.focus();
  };

  $$("[data-close-modal]").forEach((element) => element.addEventListener("click", closeQuick));

  quickAdd.addEventListener("click", () => {
    if (quickProductId) {
      const id = quickProductId;
      closeQuick();
      addToCart(id);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!quickModal.hidden) closeQuick();
    else if (cartDrawer.classList.contains("is-open")) closeCart();
    else if (siteNav.classList.contains("is-open")) closeNav();
  });

  /* ---------- testimonials ---------- */

  const quotes = [
    {
      text: "«طلبت آيفون قبل الضهر، وصلني نفس اليوم ومتظبط على طول. أول مرة أحس إن المتجر بيعرف بيبيع إيه.»",
      name: "أحمد م.",
      role: "مهندس برمجيات · مدينة نصر"
    },
    {
      text: "«اشتريت سماعة وفرق الصوت كان واضح من أول أغنية. الخدمة كانت سريعة، والضمان اتكتب قدامي.»",
      name: "سارة ع.",
      role: "مصممة جرافيك · المعادي"
    },
    {
      text: "«قسّطت ساعة على ١٢ شهر، والموافقة خلصت في نفس الزيارة. مفيش لف ولا دوران.»",
      name: "محمود ع.",
      role: "صاحب كافيه · التجمع"
    }
  ];

  const quoteText = $("#quoteText");
  const quoteName = $("#quoteName");
  const quoteRole = $("#quoteRole");
  const quoteDots = $("#quoteDots");
  const quoteBox = $("#quoteBox");
  let quoteIndex = 0;

  quotes.forEach((quote, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `اختار الرأي رقم ${numberFormat.format(index + 1)}`);
    dot.addEventListener("click", () => {
      quoteIndex = index;
      renderQuote();
    });
    quoteDots.append(dot);
  });

  function renderQuote() {
    const quote = quotes[quoteIndex];
    quoteText.textContent = quote.text;
    quoteName.textContent = quote.name;
    quoteRole.textContent = quote.role;

    Array.from(quoteDots.children).forEach((dot, index) => {
      const active = index === quoteIndex;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-current", String(active));
    });
  }

  const stepQuote = (direction) => {
    quoteIndex = (quoteIndex + direction + quotes.length) % quotes.length;
    renderQuote();
  };

  $("#prevQuote").addEventListener("click", () => stepQuote(-1));
  $("#nextQuote").addEventListener("click", () => stepQuote(1));

  renderQuote();

  if (!reduceMotion) {
    let quoteTimer = window.setInterval(() => stepQuote(1), 6500);
    quoteBox.addEventListener("mouseenter", () => window.clearInterval(quoteTimer));
    quoteBox.addEventListener("focusin", () => window.clearInterval(quoteTimer));
    quoteBox.addEventListener("mouseleave", () => {
      quoteTimer = window.setInterval(() => stepQuote(1), 6500);
    });
  }

  /* ---------- boot ---------- */

  const unlockPageScroll = () => {
    document.body.classList.remove("cart-open", "modal-open");
  };

  unlockPageScroll();
  window.addEventListener("pageshow", unlockPageScroll);
  window.addEventListener("focus", unlockPageScroll);

  renderProducts();
  renderCart();
  loadSupabaseProducts();

  /* ---------- cursor effect ---------- */

  const cursorGlow = $("#cursorGlow");
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  if (finePointer && cursorGlow) {
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;

    window.addEventListener("pointermove", (event) => {
      pointerX += (event.clientX - pointerX) * 0.28;
      pointerY += (event.clientY - pointerY) * 0.28;
      cursorGlow.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;

      const card = event.target.closest(".product-card");
      if (card) {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--tilt-x", `${((0.5 - y) * 7).toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${((x - 0.5) * 7).toFixed(2)}deg`);
        card.style.setProperty("--shine-x", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--shine-y", `${(y * 100).toFixed(1)}%`);
      }
    }, { passive: true });

    productGrid?.addEventListener("pointerout", (event) => {
      const card = event.target.closest(".product-card");
      if (card) {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      }
    });
  }
})();
