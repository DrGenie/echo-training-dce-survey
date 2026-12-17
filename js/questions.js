/* Survey content. Page order here is the order respondents see.
   Question types: single, multi, grid, text. "specify" marks an option that opens a text box.
   "pnts" adds "Prefer not to say" as the last option. */

(function () {
  var PNTS = "Prefer not to say";

  function byCountry(eth, som) {
    return function (s) { return s.answers.S1 === "Somaliland" ? som : eth; };
  }
  function country(s) { return s.answers.S1 || "your country"; }
  function isDoctor(s) { return /^Medical doctor/.test(s.answers.S3 || ""); }
  function has(s, id, v) { return (s.answers[id] || []).indexOf(v) >= 0; }
  var CAPITAL = { Ethiopia: "Addis Ababa", Somaliland: "Hargeisa" };
  // most years someone can have worked since qualifying, given their age band (qualifying at 18 at the earliest)
  var MAX_YEARS = { "18 to 24": 6, "25 to 29": 11, "30 to 34": 16 };

  var ETH_REGIONS = ["Addis Ababa", "Afar", "Amhara", "Benishangul-Gumuz", "Central Ethiopia", "Dire Dawa", "Gambela",
    "Harari", "Oromia", "Sidama", "Somali", "South Ethiopia", "South West Ethiopia Peoples\u2019", "Tigray"];
  var SOM_REGIONS = ["Awdal", "Maroodi Jeex", "Sahil", "Togdheer", "Sanaag", "Sool", "Other region"];

  var ETH_FACILITY = ["Health post", "Health centre", "Primary hospital", "General hospital",
    "Referral or specialised hospital (including teaching hospitals)", "Private clinic", "Private hospital",
    "NGO-run facility", { label: "Other", specify: true }];
  var SOM_FACILITY = ["Health post", "Maternal and child health (MCH) centre", "Health centre", "District hospital",
    "Regional hospital", "National referral hospital", "Private clinic", "Private hospital", "NGO-run facility",
    { label: "Other", specify: true }];

  var AGREE = ["Strongly disagree", "Disagree", "Neither agree nor disagree", "Agree", "Strongly agree"];

  window.PAGES = [

    /* ---------------- Information and consent ---------------- */
    { id: "welcome", kind: "welcome" },
    { id: "pis", kind: "pis" },
    {
      id: "consent", kind: "questions", title: "Consent",
      intro: "<p>Please read each statement before answering.</p><ul class='plain'>" +
        "<li>I have read the participant information, or had it explained to me, and I understand what taking part involves.</li>" +
        "<li>I understand that taking part is voluntary and that I can stop at any time before I submit the survey.</li>" +
        "<li>I understand that my answers are anonymous and cannot be withdrawn once I submit the survey.</li>" +
        "<li>I understand that anonymous results will be used in reports and academic publications.</li></ul>",
      questions: [
        { id: "CONSENT", type: "single", text: "Do you agree to take part in this survey?",
          options: ["Yes, I agree to take part", "No, I do not want to take part"],
          exit: { "No, I do not want to take part": "declined" } }
      ]
    },

    /* ---------------- Screening ---------------- */
    {
      id: "screening", kind: "questions", title: "About your eligibility",
      questions: [
        { id: "S1", type: "single", text: "In which country do you currently work?",
          options: ["Ethiopia", "Somaliland", "Another country"], exit: { "Another country": "ineligible" } },
        { id: "S2", type: "single", text: "How old are you?",
          options: ["Under 18", "18 to 24", "25 to 29", "30 to 34", "35 to 39", "40 to 49", "50 to 59", "60 or older"],
          exit: { "Under 18": "ineligible" } },
        { id: "S3", type: "single", text: "What is your current professional role?",
          options: function (s) {
            var o = ["Medical doctor (general practitioner or medical officer)",
              "Medical doctor (resident or specialist in training)",
              "Medical doctor (specialist or sub-specialist)", "Nurse", "Midwife"];
            if (s.answers.S1 === "Ethiopia") o.push("Health officer");
            o.push({ label: "Other clinical role", specify: true });
            o.push("I do not work in a clinical role");
            return o;
          },
          exit: { "I do not work in a clinical role": "ineligible" } },
        { id: "S4", type: "single", text: function (s) { return "Are you currently working as a health professional (paid or volunteer) in " + country(s) + "?"; },
          options: ["Yes", "No (for example, retired, studying full-time, or not currently working)"],
          exit: { "No (for example, retired, studying full-time, or not currently working)": "ineligible" },
          showIf: function (s) { return s.answers.S1 && s.answers.S1 !== "Another country"; } },
        { id: "S5", type: "single", text: "Have you already completed this survey?",
          options: ["No, this is my first time", "Yes, I have completed it before"],
          exit: { "Yes, I have completed it before": "ineligible" } }
      ]
    },

    /* ---------------- Introduction to the choice questions ---------------- */
    { id: "intro1", kind: "intro1" },
    { id: "intro2", kind: "featureGuide" },
    { id: "intro3", kind: "intro3" },
    { id: "practice", kind: "practice" },

    /* ---------------- Choice questions (generated) ---------------- */
    { id: "tasks", kind: "tasks" },

    /* ---------------- About the choices ---------------- */
    {
      id: "debrief1", kind: "questions", title: "About the choices you made",
      intro: "<p>Thank you. You have finished the choice questions. The next few questions are about how you made your choices.</p>",
      questions: [
        { id: "D1", type: "single", text: "How easy or difficult was it to choose between the programmes?",
          options: ["Very easy", "Easy", "Neither easy nor difficult", "Difficult", "Very difficult"] },
        { id: "D2", type: "single", text: "How realistic did the programmes seem to you?",
          options: ["Not at all realistic", "Slightly realistic", "Moderately realistic", "Very realistic"] },
        { id: "D3", type: "grid", text: "When you made your choices, how much attention did you pay to each feature?",
          rows: function () { return window.ATTRIBUTES.map(function (a) { return a.name; }); },
          cols: ["I ignored it", "I considered it sometimes", "I considered it every time"], shuffleRows: true }
      ]
    },
    {
      id: "debrief2", kind: "questions", title: "About the choices you made",
      questions: [
        { id: "D4", type: "multi",
          text: "In some questions you said you would not sign up for either programme. What were the main reasons? Select all that apply.",
          showIf: function (s) { return s.tasks.some(function (t) { return t.optIn === 0; }); },
          shuffle: 7,
          options: ["Neither programme fitted with my working hours or other commitments",
            "Neither programme was useful enough for my work",
            "The money involved did not suit me",
            "My internet access would make it too hard to take part",
            "I do not want more training at the moment",
            "I prefer the training I already receive",
            "I do not trust that programmes like these would be delivered as described",
            { label: "Other", specify: true }] },
        { id: "D5", type: "single", text: "If you could only choose one way of receiving training, which would you prefer?",
          options: ["In person only", "Blended (some in person, some online)",
            "Live online sessions with discussion of real cases with specialists",
            "Recorded online courses that I can follow at my own pace", "No preference"] },
        { id: "D6", type: "single",
          text: function (s) { return "How likely do you think it is that the results of this survey will influence how training programmes are designed in " + country(s) + "?"; },
          options: ["Very unlikely", "Unlikely", "Neither likely nor unlikely", "Likely", "Very likely"] },
        { id: "D7", type: "text", required: false,
          text: "Was there anything else that affected your choices that was not described in the programmes? (Optional)" }
      ]
    },

    /* ---------------- About you and your work ---------------- */
    {
      id: "work", kind: "questions", title: "About you and your work",
      intro: "<p>These questions help us understand whether people in different roles and settings prefer different kinds of training. You can choose \u201cPrefer not to say\u201d for any question you do not want to answer.</p>",
      questions: [
        { id: "W1", type: "single", text: "What is your gender?", options: ["Woman", "Man"], pnts: true },
        { id: "W2", type: "single", text: "What is your clinical speciality or main area of work? Select the one that fits best.", pnts: true,
          options: ["General practice or outpatient care", "Internal medicine", "Surgery (including paediatric surgery)",
            "Paediatrics and child health", "Obstetrics, gynaecology and maternal health", "Emergency and critical care",
            "Anaesthesia", "Public health or primary health care", "Mental health", { label: "Other", specify: true }] },
        { id: "W3", type: "single", text: "What is the highest qualification you hold?", pnts: true,
          options: function (s) {
            return isDoctor(s) ?
              ["Medical degree (MD or MBBS)", "Master\u2019s degree", "Specialist qualification", "PhD", { label: "Other", specify: true }] :
              ["Diploma", "Bachelor\u2019s degree", "Master\u2019s degree", "PhD", { label: "Other", specify: true }];
          } },
        { id: "W4", type: "single", text: "How many years have you worked as a health professional since your first qualification?", pnts: true,
          options: function (s) {
            var all = [["Less than 2 years", 0], ["2 to 4 years", 2], ["5 to 9 years", 5], ["10 to 19 years", 10], ["20 years or more", 20]];
            var max = MAX_YEARS[s.answers.S2];
            return all.filter(function (o) { return max == null || o[1] <= max; }).map(function (o) { return o[0]; });
          } },
        { id: "W5", type: "single", text: "What type of facility do you mainly work in?", pnts: true,
          options: byCountry(ETH_FACILITY, SOM_FACILITY) },
        { id: "W6", type: "single", text: "Who owns the facility?", pnts: true,
          derive: function (s) {
            var f = s.answers.W5 || "";
            if (/^Private/.test(f)) return "Private for-profit owner";
            if (f === "NGO-run facility") return "Non-governmental or faith-based organisation";
            return null;
          },
          options: ["Government", "Private for-profit owner", "Non-governmental or faith-based organisation", "Don\u2019t know"] },
        { id: "W7", type: "single", text: "In which region do you mainly work?", pnts: true,
          options: byCountry(ETH_REGIONS, SOM_REGIONS), dropdown: true }
      ]
    },
    {
      id: "work2", kind: "questions", title: "About your workplace and working hours",
      questions: [
        { id: "W8", type: "single", text: "How would you describe the area where your facility is located?", pnts: true,
          derive: function (s) { return s.answers.W7 === "Addis Ababa" ? "Capital city (Addis Ababa)" : null; },
          options: function (s) {
            var o = [];
            if (s.answers.W7 === "Maroodi Jeex" || s.answers.W7 === "Prefer not to say" || !s.answers.W7) o.push("Capital city (" + CAPITAL[s.answers.S1 === "Somaliland" ? "Somaliland" : "Ethiopia"] + ")");
            return o.concat(["Regional capital or other large town", "Small town", "Rural area"]);
          } },
        { id: "W9", type: "single", text: "How long does it usually take you to travel from your workplace to the place where in-person trainings are normally held?", pnts: true,
          options: ["Less than 1 hour", "1 to 3 hours", "More than 3 hours but less than a day", "A day or more", "Don\u2019t know"] },
        { id: "W10", type: "single", text: "Do you have a management or supervisory role (for example, head of a ward, department or facility)?", pnts: true,
          options: ["Yes", "No"] },
        { id: "W11", type: "single", text: "On average, how many hours a week do you work in your main job?", pnts: true,
          options: ["Less than 30", "30 to 39", "40 to 49", "50 to 59", "60 or more"] },
        { id: "W12", type: "single", text: "Do you work night shifts or on-call duty in your main job?", pnts: true,
          options: ["Yes, regularly", "Yes, sometimes", "No"] },
        { id: "W13", type: "single", text: "Apart from your main job, do you have another paid job (for example, in a private clinic, in teaching, or at another facility)?", pnts: true,
          options: ["Yes", "No"] }
      ]
    },

    /* ---------------- Training experience ---------------- */
    {
      id: "training", kind: "questions", title: "Your training experience",
      questions: [
        { id: "T1", type: "single", text: "In the last 12 months, how many in-service training courses or workshops have you attended, in person or online?", pnts: true,
          options: ["None", "1", "2 to 3", "4 to 5", "6 or more"] },
        { id: "T2", type: "multi", text: "In the last 12 months, did you take part in training delivered in any of these ways? Select all that apply.",
          derive: function (s) { return s.answers.T1 === "None" ? ["None of these"] : null; },
          options: ["In person", "Live online sessions (for example Zoom, Teams or Google Meet)", "Recorded online courses or videos",
            "Training through WhatsApp or Telegram groups", "Project ECHO or another tele-mentoring programme", "None of these"],
          exclusive: ["None of these"] },
        { id: "T3", type: "single", text: "Have you ever taken part in a Project ECHO programme (for example SPACES-ECHO)?",
          options: function (s) {
            var yes = ["Yes, I attended regularly", "Yes, I attended a few sessions"];
            return has(s, "T2", "Project ECHO or another tele-mentoring programme") ? yes.concat(["No, but I have taken part in another tele-mentoring programme"]) :
              yes.concat(["No, but I have heard of Project ECHO", "No, and I had not heard of Project ECHO before this survey"]);
          } },
        { id: "T4", type: "single", text: "Overall, how useful was Project ECHO for your work?",
          showIf: function (s) { return /^Yes/.test(s.answers.T3 || ""); },
          options: ["Not at all useful", "Slightly useful", "Moderately useful", "Very useful", "Extremely useful"] },
        { id: "T5", type: "single", text: "When you attended in-service training in the last 12 months, did you receive a per diem, allowance or other payment for attending?", pnts: true,
          derive: function (s) { return s.answers.T1 === "None" ? "I did not attend any training" : null; },
          options: ["Yes, for all or most trainings", "Yes, for some trainings", "No"] },
        { id: "T6", type: "single", text: "In the last 12 months, have you paid with your own money for any training or course?", pnts: true,
          options: ["Yes", "No"] },
        { id: "T7", type: "single", text: "Do you need continuing professional development (CPD) credits to renew your professional licence or registration?", pnts: true,
          options: ["Yes", "No", "Don\u2019t know"] },
        { id: "T8", type: "single", text: "How are health workers at your facility usually selected for training opportunities?", pnts: true,
          options: ["Anyone interested can apply", "The manager or supervisor chooses", "Staff take turns",
            "Selection depends on the topic or job role", "I don\u2019t know"] },
        { id: "T9", type: "grid", text: "How much do you agree with each statement?", shuffleRows: true,
          rows: ["The training I have received in the last few years has been relevant to my daily work.",
            "My manager supports me to take time off clinical duties for training.",
            "Attending training helps my chances of promotion.",
            "I would value regular contact with a specialist I could ask about difficult cases."],
          cols: AGREE },
        { id: "T10", type: "single", text: "What is the main reason you take part in training? Select one.", pnts: true, shuffle: 6,
          options: ["To improve my clinical skills", "To meet licence or CPD requirements", "To improve my chances of promotion",
            "To improve my chances of working abroad", "For the per diem or allowance", "Because my manager asks me to",
            { label: "Other", specify: true }] }
      ]
    },

    /* ---------------- Digital access ---------------- */
    {
      id: "digital", kind: "questions", title: "Internet and digital access",
      questions: [
        { id: "G1", type: "multi", text: "Which of these devices do you own or use regularly? Select all that apply.",
          options: ["Smartphone", "Basic mobile phone (not a smartphone)", "Laptop or desktop computer", "Tablet", "None of these"],
          exclusive: ["None of these"] },
        { id: "G2", type: "single", text: "Which device would you most likely use to join an online training session?", pnts: true,
          options: function (s) {
            var own = [["Smartphone", "Smartphone"], ["Laptop or desktop computer", "Laptop or desktop computer"], ["Tablet", "Tablet"]]
              .filter(function (d) { return has(s, "G1", d[0]); }).map(function (d) { return d[1]; });
            return own.concat(["A shared computer at work", "I would not be able to join online"]);
          } },
        { id: "G3", type: "multi", text: "Where would you usually connect to the internet for an online training session? Select all that apply.",
          options: ["At work, using the facility\u2019s internet", "At work, using my own mobile data", "At home, using Wi-Fi",
            "At home, using my own mobile data", "Somewhere else (for example an internet caf\u00e9)", "I do not usually have internet access"],
          exclusive: ["I do not usually have internet access"] },
        { id: "G4", type: "single", text: "When you use the internet for a video call, how often does the connection fail or become too poor to continue?",
          options: ["Never or almost never", "Sometimes", "Often", "Almost always", "I have never made a video call"] },
        { id: "G5", type: "single", text: "How often does your workplace have power cuts during working hours?",
          options: ["Never or almost never", "A few times a month", "A few times a week", "Every day", "Don\u2019t know"] },
        { id: "G6", type: "single", text: "Who usually pays for the internet data you use for work?", pnts: true,
          options: ["I pay myself", "My employer pays", "A project or organisation pays", "Shared between me and my employer",
            "I do not use internet data for work"] },
        { id: "G7", type: "single", text: "About how much do you spend on mobile data in a typical month?", pnts: true,
          options: byCountry(
            ["Less than 200 birr", "200 to 499 birr", "500 to 999 birr", "1,000 birr or more", "Don\u2019t know"],
            ["Less than US$5", "US$5 to US$9", "US$10 to US$19", "US$20 or more", "Don\u2019t know"]) },
        { id: "G8", type: "grid", text: "How confident are you doing each of the following?",
          rows: ["Joining a video meeting from a link (for example Zoom, Teams or Google Meet)",
            "Speaking and sharing my screen in a video meeting",
            "Presenting a patient case online without sharing details that could identify the patient",
            "Completing an online course or quiz"],
          cols: ["Not at all confident", "Slightly confident", "Fairly confident", "Very confident"] },
        { id: "G9", type: "multi", text: "Which of these apps do you use at least once a week? Select all that apply.",
          options: ["WhatsApp", "Telegram", "Zoom", "Microsoft Teams", "Google Meet", "Facebook or Messenger", "None of these"],
          exclusive: ["None of these"] }
      ]
    },

    /* ---------------- Workload and career ---------------- */
    {
      id: "career", kind: "questions", title: "Workload and career plans",
      questions: [
        { id: "L1", type: "single", text: "Using your own definition of \u201cburnout\u201d, please choose the statement that fits you best.", pnts: true,
          options: ["I enjoy my work. I have no symptoms of burnout.",
            "Occasionally I am under stress, and I don\u2019t always have as much energy as I once did, but I don\u2019t feel burned out.",
            "I am definitely burning out and have one or more symptoms of burnout, such as physical and emotional exhaustion.",
            "The symptoms of burnout that I\u2019m experiencing won\u2019t go away. I think about frustration at work a lot.",
            "I feel completely burned out and often wonder if I can go on. I am at the point where I may need some changes or may need to seek some sort of help."] },
        { id: "L2", type: "single", text: "How would you describe your usual workload?", pnts: true,
          options: ["Much less than I can manage", "Less than I can manage", "About right", "More than I can manage", "Much more than I can manage"] },
        { id: "L3", type: "single", text: "What do you plan to do in the next two years?", pnts: true,
          options: function (s) {
            return ["Stay in my current job", "Move to another health sector job in " + country(s), "Leave the health sector",
              "Work as a health professional in another country", "Continue my studies", "Not sure"];
          } },
        { id: "L4", type: "single", text: "Do you have caring responsibilities at home (for example, young children, or an older or sick family member)?", pnts: true,
          options: ["Yes", "No"] },
        { id: "L5", type: "single", text: "How long does it usually take you to travel from home to work?", pnts: true,
          options: ["Less than 30 minutes", "30 to 59 minutes", "1 hour or more"] }
      ]
    },

    /* ---------------- Final ---------------- */
    {
      id: "final", kind: "questions", title: "Final comments", submit: true,
      questions: [
        { id: "F1", type: "text", required: false,
          text: function (s) { return "Is there anything else you would like to tell us about training and mentoring programmes for health professionals in " + country(s) + "? (Optional)"; },
          hint: "Please do not include your name, the name of your facility or any details about patients." }
      ]
    },
    { id: "thanks", kind: "thanks" }
  ];

  window.PNTS = PNTS;
})();
