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

/* ---------- Mô phỏng đầu trang ---------- */
const D = window.MO_PHONG;
const [THAN, HOA_CA, BANG_LANG, NGHE] = ["#24104A", "#D3C0F6", "#A77FEA", "#F0B23E"];
(() => {
  const canh = $("#canh"), g = canh.getContext("2d"), lech = $("#lech"), tuSua = $("#tu-sua"), dung = $("#dung");
  const it = matchMedia("(prefers-reduced-motion: reduce)");
  let chay = !it.matches, thay = true, t = 0, truoc = 0, rong = 0, cao = 0, doc = false, goc = 0;

  D.yaws.forEach((y) => $("#vach").append(the("span", "", so(y, y % 1 ? (y * 10 % 1 ? 2 : 1) : 0))));

  const kieu = () => (tuSua.getAttribute("aria-pressed") === "true" ? "self_calibrated" : "fusion");
  const saiSo = () => D.rmse[kieu()][+lech.value];
  const hai = () => saiSo() > D.rmse.lidar[0];

  function doi() {
    const i = +lech.value, y = D.yaws[i], s = saiSo(), l = D.rmse.lidar[0], ket = $("#ket");
    const goi = so(y, y % 1 ? (y * 10 % 1 ? 2 : 1) : 0) + "°";
    $("#lech-so").textContent = goi;
    lech.setAttribute("aria-valuetext", goi);
    ket.className = "ket" + (hai() ? " xau" : "");
    const b = the("b", "", `Sai số ${so(s)} m.`);
    const loi = kieu() === "self_calibrated"
      ? (y === 0 ? " Camera chuẩn, hệ thống tự xác nhận rồi dùng." : " Hệ thống tự nhận ra góc lệch và sửa lại.")
      : hai() ? ` Tệ hơn khi bỏ hẳn camera, chỉ dùng LiDAR (${so(l)} m).`
      : ` Ghép thêm camera đang có lợi, vì riêng LiDAR sai ${so(l)} m.`;
    ket.replaceChildren(b, loi);
    if (!chay) khung();
  }

  function co() {
    const r = canh.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2);
    rong = r.width; cao = r.height; doc = rong < 672;
    canh.width = rong * k; canh.height = cao * k;
    g.setTransform(k, 0, 0, k, 0, 0);
    khung();
  }

  // Mét sang điểm ảnh. Máy tính: xe chạy sang phải. Điện thoại: xe chạy lên trên.
  function thuoc() {
    const xa = 62, ngang = 27;
    const m = doc ? Math.min(cao / xa, rong / ngang) : Math.min(rong / xa, cao / ngang);
    return doc
      ? { m, p: (x, y) => [rong / 2 - y * m, cao - 3.2 * m - x * m] }
      : { m, p: (x, y) => [Math.max(3.2 * m, (rong - xa * m) / 2) + x * m, cao / 2 - y * m] };
  }
  function xe(p, m, x, y, to, vien) {
    const [a, b] = p(x, y), d = 4.4 * m, r = 1.8 * m, w = doc ? r : d, h = doc ? d : r;
    g.beginPath(); g.roundRect(a - w / 2, b - h / 2, w, h, Math.min(w, h) * .28);
    if (to) { g.fillStyle = to; g.fill(); }
    if (vien) { g.strokeStyle = vien; g.lineWidth = 1.75; g.stroke(); }
  }
  const noi = (a, b, f) => a.map(([id, x, y]) => {
    const n = b.find((q) => q[0] === id);
    return n ? [id, x + (n[1] - x) * f, y + (n[2] - y) * f] : [id, x, y];
  });

  function khung() {
    const { m, p } = thuoc(), n = D.truth.length, i = Math.floor(t) % n, j = Math.min(i + 1, n - 1), f = t % 1;
    const that = noi(D.truth[i], D.truth[j], f), tr = D.tracks[kieu()][+lech.value], doan = noi(tr[i], tr[j], f);
    const mau = hai() ? NGHE : BANG_LANG;
    g.clearRect(0, 0, rong, cao);

    g.strokeStyle = "#3B2070"; g.lineWidth = 1.5;
    for (let k = -4; k < 4; k++) {
      const y = (k + .5) * 3.5, [a, b] = p(-60, y), [c, d] = p(160, y);
      g.setLineDash(k === -4 || k === 3 ? [] : [14, 12]);
      g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
    }
    g.setLineDash([]);

    // Vùng nhìn thật của camera; lệch dương là quay sang trái
    const dich = D.yaws[+lech.value];
    goc += (dich - goc) * (chay ? .15 : 1);
    const nua = Math.atan(960 / 2000), q = goc * 8 * Math.PI / 180;
    g.beginPath(); g.moveTo(...p(1.5, 0));
    for (let k = -8; k <= 8; k++) { const a = q + nua * k / 8; g.lineTo(...p(1.5 + 160 * Math.cos(a), 160 * Math.sin(a))); }
    g.closePath(); g.fillStyle = hai() ? "rgba(240,178,62,.10)" : "rgba(167,127,234,.16)"; g.fill();

    for (const [, x, y] of doan) {
      let gan = null, kc = 4;
      for (const [, u, v] of that) { const e = Math.hypot(u - x, v - y); if (e < kc) { kc = e; gan = [u, v]; } }
      xe(p, m, x, y, mau);
      if (gan) {
        const [a, b] = p(...gan), [c, d] = p(gan[0] + (x - gan[0]) * 5, gan[1] + (y - gan[1]) * 5);
        g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.lineCap = "round";
        g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
      }
    }
    for (const [, x, y] of that) xe(p, m, x, y, null, "#fff");
    xe(p, m, 0, 0, "#fff");
  }

  function vong(luc) {
    if (!chay || !thay) return;
    if (luc - truoc >= 32) {
      t += Math.min(luc - truoc, 100) / 1000 / D.dt; truoc = luc;
      if (t >= D.truth.length - 1) t = 0;
      khung();
    }
    requestAnimationFrame(vong);
  }
  const tiep = () => { if (chay && thay) { truoc = performance.now(); requestAnimationFrame(vong); } };
  const nhan = () => { dung.textContent = chay ? "Tạm dừng" : "Chạy"; };

  lech.addEventListener("input", doi);
  tuSua.addEventListener("click", () => {
    const b = tuSua.getAttribute("aria-pressed") !== "true";
    tuSua.setAttribute("aria-pressed", b);
    tuSua.textContent = b ? "Tắt tự hiệu chỉnh" : "Bật tự hiệu chỉnh";
    doi();
  });
  dung.addEventListener("click", () => { chay = !chay; nhan(); tiep(); });
  new IntersectionObserver(([e]) => { const cu = thay; thay = e.isIntersecting; if (thay && !cu) tiep(); }).observe(canh);
  new ResizeObserver(co).observe(canh);
  nhan(); co(); doi(); tiep();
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

/* ---------- Sentinel: dòng thời gian đúng tỉ lệ (lượt demo1126) ---------- */
(() => {
  const SU_CO = [
    ["Dịch vụ phụ thuộc trả lỗi 503", "dịch vụ phụ thuộc trả về lỗi", 24, 98, .0112],
    ["Dịch vụ phụ thuộc trả lời chậm", "dịch vụ phụ thuộc phản hồi chậm", 24, 97, .0093],
    ["Dịch vụ phụ thuộc chết hẳn", "không kết nối được dịch vụ phụ thuộc", 23, 99, .0094],
    ["Dịch vụ thanh toán chết hẳn", "không kết nối được dịch vụ thanh toán", 23, 99, .0092],
    ["Dịch vụ thanh toán bị treo", "dịch vụ thanh toán bị treo", 28, 107, .0100],
    ["Dữ liệu trả về sai định dạng", "dịch vụ phụ thuộc trả dữ liệu hỏng", 25, 105, .0102],
    ["Lỗi lúc có lúc không", "dịch vụ phụ thuộc trả về lỗi", 36, 115, .0094],
    ["Dịch vụ thanh toán hết bộ nhớ", "dịch vụ thanh toán hết bộ nhớ", 25, 108, .0099],
    ["Hết kết nối tới cơ sở dữ liệu", "dịch vụ thanh toán cạn kết nối cơ sở dữ liệu", 32, 110, .0095],
    ["Bản triển khai mới bị lỗi", "bản triển khai lỗi ở cổng vào", 21, 97, .0096],
  ];
  const chon = $("#kich-ban"), hop = $("#duong");
  SU_CO.forEach(([ten], i) => chon.append(new Option(ten, i)));
  function dung() {
    const [, nn, bao, the_, usd] = SU_CO[+chon.value], W = Math.max(300, hop.clientWidth), hep = W < 560, H = 132, X = (s) => 8 + s / 120 * (W - 16), y = 62;
    const cho = hep ? { x: X(the_), "text-anchor": "end" } : { x: X(bao) + 40 };
    const s = ve("svg", { viewBox: `0 0 ${W} ${H}` });
    s.append(ve("rect", { x: X(0), y: y - 7, width: X(bao) - X(0) - 1, height: 14, rx: 4, fill: NGHE }));
    s.append(ve("rect", { x: X(bao) + 1, y: y - 7, width: X(the_) - X(bao) - 2, height: 14, rx: 4, fill: BANG_LANG }));
    for (const g of hep ? [0, 60, 120] : [0, 30, 60, 90, 120]) {
      s.append(ve("line", { x1: X(g), x2: X(g), y1: y + 16, y2: y + 22, stroke: HOA_CA }));
      s.append(ve("text", { x: X(g), y: y + 42, class: "nhat", "text-anchor": g ? (g === 120 ? "end" : "middle") : "start" }, g + " giây"));
    }
    s.append(ve("text", { x: X(0), y: y - 38 }, hep ? "Chưa ai biết" : "Lỗi xảy ra, chưa ai biết"));
    s.append(ve("text", { x: X(0), y: y - 18, class: "nhat" }, `${bao} giây`));
    s.append(ve("text", { ...cho, y: y - 38 }, hep ? "Agent điều tra" : "Báo động, agent vào điều tra"));
    s.append(ve("text", { ...cho, y: y - 18, class: "nhat" }, `${the_ - bao} giây`));
    s.append(ve("circle", { cx: X(the_), cy: y, r: 9, fill: "#fff" }));
    hop.replaceChildren(s);
    hop.setAttribute("aria-label", `Báo động sau ${bao} giây, tin nhắn tới người trực sau ${the_} giây`);
    $("#su-co-loi").textContent = `Sau ${the_} giây, người trực nhận tin nhắn trên Microsoft Teams: ${nn}. Đúng nguyên nhân. Cuộc điều tra tốn ${so(usd, 4)} USD.`;
  }
  chon.addEventListener("change", dung);
  new ResizeObserver(dung).observe(hop.parentElement);
  dung();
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
