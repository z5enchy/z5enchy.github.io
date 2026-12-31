
(function () {
  "use strict";

  /* 移动端导航折叠 */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");
  navToggle.addEventListener("click", function () {
    var open = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.textContent = open ? "✕" : "☰";
    navToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
  });

  /* 导航点击后在小屏收起 */
  mainNav.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a) return;
    if (window.matchMedia("(max-width: 819px)").matches) {
      mainNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.textContent = "☰";
      navToggle.setAttribute("aria-label", "打开导航菜单");
    }
  });

  /* Toast */
  var toast = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2200);
  }

  /* 标签筛选 + 搜索过滤 */
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
  var cards = Array.prototype.slice.call(document.querySelectorAll("#tipGrid .card"));
  var searchInput = document.getElementById("tipSearch");
  var statusNote = document.getElementById("tipStatus");
  var resetBtn = document.getElementById("tipReset");
  var currentFilter = "all";

  function applyFilter() {
    var q = (searchInput.value || "").trim().toLowerCase();
    var visible = 0;
    cards.forEach(function (card) {
      var cat = card.getAttribute("data-cat") || "";
      var words = (card.getAttribute("data-words") || "").toLowerCase();
      var text = (card.textContent || "").toLowerCase();
      var matchCat = currentFilter === "all" || cat === currentFilter;
      var matchQuery = q === "" || words.indexOf(q) !== -1 || text.indexOf(q) !== -1;
      var show = matchCat && matchQuery;
      card.classList.toggle("is-hidden", !show);
      if (show) visible++;
    });
    if (visible === 0) {
      statusNote.textContent = "没有找到匹配的方案，试试“卫衣”“速干”或切换到“全部”。";
    } else if (q !== "" || currentFilter !== "all") {
      statusNote.textContent = "已显示 " + visible + " 条相关穿搭建议。";
    } else {
      statusNote.textContent = "共 " + cards.length + " 条穿搭建议，可按季节或关键词筛选。";
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      currentFilter = chip.getAttribute("data-filter") || "all";
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle("active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilter();
    });
  });

  searchInput.addEventListener("input", applyFilter);

  resetBtn.addEventListener("click", function () {
    searchInput.value = "";
    currentFilter = "all";
    chips.forEach(function (c) {
      var on = c.getAttribute("data-filter") === "all";
      c.classList.toggle("active", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    applyFilter();
    showToast("筛选已重置");
  });

  /* 导航里的穿搭建议链接同步筛选 */
  document.querySelectorAll(".filter-link").forEach(function (link) {
    link.addEventListener("click", function () {
      var f = link.getAttribute("data-filter") || "all";
      currentFilter = f;
      chips.forEach(function (c) {
        var on = c.getAttribute("data-filter") === f;
        c.classList.toggle("active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilter();
    });
  });

  applyFilter();

  /* 收藏状态切换 */
  var favBtn = document.getElementById("favBtn");
  var favText = document.getElementById("favText");
  var favIcon = favBtn.querySelector(".ico");
  favBtn.addEventListener("click", function () {
    var on = favBtn.getAttribute("aria-pressed") !== "true";
    favBtn.setAttribute("aria-pressed", on ? "true" : "false");
    favText.textContent = on ? "已收藏这份护理清单" : "收藏这份护理清单";
    favIcon.textContent = on ? "★" : "☆";
    showToast(on ? "已添加到收藏" : "已取消收藏");
  });

  /* 点赞数字变化 */
  var likeBtn = document.getElementById("likeBtn");
  var likeCount = document.getElementById("likeCount");
  var likeText = document.getElementById("likeText");
  var likeIcon = likeBtn.querySelector(".ico");
  var baseCount = parseInt(likeCount.textContent, 10) || 0;
  likeBtn.addEventListener("click", function () {
    var on = likeBtn.getAttribute("aria-pressed") !== "true";
    likeBtn.setAttribute("aria-pressed", on ? "true" : "false");
    likeCount.textContent = String(baseCount + (on ? 1 : 0));
    likeText.textContent = on ? "已标记有帮助" : "有帮助";
    likeIcon.textContent = on ? "♥" : "♡";
    showToast(on ? "感谢反馈，已记录" : "已取消标记");
  });

  /* 复制链接 */
  var copyBtn = document.getElementById("copyBtn");
  function copyDone() { showToast("页面链接已复制"); }
  function copyFail() {
    showToast("当前浏览器不支持自动复制，请手动复制地址栏链接");
  }
  copyBtn.addEventListener("click", function () {
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(copyDone).catch(copyFail);
    } else {
      try {
        var ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        ok ? copyDone() : copyFail();
      } catch (err) {
        copyFail();
      }
    }
  });

  /* 分享提示 */
  var shareBtn = document.getElementById("shareBtn");
  shareBtn.addEventListener("click", function () {
    if (navigator.share) {
      navigator.share({
        title: document.title,
        url: window.location.href
      }).then(function () {
        showToast("已打开分享面板");
      }).catch(function () {
        showToast("分享已取消，可点击“复制页面链接”手动发送");
      });
    } else {
      showToast("可复制页面链接后分享给同学或家长");
    }
  });

  /* FAQ 展开折叠 */
  document.querySelectorAll(".faq-q").forEach(function (q) {
    q.addEventListener("click", function () {
      var expanded = q.getAttribute("aria-expanded") === "true";
      var panel = q.nextElementSibling;
      q.setAttribute("aria-expanded", expanded ? "false" : "true");
      if (panel) panel.classList.toggle("open", !expanded);
    });
  });

  /* 回到顶部 */
  var toTop = document.getElementById("toTop");
  function updateTopBtn() {
    if (window.scrollY > 380) {
      toTop.classList.add("show");
    } else {
      toTop.classList.remove("show");
    }
  }
  window.addEventListener("scroll", updateTopBtn, { passive: true });
  updateTopBtn();
  toTop.addEventListener("click", function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  /* 锚点平滑滚动，考虑固定头部高度 */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var header = document.querySelector(".site-header");
      var offset = header ? header.offsetHeight + 10 : 10;
      var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: top < 0 ? 0 : top, behavior: reduce ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", id);
    });
  });
})();
