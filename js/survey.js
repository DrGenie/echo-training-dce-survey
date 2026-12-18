/* Survey engine: renders PAGES (questions.js), runs the choice questions (design.js, config.js),
   checks answers and keeps progress in the browser. No data leaves the device. */

(function () {
  "use strict";

  var STORE = "dce_survey_state_v1";
  var DONE = "dce_survey_completed_v1";
  var params = new URLSearchParams(location.search);
  var S0 = window.STUDY;
  var TEAM = !!S0.teamReview || params.has("preview");   // team review version
  var PREVIEW = TEAM;
  var CKEY = "dce_team_comments_v1";
  var A = window.ATTRIBUTES, S = window.STUDY;

  var app = document.getElementById("app");
  var state = load() || fresh();
  var pageStart = Date.now();

  /* ---------- state ---------- */
  function fresh() {
    var blocks = [1, 2];
    var forced = parseInt(params.get("block"), 10);
    var block = blocks.indexOf(forced) >= 0 ? forced : blocks[Math.floor(Math.random() * blocks.length)];
    var ids = window.DCE_DESIGN.tasks.filter(function (t) { return t.block === block; }).map(function (t) { return t.id; });
    return {
      respondentId: "R" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(),
      startedAt: new Date().toISOString(),
      source: params.get("src") || "",
      device: /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : (/iPad|Tablet/i.test(navigator.userAgent) ? "tablet" : "desktop"),
      block: block,
      order: shuffle(ids),
      page: 0,
      taskIndex: 0,
      answers: {},
      other: {},
      tasks: [],
      practice: {},
      guideOpens: 0,
      pageSecs: {},
      exit: null
    };
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; } }
  function restart() { try { localStorage.removeItem(STORE); } catch (e) {} state = fresh(); save(); go(0); }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function val(x) { return typeof x === "function" ? x(state) : x; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function label(o) { return typeof o === "string" ? o : o.label; }
  function money(t) {
    var m = window.MONEY[state.answers.S1] || window.MONEY.Ethiopia;
    return t.replace("{pay}", m.pay).replace("{low}", m.low).replace("{high}", m.high);
  }
  function levelText(k, code) { return money(A[k].levels[code]); }
  // picture for a feature level, from the shared icon set; empty if the icon file is missing
  function levelIcon(k, code, size) {
    try { return window.LEVEL_ICONS ? window.LEVEL_ICONS.svg(A[k].icon, code, size || 40) || "" : ""; } catch (e) { return ""; }
  }
  function level(k, code) {
    var ic = levelIcon(k, code);
    return '<span class="lv">' + (ic ? '<span class="ic" aria-hidden="true">' + ic + "</span>" : "") + "<span>" + esc(levelText(k, code)) + "</span></span>";
  }

  /* ---------- navigation ---------- */
  function go(i) {
    var key = window.PAGES[state.page] && window.PAGES[state.page].id;
    if (key) state.pageSecs[key] = (state.pageSecs[key] || 0) + Math.round((Date.now() - pageStart) / 1000);
    state.page = i;
    save();
    pageStart = Date.now();
    render();
    window.scrollTo(0, 0);
  }
  function next() {
    var i = state.page + 1;
    while (i < window.PAGES.length && !pageVisible(window.PAGES[i])) i++;
    go(i);
  }
  function back() {
    var p = window.PAGES[state.page];
    if (p.kind === "tasks" && state.taskIndex > 0) { state.taskIndex--; save(); render(); return; }
    var i = state.page - 1;
    while (i > 0 && !pageVisible(window.PAGES[i])) i--;
    if (window.PAGES[i].kind === "tasks") state.taskIndex = S.tasksPerRespondent - 1;
    go(Math.max(0, i));
  }
  function pageVisible(p) {
    if (p.kind !== "questions") return true;
    var any = p.questions.some(function (q) { return (!q.showIf || q.showIf(state)) && !(q.derive && q.derive(state) != null); });
    if (!any) prepareQuestions(p);
    return any;
  }

  /* ---------- progress ---------- */
  function progress() {
    var total = window.PAGES.length - 1 + S.tasksPerRespondent - 1;
    var idx = window.PAGES.findIndex(function (p) { return p.kind === "tasks"; });
    var done = state.page + (state.page > idx ? S.tasksPerRespondent - 1 : (state.page === idx ? state.taskIndex : 0));
    return Math.min(100, Math.round(100 * done / total));
  }

  /* ---------- rendering ---------- */
  var LABELS = { consent: "Information and consent", screening: "Eligibility", intro1: "About the choice questions",
    intro2: "About the choice questions", intro3: "About the choice questions", practice: "Practice question",
    debrief1: "About your choices", debrief2: "About your choices", work: "About you and your work", work2: "About you and your work",
    training: "Your training experience", digital: "Internet and digital access", career: "Workload and career plans",
    final: "Final comments", pis: "Information and consent" };

  function shell(inner, opts) {
    opts = opts || {};
    var top = document.getElementById("top");
    top.classList.toggle("bare", !!opts.noProgress);
    var p = window.PAGES[state.page];
    document.getElementById("bar").style.width = progress() + "%";
    document.getElementById("steplabel").textContent = p.kind === "tasks" ?
      "Choice questions" : (LABELS[p.id] || "");
    document.getElementById("stepright").textContent = progress() + "% complete";
    var note = TEAM && (window.TEAM_NOTES || {})[state.exit ? "" : p.id];
    app.innerHTML = (note ? '<p class="team team-note"><b>Note for the team.</b> ' + esc(note) + "</p>" : "") + inner + (TEAM ? teamPanel(p) : "");
    if (TEAM) { previewBar(); wireTeamPanel(); }
  }

  /* ---------- team review: notes and comments ---------- */
  function comments() { try { return JSON.parse(localStorage.getItem(CKEY)) || { pages: {} }; } catch (e) { return { pages: {} }; } }
  function saveComments(c) { try { localStorage.setItem(CKEY, JSON.stringify(c)); } catch (e) {} }
  function pageKey(p) {
    if (state.exit) return "exit";
    return p.kind === "tasks" ? "Choice question " + (state.taskIndex + 1) : (LABELS[p.id] ? LABELS[p.id] + " (" + p.id + ")" : p.id);
  }
  function teamPanel(p) {
    var key = pageKey(p);
    var txt = comments().pages[key] || "";
    return '<section class="team" aria-label="For the study team">' +
      '<label class="team-label" for="tc">Your comments on this page</label>' +
      '<textarea id="tc" rows="3" placeholder="Wording, layout, anything unclear or missing">' + esc(txt) + "</textarea>" +
      '<p class="muted small" id="tcmsg">' + (txt ? "Saved in this browser." : "Comments are saved in this browser as you type.") + "</p></section>";
  }
  function wireTeamPanel() {
    var t = document.getElementById("tc");
    if (!t) return;
    var key = pageKey(window.PAGES[state.page]);
    t.oninput = function () {
      var c = comments();
      if (t.value.trim()) c.pages[key] = t.value; else delete c.pages[key];
      saveComments(c);
      document.getElementById("tcmsg").textContent = "Saved in this browser.";
    };
  }
  function commentText() {
    var c = comments(), keys = Object.keys(c.pages);
    var lines = ["Comments on the DCE survey draft", "Reviewer: " + (c.name || "(name not given)"), "Date: " + new Date().toLocaleString(), ""];
    if (c.general) lines.push("General comments:", c.general, "");
    keys.forEach(function (k) { lines.push("[" + k + "]", c.pages[k], ""); });
    if (!keys.length && !c.general) lines.push("(No comments written yet.)");
    return lines.join("\n");
  }
  function openSend() {
    var c = comments();
    var n = Object.keys(c.pages).length;
    var m = document.createElement("div");
    m.className = "modal";
    m.innerHTML = '<div class="modal-box" role="dialog" aria-modal="true" aria-label="Send comments"><div class="modal-head"><h2>Send your comments</h2>' +
      '<button type="button" class="btn small ghost" id="cx">Close</button></div>' +
      "<p>You have comments on " + n + " page" + (n === 1 ? "" : "s") + ". Add your name and any general comments, then send them to " + esc(S.reviewEmail) + ".</p>" +
      '<label class="team-label" for="rn">Your name</label><input type="text" class="specify" style="margin-left:0;width:100%" id="rn" value="' + esc(c.name || "") + '">' +
      '<label class="team-label" for="rg">General comments on the whole survey</label><textarea id="rg" rows="5">' + esc(c.general || "") + "</textarea>" +
      '<div class="nav wrapnav"><button type="button" class="btn" id="em">Send by email</button><button type="button" class="btn ghost" id="dlc">Download as a file</button><button type="button" class="btn ghost" id="cpc">Copy</button></div>' +
      '<p class="muted small" id="smsg">\u201cSend by email\u201d opens your email app with the comments filled in. If it does not open, download the file and attach it to an email to ' + esc(S.reviewEmail) + ".</p></div>";
    document.body.appendChild(m);
    function store() { var x = comments(); x.name = document.getElementById("rn").value; x.general = document.getElementById("rg").value; saveComments(x); }
    document.getElementById("rn").oninput = store;
    document.getElementById("rg").oninput = store;
    document.getElementById("cx").onclick = function () { m.remove(); };
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    document.getElementById("em").onclick = function () {
      store();
      var txt = commentText(), name = comments().name || "a team member";
      var subject = "Survey draft comments from " + name;
      var body = encodeURIComponent(txt);
      if (body.length > 1800) {
        downloadText(txt);
        body = encodeURIComponent("My comments on the survey draft are in the attached file (dce_survey_comments.txt).");
        document.getElementById("smsg").textContent = "Your comments were too long for an email link, so they were downloaded as a file. Please attach dce_survey_comments.txt to the email that has opened.";
      }
      location.href = "mailto:" + S.reviewEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + body;
    };
    document.getElementById("dlc").onclick = function () { store(); downloadText(commentText()); };
    document.getElementById("cpc").onclick = function () {
      store();
      navigator.clipboard.writeText(commentText()).then(function () { document.getElementById("smsg").textContent = "Copied. Paste into an email to " + S.reviewEmail + "."; },
        function () { document.getElementById("smsg").textContent = "Copying is not allowed here. Please use Download instead."; });
    };
  }
  function downloadText(txt) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
    a.download = "dce_survey_comments.txt";
    document.body.appendChild(a); a.click(); a.remove();
  }

  function navButtons(nextLabel, hideBack) {
    return '<div class="nav">' +
      (hideBack ? "<span></span>" : '<button type="button" class="btn ghost" id="back">Back</button>') +
      '<button type="button" class="btn" id="next">' + (nextLabel || "Next") + "</button></div>" +
      '<p class="error" id="err" role="alert"></p>';
  }

  function render() {
    var p = window.PAGES[state.page];
    if (state.exit) return renderExit();
    switch (p.kind) {
      case "welcome": return renderWelcome();
      case "pis": return renderPIS();
      case "intro1": return renderIntro1();
      case "featureGuide": return renderGuidePage();
      case "intro3": return renderIntro3();
      case "practice": return renderPractice();
      case "tasks": return renderTask();
      case "thanks": return renderThanks();
      default: return renderQuestions(p);
    }
  }

  function bind(onNext) {
    var n = document.getElementById("next"), b = document.getElementById("back");
    if (n) n.onclick = onNext || next;
    if (b) b.onclick = back;
  }
  function err(msg) {
    var e = document.getElementById("err");
    e.textContent = msg;
    var first = document.querySelector(".q.missing");
    if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ----- welcome and information ----- */
  function renderWelcome() {
    shell(
      "<h1>Thank you for your interest in this study</h1>" +
      "<p>We want to understand what doctors, nurses and midwives in Ethiopia and Somaliland look for in training and mentoring programmes. Some programmes are held face-to-face. Others are held online, where specialists and health workers meet in regular video sessions to discuss real patient cases.</p>" +
      "<p>In this survey you will compare pairs of training programmes and tell us which one you would choose, or whether you would choose neither. You will then answer some questions about your work and your experience of training.</p>" +
      '<ul class="keys"><li><b>Time</b> About 20 minutes</li><li><b>Anonymous</b> We do not ask for your name, phone number, email address or facility</li><li><b>Voluntary</b> You can stop at any time before you submit</li></ul>' +
      "<p>On the next page you will find the full study information. Please read it before you decide whether to take part.</p>" +
      navButtons("Start", true), { noProgress: true });
    bind();
  }

  function renderPIS() {
    var ethics = S.ethicsRef ? " (approval number " + esc(S.ethicsRef) + ")" : "";
    shell(
      '<p class="part">Participant information</p><h1>' + esc(S.fullTitle) + "</h1>" +
      '<div class="pis" id="pis">' +
      "<p>You are invited to take part in the research project named above. It is being conducted by researchers from The London School of Economics and Political Science and the University of Newcastle (Australia).</p>" +
      "<h3>What is the research study about?</h3><p>This research aims to understand what healthcare professionals in Ethiopia and Somaliland prefer when it comes to the design of continuing professional education and mentorship programmes, particularly programmes delivered through digital platforms and tele-mentoring approaches such as Project ECHO. The study examines how health professionals value different programme features (for example, whether training is delivered in-person or online, how long sessions are, how often they occur, the level of mentorship and interaction, whether a certificate is provided, and what supports are available to make participation feasible). The results will be used to inform the design of scalable training models that are acceptable to health professionals and feasible to implement under constrained resources.</p>" +
      "<h3>Who is conducting the research?</h3><p>This study is being conducted by a research team led by the London School of Economics and Political Science. The Study Management Group consists of A/Prof Rocco Friebel, Dr Mesfin Genie, Dr Meskerem Kebede and Dr Marcello Antonini. The day-to-day running of the study is overseen by Dr Mesfin Genie.</p>" +
      "<h3>Who can participate in the research?</h3><p>You may participate if you are aged 18 years or older; are currently working as a healthcare professional in Ethiopia or Somaliland (for example, doctor, nurse, or midwife); and are able to complete the survey on a phone, tablet, or computer. This study is not suitable for people who are unable to provide informed consent or who are under a guardianship order (or an equivalent legal restriction).</p>" +
      "<h3>What does participation involve?</h3><p>If you agree to participate, you will complete an anonymous survey about your preferences for training and mentorship programmes. The survey includes a set of choice questions. In each choice question, you will be shown two hypothetical training programme options (and a \u201cno programme\u201d option) and asked to choose the option you would prefer. Each programme option will differ in features such as delivery mode, session timing, the time involved, mentorship and interaction, certification and recognition, and money paid or received.</p><p>After the choice questions, you will be asked a small number of background questions (for example, your professional role, work setting, and prior experience with online training). The survey is expected to take around 15 to 20 minutes and is best completed in one sitting.</p>" +
      "<h3>Do you have to take part in this research study?</h3><p>No. Participation in this research study is voluntary. If you decide to participate and later change your mind, you are free to withdraw from the study at any time prior to submitting your completed survey. Due to the anonymous nature of the survey, if you decide to withdraw from the project after submitting a completed survey, we cannot withdraw your responses.</p>" +
      "<h3>What is the benefit of participating in this research study?</h3><p>There may be no direct benefit to you personally. However, your responses will help design training and mentorship programmes that better match the needs, constraints, and priorities of health professionals in Ethiopia and Somaliland.</p>" +
      "<h3>Are there any risks involved in participating in this research?</h3><p>There are no anticipated risks associated with participating in this research. However, you may experience some stress when considering trade-offs between programme options. You can stop the survey at any time.</p>" +
      "<h3>How will your privacy be protected?</h3><p>The survey does not ask for your name or personal contact details. Only authorised members of the research team will have access to the de-identified dataset. Results will be reported in aggregate form, and small groups will not be reported where doing so could risk identification. Data will be stored securely on LSE\u2019s systems in password-protected folders and retained for at least five years after the study is completed, in line with LSE\u2019s requirements.</p>" +
      "<h3>How will the information be used?</h3><p>The information will be analysed and may be reported in academic publications, presentations, and policy reports. Individual participants will not be identifiable in any outputs. De-identified data may be shared for legitimate academic purposes (for example, peer review, audit, or further research), subject to ethics and governance requirements. If you would like a brief summary of the findings, you may request it by emailing the Chief Investigator after the study is completed.</p>" +
      "<h3>Further information and concerns</h3><p>This project has been approved by LSE\u2019s Research Ethics Review Board" + ethics + ". If you have questions, or concerns about your rights as a participant or the way the research is conducted, please contact " + esc(S.ciName) + ' at <a href="mailto:' + esc(S.ciEmail) + '">' + esc(S.ciEmail) + "</a>.</p>" +
      "</div>" + navButtons("I have read this information"));
    bind();
  }

  /* ----- introduction to the choices ----- */
  function renderIntro1() {
    shell(
      "<h1>Imagine this situation</h1>" +
      "<p>Imagine that your employer, the Ministry of Health or a partner organisation is offering health professionals in your area a new training and mentoring programme. The programme aims to strengthen clinical skills in an area that is relevant to your daily work.</p>" +
      "<p>The programme could be organised in different ways. On the next pages you will see pairs of programmes, called <b>Programme A</b> and <b>Programme B</b>. The two programmes differ only in the features listed. Everything else about them is the same, including the clinical topic and the quality of the teachers.</p>" +
      "<p>For each pair we will ask you two questions:</p>" +
      '<ol class="steps"><li>Which of the two programmes do you prefer?</li><li>If these were the only programmes available, would you actually sign up for the one you chose, or would you not join either of them?</li></ol>' +
      "<p>There are no right or wrong answers. Some pairs may look similar at first, but every pair is different. Please think about your own situation: your workload, your family and other commitments, your internet access and your career plans.</p>" +
      navButtons());
    bind();
  }

  function guideTable() {
    return '<div class="guide">' + A.map(function (a) {
      return '<div class="guide-row"><h3>' + esc(a.name) + "</h3><p>" + esc(a.help) + "</p><ul>" +
        a.levels.map(function (l, i) { return "<li>" + level(A.indexOf(a), i) + "</li>"; }).join("") + "</ul></div>";
    }).join("") + "</div>";
  }

  function renderGuidePage() {
    shell("<h1>What the features mean</h1>" +
      "<p>Each programme is described by the features below. Please read them carefully. During the choice questions you can open this guide again at any time with the <b>Feature guide</b> button.</p>" +
      guideTable() + navButtons());
    bind();
  }

  function renderIntro3() {
    shell("<h1>Before you start</h1>" +
      "<p>The results of this survey will be shared with the Ministries of Health and with organisations that run training programmes in Ethiopia and Somaliland, to help them decide how future programmes should be designed. Please answer as if the programmes were real and your choice would decide whether you take part.</p>" +
      "<p>In surveys like this one, people sometimes choose options they would not choose in real life: for example, a programme held at times they could not really attend, or one that costs more than they would really pay. Please keep the real limits on your time, money and internet access in mind when you choose.</p>" +
      navButtons());
    bind();
  }

  /* ----- choice question ----- */
  function choiceGrid(a, b, chosen) {
    var head = '<div class="cg-head"><div></div>' +
      ["A", "B"].map(function (x) {
        return '<button type="button" class="cg-col-btn' + (chosen === x ? " on" : "") + '" data-pick="' + x + '">Programme ' + x + "</button>";
      }).join("") + "</div>";
    var rows = A.map(function (attr, k) {
      var same = a[k] === b[k];
      return '<div class="cg-row' + (same ? " same" : "") + '"><div class="cg-name">' + esc(attr.name) + "</div>" +
        '<div class="cg-cell' + (chosen === "A" ? " on" : "") + '" data-pick="A">' + level(k, a[k]) + "</div>" +
        '<div class="cg-cell' + (chosen === "B" ? " on" : "") + '" data-pick="B">' + level(k, b[k]) + "</div></div>";
    }).join("");
    return '<div class="cg">' + head + rows + "</div>";
  }

  function choiceBlock(rec, title, sub) {
    var c = rec.choice;
    var q1 = '<fieldset class="q' + "" + '"><legend>' + "Which programme would you prefer?</legend>" +
      '<div class="ab">' + ["A", "B"].map(function (x) {
        return '<label class="opt' + (c === x ? " on" : "") + '"><input type="radio" name="pick" value="' + x + '"' + (c === x ? " checked" : "") + "> Programme " + x + "</label>";
      }).join("") + "</div></fieldset>";
    var q2 = "";
    if (c) {
      var o = rec.optIn;
      q2 = '<fieldset class="q dr"><legend>If these were the only two programmes available, would you sign up for Programme ' + c + "?</legend>" +
        '<label class="opt' + (o === 1 ? " on" : "") + '"><input type="radio" name="dr" value="1"' + (o === 1 ? " checked" : "") + "> Yes, I would sign up for Programme " + c + "</label>" +
        '<label class="opt' + (o === 0 ? " on" : "") + '"><input type="radio" name="dr" value="0"' + (o === 0 ? " checked" : "") + "> No, I would not sign up for either programme</label></fieldset>";
    }
    return '<div class="task-top"><div><h1>' + title + "</h1>" + (sub || "") + "</div>" +
      '<button type="button" class="btn small ghost" id="guideBtn">Feature guide</button></div>' +
      choiceGrid(rec.a, rec.b, c) + q1 + q2;
  }

  function wireChoice(rec, rerender) {
    function pick(x) {
      if (rec.choice !== x) { rec.choice = x; rec.optIn = null; save(); rerender(); }
    }
    app.querySelectorAll("[data-pick]").forEach(function (el) { el.onclick = function () { pick(el.getAttribute("data-pick")); }; });
    app.querySelectorAll("input[name=pick]").forEach(function (el) { el.onchange = function () { pick(el.value); }; });
    app.querySelectorAll("input[name=dr]").forEach(function (el) {
      el.onchange = function () {
        rec.optIn = parseInt(el.value, 10); save();
        app.querySelectorAll(".dr .opt").forEach(function (l) { l.classList.toggle("on", l.querySelector("input").checked); });
      };
    });
    document.getElementById("guideBtn").onclick = openGuide;
  }

  function renderPractice() {
    var rec = state.practice;
    rec.a = window.PRACTICE.A; rec.b = window.PRACTICE.B;
    function draw() {
      shell(choiceBlock(rec, "Practice question", "<p class='muted'>This is a practice question so you can see how the questions work. Your answer here is not counted.</p>") +
        navButtons("Start the 8 questions"));
      wireChoice(rec, draw);
      bind(function () {
        if (!PREVIEW && (!rec.choice || rec.optIn == null)) return err("Please answer both questions to continue.");
        next();
      });
    }
    draw();
  }

  function currentTask() {
    var id = state.order[state.taskIndex];
    var t = window.DCE_DESIGN.tasks.filter(function (x) { return x.id === id; })[0];
    var rec = state.tasks[state.taskIndex];
    if (!rec) {
      rec = { position: state.taskIndex + 1, taskId: id, a: t.A, b: t.B, choice: null, optIn: null, secs: 0 };
      state.tasks[state.taskIndex] = rec;
    }
    return rec;
  }

  function renderTask() {
    var rec = currentTask();
    var t0 = Date.now();
    function draw() {
      shell(choiceBlock(rec, "Question " + (state.taskIndex + 1) + " of " + S.tasksPerRespondent) + navButtons());
      wireChoice(rec, draw);
      bind(function () {
        if (!PREVIEW && (!rec.choice || rec.optIn == null)) return err("Please answer both questions to continue.");
        rec.secs += Math.round((Date.now() - t0) / 1000);
        if (state.taskIndex < S.tasksPerRespondent - 1) {
          state.taskIndex++; save(); render(); window.scrollTo(0, 0);
        } else next();
      });
    }
    draw();
  }

  function openGuide() {
    state.guideOpens++; save();
    var m = document.createElement("div");
    m.className = "modal";
    m.innerHTML = '<div class="modal-box" role="dialog" aria-modal="true" aria-label="Feature guide"><div class="modal-head"><h2>Feature guide</h2>' +
      '<button type="button" class="btn small ghost" id="closeGuide">Close</button></div>' + guideTable() + "</div>";
    document.body.appendChild(m);
    function close() { m.remove(); }
    m.onclick = function (e) { if (e.target === m) close(); };
    document.getElementById("closeGuide").onclick = close;
  }

  /* ----- generic questions ----- */
  function opts(q) {
    var o = val(q.options).slice();
    if (q.shuffle) {
      var key = "shuf_" + q.id;
      if (!state[key]) { state[key] = shuffle(o.slice(0, q.shuffle).map(label)); save(); }
      var head = state[key].map(function (l) { return o.filter(function (x) { return label(x) === l; })[0]; });
      o = head.concat(o.slice(q.shuffle));
    }
    if (q.pnts) o.push(window.PNTS);
    return o;
  }
  function rowsOf(q) {
    var r = val(q.rows);
    if (q.shuffleRows) {
      var key = "shuf_" + q.id;
      if (!state[key]) { state[key] = shuffle(r); save(); }
      r = state[key];
    }
    return r;
  }

  function renderQ(q) {
    var a = state.answers[q.id];
    var h = '<fieldset class="q" data-q="' + q.id + '"><legend>' + esc(val(q.text)) + "</legend>";
    if (q.hint) h += '<p class="hint">' + esc(q.hint) + "</p>";
    if (q.type === "single" && q.dropdown) {
      h += '<select name="' + q.id + '"><option value="">Select</option>' + opts(q).map(function (o) {
        var l = label(o); return '<option' + (a === l ? " selected" : "") + ">" + esc(l) + "</option>";
      }).join("") + "</select>";
    } else if (q.type === "single" || q.type === "multi") {
      var type = q.type === "single" ? "radio" : "checkbox";
      h += opts(q).map(function (o) {
        var l = label(o);
        var on = q.type === "single" ? a === l : (a || []).indexOf(l) >= 0;
        var spec = o.specify ? '<input type="text" class="specify" data-for="' + q.id + '" placeholder="Please specify" value="' + esc(state.other[q.id] || "") + '"' + (on ? "" : " hidden") + ">" : "";
        return '<label class="opt' + (on ? " on" : "") + '"><input type="' + type + '" name="' + q.id + '" value="' + esc(l) + '"' + (on ? " checked" : "") + "> <span>" + esc(l) + "</span></label>" + spec;
      }).join("");
    } else if (q.type === "grid") {
      var cols = val(q.cols);
      a = a || {};
      h += '<div class="grid" style="--cols:' + cols.length + '"><div class="grid-head"><div></div>' +
        cols.map(function (c) { return "<div>" + esc(c) + "</div>"; }).join("") + "</div>" +
        rowsOf(q).map(function (r, ri) {
          return '<div class="grid-row"><div class="grid-label">' + esc(r) + "</div>" + cols.map(function (c) {
            var on = a[r] === c;
            return '<label class="grid-cell' + (on ? " on" : "") + '"><input type="radio" name="' + q.id + "_" + ri + '" data-row="' + esc(r) + '" value="' + esc(c) + '"' + (on ? " checked" : "") + '><span class="grid-cell-label">' + esc(c) + "</span></label>";
          }).join("") + "</div>";
        }).join("") + "</div>";
    } else if (q.type === "text") {
      h += '<textarea name="' + q.id + '" rows="4" maxlength="1500">' + esc(a || "") + "</textarea>";
    }
    return h + "</fieldset>";
  }

  /* Applies the answer logic for a page: hides questions that do not apply (and clears their answers),
     fills in answers that follow from earlier ones, and drops answers no longer among the options. */
  function prepareQuestions(p) {
    state.derived = state.derived || {};
    var shown = [];
    p.questions.forEach(function (q) {
      if (q.showIf && !q.showIf(state)) { delete state.answers[q.id]; delete state.other[q.id]; delete state.derived[q.id]; return; }
      var d = q.derive ? q.derive(state) : null;
      if (d != null) { state.answers[q.id] = d; state.derived[q.id] = true; return; }
      if (state.derived[q.id]) { delete state.answers[q.id]; delete state.derived[q.id]; }
      if ((q.type === "single" || q.type === "multi") && state.answers[q.id] != null) {
        var labels = opts(q).map(label);
        if (q.type === "single" && labels.indexOf(state.answers[q.id]) < 0) delete state.answers[q.id];
        if (q.type === "multi") state.answers[q.id] = state.answers[q.id].filter(function (v) { return labels.indexOf(v) >= 0; });
      }
      shown.push(q);
    });
    save();
    return shown;
  }

  function renderQuestions(p) {
    var qs = prepareQuestions(p);
    shell((p.title ? '<h1>' + esc(p.title) + "</h1>" : "") + (p.intro || "") + qs.map(renderQ).join("") +
      navButtons(p.submit ? "Submit" : "Next"));

    app.querySelectorAll("fieldset.q").forEach(function (fs) {
      var id = fs.getAttribute("data-q");
      var q = qs.filter(function (x) { return x.id === id; })[0];
      fs.addEventListener("change", function (e) {
        var t = e.target;
        if (t.classList.contains("specify")) { state.other[id] = t.value; save(); return; }
        if (q.type === "single") {
          state.answers[id] = t.value;
        } else if (q.type === "multi") {
          var cur = state.answers[id] || [];
          var ex = q.exclusive || [];
          if (t.checked) {
            cur = ex.indexOf(t.value) >= 0 ? [t.value] : cur.filter(function (v) { return ex.indexOf(v) < 0; }).concat([t.value]);
          } else cur = cur.filter(function (v) { return v !== t.value; });
          state.answers[id] = cur;
          fs.querySelectorAll("input[type=checkbox]").forEach(function (c) { c.checked = cur.indexOf(c.value) >= 0; });
        } else if (q.type === "grid") {
          var g = state.answers[id] || {};
          g[t.getAttribute("data-row")] = t.value;
          state.answers[id] = g;
        }
        fs.querySelectorAll("label.opt, label.grid-cell").forEach(function (l) {
          var i = l.querySelector("input"); l.classList.toggle("on", i.checked);
          var s = l.nextElementSibling;
          if (s && s.classList.contains("specify")) s.hidden = !i.checked;
        });
        fs.classList.remove("missing");
        save();
        // answers can change which later questions are shown on the same page
        // an answer can change which questions, or which options, follow on the same page
        if (q.type !== "grid") { var y = window.scrollY; renderQuestions(p); window.scrollTo(0, y); }
      });
      fs.addEventListener("input", function (e) {
        if (e.target.tagName === "TEXTAREA") { state.answers[id] = e.target.value; save(); }
        if (e.target.classList.contains("specify")) { state.other[id] = e.target.value; save(); }
      });
    });

    bind(function () {
      var missing = [];
      qs.forEach(function (q) {
        if (q.required === false) return;
        var a = state.answers[q.id];
        var ok = q.type === "grid" ? a && rowsOf(q).every(function (r) { return a[r]; }) :
          q.type === "multi" ? a && a.length : !!a;
        if (!ok) missing.push(q.id);
      });
      app.querySelectorAll("fieldset.q").forEach(function (fs) {
        fs.classList.toggle("missing", missing.indexOf(fs.getAttribute("data-q")) >= 0);
      });
      if (missing.length && !PREVIEW) return err("Please answer the highlighted question" + (missing.length > 1 ? "s" : "") + " to continue.");
      for (var i = 0; i < qs.length; i++) {
        var q = qs[i];
        if (q.exit && q.exit[state.answers[q.id]]) { state.exit = q.exit[state.answers[q.id]]; save(); return renderExit(); }
      }
      if (p.submit) return submit();
      next();
    });
  }

  /* ----- exits, submission, thanks ----- */
  function renderExit() {
    var msg = state.exit === "declined" ?
      "<h1>Thank you for your time</h1><p>You have chosen not to take part. No answers have been recorded. You can close this page.</p>" :
      "<h1>Thank you for your interest</h1><p>This survey is only for health professionals aged 18 or over who currently work in Ethiopia or Somaliland and who have not already taken part. You do not need to do anything else, and you can close this page.</p>";
    shell(msg + '<div class="nav"><button type="button" class="btn ghost" id="again">Change my answer</button><span></span></div>', { noProgress: true });
    document.getElementById("again").onclick = function () { state.exit = null; save(); render(); };
  }

  function submit() {
    state.completedAt = new Date().toISOString();
    var all = [];
    try { all = JSON.parse(localStorage.getItem(DONE)) || []; } catch (e) {}
    all.push(JSON.parse(JSON.stringify(state)));
    try { localStorage.setItem(DONE, JSON.stringify(all)); } catch (e) {}
    next();
  }

  function renderThanks() {
    var c = state.answers.S1 || "your country";
    shell("<h1>Thank you</h1>" +
      "<p>You have completed the survey. Your answers will be used to inform how future training and mentoring programmes are designed in Ethiopia and Somaliland.</p>" +
      "<p>If you would like a short summary of the findings when the study is finished, please email " + esc(S.contactName) + ' at <a href="mailto:' + esc(S.contactEmail) + '">' + esc(S.contactEmail) + "</a>. Your email will not be linked to your answers.</p>" +
      "<p>If any of these questions raised concerns about your wellbeing at work, please consider speaking to someone you trust or to your professional association.</p>" +
      "<p>Please feel free to share the survey link with other doctors, nurses and midwives working in " + esc(c) + ".</p>" +
      (PREVIEW ? '<div class="review-box"><h3>For the study team</h3><p>Thank you for reviewing the survey. Please send your comments to Mesfin with the button below.</p>' +
        '<div class="nav wrapnav"><button type="button" class="btn" id="sendc2">Send comments</button></div>' +
        '<p>You can also download the answers you gave, to see how the data will be laid out.</p>' +
        '<div class="nav wrapnav"><button type="button" class="btn ghost" id="dl">Download answers (CSV)</button><button type="button" class="btn ghost" id="cp">Copy answers</button><button type="button" class="btn ghost" id="again2">Start a new response</button></div><p class="muted" id="cpmsg"></p></div>' : ""),
      { noProgress: true });
    var sc2 = document.getElementById("sendc2");
    if (sc2) sc2.onclick = openSend;
    var d = document.getElementById("dl");
    if (d) d.onclick = downloadCSV;
    var cp = document.getElementById("cp");
    if (cp) cp.onclick = function () {
      var m = document.getElementById("cpmsg");
      navigator.clipboard.writeText(buildCSV()).then(function () { m.textContent = "Copied. Paste into Excel or a text file."; }, function () { m.textContent = "Copying is not allowed in this browser view."; });
    };
    var r = document.getElementById("again2");
    if (r) r.onclick = restart;
  }

  /* ---------- data export ---------- */
  function flatten(s) {
    var row = { respondent_id: s.respondentId, started_at: s.startedAt, completed_at: s.completedAt || "",
      source: s.source, device: s.device, block: s.block, guide_opens: s.guideOpens,
      practice_choice: s.practice.choice || "", practice_optin: s.practice.optIn == null ? "" : s.practice.optIn,
      practice_pass: s.practice.choice ? (s.practice.choice === "B" ? 1 : 0) : "" };
    (s.tasks || []).forEach(function (t, i) {
      var n = i + 1;
      row["t" + n + "_design_row"] = t.taskId;
      row["t" + n + "_choice"] = t.choice || "";
      row["t" + n + "_optin"] = t.optIn == null ? "" : t.optIn;
      row["t" + n + "_secs"] = t.secs;
    });
    Object.keys(s.answers).forEach(function (k) {
      var v = s.answers[k];
      if (Array.isArray(v)) row[k] = v.join(" | ");
      else if (v && typeof v === "object") Object.keys(v).forEach(function (r, i) { row[k + "_" + (i + 1) + " " + r] = v[r]; });
      else row[k] = v;
      if (s.other[k]) row[k + "_other"] = s.other[k];
      if (s.derived && s.derived[k]) row[k + "_auto"] = 1;
    });
    return row;
  }
  function buildCSV() {
    var all = [];
    try { all = JSON.parse(localStorage.getItem(DONE)) || []; } catch (e) {}
    if (!all.length) all = [state];
    var rows = all.map(flatten), cols = [];
    rows.forEach(function (r) { Object.keys(r).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); }); });
    var q = function (v) { v = v == null ? "" : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return [cols.map(q).join(",")].concat(rows.map(function (r) { return cols.map(function (c) { return q(r[c]); }).join(","); })).join("\n");
  }
  function downloadCSV() {
    var csv = buildCSV();
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "dce_survey_responses.csv";
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- team review bar ---------- */
  function previewBar() {
    var bar = document.createElement("div");
    bar.className = "preview-bar";
    bar.innerHTML = '<b>Team review.</b> Answers are not required. Block ' + state.block + '. Go to page:' +
      ' <select id="jump">' + window.PAGES.map(function (p, i) {
        return '<option value="' + i + '"' + (i === state.page ? " selected" : "") + ">" + (i + 1) + ". " + p.id + "</option>";
      }).join("") + '</select> <button type="button" id="rs">Restart</button> <button type="button" class="btn small" id="sendc">Send comments</button>';
    app.prepend(bar);
    document.getElementById("jump").onchange = function () {
      state.exit = null;
      if (!state.answers.S1) state.answers.S1 = "Ethiopia";
      state.taskIndex = 0; go(parseInt(this.value, 10));
    };
    document.getElementById("rs").onclick = restart;
    document.getElementById("sendc").onclick = openSend;
  }

  /* ---------- start ---------- */
  if (TEAM) {
    var b = document.getElementById("draft");
    if (b) b.hidden = false;
  }
  render();
})();
