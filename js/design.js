/* Shared, deterministic SVG renderer for the editor, collection and PNG export. */
(function (root) {
  "use strict";

  const width = 1200;
  const height = 480;
  const bandWidth = 262;
  const ink = "#163C6C";
  const paper = "#F5F2E9";
  const red = "#D73535";
  const themes = {
    haipai: { name: "海派", english: "HAIPAI", pattern: "brick", palette: "porcelain", layout: "staggered", detail: "从弄堂砖缝和窗格中取出重复单元。" },
    jiangnan: { name: "江南", english: "JIANGNAN", pattern: "wave", palette: "river", layout: "symmetric", detail: "把水面的弧线编成一段连续边纹。" },
    city: { name: "城市", english: "CITY", pattern: "tower", palette: "classic", layout: "centered", detail: "抽取东方明珠塔身上圆与线的比例。" },
    festival: { name: "节日", english: "FESTIVAL", pattern: "lantern", palette: "gold", layout: "symmetric", detail: "用月相和灯形记录节庆的光影。" },
  };
  const patterns = { wave: "水波", brick: "砖纹", window: "窗格", tower: "塔影", moon: "月相", lantern: "灯纹" };
  const palettes = {
    classic: { name: "经典蓝红", base: "#1756A4", motif: "#F5F2E9", accent: "#F17D69", light: "#D8E5F2" },
    river: { name: "江南青蓝", base: "#17566B", motif: "#E3F0DC", accent: "#8AC6AE", light: "#DAEAE4" },
    gold: { name: "节庆红金", base: "#992D3F", motif: "#FFE1A1", accent: "#F5AD74", light: "#F6DDC6" },
    porcelain: { name: "海派蓝白", base: "#253E82", motif: "#F7ECB9", accent: "#FFAC81", light: "#E2E6FA" },
  };
  const fonts = {
    serif: { name: "明体", family: "'Songti SC', SimSun, 'Noto Serif CJK SC', serif" },
    sans: { name: "黑体", family: "'Microsoft YaHei', 'PingFang SC', 'Noto Sans CJK SC', sans-serif" },
    mono: { name: "等宽", family: "Consolas, Menlo, 'Courier New', monospace" },
  };
  const layouts = { centered: "居中", symmetric: "对称", staggered: "交错" };
  const flows = { straight: "平直", rise: "上扬", wave: "波动" };
  const defaults = Object.freeze({
    theme: "jiangnan", pattern: "wave", palette: "river", font: "serif", layout: "symmetric",
    density: 5, scale: 105, flow: "straight",
  });
  const series = [
    { name: "弄堂砖纹", english: "LANE BRICK", theme: "haipai", pattern: "brick", palette: "classic", layout: "staggered", density: 6, scale: 105, flow: "straight", rationale: "砖缝错落，延续两端边带的重复秩序。" },
    { name: "江南水波", english: "JIANGNAN RIPPLE", theme: "jiangnan", pattern: "wave", palette: "river", layout: "symmetric", density: 5, scale: 105, flow: "straight", rationale: "连续曲线给边带留下水面般的节奏。" },
    { name: "海派窗格", english: "SHANGHAI LATTICE", theme: "haipai", pattern: "window", palette: "porcelain", layout: "symmetric", density: 5, scale: 118, flow: "rise", rationale: "把窗格拆成可以重复的几何单元。" },
    { name: "浦江塔影", english: "RIVERSIDE TOWER", theme: "city", pattern: "tower", palette: "classic", layout: "centered", density: 4, scale: 125, flow: "wave", rationale: "以圆和竖线留住城市地标的识别线索。" },
    { name: "中秋月相", english: "MOON PHASES", theme: "festival", pattern: "moon", palette: "porcelain", layout: "centered", density: 5, scale: 118, flow: "wave", rationale: "用圆缺的交替表现中秋时令。" },
    { name: "节庆灯纹", english: "FESTIVAL LANTERN", theme: "festival", pattern: "lantern", palette: "gold", layout: "staggered", density: 6, scale: 115, flow: "rise", rationale: "灯形和垂线形成有方向感的节日边纹。" },
  ];

  function option(value, choices, fallback) {
    return Object.hasOwn(choices, value) ? value : fallback;
  }

  function number(value, min, max, fallback) {
    const result = typeof value === "number" ? value : Number(value);
    return Number.isFinite(result) ? Math.min(max, Math.max(min, Math.round(result))) : fallback;
  }

  function settings(raw = {}) {
    const input = raw ?? {};
    return {
      theme: option(input.theme, themes, defaults.theme),
      pattern: option(input.pattern, patterns, defaults.pattern),
      palette: option(input.palette, palettes, defaults.palette),
      font: option(input.font, fonts, defaults.font),
      layout: option(input.layout, layouts, defaults.layout),
      density: number(input.density, 2, 9, defaults.density),
      scale: number(input.scale, 60, 145, defaults.scale),
      flow: option(input.flow, flows, defaults.flow),
    };
  }

  const svg = (w, h, content) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${content}</svg>`;
  const rect = (x, y, w, h, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
  const circle = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const path = (d, color, weight = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const xml = (text) => String(text).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[character]);

  const motifs = {
    wave: ({ motif, accent }) =>
      path("M-42 0 Q-24 -26 -5 -3 T32 0 T69 0", motif, 4) +
      path("M-42 13 Q-24 -13 -5 10 T32 13 T69 13", accent, 2),
    brick: ({ motif, accent }) =>
      rect(-37,-17,32,14,motif) + rect(0,-17,37,14,accent) +
      rect(-29,2,33,14,accent) + rect(9,2,31,14,motif),
    window: ({ motif, accent }) =>
      path("M0 -30 L29 0 L0 30 L-29 0 Z M-28 0 H28 M0 -29 V29", motif, 2.7) +
      circle(0,0,5,accent) + circle(-16,0,2,accent) + circle(16,0,2,accent),
    tower: ({ motif, accent }) =>
      path("M0 -32 V31 M-18 31 L0 10 L18 31", motif, 2.5) +
      circle(0,-13,7,accent) + circle(0,8,12,motif) + circle(0,8,6,accent),
    moon: ({ base, motif, accent }, index) =>
      circle(0,0,18,motif) + (index % 3 === 1 ? "" : circle(index % 3 === 0 ? 8 : -11,-3,15,base)) +
      circle(23,-14,2.5,accent),
    lantern: ({ motif, accent }) =>
      `<ellipse rx="20" ry="16" fill="${accent}"/><ellipse rx="8" ry="16" fill="none" stroke="${motif}" stroke-width="2"/>` +
      path("M0 -26 V-16 M-8 -16 H8 M-8 16 H8 M0 16 V26 M-4 25 V31 M4 25 V31", motif, 2),
  };
  const themeMarks = {
    haipai: (color) => path("M-13 -9 H13 V9 H-13 Z M-13 0 H13 M0 -9 V9",color,1.7),
    jiangnan: (color) => path("M-14 3 Q-6 -10 0 0 T14 -2 M-14 8 Q-6 -5 0 5 T14 3",color,1.7),
    city: (color) => path("M-12 9 V-2 H-4 V9 M-3 9 V-12 H4 V9 M5 9 V-6 H12 V9",color,1.7),
    festival: (color) => path("M0 -13 V13 M-13 0 H13 M-9 -9 L9 9 M-9 9 L9 -9",color,1.7),
  };

  function marks(config, w, h, side) {
    const color = palettes[config.palette];
    const size = config.scale / 100;
    const n = config.density;
    const flow = config.flow;
    const spacing = w / 3;
    const rows = [];
    for (let row = 0; row < n; row++) {
      for (let column = 0; column < 3; column++) {
        const right = side === 1;
        const offset = config.layout === "staggered" && row % 2 === 0 ? spacing * .41 : 0;
        const xPosition = spacing * (column + .5) + offset;
        const x = config.layout === "symmetric" && right ? w - xPosition : xPosition;
        const verticalOffset = flow === "rise" ? (column - 1) * -14 : flow === "wave" ? Math.sin(row * 1.37 + column * 1.4) * 15 : 0;
        const stagger = config.layout === "staggered" && right ? 9 : 0;
        const y = h * (row + .5) / n + verticalOffset + stagger;
        const tilt = flow === "rise" ? -16 : flow === "wave" ? Math.cos(row + column) * 12 : 0;
        rows.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${size})">${motifs[config.pattern](color, row + column)}</g>`);
      }
    }
    return rows.join("");
  }

  function band(config, x, w, h, side, showLabel) {
    const color = palettes[config.palette];
    const theme = themes[config.theme];
    const font = fonts[config.font].family;
    return `<svg x="${x}" y="0" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">
      ${rect(0,0,w,h,color.base)}
      ${marks(config,w,h,side)}
      ${showLabel ? `${rect(0,0,w,51,color.base)}${rect(0,h-47,w,47,color.base)}
        ${path(`M12 50 H${w-12} M12 ${h-47} H${w-12}`,color.accent,1)}
        <g transform="translate(${w/2} 25)">${themeMarks[config.theme](color.motif)}</g>
        <text x="${w/2}" y="${h-17}" fill="${color.motif}" text-anchor="middle" font-size="23" font-family="${xml(font)}" letter-spacing="3">${theme.name} · ${theme.english}</text>` : ""}
    </svg>`;
  }

  // This group is byte-for-byte identical for every design.
  const center = `<g data-fixed-center="true">
    ${rect(bandWidth,0,width-2*bandWidth,height,paper)}
    ${rect(bandWidth+18,0,4,height,red)}${rect(width-bandWidth-22,0,4,height,red)}
    ${path("M310 76 H890 M310 404 H890",ink,2)}
    ${path("M350 87 H850 M350 393 H850",red,1.3)}
    <g transform="translate(600 132)" stroke="${red}" fill="none" stroke-width="2.2">
      <path d="M0 -15 L11 0 L0 15 L-11 0 Z M-19 0 H19 M0 -22 V22"/>
    </g>
    <text x="600" y="232" fill="${ink}" text-anchor="middle" font-size="88" font-weight="900" font-family="Arial Black, Arial, sans-serif" letter-spacing="-1.5">RABBIT LAB</text>
    <text x="600" y="282" fill="${ink}" text-anchor="middle" font-size="26" font-weight="700" font-family="Microsoft YaHei, PingFang SC, sans-serif" letter-spacing="7">糖纸美学实验室</text>
  </g>`;

  function wrapper(input) {
    const config = settings(input);
    return svg(width,height,
      band(config,0,bandWidth,height,0,true) +
      band(config,width-bandWidth,bandWidth,height,1,true) + center);
  }

  function swatch(input) {
    const config = settings(input);
    return svg(360,172,band(config,0,360,172,0,false));
  }

  function application(type, input) {
    const config = settings(input);
    const color = palettes[config.palette];
    if (type === "poster") {
      return svg(800,940,rect(0,0,800,940,paper) +
        `<g transform="translate(0 500)">${band(config,0,800,440,0,false)}</g>
        ${path("M54 60 H746", ink,2)}
        <text x="53" y="175" fill="${ink}" font-size="103" font-weight="900" font-family="Arial Black, Arial, sans-serif">RABBIT</text>
        <text x="53" y="283" fill="${ink}" font-size="103" font-weight="900" font-family="Arial Black, Arial, sans-serif">LAB.</text>
        <text x="56" y="373" fill="${ink}" font-size="26" font-weight="700" font-family="Microsoft YaHei, sans-serif">${themes[config.theme].name} / ${patterns[config.pattern]}纹样</text>`);
    }
    return svg(800,560,rect(0,0,800,560,paper) +
      `<g transform="translate(0 365)">${band(config,0,800,195,0,false)}</g>
      ${circle(400,91,18,color.base)}
      <text x="400" y="226" text-anchor="middle" fill="${ink}" font-size="66" font-weight="900" font-family="Arial Black, Arial, sans-serif">RABBIT LAB</text>
      <text x="400" y="283" text-anchor="middle" fill="${ink}" font-size="29" font-family="Microsoft YaHei, sans-serif">${themes[config.theme].name} / ${patterns[config.pattern]}纹样</text>`);
  }

  const engine = { width, height, bandWidth, center, themes, patterns, palettes, fonts, layouts, flows, defaults, series, settings, wrapper, swatch, application };
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
  else root.RabbitDesign = engine;
})(globalThis);
