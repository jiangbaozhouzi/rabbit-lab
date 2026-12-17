(function (root) {
  "use strict";

  const links = {
    "01": ["商务部老字号数字博物馆", "https://lzhbwg.mofcom.gov.cn/edi_ecms_web_front/thb/detail/5663a510b1f6483fb46aa5b62c728b4d"],
    "02": ["上海市国资委品牌研究", "https://www.gzw.sh.gov.cn/shgzw_zxzx_gqdt/20250815/301defe3def64826978620eb73863859.html"],
    "03": ["中国好创意大赛官网", "https://www2.cdec.org.cn/articleDetail/2527"],
    "04": ["上海市国资委礼盒报道", "https://www.gzw.sh.gov.cn/shgzw_zxzx_gqdt/20230913/4e98a2d50f4d42f494229c4e9e56798e.html"],
    "05": ["胖鲸智库／美通社", "https://www.prnasia.com/story/233725-1.shtml"],
    "06": ["中国经济周刊", "https://paper.people.com.cn/zgjjzk/html/2018-10/22/content_1889499.htm"],
    "08": ["新闻晨报／周到", "https://static.zhoudaosh.com/files/cnews/2026/20260830/C131F5C6C88C0CBCFAE3DA48C0906DE6DC82A7E7327879BBD0676472F08040DC/3.html"],
    "09": ["东方日报实物照片", "https://boron.orientaldaily.com.my/news/buzz/2026/08/06/838749"],
    "10": ["化妆品财经在线", "https://www.cbo.cn/article/id/46076.html"],
    "11": ["INCRE 英瑞达／数英", "https://www.digitaling.com/projects/59240.html"],
    "12": ["新闻晨报／周到联名照片", "https://static.zhoudaosh.com/files/cnews/2019/20190417/A4AA0F4C1CBA9CBFB7F1B00C06402BA3AA3902048AAE59BDEBBC36DB3D9DA13E/3.html"],
    "16": ["文汇报历史图像", "https://wenhui.whb.cn/third/baidu/201905/06/260610.html"],
    "17": ["Gary Todd，CC0", "https://commons.wikimedia.org/wiki/File:2015_Oriental_Pearl_Tower,_Pudong,_Shanghai.jpg"],
  };
  const cite = (id) => `<a href="${links[id][1]}" target="_blank" rel="noopener" aria-label="${links[id][0]}">[${id}]</a>`;
  const evidence = [
    { title: "中央白兔与黑红底形", crop: "598 293 172 132", detail: "中央白兔叠在黑红底形上，是整张糖纸最醒目的图形。固定中央区域，可以在调整两侧后仍保留明确的识别中心。" },
    { title: "两端重复兔纹边带", crop: "477 204 105 219", detail: "两端蓝底的小白兔成对重复，形成边带，把视线引回中心。编辑器将这个重复区域开放给不同图案、疏密和走势。" },
    { title: "中英文品牌字样", crop: "600 218 148 84", detail: "粗重的中文品牌字优先进入视线，英文在中央上下复现。蓝色条纹和红线共同组织字样与纸面层级。" },
    { title: "两端扭结开封结构", crop: "43 228 365 152", detail: "包起来的奶糖是两端扭紧的细长形。转开端头后才看见完整平面，这个先看外形、再揭示内部的动作被转成首页的点击展开。" },
    { title: "样本蓝、纸面白、样本红", swatches: [["样本蓝","#2153A0"],["纸面白","#E9E4D0"],["样本红","#B9473C"]], detail: "蓝色铺在两侧，红线落在边界和中央局部，浅色纸面给重点图文留出空间。这里的三色是基于照片的近似归纳。" },
  ];
  const timeline = [
    ["1943","上海爱皮西糖果厂与 ABC 米老鼠糖是品牌前身的起点。"],
    ["1950 年代","糖纸图案逐步由米老鼠转向兔子。"],
    ["1959","大白兔奶糖作为国庆十周年献礼问世。商务部名录记录的品牌创立年份为 1959 年。"],
    ["2011","商务部名录所列中华老字号认定年份。"],
    ["2015","与 agnès b. 合作推出兔形铁盒。"],
    ["2018","与美加净跨界推出奶糖味润唇膏。"],
    ["2020","携手光明冷饮推出大白兔雪糕。"],
    ["2023","SK-II 联名及东方明珠奶糖礼盒拓展了美妆与城市礼赠场景。"],
  ];
  const photos = [
    ["abc-archive.jpg","ABC 米老鼠糖纸","08"],
    ["rabbit-archive.jpg","三喜牌白兔糖纸","08"],
    ["factory-1977.jpg","1977 年春节前生产现场","16"],
    ["agnes-tins.jpg","agnès b. 兔形铁盒","12"],
  ];
  function photo(path, alt) {
    return `<img src="assets/${path}" loading="lazy" decoding="async" alt="${alt}">`;
  }
  function archive() {
    return `<h3>从米老鼠糖纸到城市文创</h3>
      <ol class="timeline">${timeline.map(([year,claim]) => `<li><b>${year}</b><em>${claim}</em></li>`).join("")}</ol>
      <div class="archive-grid">${photos.map(([file,title,source]) => `<figure>${photo(file,title)}<figcaption>${title} ${cite(source)}</figcaption></figure>`).join("")}</div>
      <p class="research-subnote">兔形从糖纸中央进入铁盒、个护和文旅。汉仪大白兔体把品牌线索延伸到字体。时间轴采用商务部名录及 T2 交叉核对资料。 ${cite("01")} ${cite("02")}</p>
      <h3>原始命题与案例推导</h3>
      <div class="research-cases">
        <article>
          <figure>${photo("competition-poster.png","老字号新国潮专项赛官方海报")}${photo("competition-brief.png","大白兔官方命题截图")}<figcaption>官方海报与命题页 ${cite("03")}</figcaption></figure>
          <h4>赛事方向一 · 糖纸美学体系</h4>
          <p>第 21 届中国好创意大赛的第 5 届老字号专项赛面向 20–40 岁目标群体，鼓励 AIGC。糖纸美学方向要求同一系列至少六款，并有衍生应用参考。其余方向覆盖场景礼盒包装、IP 实体文创和数字内容。</p>
        </article>
        <article>
          <figure>${photo("lip-balm-wrapper.jpg","美加净奶糖味润唇膏扭结包装")}${photo("lip-balm-open.jpg","开封后的奶糖味润唇膏")}<figcaption>外包装与开封实物 ${cite("10")} ${cite("11")}</figcaption></figure>
          <h4>美加净联名 · 迁移剥糖动作</h4>
          <p>美加净负责研发、配方、设计和销售，大白兔提供形象并把关奶糖味。联名报道中的首批限量预售为 920 套，同期报道开售不足 2 分钟售罄。网页沿用先见外形、再点击揭示内部的顺序。 ${cite("05")} ${cite("06")}</p>
        </article>
        <article>
          <figure>${photo("pearl-tower.jpg","东方明珠塔实景")}${photo("pearl-giftbox.png","大白兔东方明珠奶糖礼盒")}<figcaption>塔身与礼盒造型 ${cite("17")} ${cite("04")}</figcaption></figure>
          <h4>东方明珠礼盒 · 提取城市轮廓</h4>
          <p>礼盒以塔身球体和轮廓提示上海，共三种口味，获 2023 年中国特色旅游商品大赛银奖。塔影边纹从球体大小和竖线关系推导出来。</p>
        </article>
      </div>
      <p class="research-subnote">T2 建议将原样和变体并摆观察。本实验保留中央结构，开放两侧变量，使用本地 JS 生成并人工判断品牌识别与系列一致性。<a href="docs/T2研究索引.md">查看十页内容、备注及来源</a></p>`;
  }
  root.RabbitResearch = { evidence, cite, archive };
})(globalThis);
