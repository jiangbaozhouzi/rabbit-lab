(function () {
  "use strict";

  const D = window.RabbitDesign;
  const R = window.RabbitResearch;
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const storageKey = "rabbit-lab-v1";
  const dimensions = { single: [2400,960], series: [3000,1900], tag: [1600,1120], poster: [1600,1880] };
  let draft = D.settings();
  let favorites = [];
  let collection = D.series.map((preset) => ({ design: D.settings(preset), custom: false }));
  let application = "tag";
  let toastTimer;
  let saveTimer;
  let opened = false;

  function id() {
    return window.crypto?.randomUUID?.() ?? `r-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
  }

  function restore() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (stored?.version !== 1) return;
      draft = D.settings(stored.draft);
      if (Array.isArray(stored.favorites)) {
        favorites = stored.favorites.filter((item) => item && typeof item.id === "string")
          .slice(0, 60).map((item) => ({ id: item.id, design: D.settings(item.design) }));
      }
      if (Array.isArray(stored.collection) && stored.collection.length === D.series.length) {
        collection = stored.collection.map((item, index) => item?.custom
          ? { design: D.settings(item.design), custom: true }
          : { design: D.settings(D.series[index]), custom: false });
      }
    } catch {
      $("#draft-status").textContent = "暂时无法读取本地设计。";
    }
  }

  function save(showStatus = true) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version: 1, draft, favorites, collection }));
      if (showStatus) $("#draft-status").textContent = "草稿已保存到此浏览器";
      return true;
    } catch {
      $("#draft-status").textContent = "此浏览器无法使用本地存储，仍可导出 PNG。";
      return false;
    }
  }

  function queueSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 160);
  }

  function notify(message) {
    const toast = $("#message");
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
  }

  function togglePaper(fromTwist) {
    opened = !opened;
    $("#unfold-demo").classList.toggle("is-open", opened);
    $("#unfold-state").textContent = opened ? "已展开" : "包裹状态";
    $(".folded-photo").setAttribute("aria-hidden", String(opened));
    $(".unfolded-photo").setAttribute("aria-hidden", String(!opened));
    for (const button of all(".twist, .specimen-toggle")) button.setAttribute("aria-expanded", String(opened));
    $(".specimen-toggle").textContent = opened ? "重新包裹" : "展开糖纸";
    if (fromTwist) $(".specimen-toggle").focus({ preventScroll: true });
  }

  function showGene(index) {
    const item = R.evidence[index];
    for (const button of all("[data-gene]")) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.gene) === index));
    }
    const body = `<div><h3>${item.title}</h3><p>${item.detail} ${R.cite("09")}</p></div>`;
    const art = item.crop
      ? `<svg viewBox="${item.crop}" role="img" aria-label="${item.title}的真实样本局部"><image href="assets/candy-specimen.jpg" width="900" height="597"/></svg>`
      : `<div class="sample-swatches">${item.swatches.map(([name,color]) =>
        `<span><i style="background:${color}"></i>${name}<br>${color}</span>`).join("")}</div>`;
    $("#gene-detail").innerHTML = art + body;
  }

  function selectOptions(element, choices) {
    for (const [value, option] of Object.entries(choices)) {
      const item = new Option(typeof option === "string" ? option : option.name, value);
      element.add(item);
    }
  }

  function designName(config) {
    return `${D.themes[config.theme].name} · ${D.patterns[config.pattern]}`;
  }

  function updateApplication() {
    $("#application-stage").dataset.mode = application;
    $("#application-art").innerHTML = D.application(application, draft);
    $("#application-art").setAttribute("aria-label", `应用当前边纹的${application === "poster" ? "海报" : "标签"}`);
    for (const button of all("[data-application]")) button.setAttribute("aria-pressed", String(button.dataset.application === application));
  }

  function updateDraft({ sync = false, persist = true } = {}) {
    if (sync) for (const [name, value] of Object.entries(draft)) $("#controls").elements[name].value = String(value);
    $("#density-value").textContent = String(draft.density);
    $("#scale-value").textContent = `${draft.scale}%`;
    $("#design-caption").textContent = `${designName(draft)} · 课程概念`;
    $("#current-settings").textContent = `${D.palettes[draft.palette].name} / ${D.layouts[draft.layout]} / ${D.flows[draft.flow]}`;
    const drawing = D.wrapper(draft);
    $("#live-wrapper").innerHTML = drawing;
    $("#mobile-preview").innerHTML = drawing;
    $("#live-wrapper").setAttribute("aria-label", `${designName(draft)}实时糖纸预览`);
    for (const button of all("[data-theme]")) button.setAttribute("aria-pressed", String(button.dataset.theme === draft.theme));
    updateApplication();
    if (persist) queueSave();
  }

  function openDraft(config) {
    draft = D.settings(config);
    updateDraft({ sync: true });
    location.hash = "#editor";
    $("#theme").focus({ preventScroll: true });
  }

  function updateComparison(mode) {
    const compare = mode === "compare";
    $("#compare-original").hidden = !compare;
    $("#preview-pair").classList.toggle("is-compare", compare);
    for (const button of all("[data-preview]")) button.setAttribute("aria-pressed", String(button.dataset.preview === mode));
  }

  function seriesMarkup() {
    $("#series-grid").innerHTML = collection.map((item, index) => {
      const preset = D.series[index];
      const subtitle = item.custom ? `自定义变体 · ${designName(item.design)}` : preset.rationale;
      return `<article class="series-card">
        <div class="series-art" role="img" aria-label="${preset.name}课程概念糖纸">${D.wrapper(item.design)}</div>
        <div class="series-description"><h3>${preset.name}</h3><p>${subtitle}</p>
        <div class="series-card-actions"><button type="button" class="text-button" data-load-series="${index}">编辑此款</button><button type="button" class="text-button" data-export-series-card="${index}">下载 PNG</button></div></div>
      </article>`;
    }).join("");
  }

  function favoriteMarkup() {
    $("#nav-count").textContent = String(favorites.length);
    $("#favorite-grid").innerHTML = favorites.length ? favorites.map((item, index) =>
      `<article class="favorite-card"><div class="favorite-art" role="img" aria-label="${designName(item.design)}收藏图">${D.wrapper(item.design)}</div>
        <div class="favorite-description"><h4>${designName(item.design)}</h4><p>${D.palettes[item.design.palette].name} · 密度 ${item.design.density}</p>
        <div class="favorite-actions"><button type="button" class="text-button" data-load-favorite="${index}">继续编辑</button><button type="button" class="text-button" data-remove-favorite="${index}">移除</button></div></div></article>`
    ).join("") : '<p class="empty">还没有收藏。在编辑器中选择「收藏设计」，就可以在这里继续编辑。</p>';
  }

  function addFavorite() {
    const fingerprint = JSON.stringify(draft);
    if (favorites.some((item) => JSON.stringify(item.design) === fingerprint)) {
      notify("这一款已经收藏。");
      return;
    }
    if (favorites.length >= 60) {
      notify("收藏已达 60 款。移除一款后可继续收藏。");
      return;
    }
    favorites.unshift({ id: id(), design: { ...draft } });
    favoriteMarkup();
    notify(save() ? "已加入我的收藏。" : "已加入本次会话的收藏。");
  }

  function rasterize(svg) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
      const image = new Image();
      image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
      image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("无法绘制 SVG")); };
      image.src = url;
    });
  }

  function canvasAt([w,h]) {
    const element = document.createElement("canvas");
    element.width = w;
    element.height = h;
    const context = element.getContext("2d");
    if (!context) throw new Error("浏览器无法创建 Canvas");
    return { element, context };
  }

  function download(canvas, filename) {
    return new Promise((resolve, reject) => canvas.toBlob((blob) => {
      if (!blob) { reject(new Error("无法编码 PNG")); return; }
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      resolve();
    }, "image/png"));
  }

  async function exportDrawing(svg, size, name) {
    const image = await rasterize(svg);
    const { element, context } = canvasAt(size);
    context.drawImage(image,0,0,element.width,element.height);
    await download(element, name);
  }

  async function exportOverview() {
    const snapshot = collection.map((item) => ({ ...item, design: { ...item.design } }));
    const images = await Promise.all(snapshot.map((item) => rasterize(D.wrapper(item.design))));
    const { element, context: ctx } = canvasAt(dimensions.series);
    ctx.fillStyle = "#F5F2E9";
    ctx.fillRect(0,0,element.width,element.height);
    ctx.fillStyle = "#163C6C";
    ctx.font = "900 136px Arial Black, Arial, sans-serif";
    ctx.fillText("RABBIT LAB",108,232);
    ctx.font = "700 43px Microsoft YaHei, PingFang SC, sans-serif";
    ctx.fillText("糖纸美学实验室 / 六款系列总览",116,322);
    ctx.fillStyle = "#D73535";
    ctx.fillRect(116,358,2768,7);
    for (let index = 0; index < images.length; index++) {
      const x = 116 + (index % 3) * 945;
      const y = 471 + Math.floor(index / 3) * 632;
      ctx.fillStyle = "#D8E5F2";
      ctx.fillRect(x - 14,y - 14,912,382);
      ctx.drawImage(images[index],x,y,884,353.6);
      ctx.fillStyle = "#163C6C";
      ctx.font = "700 48px Microsoft YaHei, PingFang SC, sans-serif";
      ctx.fillText(D.series[index].name,x,y + 430);
      ctx.fillStyle = "#505969";
      ctx.font = "32px Microsoft YaHei, PingFang SC, sans-serif";
      ctx.fillText(snapshot[index].custom ? `自定义变体 / ${designName(snapshot[index].design)}` : D.series[index].english,x,y + 491);
    }
    ctx.strokeStyle = "#9AAFC4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(116,1744); ctx.lineTo(2884,1744); ctx.stroke();
    ctx.fillStyle = "#A52535";
    ctx.font = "700 33px Microsoft YaHei, PingFang SC, sans-serif";
    ctx.fillText("六款共用中央识别区与边带宽度",116,1820);
    await download(element,"RABBIT-LAB-六款系列总览.png");
  }

  async function handleExport(button, action) {
    button.disabled = true;
    button.setAttribute("aria-busy","true");
    try {
      await action();
      notify("PNG 已生成并提交下载。");
    } catch {
      notify("导出未完成。请重试，或检查浏览器是否允许下载。");
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  }

  function setup() {
    restore();
    $("#gene-list").innerHTML = R.evidence.map((item,index) =>
      `<button type="button" data-gene="${index}" aria-pressed="false"><strong>${String(index+1).padStart(2,"0")}</strong> ${item.title}</button>`
    ).join("");
    $("#research-content").innerHTML = R.archive();
    $("#theme-grid").innerHTML = Object.entries(D.themes).map(([key,theme]) =>
      `<button class="theme-card" type="button" data-theme="${key}" aria-pressed="false">
        <span class="thumb">${D.swatch({ ...theme, theme:key })}</span>
        <span class="label"><b>${theme.name}</b><small>${theme.detail}</small></span></button>`
    ).join("");
    const inputs = { theme: D.themes, pattern: D.patterns, palette: D.palettes, font: D.fonts, layout: D.layouts, flow: D.flows };
    for (const [name,choices] of Object.entries(inputs)) selectOptions($("#controls").elements[name], choices);
    for (const [index,entry] of D.series.entries()) $("#series-slot").add(new Option(entry.name, String(index)));
    showGene(0);
    updateDraft({ sync: true, persist: false });
    seriesMarkup();
    favoriteMarkup();

    for (const button of all(".twist")) button.addEventListener("click", () => togglePaper(true));
    $(".specimen-toggle").addEventListener("click", () => togglePaper(false));
    for (const button of all("[data-gene]")) button.addEventListener("click", () => showGene(Number(button.dataset.gene)));
    for (const button of all("[data-theme]")) button.addEventListener("click", () => {
      const theme = button.dataset.theme;
      const preset = D.themes[theme];
      openDraft({ ...draft, theme, pattern: preset.pattern, palette: preset.palette, layout: preset.layout });
    });
    for (const button of all("[data-preview]")) button.addEventListener("click", () => updateComparison(button.dataset.preview));
    for (const button of all("[data-application]")) button.addEventListener("click", () => {
      application = button.dataset.application;
      updateApplication();
    });
    const controls = $("#controls");
    controls.addEventListener("submit", (event) => event.preventDefault());
    controls.addEventListener("input", (event) => {
      const input = event.target;
      if (!input.name) return;
      draft = D.settings({ ...draft, [input.name]: input.type === "range" ? input.valueAsNumber : input.value });
      updateDraft();
    });
    $("#reset-draft").addEventListener("click", () => {
      draft = D.settings();
      updateDraft({ sync:true });
      notify("已恢复起始设计。");
    });
    $("#save-favorite").addEventListener("click", addFavorite);
    $("#favorite-grid").addEventListener("click", (event) => {
      const load = event.target.closest("[data-load-favorite]");
      const remove = event.target.closest("[data-remove-favorite]");
      if (load) openDraft(favorites[Number(load.dataset.loadFavorite)].design);
      if (remove) {
        favorites.splice(Number(remove.dataset.removeFavorite), 1);
        favoriteMarkup();
        notify(save() ? "已移除收藏。" : "已从本次会话移除收藏。");
        const buttons = all("[data-remove-favorite]");
        (buttons[Math.min(Number(remove.dataset.removeFavorite), buttons.length - 1)] || $(".nav-collection")).focus({ preventScroll: true });
      }
    });
    const seriesDialog = $("#series-dialog");
    $("#add-series").addEventListener("click", () => {
      seriesDialog.returnValue = "";
      const matching = D.series.findIndex((preset) => preset.pattern === draft.pattern);
      $("#series-slot").value = String(Math.max(0,matching));
      seriesDialog.showModal();
    });
    seriesDialog.addEventListener("close", () => {
      if (seriesDialog.returnValue !== "save") return;
      const index = Number($("#series-slot").value);
      collection[index] = { design: { ...draft }, custom: true };
      seriesMarkup();
      notify(save() ? `已保存到「${D.series[index].name}」。` : "已加入本次会话的系列。");
    });
    const resetDialog = $("#reset-series-dialog");
    $("#restore-series").addEventListener("click", () => {
      resetDialog.returnValue = "";
      resetDialog.showModal();
    });
    resetDialog.addEventListener("close", () => {
      if (resetDialog.returnValue !== "reset") return;
      collection = D.series.map((preset) => ({ design: D.settings(preset), custom: false }));
      seriesMarkup();
      notify(save() ? "已恢复六款研究预设。" : "本次会话已恢复六款研究预设。");
    });
    $("#series-grid").addEventListener("click", (event) => {
      const load = event.target.closest("[data-load-series]");
      const exportButton = event.target.closest("[data-export-series-card]");
      if (load) openDraft(collection[Number(load.dataset.loadSeries)].design);
      if (exportButton) {
        const index = Number(exportButton.dataset.exportSeriesCard);
        handleExport(exportButton, () => exportDrawing(D.wrapper(collection[index].design),dimensions.single,`RABBIT-LAB-${D.series[index].name}.png`));
      }
    });
    $("#export-single").addEventListener("click", (event) =>
      handleExport(event.currentTarget, () => exportDrawing(D.wrapper(draft),dimensions.single,`RABBIT-LAB-${designName(draft).replace(" · ","-")}.png`)));
    $("#export-application").addEventListener("click", (event) =>
      handleExport(event.currentTarget, () => exportDrawing(D.application(application,draft),dimensions[application],`RABBIT-LAB-${application === "tag" ? "标签" : "海报"}.png`)));
    $("#export-series").addEventListener("click", (event) => handleExport(event.currentTarget, exportOverview));
    window.addEventListener("pagehide", () => { if (saveTimer) save(false); });

    if ("IntersectionObserver" in window) {
      const links = all("nav a");
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const link of links) {
            if (link.hash === `#${entry.target.id}`) link.setAttribute("aria-current","location");
            else link.removeAttribute("aria-current");
          }
        }
      }, { rootMargin: "-18% 0px -63% 0px" });
      for (const link of links) observer.observe($(link.hash));
    }
  }

  setup();
})();
