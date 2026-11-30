document.addEventListener("DOMContentLoaded", () => {
  const track = document.getElementById("track");
  const bubbleLayer = document.getElementById("bubbleLayer");

  // Popup elements
  const popup = document.getElementById("popup");
  const popupDim = document.getElementById("popupDim");
  const popupFrame = document.getElementById("popupFrame");
  const popupClose = document.getElementById("popupClose");

  // =========================
  // Slide settings
  // =========================
  const TOTAL = track.querySelectorAll(".slide").length;
  const MAIN_IDX = 0;
  const FIN_IDX = TOTAL - 1;

  track.style.width = `${TOTAL * 100}vw`;

  /*
    0  : MAIN
    1  : META
    2  : GFA
    3  : DA
    4  : RESIZING
    5  : CARD NEWS
    6  : EVENT
    7  : BRAND
    8  : APP
    9  : WEBSITE
    10 : GRAPHIC
    11 : POSTCARD
    12 : T-SHIRT
    13 : PROFILE
    14 : MYSELF01
    15 : MYSELF02
    16 : MYSELF03
    17 : FIN
  */

  const mapToSlide = {};

  for (let i = 0; i < TOTAL; i++) {
    mapToSlide[i] = i;
  }

  let current = 0;
  let locked = false;
  let lastFocusedEl = null;
  let currentPopupSize = "default";

  // =========================
  // Popup size settings
  // =========================
  const popupSizes = {
    default: {
      width: 1200,
      height: 780
    },

    square: {
      width: 1200,
      height: 1200
    },

    resizing: {
      width: 1037,
      height: 1199
    }
  };

  const bubbleSets = {
    [MAIN_IDX]: [
      { src: "images/main_01.png", x: "29.43%", y: "15.01%" },
      { src: "images/main_02.png", x: "53.72%", y: "20.82%" },
      { src: "images/main_03.png", x: "58.28%", y: "15.54%" },
      { src: "images/main_05.png", x: "30.50%", y: "39.59%" },
      { src: "images/main_06.png", x: "67.73%", y: "72.32%" },
      { src: "images/main_08.png", x: "8.44%", y: "92.15%" },
    ],

    [FIN_IDX]: [
      { src: "images/main_01.png", x: "29.43%", y: "15.01%" },
      { src: "images/fin_02.png", x: "53.72%", y: "20.82%" },
      { src: "images/main_03.png", x: "58.28%", y: "15.54%" },
      { src: "images/fin_02.png", x: "30.50%", y: "39.59%" },
      { src: "images/main_06.png", x: "67.73%", y: "72.32%" },
      { src: "images/main_08.png", x: "8.44%", y: "92.15%" },
    ],
  };

  // =========================
  // Bubble
  // =========================
  function hideBubbles() {
    if (!bubbleLayer) return;

    bubbleLayer.classList.remove("show");
    bubbleLayer.classList.remove("float");
  }

  function clearBubbles() {
    if (!bubbleLayer) return;

    bubbleLayer.innerHTML = "";
  }

  function renderBubbles(idx) {
    if (!bubbleLayer) return;

    bubbleLayer.innerHTML = "";

    const list = bubbleSets[idx];

    if (!list) return;

    list.forEach((b, i) => {
      const el = document.createElement("div");

      el.className = "bubble";
      el.style.left = b.x;
      el.style.top = b.y;

      const amp = (18 + Math.random() * 14).toFixed(1) + "px";
      const t = (6.4 + Math.random() * 1.8).toFixed(2) + "s";
      const d = (-Math.random() * 2.0).toFixed(2) + "s";

      el.style.setProperty("--amp", amp);
      el.style.setProperty("--t", t);
      el.style.setProperty("--d", d);

      const easings = [
        "ease-in-out",
        "ease-in",
        "ease-out"
      ];

      el.style.animationTimingFunction =
        easings[i % easings.length];

      const img = document.createElement("img");

      img.src = b.src;
      img.alt = "bubble";

      el.appendChild(img);
      bubbleLayer.appendChild(el);
    });
  }

  function showBubblesNow(idx) {
    if (!bubbleLayer) return;

    if (!bubbleSets[idx]) {
      clearBubbles();
      hideBubbles();
      return;
    }

    renderBubbles(idx);

    bubbleLayer.classList.add("float");

    requestAnimationFrame(() => {
      bubbleLayer.classList.add("show");
    });
  }

  // =========================
  // Popup
  // =========================
  function hasPopupUI() {
    return popup && popupDim && popupFrame;
  }

  function isPopupOpen() {
    return (
      hasPopupUI() &&
      popup.classList.contains("show")
    );
  }

  // =========================
  // Popup size
  // =========================
  // default  : 1200 x 780
  // square   : 1200 x 1200
  // resizing : 1037 x 1199
  // 화면 크기에 따라 비율 유지 및 자동 축소

  function resizePopup() {
    if (!hasPopupUI()) return;

    const size =
      popupSizes[currentPopupSize] ||
      popupSizes.default;

    const baseWidth = size.width;
    const baseHeight = size.height;

    const availableWidth =
      Math.max(1, window.innerWidth - 80);

    const availableHeight =
      Math.max(1, window.innerHeight - 80);

    const scale = Math.min(
      1,
      availableWidth / baseWidth,
      availableHeight / baseHeight
    );

    const width = Math.max(
      1,
      Math.floor(baseWidth * scale)
    );

    const height = Math.max(
      1,
      Math.floor(baseHeight * scale)
    );

    popup.style.width = `${width}px`;
    popup.style.height = `${height}px`;

    popup.style.aspectRatio =
      `${baseWidth} / ${baseHeight}`;

    popup.style.maxWidth = "none";
    popup.style.maxHeight = "none";

    popupFrame.style.width = "100%";
    popupFrame.style.height = "100%";
    popupFrame.style.border = "0";
    popupFrame.style.display = "block";
  }

  // 브라우저 크기 변경 시 팝업 크기 자동 조절
  window.addEventListener("resize", () => {
    if (isPopupOpen()) {
      resizePopup();
    }
  });

  // =========================
  // Open popup
  // =========================
  function openPopup(url, size = "default") {
    if (!hasPopupUI() || !url) return;

    lastFocusedEl = document.activeElement;

    hideBubbles();

    // 기존 팝업 크기 클래스 초기화
    popup.classList.remove(
      "square",
      "resizing"
    );

    // RESIZING 세로형 팝업
    const isResizing =
      size === "resizing" ||
      /(?:^|\/)resizing\d+\.html(?:[?#]|$)/i.test(url);

    // META 및 DA 정사각형 팝업
    const isSquare =
      size === "square" ||
      /(?:^|\/)(meta|da)\d+\.html(?:[?#]|$)/i.test(url);

    if (isResizing) {
      currentPopupSize = "resizing";

      popup.classList.add("resizing");

      popup.style.background = "#fff";
      popupFrame.style.background = "#fff";

    } else if (isSquare) {
      currentPopupSize = "square";

      popup.classList.add("square");

      popup.style.background = "#000";
      popupFrame.style.background = "#000";

    } else {
      currentPopupSize = "default";

      popup.style.background = "#fff";
      popupFrame.style.background = "#fff";
    }

    // 영상 자동재생 허용
    popupFrame.setAttribute(
      "allow",
      "autoplay; fullscreen"
    );

    popupFrame.setAttribute(
      "allowfullscreen",
      ""
    );

    popupFrame.setAttribute(
      "loading",
      "eager"
    );

    resizePopup();

    popup.classList.add("show");
    popupDim.classList.add("show");

    popup.setAttribute("aria-hidden", "false");
    popupDim.setAttribute("aria-hidden", "false");

    document.documentElement.classList.add("no-scroll");
    document.body.classList.add("no-scroll");

    // 팝업 콘텐츠 불러오기
    popupFrame.src = url;

    if (popupClose) {
      popupClose.focus();
    }
  }

  // =========================
  // Video autoplay
  // =========================
  if (popupFrame) {
    popupFrame.addEventListener("load", () => {
      if (!isPopupOpen()) return;

      try {
        const frameDoc =
          popupFrame.contentDocument ||
          popupFrame.contentWindow.document;

        if (!frameDoc) return;

        const videos =
          frameDoc.querySelectorAll("video");

        videos.forEach((video) => {
          video.autoplay = true;
          video.muted = true;
          video.playsInline = true;

          video.setAttribute("autoplay", "");
          video.setAttribute("muted", "");
          video.setAttribute("playsinline", "");

          video.currentTime = 0;

          const playPromise = video.play();

          if (playPromise !== undefined) {
            playPromise.catch(() => {
              // 자동재생 제한 시 직접 재생 가능
              video.controls = true;
            });
          }
        });

        // iframe 내부에서도 ESC 키로 닫기
        frameDoc.addEventListener("keydown", (e) => {
          if (e.key === "Escape") {
            closePopup();
          }
        });

      } catch (error) {
        // 외부 도메인 iframe 접근 제한 방지
      }
    });
  }

  // =========================
  // Stop video
  // =========================
  function stopPopupVideo() {
    if (!popupFrame) return;

    try {
      const frameDoc =
        popupFrame.contentDocument ||
        popupFrame.contentWindow.document;

      if (!frameDoc) return;

      frameDoc
        .querySelectorAll("video, audio")
        .forEach((media) => {
          media.pause();
          media.currentTime = 0;
        });

    } catch (error) {
      // 외부 도메인 접근 제한 방지
    }
  }

  // =========================
  // Close popup
  // =========================
  function closePopup({
    restoreBubbles = true,
    returnFocus = true
  } = {}) {
    if (!hasPopupUI()) return;

    // 영상 및 오디오 재생 종료
    stopPopupVideo();

    // iframe 초기화
    popupFrame.src = "about:blank";

    popup.classList.remove("show");
    popupDim.classList.remove("show");

    document.documentElement.classList.remove("no-scroll");
    document.body.classList.remove("no-scroll");

    if (
      returnFocus &&
      lastFocusedEl &&
      typeof lastFocusedEl.focus === "function"
    ) {
      lastFocusedEl.focus();

    } else if (popup.contains(document.activeElement)) {
      document.activeElement.blur();
    }

    popup.setAttribute("aria-hidden", "true");
    popupDim.setAttribute("aria-hidden", "true");

    // 팝업 크기 클래스 초기화
    popup.classList.remove(
      "square",
      "resizing"
    );

    // 팝업 스타일 초기화
    popup.style.width = "";
    popup.style.height = "";
    popup.style.aspectRatio = "";
    popup.style.maxWidth = "";
    popup.style.maxHeight = "";
    popup.style.background = "";

    popupFrame.style.background = "";

    currentPopupSize = "default";

    if (restoreBubbles) {
      showBubblesNow(current);
    }

    lastFocusedEl = null;
  }

  // X 버튼 클릭
  if (popupClose) {
    popupClose.addEventListener("click", () => {
      closePopup();
    });
  }

  // 팝업 외부 클릭
  if (popupDim) {
    popupDim.addEventListener("click", () => {
      closePopup();
    });
  }

  // ESC 키로 팝업 닫기
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isPopupOpen()) {
      closePopup();
    }
  });

  // 팝업 외부 휠 이벤트 차단
  window.addEventListener(
    "wheel",
    (e) => {
      if (!isPopupOpen()) return;

      const t = e.target;

      const inPopup =
        popup.contains(t) ||
        t === popupFrame ||
        (
          t &&
          t.ownerDocument &&
          t.ownerDocument.defaultView &&
          t.ownerDocument.defaultView.frameElement === popupFrame
        );

      if (inPopup) return;

      e.preventDefault();
    },
    {
      passive: false,
      capture: true
    }
  );

  // =========================
  // Slide navigation
  // =========================
  function go(idx, withAnim = true, push = true) {
    if (locked) return;
    if (idx < 0 || idx >= TOTAL) return;
    if (idx === current) return;

    if (isPopupOpen()) {
      closePopup({
        restoreBubbles: false,
        returnFocus: false
      });
    }

    locked = true;
    current = idx;

    hideBubbles();

    track.style.transition = withAnim
      ? "transform 0.6s ease-in-out"
      : "none";

    track.style.transform =
      `translateX(${-100 * idx}vw)`;

    if (push) {
      history.pushState(
        { idx },
        "",
        `#p${idx}`
      );
    }

    const after = () => {
      if (!isPopupOpen()) {
        showBubblesNow(idx);
      }
    };

    if (!withAnim) {
      after();
      locked = false;
      return;
    }

    let done = false;

    const onEnd = (e) => {
      if (done) return;

      if (
        e.target !== track ||
        e.propertyName !== "transform"
      ) {
        return;
      }

      done = true;

      track.removeEventListener(
        "transitionend",
        onEnd
      );

      after();
    };

    track.addEventListener(
      "transitionend",
      onEnd
    );

    setTimeout(() => {
      if (done) return;

      done = true;

      track.removeEventListener(
        "transitionend",
        onEnd
      );

      after();
    }, 800);

    setTimeout(() => {
      locked = false;
    }, 650);
  }

  // =========================
  // Initialize from URL
  // =========================
  function initFromHash() {
    const m = (location.hash || "")
      .match(/^#p(\d+)$/);

    let idx = m ? Number(m[1]) : 0;

    idx = Math.max(
      0,
      Math.min(TOTAL - 1, idx)
    );

    current = idx;

    track.style.transition = "none";

    track.style.transform =
      `translateX(${-100 * idx}vw)`;

    history.replaceState(
      { idx },
      "",
      `#p${idx}`
    );

    hideBubbles();
    showBubblesNow(current);

    locked = false;
  }

  // 브라우저 뒤로가기 / 앞으로가기
  window.addEventListener("popstate", (e) => {
    if (isPopupOpen()) {
      closePopup({
        restoreBubbles: false,
        returnFocus: false
      });
    }

    let idx = e.state?.idx;

    if (typeof idx !== "number") {
      const m = (location.hash || "")
        .match(/^#p(\d+)$/);

      if (!m) return;

      idx = Number(m[1]);
    }

    idx = Math.max(
      0,
      Math.min(TOTAL - 1, idx)
    );

    go(idx, true, false);
  });

  // =========================
  // Image map responsive
  // =========================
  function makeMapResponsive(img) {
    const usemap = img.getAttribute("usemap");

    if (!usemap) return;

    const mapName = usemap.replace("#", "");

    const map = document.querySelector(
      `map[name="${mapName}"]`
    );

    if (!map) return;

    const areas = map.querySelectorAll("area");

    areas.forEach((a) => {
      if (!a.dataset.origCoords) {
        a.dataset.origCoords = a.coords;
      }
    });

    const recalc = () => {
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      const cw = img.clientWidth;
      const ch = img.clientHeight;

      if (!nw || !nh || !cw || !ch) return;

      const scale = Math.max(
        cw / nw,
        ch / nh
      );

      const displayedW = nw * scale;
      const displayedH = nh * scale;

      const offsetX = (displayedW - cw) / 2;
      const offsetY = (displayedH - ch) / 2;

      areas.forEach((a) => {
        const o = a.dataset.origCoords
          .split(",")
          .map(Number);

        let x1 = o[0] * scale - offsetX;
        let y1 = o[1] * scale - offsetY;
        let x2 = o[2] * scale - offsetX;
        let y2 = o[3] * scale - offsetY;

        x1 = Math.max(0, Math.min(cw, x1));
        x2 = Math.max(0, Math.min(cw, x2));
        y1 = Math.max(0, Math.min(ch, y1));
        y2 = Math.max(0, Math.min(ch, y2));

        a.coords = [x1, y1, x2, y2]
          .map((v) => Math.round(v))
          .join(",");
      });
    };

    if (img.complete) {
      recalc();
    }

    img.addEventListener("load", recalc);

    window.addEventListener("resize", recalc);

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(recalc);

      ro.observe(img);
    }
  }

  document
    .querySelectorAll("img[usemap]")
    .forEach(makeMapResponsive);

  // =========================
  // Area click
  // go / stay / popup
  // =========================
  document
    .querySelectorAll("map area")
    .forEach((area) => {

      area.addEventListener("click", (e) => {
        const popupUrl = area.dataset.popup;

        const popupSize =
          area.dataset.popupSize || "default";

        // 팝업 열기
        if (popupUrl) {
          e.preventDefault();

          openPopup(popupUrl, popupSize);
          return;
        }

        const href =
          area.getAttribute("href") || "";

        // 페이지 이동
        const m = href.match(/^#go(\d+)$/);

        if (m) {
          e.preventDefault();

          const mapNumber = Number(m[1]);
          const target = mapToSlide[mapNumber];

          if (target === undefined) return;

          return go(target, true, true);
        }

        // 현재 페이지 유지
        const s = href.match(/^#stay(\d+)$/);

        if (s) {
          e.preventDefault();

          const mapNumber = Number(s[1]);
          const target = mapToSlide[mapNumber];

          if (target === undefined) return;

          if (target === current) {
            return;
          }

          return go(target, false, true);
        }
      });
    });

  // =========================
  // Wheel navigation
  // =========================
  window.addEventListener(
    "wheel",
    (e) => {
      if (isPopupOpen()) return;
      if (locked) return;

      // 다음 페이지
      if (
        e.deltaY > 0 &&
        current < TOTAL - 1
      ) {
        go(current + 1, true, true);
      }

      // 이전 페이지
      if (
        e.deltaY < 0 &&
        current > 0
      ) {
        go(current - 1, true, true);
      }
    },
    { passive: true }
  );

  // =========================
  // Initialize
  // =========================
  initFromHash();
});