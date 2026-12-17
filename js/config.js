/* Study settings. Edit this file to change contact details, money amounts or feature wording. */

window.STUDY = {
  title: "Health professionals\u2019 preferences for training and mentoring programmes",
  fullTitle: "ECHO or In-Person? Health Professionals\u2019 Preferences for Scalable Training in Ethiopia and Somaliland",
  institution: "The London School of Economics and Political Science",
  contactName: "Dr Rocco Friebel",
  contactEmail: "R.Friebel@lse.ac.uk",
  ethicsRef: "",            // LSE Research Ethics Review Board reference, e.g. "123456". Shown when filled in.
  draftBanner: true,        // shows a "draft" strip, but only in review mode (index.html?preview)
  tasksPerRespondent: 8
};

/* Money amounts per country, used in the "Money" feature, per month of the programme.
   Set at about 4% (fee and smaller allowance) and 9% (larger allowance) of a typical monthly entry salary:
   Ethiopia 11,500 birr (bachelor's degree entry pay in the civil service from September 2025);
   Somaliland about US$250 (public sector pay of roughly US$150 to US$500 a month).
   The fee and the smaller allowance are the same size, so the model can test whether paying and
   receiving the same amount are valued equally. To be confirmed with the country teams. */
window.MONEY = {
  Ethiopia:   { pay: "500 birr", low: "500 birr", high: "1,000 birr" },
  Somaliland: { pay: "US$10",    low: "US$10",    high: "US$20" }
};

/* Features shown in the choice questions, in display order.
   Level order must match the codes in design.js. */
window.ATTRIBUTES = [
  {
    key: "mode",
    icon: 1,             // feature id in level-icons.js (shared with the expert scorecard)
    name: "How the training is delivered",
    help: "Whether you attend in person, online, or a mix of both.",
    levels: [
      "In-person workshop",
      "Blended: starts in person, then continues online",
      "Fully online, live video sessions"
    ]
  },
  {
    key: "timing",
    icon: 5,             // feature id in level-icons.js (shared with the expert scorecard)
    name: "When sessions take place",
    help: "Whether sessions are held during your working day or in your own time.",
    levels: [
      "During working hours",
      "Weekday evening",
      "Weekend"
    ]
  },
  {
    key: "time",
    icon: "time",             // feature id in level-icons.js (shared with the expert scorecard)
    name: "Time needed each month",
    help: "The total time you would spend in sessions in a month.",
    levels: [
      "2 hours a month",
      "4 hours a month",
      "8 hours a month"
    ]
  },
  {
    key: "format",
    icon: 8,             // feature id in level-icons.js (shared with the expert scorecard)
    name: "What happens in sessions",
    help: "How much of each session is teaching and how much is discussion of real patient cases.",
    levels: [
      "Lecture, with short questions at the end",
      "Short lecture, then discussion of real cases",
      "Discussion of cases brought by participants"
    ]
  },
  {
    key: "mentor",
    icon: 9,             // feature id in level-icons.js (shared with the expert scorecard)
    name: "Specialist support between sessions",
    help: "Whether you can get advice from a specialist about your own patients outside the sessions.",
    levels: [
      "None",
      "Questions answered at the next session",
      "Advice from a specialist within 48 hours by message"
    ]
  },
  {
    key: "cert",
    icon: 12,             // feature id in level-icons.js (shared with the expert scorecard)
    name: "Certificate and CPD credit",
    help: "What you receive when you complete the programme, and whether it counts for licence renewal.",
    levels: [
      "No certificate",
      "Certificate of completion",
      "CPD credits accepted for licence renewal"
    ]
  },
  {
    key: "money",
    icon: 15,             // feature id in level-icons.js (shared with the expert scorecard)
    name: "Money",
    help: "Whether you pay to take part, take part for free, or receive an allowance for each month of the programme.",
    levels: [
      "You pay {pay} a month",
      "Free: no payment either way",
      "You receive {low} a month",
      "You receive {high} a month"
    ]
  }
];

/* Practice question. Programme B is equal or better on every feature that differs. Not analysed as a preference. */
window.PRACTICE = { A: [2, 1, 1, 0, 0, 0, 0], B: [2, 1, 1, 0, 2, 2, 1] };
