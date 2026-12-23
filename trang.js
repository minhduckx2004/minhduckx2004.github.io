"use strict";
const $ = (s) => document.querySelector(s);
const so = (v, n = 2) => v.toLocaleString("vi-VN", { minimumFractionDigits: n, maximumFractionDigits: n });
const NS = "http://www.w3.org/2000/svg";
function ve(ten, thuoc = {}, chu) {
  const e = document.createElementNS(NS, ten);
  for (const k in thuoc) e.setAttribute(k, thuoc[k]);
  if (chu != null) e.textContent = chu;
  return e;
}
function the(ten, lop, chu) {
  const e = document.createElement(ten);
  if (lop) e.className = lop;
  if (chu != null) e.textContent = chu;
  return e;
}

/* ---------- Mách nhỏ khi rê chuột ---------- */
const mach = $("#mach");
function hienMach(x, y, tua, dong) {
  mach.replaceChildren(the("div", "", tua));
  for (const [mau, gia, ten] of dong) {
    const d = the("div");
    if (mau) { const i = the("i"); i.style.background = mau; d.append(i); }
    d.append(the("b", "", gia), " " + ten);
    mach.append(d);
  }
  mach.hidden = false;
  const r = mach.getBoundingClientRect();
  mach.style.left = Math.max(8, Math.min(x + 14, innerWidth - r.width - 8)) + "px";
  mach.style.top = (y - r.height - 14 < 8 ? y + 18 : y - r.height - 14) + "px";
}
const anMach = () => { mach.hidden = true; };
addEventListener("scroll", anMach, { passive: true });

/* ---------- Đầu trang: diễn lại sự cố của Sentinel (mốc giây lấy từ lượt demo1126) ---------- */
const D = window.MO_PHONG;
const [HOA_CA, BANG_LANG, NGHE] = ["#D3C0F6", "#A77FEA", "#F0B23E"];
(() => {
  // tên sự cố, kết luận, giây báo động, giây có tin nhắn, chi phí, dịch vụ hỏng (0 Gateway, 1 Payment, 2 Dependency), tỉ lệ lỗi khi vẽ
  const SU_CO = [
    ["Dependency trả lỗi 503", "Dependency trả về lỗi", 24, 98, .0112, 2, 1],
    ["Dependency trả lời chậm", "Dependency phản hồi chậm", 24, 97, .0093, 2, 1],
    ["Dependency chết hẳn", "không kết nối được Dependency", 23, 99, .0094, 2, 1],
    ["Payment chết hẳn", "không kết nối được Payment", 23, 99, .0092, 1, 1],
    ["Payment bị treo", "Payment bị treo", 28, 107, .0100, 1, 1],
    ["Dữ liệu trả về sai định dạng", "Dependency trả dữ liệu hỏng", 25, 105, .0102, 2, 1],
    ["Lỗi lúc có lúc không", "Dependency trả về lỗi", 36, 115, .0094, 2, .5],
    ["Payment hết bộ nhớ", "Payment hết bộ nhớ", 25, 108, .0099, 1, 1],
    ["Payment cạn kết nối cơ sở dữ liệu", "Payment cạn kết nối cơ sở dữ liệu", 32, 110, .0095, 1, 1],
    ["Bản triển khai mới bị lỗi", "bản triển khai lỗi ở Gateway", 21, 97, .0096, 0, 1],
  ];
  const NHANH = 8, CHAY = 520; // tốc độ diễn lại; điểm ảnh mỗi giây của một yêu cầu
  const canh = $("#canh"), chon = $("#kich-ban"), nut = $("#gay"), hop = $("#duong"), ket = $("#ket");
  const tinh = matchMedia("(prefers-reduced-motion: reduce)").matches;
  SU_CO.forEach(([ten], i) => chon.append(new Option(ten, i)));
  let t = -1, W = 0, H = 0, O = [], P = [], cham = [], hinh, kim, cho = 0, dem = 0, thay = true, chamTay = false, tu = "";
  const ten3 = ["Gateway", "Payment", "Dependency"], doi = ["Cảnh báo SLO", "Agent điều tra", "Người trực"];

  function dungCanh() {
    W = canh.clientWidth; const hep = W < 640;
    H = hep ? 300 : 330;
    const le = hep ? 12 : Math.max(20, (W - 1216) / 2), n = 4, khe = hep ? 9 : Math.min(110, W * .07), w = (W - 2 * le - khe * (n - 1)) / n, h = hep ? 46 : 62, y1 = hep ? 74 : 86, y2 = hep ? 216 : 238;
    const co = hep ? 11 : 17;
    hinh = ve("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H });
    O = ["Khách", ...ten3].map((_, i) => ({ x: le + i * (w + khe), y: y1 - h / 2, w, h, cx: le + i * (w + khe) + w / 2, cy: y1 }));
    const w2 = hep ? (W - 2 * le - 2 * khe) / 3 : w * 1.15, k2 = (W - 2 * le - 3 * w2) / 2;
    P = doi.map((_, i) => ({ x: le + i * (w2 + k2), y: y2 - h / 2, w: w2, h, cx: le + i * (w2 + k2) + w2 / 2, cy: y2 }));
    for (const [ds, y] of [[O, y1], [P, y2]]) for (let i = 1; i < ds.length; i++)
      hinh.append(ve("path", { class: "day" + (ds === P ? " tin" : ""), d: `M${ds[i - 1].x + ds[i - 1].w} ${y}H${ds[i].x}`, "data-i": i }));
    const g = ve("g", { class: "yeu-cau" });
    cham = Array.from({ length: hep ? 10 : 18 }, () => { const c = ve("circle", { r: hep ? 3.5 : 5 }); g.append(c); return { c, s: -1 }; });
    hinh.append(g);
    [["Khách", ...ten3], doi].forEach((ds, a) => ds.forEach((chu, i) => {
      const o = (a ? P : O)[i];
      o.r = ve("rect", { class: "o", x: o.x, y: o.y, width: o.w, height: o.h, rx: hep ? 9 : 14 });
      hinh.append(o.r, ve("text", { x: o.cx, y: o.cy + co * .36, "text-anchor": "middle", "font-size": co }, chu));
    }));
    kim = ve("g", { class: "kinh" }); const r = hep ? 9 : 13;
    kim.append(ve("circle", { r }), ve("path", { d: `M${r * .72} ${r * .72}l${r * .8} ${r * .8}` }));
    hinh.append(kim);
    canh.style.height = H + "px"; canh.replaceChildren(hinh);
    dem = 0; cham.forEach((c) => { c.s = -1; c.c.setAttribute("visibility", "hidden"); });
    ap();
  }

  // dải thời gian đúng tỉ lệ
  let dau;
  function dungDai() {
    const [, , bao, tin] = SU_CO[+chon.value], w = Math.max(280, hop.clientWidth), hep = w < 560, X = (s) => 8 + s / 120 * (w - 16), y = 50;
    const s = ve("svg", { viewBox: `0 0 ${w} 96`, width: w, height: 96 });
    s.append(ve("rect", { x: X(0), y: y - 6, width: X(bao) - X(0) - 1, height: 12, rx: 4, fill: NGHE }), ve("rect", { x: X(bao) + 1, y: y - 6, width: X(tin) - X(bao) - 2, height: 12, rx: 4, fill: BANG_LANG }));
    for (const g of hep ? [0, 60, 120] : [0, 30, 60, 90, 120]) s.append(ve("text", { x: X(g), y: y + 32, class: "nhat", "text-anchor": g ? (g === 120 ? "end" : "middle") : "start" }, g + " giây"));
    s.append(ve("text", { x: X(0), y: y - 22 }, `Chưa ai biết ${bao} s`));
    s.append(ve("text", hep ? { x: X(tin), y: y - 22, "text-anchor": "end" } : { x: Math.max(X(bao) + 4, 150), y: y - 22 }, `Agent điều tra ${tin - bao} s`));
    dau = ve("circle", { cy: y, r: 9, fill: "#fff" }); dau.X = X; s.append(dau);
    hop.replaceChildren(s); hop.setAttribute("aria-label", `Báo động sau ${bao} giây, tin nhắn tới người trực sau ${tin} giây`);
    datDau();
  }
  const datDau = () => { if (dau) dau.setAttribute("cx", dau.X(t < 0 ? 0 : Math.min(t, SU_CO[+chon.value][3]))); };

  function ap() { // tô trạng thái theo mốc giây
    const [, kl, bao, tin, usd, goc] = SU_CO[+chon.value], hong = t >= 0, da = t >= bao, xong = t >= tin;
    O.forEach((o, i) => o.r.setAttribute("class", "o" + (hong && i - 1 === goc ? " goc" : hong && i > 0 && i - 1 < goc ? " lay" : "")));
    P.forEach((o, i) => o.r.setAttribute("class", "o" + (i === 0 && da ? " lay" : i === 1 && da && !xong ? " chay" : i === 2 && xong ? " nhan" : "")));
    hinh.querySelectorAll(".tin").forEach((d, i) => d.classList.toggle("bat", i ? xong : da));
    const pha = !hong ? "yen" : xong ? "xong" : da ? "tim" : "am";
    if (pha === tu) return; tu = pha;
    ket.className = "ket" + (pha === "am" ? " xau" : "");
    ket.replaceChildren(the("b", "", { yen: "Hệ thống khoẻ.", am: "Khách đã gặp lỗi, chưa ai biết.", tim: `Giây ${bao}: báo động.`, xong: `Giây ${tin}: có kết luận.` }[pha]),
      { yen: " Yêu cầu chạy qua cả ba dịch vụ.", am: " Luật SLO đang đo tốc độ lỗi.", tim: " Agent đọc log, số đo và trace của từng dịch vụ.", xong: ` Người trực nhận tin: ${kl}. Đúng nguyên nhân, tốn ${so(usd, 4)} USD.` }[pha]);
    nut.textContent = hong ? "Khôi phục" : "Gây sự cố";
  }

  function datKinh() {
    const [, , bao, tin, , goc] = SU_CO[+chon.value];
    if (t < bao) return kim.setAttribute("visibility", "hidden");
    // lần lượt ghé Gateway, Payment, Dependency rồi dừng ở nơi hỏng
    const p = Math.min(1, (t - bao) / (tin - bao)), diem = [1, 2, 3, goc + 1], v = p * 3.4, i = Math.min(2, Math.floor(v)), f = Math.min(1, Math.max(0, (v - i - .45) / .55)), e = v >= 3 ? 1 : f * f * (3 - 2 * f);
    const a = O[diem[i]], b = O[diem[i + 1]];
    kim.setAttribute("visibility", "visible");
    kim.setAttribute("transform", `translate(${a.cx + (b.cx - a.cx) * e} ${a.y + a.h + (W < 640 ? 18 : 26)})`);
  }

  function datCham(dt) {
    const [, , , , , goc, tile] = SU_CO[+chon.value], tuX = O[0].x + O[0].w, den = O[3].x, v = CHAY * Math.min(1, W / 1100) * dt;
    dem -= dt;
    if (dem <= 0) { const c = cham.find((c) => c.s < 0); if (c) { c.s = 0; c.x = tuX; c.hong = false; c.c.setAttribute("visibility", "visible"); } dem = .3; }
    for (const c of cham) {
      if (c.s < 0) continue;
      if (c.s === 0) {
        c.x += v;
        const cua = O[goc + 1].x;
        if (t >= 0 && !c.qua && c.x >= cua - 4 && c.x < cua + v + 8) { if (Math.random() < tile) { c.s = 1; c.hong = true; } else c.qua = true; }
        if (c.x >= den - 4 && c.s === 0) c.s = 1;
      } else c.x -= v;
      if (c.s === 1 && c.x <= tuX) { c.s = -1; c.qua = false; c.c.setAttribute("visibility", "hidden"); continue; }
      c.c.setAttribute("cx", c.x); c.c.setAttribute("cy", O[0].cy + (c.s ? 9 : -9)); c.c.setAttribute("class", c.hong ? "loi" : c.s ? "ve" : "");
    }
  }

  let truoc = 0, chayCho = tinh ? 1e9 : 3;
  function nhip(luc) {
    requestAnimationFrame(nhip);
    const dt = Math.min(.2, (luc - truoc) / 1000); truoc = luc;
    if (!thay || document.hidden || dt <= 0) return;
    if (!chamTay && t < 0 && (chayCho -= dt) <= 0) gay(); // tự diễn một lần cho người mới vào
    if (t >= 0 && t < 130) { t += dt * NHANH; ap(); datDau(); }
    datKinh(); if (!tinh) datCham(dt);
  }
  function gay() { t = 0; tu = ""; ap(); }
  function thoi() { t = -1; tu = ""; ap(); datDau(); datKinh(); }
  nut.addEventListener("click", () => { chamTay = true; if (t >= 0) thoi(); else if (tinh) { t = SU_CO[+chon.value][3]; ap(); datDau(); datKinh(); } else gay(); });
  chon.addEventListener("change", () => { chamTay = true; thoi(); dungDai(); if (!tinh) gay(); });
  new IntersectionObserver((e) => { thay = e[0].isIntersecting; }).observe(canh);
  new ResizeObserver(() => { if (canh.clientWidth !== W) { tu = ""; dungCanh(); dungDai(); } }).observe(canh);
  dungCanh(); dungDai(); requestAnimationFrame(nhip);
})();

/* ---------- MAPHub: bốn bước ---------- */
(() => {
  const nut = [...document.querySelectorAll(".buoc button")], anh = $("#anh-maphub");
  function chon(b, tapTrung) {
    nut.forEach((n) => { n.setAttribute("aria-selected", n === b); n.tabIndex = n === b ? 0 : -1; });
    anh.src = `anh/${b.dataset.anh}.webp`; anh.alt = b.dataset.alt;
    [anh.width, anh.height] = b.dataset.anh === "maphub-word" ? [935, 1210] : [1600, 1000];
    $("#hinh").setAttribute("aria-labelledby", b.id);
    if (tapTrung) b.focus();
  }
  nut.forEach((b, i) => {
    b.addEventListener("click", () => chon(b));
    b.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); chon(nut[(i + d + nut.length) % nut.length], true); }
    });
  });
})();

/* ---------- Biểu đồ ---------- */
const SIM = "#6D3BD1", VANG = "#B97400", LUOI = "#E4DAF5", NHAT = "#5B4A7E";
function bangSo(hop, dau, dong) {
  const d = the("details"), b = the("table"), h = the("tr");
  d.append(the("summary", "", "Xem bảng số"));
  dau.forEach((x) => { const c = the("th", "", x); c.scope = "col"; h.append(c); });
  const th = the("thead"); th.append(h);
  const tb = the("tbody");
  dong.forEach((r) => { const tr = the("tr"); r.forEach((x, i) => { const c = the(i ? "td" : "th", "", x); if (!i) c.scope = "row"; tr.append(c); }); tb.append(tr); });
  b.append(th, tb); d.append(b); hop.append(d);
}
function chuGiai(hop, muc) {
  const d = the("div", "chu-giai");
  muc.forEach(([m, ten]) => { const s = the("span"), i = the("i"); i.style.background = m; s.append(i, ten); d.append(s); });
  hop.append(d);
}
function theoCo(hop, dung) { // vẽ lại khi đổi bề rộng để chữ không bị thu nhỏ
  const cho = the("div"); hop.append(cho);
  let cu = 0;
  new ResizeObserver(() => { const w = Math.round(cho.clientWidth); if (w && w !== cu) { cu = w; cho.replaceChildren(dung(w)); } }).observe(cho);
}

(() => { // fusetrack
  const hop = $("#ve-fuse"), H = 270, tren = 14, duoi = 34, trai = 38, L = D.rmse.lidar[0];
  const chuoi = [["fusion", "Ghép camera", VANG], ["self_calibrated", "Tự hiệu chỉnh", SIM]];
  theoCo(hop, (W) => {
    const s = ve("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Sai số khi ghép camera vượt mức chỉ dùng LiDAR từ khoảng 0,3 độ; bản tự hiệu chỉnh luôn quanh 0,15 mét" });
    const X = (y) => trai + y / 2 * (W - trai - 10), Y = (v) => H - duoi - v / .4 * (H - tren - duoi);
    for (const v of [0, .1, .2, .3, .4]) {
      s.append(ve("line", { x1: trai, x2: W - 10, y1: Y(v), y2: Y(v), stroke: LUOI }));
      s.append(ve("text", { x: trai - 8, y: Y(v) + 4, "text-anchor": "end", class: "nhat" }, so(v, 1)));
    }
    for (const y of [0, .5, 1, 1.5, 2]) s.append(ve("text", { x: X(y), y: H - 10, "text-anchor": y === 2 ? "end" : "middle", class: "nhat" }, so(y, y % 1 ? 1 : 0) + "°"));
    s.append(ve("line", { x1: trai, x2: W - 10, y1: Y(L), y2: Y(L), stroke: NHAT, "stroke-width": 1.5, "stroke-dasharray": "6 4" }));
    for (const [k, , mau] of chuoi)
      s.append(ve("path", { d: D.yaws.map((y, i) => (i ? "L" : "M") + X(y) + " " + Y(D.rmse[k][i])).join(""), fill: "none", stroke: mau, "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }));
    s.append(ve("text", { x: X(1), y: Y(.346) - 10, "text-anchor": "middle" }, "Ghép camera"));
    s.append(ve("text", { x: X(2), y: Y(.152) + 20, "text-anchor": "end" }, "Tự hiệu chỉnh"));
    s.append(ve("text", { x: X(1.4), y: Y(L) - 7, "text-anchor": "middle", class: "nhat" }, `Chỉ LiDAR ${so(L, 3)}`));
    const doc = ve("line", { y1: tren, y2: H - duoi, stroke: NHAT, visibility: "hidden" }), cham = chuoi.map(([, , mau]) => ve("circle", { r: 5, fill: mau, stroke: "#fff", "stroke-width": 2, visibility: "hidden" }));
    s.append(doc, ...cham);
    const bat = ve("rect", { x: trai - 12, y: 0, width: W - trai + 12, height: H, fill: "transparent" });
    bat.addEventListener("pointermove", (e) => {
      const px = (e.clientX - s.getBoundingClientRect().left) / s.getBoundingClientRect().width * W;
      let i = 0; D.yaws.forEach((y, k) => { if (Math.abs(X(y) - px) < Math.abs(X(D.yaws[i]) - px)) i = k; });
      const x = X(D.yaws[i]);
      doc.setAttribute("x1", x); doc.setAttribute("x2", x); doc.setAttribute("visibility", "visible");
      cham.forEach((c, k) => { c.setAttribute("cx", x); c.setAttribute("cy", Y(D.rmse[chuoi[k][0]][i])); c.setAttribute("visibility", "visible"); });
      hienMach(e.clientX, e.clientY, `Camera lệch ${D.yaws[i].toLocaleString("vi-VN")}°`, [...chuoi.map(([k, ten, mau]) => [mau === SIM ? BANG_LANG : NGHE, so(D.rmse[k][i], 3) + " m", ten]), [HOA_CA, so(L, 3) + " m", "Chỉ LiDAR"]]);
    });
    bat.addEventListener("pointerleave", () => { anMach(); [doc, ...cham].forEach((c) => c.setAttribute("visibility", "hidden")); });
    s.append(bat);
    return s;
  });
  chuGiai(hop, [[VANG, "Ghép camera"], [SIM, "Tự hiệu chỉnh"], [NHAT, "Chỉ LiDAR"]]);
  bangSo(hop, ["Lệch", "Ghép camera", "Tự hiệu chỉnh", "Chỉ LiDAR"], D.yaws.map((y, i) => [y.toLocaleString("vi-VN") + "°", ...["fusion", "self_calibrated", "lidar"].map((k) => so(D.rmse[k][i], 3) + " m")]));
})();

(() => { // ragwatch: results/summary.csv, mức 30%
  const LOI = [["Mất bản ghi", 66.5, 0], ["Ghép nhầm tóm tắt", 79.5, 0], ["Tóm tắt trống", 87.0, 1], ["Tóm tắt bị cắt cụt", 89.7, 0], ["Lùi ngày 5 năm", 94.6, 1], ["Lặp dòng", 94.6, 1], ["Nhiễu ở cột tìm kiếm", 94.6, 0], ["Tiêu đề còn 7 ký tự", 95.1, 0]];
  const hop = $("#ve-rag"), cao = 31;
  theoCo(hop, (W) => {
    const trai = Math.min(158, Math.max(142, W * .42)), H = LOI.length * cao + 4, X = (v) => trai + v / 100 * (W - trai - 44);
    const s = ve("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Mất bản ghi làm tỉ lệ tìm đúng bài giảm mạnh nhất, còn 66,5 phần trăm" });
    LOI.forEach(([ten, v, bat], i) => {
      const y = i * cao + 6, w = X(v) - trai, g = ve("g", { tabindex: 0, role: "img", "aria-label": `${ten}: ${so(v, 1)}%, kiểm cơ bản ${bat ? "bắt được" : "bỏ sót"}` });
      g.append(ve("rect", { x: 0, y: i * cao, width: W, height: cao, fill: "transparent" }));
      g.append(ve("text", { x: trai - 10, y: y + 14, "text-anchor": "end" }, ten));
      g.append(ve("path", { d: `M${trai} ${y}h${w - 4}a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h${4 - w}z`, fill: bat ? SIM : VANG }));
      g.append(ve("text", { x: X(v) + 8, y: y + 14, style: "font-weight:600" }, so(v, 1)));
      const mo = (x, yy) => hienMach(x, yy, ten, [[bat ? BANG_LANG : NGHE, so(v, 1) + "%", "tìm đúng bài"], [null, bat ? "Bắt được" : "Bỏ sót", "ở bộ kiểm cơ bản"]]);
      g.addEventListener("pointermove", (e) => mo(e.clientX, e.clientY));
      g.addEventListener("pointerleave", anMach);
      g.addEventListener("focus", () => { const r = g.getBoundingClientRect(); mo(r.left + r.width / 2, r.top + 8); });
      g.addEventListener("blur", anMach);
      s.append(g);
    });
    return s;
  });
  chuGiai(hop, [[VANG, "Kiểm cơ bản bỏ sót"], [SIM, "Kiểm cơ bản bắt được"]]);
  bangSo(hop, ["Kiểu hỏng", "Tìm đúng bài", "Kiểm cơ bản"], LOI.map(([t, v, b]) => [t, so(v, 1) + "%", b ? "bắt được" : "bỏ sót"]));
})();

(() => { // ragaudit: results/audit.md, gộp hai nửa (sai số 11 câu, đảo nghĩa 15 câu)
  const hop = $("#ve-audit"), o = the("div", "o");
  for (const [ten, bat] of [["Đếm từ trùng nhau", 0], ["So độ giống về nghĩa", 0], ["Đối chiếu với tài liệu", 14]]) {
    const h = the("div", "hang"), l = the("div", "luoi");
    l.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 26; i++) l.append(the("i", i < bat ? "" : "lot"));
    const b = the("b", "", `Bắt được ${bat}/26`); b.style.fontWeight = 600;
    h.append(the("span", "", ten), b, l); o.append(h);
  }
  hop.append(o);
  const c = the("div", "chu-giai"), a = the("i"), z = the("i"), s1 = the("span"), s2 = the("span");
  a.style.background = SIM; z.style.boxShadow = "inset 0 0 0 2px " + VANG;
  s1.append(a, "Nhận ra câu sai"); s2.append(z, "Để lọt câu sai"); c.append(s1, s2); hop.append(c);
})();

/* ---------- Liên hệ ---------- */
(() => {
  const { email, github, linkedin, cv } = window.LIEN_HE || {}, ds = $("#lien-he");
  for (const [ten, url] of [[email, email && "mailto:" + email], ["GitHub", github], ["LinkedIn", linkedin], ["Tải CV", cv]]) {
    if (!url) continue;
    const li = the("li"), a = the("a", "", ten); a.href = url; li.append(a); ds.append(li);
  }
  ds.hidden = !ds.children.length;
})();
