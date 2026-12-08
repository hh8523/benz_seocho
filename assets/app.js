/* =========================================================
   메르세데스-벤츠 한성자동차 서초전시장 · 이종찬 부장
   설정은 아래 CONFIG만 바꾸면 됩니다.
   ========================================================= */
var CONFIG = {
  /* 카카오톡 오픈채팅 링크 — 받으시면 이 줄만 교체하세요.
     예: "https://open.kakao.com/o/xxxxxxxx"  (비워두면 문자로 안내됩니다) */
  kakaoOpenChatUrl: "",
  phone: "01039935585",
  phoneDash: "010-3993-5585",
  phoneE164: "+821039935585",
  naverBooking: "https://booking.naver.com/booking/13/bizes/1037074/items/5500441",
  staffPin: "5061",           // 직원 전용 화면 비밀번호 (4자리)
  dealer: {
    name: "이종찬", title: "부장", en: "Jong-Chan Lee",
    org: "메르세데스-벤츠 코리아 공식딜러 한성자동차(주)",
    showroom: "한성자동차 서초전시장 영업4팀",
    addr: "서울특별시 서초구 반포대로 52 (서초동)",
    tel: "02-550-5000", direct: "02-550-5061",
    email: "Jong-chan.lee@hansung.co.kr",
    web: "www.hansung.co.kr"
  }
};

/* ---------------- state ---------------- */
var MB = window.MB;
var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
var S = {
  name: "", phone: "", plate: "", car: "", year: "", km: "",
  model: "", modelId: "", trim: "", trimPrice: 0,
  pay: "", memo: "",
  tdModel: "", tdDate: "", tdTime: ""
};
var KEYS = ["name","phone","plate","car","year","km","model","modelId","trim","trimPrice","pay","memo","tdModel","tdDate","tdTime"];
var photos = [];

function load(){
  KEYS.forEach(function(k){
    try{ var v = localStorage.getItem("mb." + k); if(v !== null) S[k] = (k === "trimPrice") ? Number(v) || 0 : v; }catch(e){}
  });
}
function save(k){
  try{ localStorage.setItem("mb." + k, S[k] == null ? "" : S[k]); }catch(e){}
}

/* ---------------- helpers ---------------- */
function $(id){ return document.getElementById(id); }
function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function won(n){
  n = Number(n) || 0;
  if(!n) return "가격 문의";
  var eok = Math.floor(n / 100000000);
  var man = Math.round((n % 100000000) / 10000);
  if(eok && man) return eok + "억 " + man.toLocaleString("ko-KR") + "만원";
  if(eok) return eok + "억원";
  return man.toLocaleString("ko-KR") + "만원";
}
function modelById(id){
  for(var i = 0; i < MB.models.length; i++) if(MB.models[i].id === id) return MB.models[i];
  return null;
}
var toastT;
function toast(msg){
  var el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(function(){ el.classList.remove("show"); }, 2800);
}
function smsHref(body){
  var p = CONFIG.phone;
  return "sms:" + p + (isIOS ? "&body=" : "?body=") + encodeURIComponent(body || "");
}
function copyText(text, okMsg){
  function done(){ toast(okMsg || "복사했습니다. 붙여넣어 주세요."); }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done, function(){ legacyCopy(text, done); });
  } else legacyCopy(text, done);
}
function legacyCopy(text, done){
  var ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:-1000px;left:0;opacity:0";
  document.body.appendChild(ta);
  ta.select(); ta.setSelectionRange(0, text.length);
  try{ document.execCommand("copy"); done(); }catch(e){ toast("복사가 막혔습니다. 내용을 길게 눌러 선택해 주세요."); }
  document.body.removeChild(ta);
}

/* ---------------- router : 화면(페이지) 전환 ---------------- */
var ROUTES = {
  home:      {t:"홈",             nav:"home"},
  lineup:    {t:"공식 라인업",    nav:"lineup"},
  quote:     {t:"견적 · 금융",    nav:"quote"},
  tradein:   {t:"내 차 시세",     nav:"tradein"},
  testdrive: {t:"시승 신청",      nav:"testdrive"},
  note:      {t:"고객 상담노트",  nav:"note"},
  service:   {t:"서비스 · 점검",  nav:"service"},
  news:      {t:"소식 · 채널",    nav:"news"},
  showroom:  {t:"전시장 · e명함", nav:"showroom"}
};
var SITE_TITLE = "메르세데스-벤츠 서초전시장 | 이종찬 부장 · 한성자동차";
var curRoute = "home";

function routeOfHash(h){
  var k = String(h || "").replace(/^#\/?/, "");
  if(k === "top" || k === "") k = "home";
  return ROUTES[k] ? k : "home";
}
function scrollTop(){
  var de = document.documentElement;
  var prev = de.style.scrollBehavior;
  de.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  de.style.scrollBehavior = prev || "";
}
function applyRoute(){
  var r = routeOfHash(location.hash);
  curRoute = r;
  document.documentElement.setAttribute("data-route", r);
  var hdr = $("hdr");
  hdr.classList.toggle("sub", r !== "home");
  $("hdrTitle").textContent = ROUTES[r].t;
  document.title = (r === "home") ? SITE_TITLE : ROUTES[r].t + " | 이종찬 부장 · 메르세데스-벤츠 서초";
  Array.prototype.forEach.call(document.querySelectorAll(".bbar a"), function(a){
    a.classList.toggle("on", a.dataset.nav === ROUTES[r].nav);
  });
  $("menu").classList.remove("open");
  if(!document.querySelector(".sheet.open")) document.body.style.overflow = "";
  scrollTop();
  syncHeroHeader();
  syncHeroVideo(r);
  hcSync(r);
  renderNote();
}
function goRoute(r){
  if(routeOfHash(location.hash) === r && !!location.hash){ applyRoute(); return; }
  location.hash = "#" + r;
}
window.addEventListener("hashchange", applyRoute);

/* 같은 화면 링크를 다시 눌러도 메뉴가 닫히고 맨 위로 오도록 */
document.addEventListener("click", function(e){
  var a = e.target.closest('a[href^="#"]');
  if(!a) return;
  var href = a.getAttribute("href");
  if(!href || href.length < 2) return;
  if(href === location.hash){
    e.preventDefault();
    applyRoute();
  }
});

/* ---------------- header / menu ---------------- */
function syncHeroHeader(){
  var hdr = $("hdr");
  if(curRoute === "home" && window.scrollY <= 90) hdr.classList.add("on-hero");
  else hdr.classList.remove("on-hero");
}
(function(){
  window.addEventListener("scroll", syncHeroHeader, {passive:true});
  var menu = $("menu");
  $("btnMenu").addEventListener("click", function(){
    menu.classList.add("open");
    document.body.style.overflow = "hidden";
  });
  menu.addEventListener("click", function(e){
    if(e.target.closest("a")){ menu.classList.remove("open"); document.body.style.overflow = document.querySelector(".sheet.open") ? "hidden" : ""; }
  });
})();

/* ---------------- sheets ---------------- */
function openSheet(id){
  $(id).classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeSheet(id){
  $(id).classList.remove("open");
  document.body.style.overflow = "";
}
document.addEventListener("click", function(e){
  var t = e.target;
  if(t.closest("[data-close]")){
    var sheet = t.closest(".sheet");
    if(sheet){ sheet.classList.remove("open"); document.body.style.overflow = ""; }
  }
});
document.addEventListener("keydown", function(e){
  if(e.key === "Escape"){
    document.querySelectorAll(".sheet.open").forEach(function(s){ s.classList.remove("open"); });
    $("menu").classList.remove("open");
    document.body.style.overflow = "";
  }
});

/* ---------------- lineup ---------------- */
var curCat = "all";
function renderFilters(){
  $("filters").innerHTML = MB.cats.map(function(c){
    return '<button data-cat="' + c.k + '" aria-pressed="' + (c.k === curCat) + '">' + esc(c.n) + "</button>";
  }).join("");
}
function cardHTML(m){
  var hasImg = !!m.img;
  var price = m.min ? "<b>" + won(m.min) + "</b>부터" : "가격 · 트림 상담";
  return '<button class="card' + (hasImg ? "" : " noimg") + '" data-model="' + m.id + '">' +
    (hasImg
      ? '<img class="card-img" src="' + m.img + '" alt="' + esc(m.name) + '" loading="lazy"><span class="card-veil"></span>'
      : '<span class="mark">' + esc(m.en) + "</span>") +
    '<span class="card-body">' +
      '<span class="card-cat">' + esc(m.sub) + "</span>" +
      '<span class="card-name">' + esc(m.name) + "</span>" +
      '<span class="price">' + price + "</span>" +
    "</span></button>";
}
function renderGrid(){
  var list = MB.models.filter(function(m){
    if(curCat === "all") return true;
    if(curCat === "amg") return m.trims.some(function(t){ return t.b === "AMG"; });
    return m.cat === curCat;
  });
  $("grid").innerHTML = list.map(cardHTML).join("");
  $("lineupStat").innerHTML = MB.models.length + "개 라인업 · " + MB.trimCount + "개 트림<br>공식 가격표 " + MB.priceDate;
}
$("filters").addEventListener("click", function(e){
  var b = e.target.closest("button[data-cat]");
  if(!b) return;
  curCat = b.dataset.cat;
  Array.prototype.forEach.call($("filters").children, function(x){
    x.setAttribute("aria-pressed", x.dataset.cat === curCat);
  });
  renderGrid();
});

/* ---------------- model sheet ---------------- */
var curModel = null;
function openModel(id){
  var m = modelById(id);
  if(!m) return;
  curModel = m;
  $("shName").innerHTML = esc(m.name) + '<span>' + esc(m.en) + "</span>";
  $("shHero").innerHTML = m.img ? '<img src="' + m.img + '" alt="' + esc(m.name) + '">' : "";
  $("shSub").textContent = m.sub;
  $("shLine").textContent = m.line;
  var brands = {};
  m.trims.forEach(function(t){ brands[t.b] = (brands[t.b] || 0) + 1; });
  var chips = [];
  if(brands.BENZ) chips.push('<span class="mb">메르세데스-벤츠 ' + brands.BENZ + "트림</span>");
  if(brands.AMG) chips.push('<span class="amg">Mercedes-AMG ' + brands.AMG + "트림</span>");
  if(brands.Maybach) chips.push('<span class="amg">Mercedes-Maybach ' + brands.Maybach + "트림</span>");
  chips.push("<span>" + (m.min ? won(m.min) + " ~ " + won(m.max) : "가격은 상담 안내") + "</span>");
  $("shChips").innerHTML = chips.join("");

  $("shTrims").innerHTML = m.trims.length
    ? m.trims.map(function(t){
        var nm = t.t.replace(/^Mercedes-AMG /, "").replace(/^Mercedes-Maybach /, "");
        var tag = t.b === "AMG" ? '<span class="pill" style="border-color:rgba(216,192,138,.35);color:#D8C08A">AMG</span>'
                : t.b === "Maybach" ? '<span class="pill" style="border-color:rgba(216,192,138,.35);color:#D8C08A">Maybach</span>' : "";
        return '<div class="note-bd" style="padding:0"><div class="row"><dt style="display:flex;gap:6px;align-items:center">' + esc(nm) + tag +
          "</dt><dd>" + won(t.p) + "</dd></div></div>";
      }).join("")
    : '<p class="hint">공식 가격표에 트림이 아직 게재되지 않았습니다. 최신 트림과 가격은 상담으로 안내드립니다.</p>';

  $("shOfficial").href = m.url;
  $("shSms").href = smsHref("[" + m.name + "] 상담 문의드립니다. (" + CONFIG.dealer.name + " " + CONFIG.dealer.title + ")\n· 성함:\n· 연락처:\n· 관심 트림:");
  openSheet("sheet");
}
$("grid").addEventListener("click", function(e){
  var b = e.target.closest("[data-model]");
  if(b) openModel(b.dataset.model);
});
$("shAdd").addEventListener("click", function(){
  if(!curModel) return;
  S.model = curModel.name;
  S.modelId = curModel.id;
  S.trim = (curModel.trims[0] && curModel.trims[0].t) || "";
  S.trimPrice = (curModel.trims[0] && curModel.trims[0].p) || 0;
  save("model"); save("modelId"); save("trim"); save("trimPrice");
  closeSheet("sheet");
  renderNote();
  goRoute("note");
  toast(curModel.name + " 차종을 상담노트에 담았습니다.");
});

/* ---------------- price appendix ---------------- */
function renderAppendix(){
  $("appendix").innerHTML = MB.appendix.map(function(g, i){
    return '<details style="border-top:1px solid var(--line);padding:4px 0">' +
      '<summary style="list-style:none;display:flex;justify-content:space-between;align-items:center;padding:11px 2px;font-size:13px;font-weight:600;cursor:pointer">' +
        esc(g.n || g.g) + '<span style="font-size:11px;color:var(--muted-2);font-weight:400">' + g.trims.length + "트림 · " + won(g.trims[0].p) + "부터</span></summary>" +
      g.trims.map(function(t){
        var nm = t.t.replace(/^Mercedes-AMG /, "").replace(/^Mercedes-Maybach /, "");
        var pre = t.b === "AMG" ? "AMG " : (t.b === "Maybach" ? "Maybach " : "");
        return '<div class="note-bd" style="padding:0"><div class="row"><dt>' + esc(pre + nm) + "</dt><dd>" + won(t.p) + "</dd></div></div>";
      }).join("") +
    "</details>";
  }).join("");
}

/* ---------------- quote / pay ---------------- */
$("payGrid").addEventListener("click", function(e){
  var b = e.target.closest("button[data-pay]");
  if(!b) return;
  S.pay = b.dataset.pay === S.pay ? "" : b.dataset.pay;
  save("pay");
  Array.prototype.forEach.call($("payGrid").children, function(x){
    x.setAttribute("aria-pressed", x.dataset.pay === S.pay);
  });
  renderNote();
});

/* ---------------- trade-in photos ---------------- */
function renderShots(){
  var labels = ["등록증", "실외 앞", "실외 뒤", "측면", "실내", "계기판"];
  $("shots").innerHTML = labels.map(function(l, i){
    var f = photos[i];
    if(f) return '<div class="shot on" data-slot="' + i + '"><img src="' + f.url + '" alt="' + l + '"></div>';
    return '<button class="shot" data-slot="' + i + '" type="button"><span>' + l + "</span></button>";
  }).join("") + '<input type="file" id="photoInput" accept="image/*" multiple hidden>';
  $("photoInput").addEventListener("change", function(e){
    var files = Array.prototype.slice.call(e.target.files || []);
    files.forEach(function(file){
      if(photos.length >= 6) return;
      photos.push({file: file, url: URL.createObjectURL(file)});
    });
    renderShots();
    renderNote();
    if(files.length) toast("사진 " + photos.length + "장이 담겼습니다.");
  });
}
$("shots").addEventListener("click", function(e){
  var slot = e.target.closest("[data-slot]");
  if(!slot) return;
  var idx = Number(slot.dataset.slot);
  if(photos[idx]){
    photos.splice(idx, 1);
    renderShots(); renderNote();
  } else {
    $("photoInput").click();
  }
});
$("btnSharePhotos").addEventListener("click", function(){
  var body = tradeSummary() + "\n\n사진은 이어서 첨부해 주세요.";
  if(photos.length && navigator.canShare && navigator.canShare({files: photos.map(function(p){ return p.file; })})){
    navigator.share({files: photos.map(function(p){ return p.file; }), text: body})
      .catch(function(){ copyText(body, "요약을 복사했습니다. 사진은 직접 첨부해 주세요."); });
  } else {
    copyText(body, photos.length ? "요약을 복사했습니다. 사진은 직접 첨부해 주세요." : "요약을 복사했습니다.");
  }
});

/* ---------------- trade-in sms ---------------- */
$("btnSmsTrade").addEventListener("click", function(e){
  e.preventDefault();
  location.href = smsHref(tradeSummary());
});

/* ---------------- test drive ---------------- */
function renderTdModels(){
  $("fTdModel").innerHTML = '<option value="">선택</option>' + MB.models.map(function(m){
    return '<option value="' + esc(m.name) + '"' + (S.tdModel === m.name ? " selected" : "") + ">" + esc(m.name) + "</option>";
  }).join("");
}

/* ---------------- note ---------------- */
function noteFields(){
  return [
    {k:"model", label:"관심 차종"},
    {k:"pay", label:"결제 방식"},
    {k:"name", label:"고객 성함"},
    {k:"phone", label:"연락처"},
    {k:"car", label:"보유 차량"},
    {k:"tdDate", label:"시승 희망일"},
    {k:"tdTime", label:"시승 희망 시간"},
    {k:"memo", label:"메모"},
    {k:"photos", label:"차량 사진"}
  ];
}
function valueOf(k){
  if(k === "photos") return photos.length ? photos.length + "장" : "";
  if(k === "car") return [S.plate, S.car, S.year ? S.year + "년식" : "", S.km ? S.km + "km" : ""].filter(Boolean).join(" · ");
  return S[k] || "";
}
function filledCount(){
  return noteFields().filter(function(f){ return valueOf(f.k); }).length;
}
function renderNote(){
  var rows = noteFields().map(function(f){
    var v = valueOf(f.k);
    return '<div class="row"><dt>' + f.label + "</dt><dd" + (v ? "" : ' class="empty"') + ">" + (v ? esc(v) : "미입력") + "</dd></div>";
  }).join("");
  $("noteBody").innerHTML = rows;
  var n = filledCount();
  $("noteCount").textContent = n + " / 9";
  $("noteBar").style.width = (n / 9 * 100) + "%";
  $("bbarDot").textContent = String(n);
  $("bbarDot").classList.toggle("on", n > 0);
  if($("hubNoteBadge")) $("hubNoteBadge").textContent = n + " / 9";
  if($("hubNoteBadge2")) $("hubNoteBadge2").textContent = n + " / 9";
}
function noteSummary(){
  var L = [];
  L.push("[메르세데스-벤츠 서초 · 상담 신청]");
  L.push("· 성함: " + (S.name || "-"));
  L.push("· 연락처: " + (S.phone || "-"));
  L.push("· 관심 차종: " + (S.model ? S.model + (S.trim ? " / " + S.trim : "") : "-"));
  L.push("· 결제 방식: " + (S.pay || "-"));
  var car = [S.plate, S.car, S.year ? S.year + "년식" : "", S.km ? S.km + "km" : ""].filter(Boolean).join(" · ");
  if(car) L.push("· 보유 차량: " + car);
  if(S.tdDate || S.tdTime) L.push("· 시승 희망: " + [S.tdDate, S.tdTime].filter(Boolean).join(" "));
  if(photos.length) L.push("· 차량 사진: " + photos.length + "장 (이어서 첨부)");
  if(S.memo) L.push("· 메모: " + S.memo);
  L.push("");
  L.push("보낸 곳: 한성자동차 서초전시장 " + CONFIG.dealer.name + " " + CONFIG.dealer.title + " " + CONFIG.phoneDash);
  return L.join("\n");
}
function tradeSummary(){
  var car = [S.plate, S.car, S.year ? S.year + "년식" : "", S.km ? S.km + "km" : ""].filter(Boolean).join(" · ");
  return "[내 차 시세 문의]\n· 보유 차량: " + (car || "-") + "\n· 관심 차종: " + (S.model || "-") +
    "\n· 성함: " + (S.name || "-") + "\n· 연락처: " + (S.phone || "-") +
    "\n보낸 곳: 한성자동차 서초전시장 " + CONFIG.dealer.name + " " + CONFIG.dealer.title;
}
function tdSummary(){
  return "[시승 신청]\n· 차종: " + (S.tdModel || "-") + "\n· 희망 일시: " + ([S.tdDate, S.tdTime].filter(Boolean).join(" ") || "-") +
    "\n· 성함: " + (S.name || "-") + "\n· 연락처: " + (S.phone || "-") +
    "\n· 장소: 한성자동차 서초전시장 (서울 서초구 반포대로 52)" +
    "\n보낸 곳: " + CONFIG.dealer.name + " " + CONFIG.dealer.title;
}

/* 저장 + 전송 기록 */
function pushNote(text, kind){
  try{
    var arr = JSON.parse(localStorage.getItem("mb.notes") || "[]");
    arr.unshift({ts: Date.now(), kind: kind || "note", text: text});
    localStorage.setItem("mb.notes", JSON.stringify(arr.slice(0, 40)));
  }catch(e){}
}

/* ---------------- bind inputs ---------------- */
function bindInput(id, key, after){
  var el = $(id);
  if(!el) return;
  if(el.value === "" && S[key]) el.value = S[key];
  el.addEventListener("input", function(){
    S[key] = el.value;
    save(key);
    if(after) after();
    renderNote();
  });
}
bindInput("fNameB", "name");
bindInput("fPhoneB", "phone");
bindInput("fMemo", "memo");
bindInput("fNameA", "name");
bindInput("fPhoneA", "phone");
bindInput("fPlate", "plate");
bindInput("fCar", "car");
bindInput("fYear", "year");
bindInput("fKm", "km");
bindInput("fTdDate", "tdDate");
$("fTdModel").addEventListener("change", function(){ S.tdModel = this.value; save("tdModel"); renderNote(); });
$("fTdTime").addEventListener("change", function(){ S.tdTime = this.value; save("tdTime"); renderNote(); });

/* 시승 신청서 */
$("btnTestDrive").addEventListener("click", function(){
  if(!S.tdModel && S.model){ S.tdModel = S.model; save("tdModel"); renderTdModels(); }
  if(!S.tdModel || !S.tdDate || !S.tdTime){
    toast("차종 · 날짜 · 시간을 먼저 선택해 주세요.");
    return;
  }
  var rows = [
    ["차종", S.tdModel], ["희망 일시", S.tdDate + " " + S.tdTime],
    ["성함", S.name || "-"], ["연락처", S.phone || "-"],
    ["장소", "서초전시장 · 반포대로 52"]
  ];
  $("tdcRows").innerHTML = rows.map(function(r){
    return "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>";
  }).join("");
  $("tdCard").hidden = false;
  $("btnTdSms").onclick = function(){
    pushNote(tdSummary(), "testdrive");
    location.href = smsHref(tdSummary());
  };
  $("btnTdCopy").onclick = function(){ copyText(tdSummary(), "시승 신청 내용을 복사했습니다."); };
  $("tdCard").scrollIntoView({behavior:"smooth", block:"center"});
});

/* 상담노트 전송 */
$("btnStepNote").addEventListener("click", gotoNote);
$("btnStepNote2").addEventListener("click", gotoNote);
function gotoNote(){
  renderNote();
  goRoute("note");
  toast("작성한 내용을 상담노트에 담았습니다.");
}
$("btnSendNote").addEventListener("click", function(){
  var text = noteSummary();
  pushNote(text, "note");
  location.href = smsHref(text);
});
$("btnCopyNote").addEventListener("click", function(){
  copyText(noteSummary(), "상담 요약을 복사했습니다.");
});
$("btnKakaoNote").addEventListener("click", function(){
  copyText(noteSummary(), "요약을 복사했습니다.");
  if(CONFIG.kakaoOpenChatUrl){
    window.open(CONFIG.kakaoOpenChatUrl, "_blank", "noopener");
    toast("카톡이 열리면 복사한 내용을 붙여넣어 주세요.");
  } else {
    toast("오픈채팅 링크 준비 중입니다. 복사한 내용을 문자로 보내주세요.");
  }
});
$("btnReset").addEventListener("click", function(){
  KEYS.forEach(function(k){ S[k] = (k === "trimPrice") ? 0 : ""; try{ localStorage.removeItem("mb." + k); }catch(e){} });
  photos = [];
  ["fNameB","fPhoneB","fMemo","fNameA","fPhoneA","fPlate","fCar","fYear","fKm","fTdDate"].forEach(function(id){ if($(id)) $(id).value = ""; });
  $("fTdModel").value = ""; $("fTdTime").value = "";
  Array.prototype.forEach.call($("payGrid").children, function(x){ x.setAttribute("aria-pressed", false); });
  renderShots(); renderNote();
  toast("새 상담노트를 시작합니다.");
});

/* 문자 링크 (data-sms) */
document.addEventListener("click", function(e){
  var a = e.target.closest("a[data-sms]");
  if(!a) return;
  e.preventDefault();
  location.href = smsHref(a.dataset.sms);
});

/* ---------------- service centers ---------------- */
var svcRegion = "all", svcQuery = "";
function renderCenters(){
  var list = MB.centers.filter(function(c){
    var okR = svcRegion === "all" || c.region === svcRegion;
    var q = svcQuery.trim();
    var okQ = !q || (c.name + " " + c.addr).indexOf(q) >= 0;
    return okR && okQ;
  });
  $("svcList").innerHTML = list.length ? list.map(function(c){
    return '<div class="center">' +
      '<div class="top"><h4>' + esc(c.name) + '</h4><span class="region">' + esc(c.region) + "</span></div>" +
      '<p class="addr">' + esc(c.addr) + "</p>" +
      '<p class="meta">' + esc(c.tel) + " · " + esc(c.hours) + "</p>" +
      '<div class="acts">' +
        '<a class="btn btn-light" href="tel:' + c.tel.replace(/-/g, "") + '">전화 예약</a>' +
        '<a class="btn btn-line" href="https://www.mercedes-benz.co.kr/passengercars/services/online-appointment-booking.html" target="_blank" rel="noopener">온라인 예약</a>' +
        '<a class="btn btn-line" href="' + smsHref("[서비스 점검 문의] " + c.name + "\n· 차량번호: \n· 성함: ") + '">담당자 문자</a>' +
      "</div></div>";
  }).join("") : '<p class="hint" style="padding:10px 2px">검색 결과가 없습니다. 지역을 바꾸거나 센터 이름을 다시 확인해 주세요.</p>';
}
$("svcFilters").addEventListener("click", function(e){
  var b = e.target.closest("button[data-region]");
  if(!b) return;
  svcRegion = b.dataset.region;
  Array.prototype.forEach.call($("svcFilters").children, function(x){
    x.setAttribute("aria-pressed", x.dataset.region === svcRegion);
  });
  renderCenters();
});
$("svcSearch").addEventListener("input", function(){ svcQuery = this.value; renderCenters(); });

/* ---------------- vCard / contact ---------------- */
$("btnVcard").addEventListener("click", function(){
  var d = CONFIG.dealer;
  var v = "BEGIN:VCARD\r\nVERSION:3.0\r\n" +
    "N:" + d.name + ";" + d.en + ";;;\r\n" +
    "FN:" + d.en + " (" + d.name + " " + d.title + ")\r\n" +
    "ORG:" + d.org + "; " + d.showroom + "\r\n" +
    "TITLE:세일즈 컨설턴트\r\n" +
    "TEL;TYPE=CELL:" + CONFIG.phoneDash + "\r\n" +
    "TEL;TYPE=WORK,VOICE:" + d.direct + "\r\n" +
    "TEL;TYPE=WORK,VOICE:" + d.tel + "\r\n" +
    "EMAIL;TYPE=WORK:" + d.email + "\r\n" +
    "ADR;TYPE=WORK:;;" + d.addr + ";서초구;서울특별시;06652;대한민국\r\n" +
    "URL:https://" + d.web + "\r\n" +
    "END:VCARD\r\n";
  var blob = new Blob([v], {type:"text/vcard;charset=utf-8"});
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "이종찬_부장_한성자동차_서초.vcf";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  toast("연락처 파일(.vcf)을 내려받았습니다. 열어서 저장해 주세요.");
});
$("btnCopyContact").addEventListener("click", function(){
  copyText("이종찬 부장 · 한성자동차 서초전시장 영업4팀\nM " + CONFIG.phoneDash + "\nD 02-550-5061 · T 02-550-5000\n" +
    "서울 서초구 반포대로 52 (서초동)\n" + CONFIG.dealer.email, "연락처를 복사했습니다.");
});

/* ---------------- staff ---------------- */
function openAdmin(title){
  $("adminTitle").innerHTML = title + " <span>직원 전용</span>";
  $("adminBody").hidden = true;
  $("adminPin").value = "";
  openSheet("adminSheet");
}
$("btnAdminOpen").addEventListener("click", function(e){ e.preventDefault(); openAdmin("상담노트 관리"); });
$("btnHubOpen").addEventListener("click", function(e){ e.preventDefault(); openAdmin("업무 허브"); });
$("btnHubOpen2").addEventListener("click", function(e){ e.preventDefault(); openAdmin("업무 허브"); });
$("adminLoad").addEventListener("click", function(){
  if($("adminPin").value.trim() !== String(CONFIG.staffPin)){
    toast("비밀번호가 맞지 않습니다.");
    return;
  }
  var arr = [];
  try{ arr = JSON.parse(localStorage.getItem("mb.notes") || "[]"); }catch(e){}
  $("adminList").innerHTML = arr.length ? arr.map(function(n, i){
    var d = new Date(n.ts);
    var label = n.kind === "testdrive" ? "시승 신청" : "상담노트";
    return '<div class="staffitem"><button class="x" data-del="' + i + '" aria-label="삭제">삭제</button>' +
      "<b>" + label + "</b> · " + d.toLocaleString("ko-KR") +
      '<div class="m" style="white-space:pre-wrap">' + esc(n.text).slice(0, 400) + "</div>" +
      '<div style="margin-top:8px;display:flex;gap:6px"><button class="btn btn-line sm" data-copy="' + i + '">복사</button></div></div>';
  }).join("") : '<p class="hint">이 브라우저에 저장된 상담노트가 없습니다.</p>';
  $("adminBody").hidden = false;
});
$("adminList").addEventListener("click", function(e){
  var arr = [];
  try{ arr = JSON.parse(localStorage.getItem("mb.notes") || "[]"); }catch(e2){}
  var c = e.target.closest("[data-copy]");
  if(c){ copyText(arr[Number(c.dataset.copy)].text, "복사했습니다."); return; }
  var d = e.target.closest("[data-del]");
  if(d){
    arr.splice(Number(d.dataset.del), 1);
    try{ localStorage.setItem("mb.notes", JSON.stringify(arr)); }catch(e3){}
    $("adminLoad").click();
  }
});

/* ---------------- 이달의 HOT CAR (7초 자동 슬라이드) ---------------- */
var HOTCAR = {
  e200: {model:"E 200 EX", modelId:"e", trim:"E 200 EXCLUSIVE", price:63550000,
    memo:"12월 HOT CAR 조건 · 차량가 77,500,000원 / 12월 특별 할인 13,959,000원(18%)부터 / 최종차량가 63,550,000원 / 무이자 금융프로모션"},
  e300: {model:"E 300 4MATIC EX", modelId:"e", trim:"E 300 4MATIC EXCLUSIVE", price:81528000,
    memo:"12월 HOT CAR 조건 · 차량가 94,800,000원 / 12월 특별 할인 13,272,000원(14%)부터 / 최종차량가 81,528,000원 / 무이자 금융프로모션"},
  sclass: {model:"S-Class", modelId:"s", trim:"S 450 4MATIC Long Exclusive", price:175400000,
    memo:"12월 HOT CAR 조건 · 현재 타시는 S클래스 보유 중 · The New S클래스 구매 시 특별 재구매 6% / Trade-in 3% / 법인 재구매 시 2% → 최대 11% 할인 (S450 EX 175,400,000원 기준 할인액 최대 19,294,000원)"}
};
var HC_MS = 7000, hcIdx = 0, hcTimer = null, hcPaused = false, hcOver = false;
var hcReduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

function hcBar(run){
  var bar = $("hcBar");
  if(!bar) return;
  bar.style.animation = "none";
  void bar.offsetWidth;
  if(run){ bar.style.animation = "hcbar " + HC_MS + "ms linear forwards"; bar.style.animationPlayState = "running"; }
}
function hcStop(){
  clearTimeout(hcTimer); hcTimer = null;
  var bar = $("hcBar");
  if(bar && bar.style.animation && bar.style.animation !== "none") bar.style.animationPlayState = "paused";
}
function hcStart(){
  clearTimeout(hcTimer); hcTimer = null;
  var bar = $("hcBar");
  if(!bar) return;
  if(hcReduced || hcPaused || hcOver || curRoute !== "home" || document.hidden) return;
  hcBar(true);
  hcTimer = setTimeout(function(){ hcGo(hcIdx + 1); }, HC_MS);
}
function hcGo(i){
  var track = $("hcTrack");
  if(!track) return;
  var n = track.children.length;
  if(!n) return;
  hcIdx = ((i % n) + n) % n;
  track.style.transform = "translateX(-" + (hcIdx * 100) + "%)";
  $("hcIdx").textContent = String(hcIdx + 1);
  Array.prototype.forEach.call(track.children, function(s, k){
    var on = k === hcIdx;
    s.setAttribute("aria-hidden", on ? "false" : "true");
    try{ s.inert = !on; }catch(e){}
  });
  Array.prototype.forEach.call($("hcDots").children, function(b, k){
    b.setAttribute("aria-current", k === hcIdx ? "true" : "false");
  });
  hcStart();
}
function hcSync(route){
  if(!$("hcTrack")) return;
  if(route === "home") hcStart(); else hcStop();
}
function hcBook(key){
  var d = HOTCAR[key];
  if(!d) return;
  S.model = d.model; S.modelId = d.modelId; S.trim = d.trim; S.trimPrice = d.price;
  var lines = String(S.memo || "").split("\n").filter(function(l){ return l.trim(); });
  var at = -1;
  for(var i = 0; i < lines.length; i++) if(lines[i].indexOf("HOT CAR") >= 0){ at = i; break; }
  if(at >= 0) lines[at] = d.memo; else lines.push(d.memo);
  S.memo = lines.join("\n");
  ["model", "modelId", "trim", "trimPrice", "memo"].forEach(function(k){ save(k); });
  renderNote();
  goRoute("note");
  toast(d.model + " 12월 조건을 상담노트에 담았습니다.");
}
(function hotcarInit(){
  var root = $("hotcar"), view = $("hcView");
  if(!root || !view) return;
  $("hcPrev").addEventListener("click", function(){ hcGo(hcIdx - 1); });
  $("hcNext").addEventListener("click", function(){ hcGo(hcIdx + 1); });
  $("hcDots").addEventListener("click", function(e){
    var b = e.target.closest("button");
    if(!b) return;
    var k = Array.prototype.indexOf.call($("hcDots").children, b);
    if(k >= 0) hcGo(k);
  });
  view.addEventListener("keydown", function(e){
    if(e.key === "ArrowLeft"){ e.preventDefault(); hcGo(hcIdx - 1); }
    else if(e.key === "ArrowRight"){ e.preventDefault(); hcGo(hcIdx + 1); }
  });
  root.addEventListener("pointerenter", function(e){ if(e.pointerType === "mouse"){ hcOver = true; hcStop(); } });
  root.addEventListener("pointerleave", function(e){ if(e.pointerType === "mouse"){ hcOver = false; hcStart(); } });
  root.addEventListener("focusin", function(){ hcStop(); });
  root.addEventListener("focusout", function(e){ if(!root.contains(e.relatedTarget) && !hcOver) hcStart(); });
  var sx = null, sy = null;
  view.addEventListener("pointerdown", function(e){
    if(e.pointerType === "mouse") return;
    sx = e.clientX; sy = e.clientY; hcPaused = true; hcStop();
  });
  view.addEventListener("pointerup", function(e){
    if(sx === null) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null; sy = null; hcPaused = false;
    if(Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) hcGo(hcIdx + (dx < 0 ? 1 : -1));
    else hcStart();
  });
  view.addEventListener("pointercancel", function(){ sx = null; sy = null; hcPaused = false; hcStart(); });
  document.addEventListener("visibilitychange", function(){ if(document.hidden) hcStop(); else hcStart(); });
  root.addEventListener("click", function(e){
    var b = e.target.closest("[data-hotcar]");
    if(b) hcBook(b.dataset.hotcar);
  });
  hcGo(0);
})();

/* ---------------- hero video (메르세데스-벤츠 «140 YEARS, 140 PLACES in Seoul» 유튜브 배경 영상) ---------------- */
var HERO_YT_ID = "lItXU2tpGmU";      /* Mercedes-Benz Korea 공식 채널 「140 YEARS, 140 PLACES in Seoul」 */
var heroYtPlayer = null, heroYtReady = false, heroYtPlaying = false;
var heroYtAuto = true;                /* 자동재생을 시도할지(동작 줄이기·데이터 절약이면 false) */
var heroYtWatchdog = null;

function heroShowPlay(show){
  var b = $("heroPlay"), hero = $("top");
  if(!b) return;
  if(show && curRoute === "home"){
    b.removeAttribute("hidden");
    if(hero) hero.classList.add("on-idle");   /* 자동재생이 막혀 있으면 포스터 정지 화면 + 재생 버튼 */
  } else {
    b.setAttribute("hidden", "");
    if(hero) hero.classList.remove("on-idle");
  }
}

/* 16:9 유튜브 프레임을 히어로 영역에 꽉 차게(cover) 키운다. 프레임 위아래는 잘려 나가므로
   유튜브 플레이어의 제목·구독·하단 UI는 화면에 보이지 않는다. */
function heroSizeYt(){
  var hero = $("top"), box = $("heroYt");
  if(!hero || !box) return;
  var w = hero.clientWidth || 0, h = hero.clientHeight || 0;
  if(!w || !h) return;
  var vw = w, vh = Math.round(w * 9 / 16);
  if(vh < h){ vh = h; vw = Math.round(h * 16 / 9); }
  box.style.width = vw + "px";
  box.style.height = vh + "px";
}

function heroYtLoadApi(fn){
  if(window.YT && window.YT.Player){ fn(); return; }
  window.__heroYtQueue = window.__heroYtQueue || [];
  window.__heroYtQueue.push(fn);
  if(window.__heroYtLoading) return;
  window.__heroYtLoading = true;
  var s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  s.async = true;
  document.head.appendChild(s);
}
window.onYouTubeIframeAPIReady = function(){
  var q = window.__heroYtQueue || [];
  window.__heroYtQueue = [];
  for(var i = 0; i < q.length; i++){ try{ q[i](); }catch(e){} }
};

function heroYtCreate(){
  if(heroYtPlayer) return;
  var hero = $("top"), holder = $("heroYtFrame");
  if(!hero || !holder || !(window.YT && window.YT.Player)) return;
  heroSizeYt();
  heroYtPlayer = new YT.Player("heroYtFrame", {
    videoId: HERO_YT_ID,
    host: "https://www.youtube-nocookie.com",
    playerVars: {
      autoplay: 1, mute: 1, loop: 1, playlist: HERO_YT_ID,
      controls: 0, rel: 0, playsinline: 1, modestbranding: 1,
      iv_load_policy: 3, disablekb: 1, fs: 0, cc_load_policy: 0,
      vq: "hd1080", origin: location.origin
    },
    events: {
      onReady: function(e){
        heroYtReady = true;
        heroSizeYt();
        try{ e.target.mute(); }catch(_){}
        try{ e.target.setPlaybackQuality("hd1080"); }catch(_){}
        if(curRoute === "home") heroYtPlay();
        clearTimeout(heroYtWatchdog);
        heroYtWatchdog = setTimeout(function(){ if(!heroYtPlaying) heroShowPlay(true); }, 6000);
      },
      onStateChange: function(e){
        if(e.data === 1){                       /* 재생 중 → 영상 레이어로 크로스페이드 */
          heroYtPlaying = true;
          clearTimeout(heroYtWatchdog);
          hero.classList.add("on-video");
          heroShowPlay(false);
          try{ e.target.setPlaybackQuality("hd1080"); }catch(_){}
        } else if(e.data === 0){                /* 끝나면 처음으로(loop 파라미터 보강) */
          try{ e.target.seekTo(0); e.target.playVideo(); }catch(_){}
        }
      },
      onError: function(){                      /* 임베드 차단·네트워크 오류 → 포스터 유지 */
        heroYtPlaying = false;
        hero.classList.remove("on-video");
        heroShowPlay(true);
      }
    }
  });
}

function heroYtPlay(){
  if(!heroYtReady || !heroYtPlayer || !heroYtPlayer.playVideo) return;
  try{ heroYtPlayer.mute(); }catch(_){}
  try{ heroYtPlayer.playVideo(); }catch(_){}
}
function heroYtPause(){
  if(!heroYtReady || !heroYtPlayer || !heroYtPlayer.pauseVideo) return;
  try{ heroYtPlayer.pauseVideo(); }catch(_){}
}
function heroStart(){
  heroYtLoadApi(heroYtCreate);
}
function syncHeroVideo(route){
  /* 홈 화면일 때만 플레이어를 만들고 재생한다(다른 화면에서 데이터를 낭비하지 않도록) */
  if(route === "home"){ if(heroYtAuto){ heroStart(); heroYtPlay(); } }
  else { heroYtPause(); heroShowPlay(false); }
}

(function(){
  var hero = $("top");
  if(!hero) return;
  var btn = $("heroPlay");
  if(btn) btn.addEventListener("click", function(){
    heroYtAuto = true;
    heroShowPlay(false);
    heroStart();
    heroYtPlay();
  });
  /* 아이폰 '동작 줄이기'·데이터 절약 모드에서는 유튜브를 불러오지 않고 포스터 + 재생 버튼만 */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var conn = navigator.connection || navigator.mozConnection || {};
  var slow = conn.saveData === true || /(^|-)2g$/.test(conn.effectiveType || "");
  if(reduce || slow){ heroYtAuto = false; heroShowPlay(true); return; }

  window.addEventListener("resize", heroSizeYt, { passive: true });
  window.addEventListener("orientationchange", function(){ setTimeout(heroSizeYt, 260); });
  document.addEventListener("visibilitychange", function(){ if(!document.hidden && curRoute === "home") heroYtPlay(); });
  /* iOS 저전력 모드·카톡/네이버 인앱 브라우저는 자동재생을 막는다 → 첫 터치·스크롤에서 한 번 더 시도 */
  document.addEventListener("touchstart", function(){ if(curRoute === "home") heroYtPlay(); }, { passive: true, once: true });
  document.addEventListener("scroll", function(){ if(curRoute === "home") heroYtPlay(); }, { passive: true, once: true });
  /* 홈으로 시작한 경우에만 플레이어를 만든다(다른 화면에서 데이터를 쓰지 않도록) */
  syncHeroVideo(routeOfHash(location.hash));
  /* 유튜브 API가 8초 안에 준비되지 않으면 포스터 정지 화면 + 재생 버튼 */
  setTimeout(function(){ if(!heroYtPlaying) heroShowPlay(true); }, 8000);
})();

/* ---------------- boot ---------------- */
load();
renderFilters();
renderGrid();
renderAppendix();
renderTdModels();
renderShots();
renderNote();
renderCenters();
$("priceDate").textContent = MB.priceDate;
Array.prototype.forEach.call($("payGrid").children, function(x){
  x.setAttribute("aria-pressed", x.dataset.pay === S.pay);
});
if(S.tdModel) $("fTdModel").value = S.tdModel;
if(S.tdTime) $("fTdTime").value = S.tdTime;
applyRoute();
