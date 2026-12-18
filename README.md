# Training and mentoring preferences survey

Online survey for the study *ECHO or In-Person? Health Professionals' Preferences for Scalable Training in Ethiopia and Somaliland* (The London School of Economics and Political Science).

Doctors, nurses and midwives compare pairs of training programmes in a discrete choice experiment (DCE) and answer questions about their work, training history and digital access.

This is a working draft for study team review. It runs entirely in the browser: answers are kept on the respondent's device and are not sent to any server.

## Team review version

`teamReview: true` in `js/config.js` turns on the review version used now. Every page shows a short note for the team and a comment box. Comments are saved in the reviewer's browser, and the **Send comments** button (top bar, and on the last page) emails them to mesfin.genie@newcastle.edu.au, or downloads them as a text file to attach. Answers are not required, and a menu jumps to any page.

The choice sets in this draft were made by hand to show the survey structure only. The final choice sets will be generated with NGENE once the expert scorecard exercise is complete.

Set `teamReview: false` before the survey goes to respondents.

## Pages

| Page | What it shows |
|---|---|
| `index.html` | The survey, from the welcome page to the thank-you page |
| `index.html?preview` | Review mode: answers are not required and a menu jumps to any page |
| `index.html?block=1` or `?block=2` | Forces a design block (otherwise assigned at random) |
| `index.html?src=whatsapp_eth` | Records the recruitment channel in the data |
| `design.html` | All features, levels and choice tasks, with design statistics |

## Survey flow

1. Welcome, full participant information, explicit Yes/No consent
2. Eligibility: country, age, professional role, currently working, not completed before
3. Introduction to the choice questions, feature guide, a reminder to answer as in real life
4. Practice question (Programme B is better on every feature that differs; used as a check of understanding)
5. Eight choice questions, each with a dual-response follow-up ("would you sign up for the programme you chose, or neither?")
6. Questions about the choices: difficulty, realism, attention to each feature, reasons for choosing neither, preferred mode, belief that the results will be used
7. Work, training experience, internet and digital access, workload and career plans
8. Final comments and thank-you page

## The choice design

Seven features, taken from the attribute and level review, with ECHO built from its parts rather than shown as a single label:

| Feature | Levels |
|---|---|
| How the training is delivered | In-person workshop; Blended; Fully online, live video sessions |
| When sessions take place | During working hours; Weekday evening; Weekend |
| Time needed each month | 2, 4 or 8 hours |
| What happens in sessions | Lecture with short questions; Short lecture then case discussion; Discussion of participants' cases |
| Specialist support between sessions | None; Questions answered at the next session; Specialist advice within 48 hours by message |
| Certificate and CPD credit | None; Certificate of completion; CPD credits accepted for licence renewal |
| Money | You pay a fee; Free; You receive a smaller allowance; You receive a larger allowance |

The current design has 16 tasks in 2 blocks of 8 (D-efficient for an MNL model with zero priors, dummy coding). Fully online programmes never carry the larger allowance, and no task repeats the same level on more than two features. It will be replaced by the final NGENE design after expert scoring and piloting.

Money amounts are set per country in `js/config.js` (Ethiopia: 500 birr fee, 500 or 1,000 birr allowance a month; Somaliland: US$10 fee, US$10 or US$20 allowance). They are set at about 4% and 9% of a typical monthly entry salary, with the fee and the smaller allowance equal so the model can test whether paying and receiving the same amount are valued the same way. To be confirmed with the country teams.

## Files

```
index.html        survey page
design.html       design reference page for the team
css/style.css     layout and styles (works on phones)
js/config.js      study details, money amounts, features and levels, practice question
js/design.js      choice tasks (replace with the NGENE design)
js/questions.js   all survey questions and their order
js/survey.js      page flow, checks, randomisation, saving and export
```

To change wording, edit `js/questions.js` or `js/config.js`. To load the NGENE design, export it and rewrite `js/design.js` in the same format: each task has an `id`, a `block`, and level codes for Programme A and B in the order of the features in `config.js` (0 is the first level).

## Data recorded

For each respondent: a random ID, start and finish time, device type, recruitment channel, block, the task order, and for each of the eight tasks the design row, the choice (A or B), the follow-up answer (1 = would sign up, 0 = neither) and seconds on the page. Also the practice answer, the number of times the feature guide was opened, and every survey answer. No IP address, location or name is collected.

In review mode (`?preview`), a strip at the top marks the page as a draft, and the thank-you page offers a CSV download of all responses completed on that device. Respondents using the normal link see neither.

## Deploying on GitHub Pages

1. Create a new repository on GitHub (for example `echo-training-dce-survey`) and upload all files in this folder, keeping the folder structure.
2. In the repository go to **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
3. After a minute the survey is live at `https://<your-username>.github.io/echo-training-dce-survey/`.


## Before live data collection

GitHub Pages hosts static files only, so this version cannot collect responses centrally. For the main survey, either move the final instrument to QuestionPro as planned in the protocol, or connect `js/survey.js` to an approved data store on LSE systems. Translations into Amharic and Somali will follow the forward and back translation process in the protocol.

## Contact

Dr Mesfin Genie (mesfin.genie@newcastle.edu.au)

## Answer logic

- Country decides the role list (health officer in Ethiopia only), facility types, regions and data-cost bands. Changing the country clears answers that no longer apply.
- Region decides the area question: Addis Ababa is recorded as the capital without asking; "Capital city (Hargeisa)" is offered only for Maroodi Jeex.
- Private and NGO facilities fill in the owner question automatically.
- Qualification options follow the professional role, and years of experience are limited by age band.
- If no training was attended in the last 12 months, the training-mode and per diem questions are filled in and skipped.
- Someone who reported Project ECHO or tele-mentoring training is not offered "I had not heard of Project ECHO".
- Device for online training only lists devices the respondent said they have.
- Answers filled in automatically are marked with an `_auto` column in the export.

## Level pictures

Each feature level has a small picture, shown in the choice table, the feature guide and `design.html`. They come from `js/level-icons.js`, the same file used by the expert scorecard, so both sites show identical visuals. Pictures encode size where there is one (filled hour blocks for time per month, outgoing or incoming coins for money) and are drawn in the page's own colours, so they work in light and dark mode. If the file is missing, the survey still works with text only.
