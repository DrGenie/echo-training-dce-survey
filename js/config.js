/* Study settings. Edit this file to change contact details, money amounts or feature wording. */

window.STUDY = {
  title: "Health professionals\u2019 preferences for training and mentoring programmes",
  fullTitle: "ECHO or In-Person? Health Professionals\u2019 Preferences for Scalable Training in Ethiopia and Somaliland",
  institution: "The London School of Economics and Political Science",
  contactName: "Dr Rocco Friebel",
  contactEmail: "R.Friebel@lse.ac.uk",
  ethicsRef: "",            // LSE Research Ethics Review Board reference, e.g. "123456". Shown when filled in.
  draftBanner: true,        // shows the "draft for team review" strip at the top of every page
  tasksPerRespondent: 8
};

/* Money amounts per country, used in the "Money" feature. Illustrative values for review with the country teams. */
window.MONEY = {
  Ethiopia:   { pay: "300 birr", low: "500 birr", high: "1,000 birr" },
  Somaliland: { pay: "US$5",     low: "US$10",    high: "US$20" }
};

/* Features shown in the choice questions, in display order.
   Level order must match the codes in design.js. */
window.ATTRIBUTES = [
  {
    key: "mode",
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
