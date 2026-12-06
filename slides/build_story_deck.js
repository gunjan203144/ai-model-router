// build_story_deck.js : builds slides/FINAL AI-Model-Router-Group3-Story.pptx (story order, final deck)
// Run from the slides folder:  set NODE_PATH to the global npm folder, then  node build_deck.js
// Design for a bright room: white backgrounds, dark text, strong colors, body text 14 pt or larger.
const pptxgen = require("pptxgenjs");
const path = require("path");
const FIG = (f) => path.join(__dirname, "..", "output", "figures", f);
const SFIG = (f) => path.join(__dirname, "..", "output", "figures", "slides", f);

const THEME = {
  name: "Router",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "111B1F", lt1: "FFFFFF", dk2: "0B3C44", lt2: "E6EEED",
    accent1: "0A6E6D", accent2: "B5650F", accent3: "6E7A7C", accent4: "1F4FA3",
    accent5: "B23A26", accent6: "0B7A52", hlink: "0A6E6D", folHlink: "1F4FA3",
  },
};
// High-contrast palette (all text colors pass 4.5:1 on white)
const HEX = { ink: "111B1F", deep: "0B3C44", teal: "0A6E6D", amber: "B5650F", gray: "7C8587", light: "E6EEED", line: "C3D1D0",
  white: "FFFFFF", mute: "33444A", red: "B23A26", blue: "1F4FA3", green: "0B7A52" };

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "AI Model Router: is the premium model worth it?";
pres.author = "Anurag Muppala, Gunjan Pandey, Sandeep Kumar (OPMGT 565 Project Group 3)";
const C = pres.SchemeColor;

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "TITLE_LIGHT",
  background: { color: HEX.white },
  objects: [
    { rect: { x: 0, y: 0, w: 0.45, h: 5.625, fill: { color: HEX.teal } } },
    { rect: { x: 0.85, y: 3.02, w: 1.6, h: 0.07, fill: { color: HEX.amber } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.85, y: 1.0, w: 8.7, h: 1.95, fontSize: 40, bold: true, color: C.text2, fontFace: "Cambria", valign: "bottom", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.85, y: 3.25, w: 8.7, h: 1.9, fontSize: 18, color: C.text1, valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.white },
  margin: [0.4, 0.5, 0.45, 0.5],
  slideNumber: { x: 9.1, y: 5.22, w: 0.6, h: 0.3, fontSize: 12, color: HEX.mute, align: "right" },
  objects: [
    { rect: { x: 0, y: 0, w: 10, h: 0.09, fill: { color: HEX.teal } } },
    { text: { text: "OPMGT 565 | Group 3 | AI model router", options: { x: 0.5, y: 5.22, w: 5, h: 0.3, fontSize: 12, color: HEX.mute } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.2, w: 9.0, h: 0.85, fontSize: 26, bold: true, color: C.text2, fontFace: "Cambria", valign: "middle", align: "left" }, text: "" } },
  ],
});

// ---------- helpers ----------
const T = (s, txt, o) => s.addText(txt, Object.assign({ isTextBox: true, fontSize: 16, color: HEX.ink, valign: "top", margin: 0 }, o));
function card(s, x, y, w, h, fill) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: fill || HEX.light }, line: { color: HEX.line, width: 1 } });
}
function accentCard(s, x, y, w, h, color) { // light card with a strong colored edge: reads well in a bright room
  card(s, x, y, w, h);
  s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.06, w: 0.09, h: h - 0.12, fill: { color: color || HEX.teal }, line: { color: color || HEX.teal } });
}
function stat(s, x, y, w, big, label, color, h) {
  h = h || 2.0;
  card(s, x, y, w, h);
  T(s, big, { x: x + 0.2, y: y + 0.12, w: w - 0.4, h: 0.75, fontSize: 40, bold: true, color: color || HEX.teal, fontFace: "Cambria", valign: "middle" });
  T(s, label, { x: x + 0.2, y: y + 0.9, w: w - 0.4, h: h - 0.95, fontSize: 15, color: HEX.ink });
}
function numDot(s, x, y, n, color, d) {
  d = d || 0.44;
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: color || HEX.teal }, line: { color: HEX.white, width: 1.5 } });
  T(s, String(n), { x, y, w: d, h: d, fontSize: 17, bold: true, color: HEX.white, align: "center", valign: "middle" });
}
const chartBase = (extra) => Object.assign({
  catAxisLabelColor: HEX.ink, valAxisLabelColor: HEX.ink, catAxisLabelFontSize: 14, valAxisLabelFontSize: 13,
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", dataLabelFontSize: 14, dataLabelFontBold: true,
  dataLabelColor: HEX.ink, valGridLine: { color: "D5DDDC", size: 0.75 }, catGridLine: { style: "none" },
  titleFontFace: "+mn-lt", titleColor: HEX.ink, titleFontSize: 15, legendFontFace: "+mn-lt", legendFontSize: 14, legendColor: HEX.ink,
}, extra);
function table(s, rows, x, y, w, colW, opts) {
  const hdr = rows[0].map((t) => ({ text: t, options: { bold: true, color: HEX.white, fill: { color: HEX.deep } } }));
  const body = rows.slice(1).map((r, i) => r.map((t) => ({ text: String(t), options: { fill: { color: i % 2 ? HEX.white : HEX.light } } })));
  s.addTable([hdr, ...body], Object.assign({ x, y, w, colW, fontSize: 14, fontFace: "Calibri", color: HEX.ink, border: { type: "solid", pt: 0.75, color: HEX.line }, margin: 0.06, valign: "middle" }, opts));
}
const content = (title, section) => {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  if (section === "Appendix") s.addText("APPENDIX", { x: 6.9, y: 5.22, w: 1.6, h: 0.3, fontSize: 12, bold: true, color: HEX.amber, align: "right", margin: 0 });
  return s;
};
const notes = (s, paras) => s.addNotes(paras.join("\n\n"));
let s;

pres.addSection({ title: "Opening" });
// ================= 1. Title =================
s = pres.addSlide({ masterName: "TITLE_LIGHT", sectionTitle: "Opening" });
s.addText("Is premium AI worth 30 times the price?", { placeholder: "title" });
s.addText([
  { text: "What 135,634 human votes say about routing AI requests to cheaper models", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 10 } },
  { text: "Anurag Muppala  |  Gunjan Pandey  |  Sandeep Kumar", options: { fontSize: 18, bold: true, color: HEX.deep, breakLine: true } },
  { text: "OPMGT 565 Business Analytics | Project Group 3 | December 2026", options: { fontSize: 16, color: HEX.mute } },
], { placeholder: "body" });
notes(s, [
  "TIME: about 0:15 (slide 1 of 28; whole talk 15 minutes).",
  "WHAT TO SAY (about 30 seconds): Many companies send every AI request to one expensive model. That is like shipping every package overnight, even the ones that could go by regular mail. We asked two simple questions. How often is the expensive answer actually better? And how much could a company save by using cheaper models where they are good enough?",
  "WHAT WE USED: 135,634 real votes from Chatbot Arena (LMArena). On that public website a person types a question, two anonymous AI models answer side by side, and the person picks the better answer, calls it a tie, or says both are bad. We joined these votes to each model's July 2025 list price. All the analysis was done in R.",
  "WHERE 30 TIMES COMES FROM: We sorted the models into Premium, Mid and Budget tiers with k-means clustering (slide 12). The median Premium model costs $12.90 per 1,000 requests and the median Budget model costs $0.43. $12.90 divided by $0.43 is 30. On the router's test month the two groups cost $18.20 and $0.61 per 1,000 requests, again 30 times.",
  "IF ASKED WHETHER MOST COMPANIES REALLY DO THIS: We say many, not most. Our data has votes and prices, not company behavior, so the one-model default is our starting assumption, not a finding. The point is conditional: if your default is overpriced, here is how much you can save.",
]);

// ================= 2. Problem =================
s = content("Premium AI for every request is costly", "Opening");
accentCard(s, 0.5, 1.2, 4.15, 3.85, HEX.amber);
T(s, [
  { text: "Like shipping every package overnight", options: { bold: true, color: HEX.deep, fontSize: 19, breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "A common setup sends every request to one top model: the hard questions and the easy ones like a greeting or a quick translation.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "Easy requests could go by regular mail.", options: { bold: true } },
], { x: 0.8, y: 1.35, w: 3.85, h: 3.6, fontSize: 16 });
const facts = [["30x", "A premium model costs about 30 times a budget model per request (2025 list prices)."],
  ["Growing bill", "AI is becoming a real line in company budgets as request volumes grow."],
  ["Wasted spend", "If a cheaper answer is just as good, the extra money buys nothing."]];
facts.forEach((f, i) => {
  const y = 1.2 + i * 1.3;
  T(s, f[0], { x: 4.86, y, w: 2.2, h: 1.1, fontSize: 24, bold: true, color: HEX.teal, fontFace: "Cambria", valign: "middle" });
  T(s, f[1], { x: 7.15, y, w: 2.4, h: 1.1, fontSize: 15, valign: "middle" });
});
notes(s, [
  "TIME: about 0:35 (slide 2 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Many companies send every AI request to one expensive model. That is like shipping every package overnight, even the ones that could go by regular mail. If a cheaper model gives an answer people like just as much, the extra money buys nothing.",
  "WHERE 30x COMES FROM: We sorted models into Premium, Mid and Budget tiers with k-means (slide 12). The median Premium model costs $12.90 per 1,000 requests and the median Budget model $0.43. $12.90 / $0.43 = 30.",
  "IF ASKED WHETHER MOST COMPANIES DO THIS: We say many or common, not most. Our data has votes and prices, not company behavior, so the one-model default is our starting assumption, not a finding.",
]);

pres.addSection({ title: "Data" });
// ================= 3. Dataset =================
s = content("Our data: 135,634 blind votes from Chatbot Arena", "Data");
const steps3 = ["A person types a question", "Two hidden AI models answer side by side", "The person picks A, B, tie or both bad"];
steps3.forEach((t, i) => {
  const y = 1.25 + i * 1.12;
  accentCard(s, 0.5, y, 4.2, 0.9, HEX.teal);
  numDot(s, 0.75, y + 0.23, i + 1);
  T(s, t, { x: 1.35, y: y + 0.08, w: 3.25, h: 0.75, fontSize: 16, bold: true, valign: "middle" });
});
T(s, "One pick = one head-to-head vote. Model names are shown only after voting.", { x: 0.5, y: 4.62, w: 4.2, h: 0.5, fontSize: 14, color: HEX.mute });
const ds = [["135,634", "votes"], ["53", "AI models"], ["Apr to Jul", "2025 (April 16 to July 24)"], ["49 of 52", "models priced at July 2025 list prices, each with a source"]];
ds.forEach((d, i) => {
  const y = 1.2 + i * 0.95;
  card(s, 5.05, y, 4.45, 0.82);
  T(s, d[0], { x: 5.2, y: y + 0.08, w: 1.7, h: 0.66, fontSize: 21, bold: true, color: HEX.teal, fontFace: "Cambria", valign: "middle" });
  T(s, d[1], { x: 6.95, y: y + 0.08, w: 2.45, h: 0.66, fontSize: 14, valign: "middle" });
});
notes(s, [
  "TIME: about 0:40 (slide 3 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Our data comes from Chatbot Arena, run by LMArena. It is a public website and works like a blind taste test for AI. A person types a question, two anonymous models answer side by side, and the person picks the better answer, calls it a tie, or says both are bad. Only after voting do they learn which models they compared.",
  "THE NUMBERS: The public dataset (arena-human-preference-140k on Hugging Face, prompts under CC-BY-4.0) has 135,634 votes across 53 models from April 16 to July 24, 2025. Each vote records the two models, the winner, the date, the language, the question text and 11 question tags. It came as 7 files, 1.6 GB in total.",
  "PRICES: We built a hand-checked table of July 2025 list prices, with a source link for every model, from provider pricing pages and OpenRouter. 49 of 52 analysis models got a price; the 3 without one were experimental and never sold. Qwen3 Coder appears in only 2 votes without a clear winner, which is why 53 models become 52 in the price table.",
]);

// ================= 4. Funnel =================
s = content("From 135,634 votes to 44,354 clean comparisons", "Data");
const fun = [["135,634", 135634, "All votes, 53 models, April 16 to July 24, 2025", HEX.gray],
  ["71,175", 71175, "English only: our keyword features read English text (next come Polish, undetermined, Russian and Chinese)", HEX.teal],
  ["60,961", 60961, "One question only: the router decides on a single question", HEX.teal],
  ["44,354", 44354, "Clear winner only: the quality model needs a yes or no outcome", HEX.deep]];
fun.forEach((f, i) => {
  const y = 1.25 + i * 0.86, w = 3.1 * f[1] / 135634;
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y, w, h: 0.66, fill: { color: f[3] }, line: { color: f[3] } });
  T(s, f[0], { x: 0.5 + w + 0.12, y, w: 1.3, h: 0.66, fontSize: 19, bold: true, color: HEX.ink, valign: "middle", fontFace: "Cambria" });
  T(s, f[2], { x: 5.25, y, w: 4.3, h: 0.66, fontSize: 15, valign: "middle" });
});
T(s, [
  { text: "For routing we later use a smaller slice of these votes (slide 15). Prices: 49 of 52 models." },
], { x: 0.5, y: 4.7, w: 9.0, h: 0.4, fontSize: 14, color: HEX.mute });
notes(s, [
  "TIME: about 0:25 (slide 4 of 28; whole talk 15 minutes).",
  "WHAT WE DID: The raw data was 7 files, 1.6 GB, with answers nested inside each row. We flattened it into one row per vote: the two models, the winner, the date, the language, the question text and the question tags. We deleted the answer text so the router could never see it.",
  "WHERE EACH NUMBER COMES FROM (recounted from our processed data): 135,634 votes in total. Keeping English leaves 71,175, removing 64,459 (48%), because only 52% of Arena votes are in English; the next languages are Polish (13,813), undetermined (11,835), Russian (9,263) and Chinese (6,501). Keeping single-question conversations leaves 60,961, removing 10,214 (14%). Keeping votes with a clear winner leaves 44,354, removing 9,656 ties and 6,951 'both bad' votes (27%).",
  "WHY EACH FILTER: English, because our prompt features are English keyword rules and model quality differs by language. One question, because in a longer chat the vote judges the whole conversation, and the router must decide on one question before any model answers. Clear winner, because the Bradley-Terry quality model is a logistic regression and needs a yes or no outcome (did A win?). Chatbot Arena's own leaderboard makes the same choice.",
  "TRAIN AND TEST: The 44,354 votes split into 30,436 from April to June (training) and 13,918 from July (testing). The router uses a different slice: the 9,000 English, single-question votes where a Premium model met a Budget model, with ties kept, because a tie means the cheap answer was good enough. That is 6,150 training votes and 2,850 test votes.",
  "IS A THIRD ENOUGH? Yes. 44,354 votes still give each model hundreds or thousands of votes, and quality scores have a standard error of about 10 to 18 points. The limit: results apply to English, single-question requests.",
  "PRICES: We built a hand-checked table of July 2025 list prices with a source link for every model. 49 of 52 got a price; the 3 without one were experimental models that were never sold. Why 53 models but 52 in the price table: Qwen3 Coder appears in only 2 votes, both without a clear winner, so it never enters the analysis.",
]);

pres.addSection({ title: "Questions" });
// ================= 5. Questions =================
s = content("We asked two simple questions", "Questions");
const qs = [["Question 1", "How often is the expensive answer actually better?"],
  ["Question 2", "How much could a company save by using cheaper models where they are good enough?"]];
qs.forEach((q, i) => {
  const x = 0.5 + i * 4.6;
  accentCard(s, x, 1.2, 4.4, 2.0, i === 0 ? HEX.teal : HEX.amber);
  T(s, q[0], { x: x + 0.3, y: 1.32, w: 3.9, h: 0.4, fontSize: 16, bold: true, color: i === 0 ? HEX.teal : HEX.amber });
  T(s, q[1], { x: x + 0.3, y: 1.75, w: 3.9, h: 1.4, fontSize: 19, bold: true, color: HEX.deep });
});
T(s, "Two ways a company could save", { x: 0.5, y: 3.45, w: 9.0, h: 0.4, fontSize: 17, bold: true, color: HEX.deep });
[["Route each request", "A small model reads the question and sends easy ones to a cheap AI."],
 ["Switch the default", "Replace an overpriced model with a cheaper one of similar quality."]].forEach((w, i) => {
  const x = 0.5 + i * 4.6;
  numDot(s, x, 3.95, i + 1, HEX.teal);
  T(s, [{ text: w[0] + ": ", options: { bold: true } }, { text: w[1] }], { x: x + 0.55, y: 3.88, w: 3.85, h: 1.1, fontSize: 15 });
});
notes(s, [
  "TIME: about 0:35 (slide 5 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: We asked two simple questions. First, how often is the expensive answer actually better? Second, how much could a company save by using cheaper models where they are good enough?",
  "THE TWO WAYS TO SAVE: A company can route each request, which means a small model reads the question and decides whether a cheap AI can handle it. Or it can switch the default: replace an overpriced model with a cheaper one of similar quality, once, for all requests. We test both.",
  "HOW THE DECK FOLLOWS: Slides 9 to 13 answer question 1. Slides 14 to 21 answer question 2. Slide 22 brings the answers together.",
]);

// ================= 6. Question and rules =================
s = content("Hypothesis: 95% of the quality for 40% less money", "Questions");
accentCard(s, 0.5, 1.2, 4.3, 3.75, HEX.teal);
T(s, "Hypothesis", { x: 0.8, y: 1.35, w: 3.8, h: 0.4, fontSize: 17, bold: true, color: HEX.teal });
T(s, "A company can keep at least 95% of premium quality while cutting AI spend by at least 40%.", { x: 0.8, y: 1.78, w: 3.8, h: 1.2, fontSize: 17, bold: true });
T(s, "Why these numbers", { x: 0.8, y: 3.1, w: 3.8, h: 0.4, fontSize: 17, bold: true, color: HEX.teal });
T(s, [{ text: "95%: ", options: { bold: true } }, { text: "users are unlikely to notice the difference.", options: { breakLine: true } },
  { text: "40%: ", options: { bold: true } }, { text: "a saving big enough to matter to a CFO." }], { x: 0.8, y: 3.52, w: 3.8, h: 1.3, fontSize: 15 });
const rules = [
  ["Test on an unseen month", "Train on April to June 2025. Test on July only."],
  ["No peeking at answers", "The router sees only the question, as a real router would."],
  ["Check for length bias", "Raters may just like longer answers. We measure and correct it."],
];
rules.forEach((r, i) => {
  const y = 1.25 + i * 1.25;
  numDot(s, 5.1, y, i + 1);
  T(s, r[0], { x: 5.7, y: y - 0.02, w: 3.8, h: 0.4, fontSize: 17, bold: true, color: HEX.deep });
  T(s, r[1], { x: 5.7, y: y + 0.4, w: 3.8, h: 0.75, fontSize: 15 });
});
notes(s, [
  "TIME: about 0:35 (slide 6 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Before looking at results, we wrote down a clear, testable target. Our hypothesis: keep at least 95% of premium quality and cut AI spend by at least 40%. On the right are the three rules we set so the numbers would hold up under questions.",
  "RULE 1, UNSEEN MONTH: A real router is built today and used on tomorrow's requests. So we trained on April to June and tested on July only. Testing on the training months would make results look better than they are.",
  "RULE 2, NO PEEKING: A real router decides before any AI answers, so it may use only the question. Using anything from the answers would be cheating (data leakage). We deleted the answer text from our data.",
  "RULE 3, LENGTH BIAS: People often prefer longer answers even when they are not better, and longer answers cost more because AI is billed per token. Ignoring this would reward wordy, expensive models.",
  "WHERE THE NUMBERS COME FROM: 95% and 40% are targets we set ourselves. 95% is a common bar for 'users will not notice the difference'. 40% is a saving large enough to matter to a CFO. 30 times is the Premium vs Budget price gap (slide 12).",
]);

pres.addSection({ title: "Method" });
// ================= 7. Method =================
s = content("How we analyzed it: six steps in R", "Method");
const mth = [["Score quality", "Bradley-Terry model (logistic regression), with a length-bias check", "Q1"],
  ["Map price vs quality", "k-means tiers and a value regression", "Q1"],
  ["Group the questions", "k-means on 16 features read from the question", "Q2"],
  ["Build the router", "Logistic regression, decision tree, random forest; a stricter re-test", "Q2"],
  ["Measure savings", "Cost-quality curves, bootstrap, model-switch analysis", "Q2"],
  ["Put dollars on it", "Monte Carlo simulation, payback by volume, a Shiny tool", "Q2"]];
mth.forEach((m, i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const x = 0.5 + col * 3.07, y = 1.2 + row * 1.95;
  accentCard(s, x, y, 2.9, 1.78, m[2] === "Q1" ? HEX.teal : HEX.amber);
  numDot(s, x + 0.22, y + 0.15, i + 1, m[2] === "Q1" ? HEX.teal : HEX.amber);
  T(s, m[2], { x: x + 2.2, y: y + 0.17, w: 0.55, h: 0.4, fontSize: 14, bold: true, color: m[2] === "Q1" ? HEX.teal : HEX.amber, align: "right" });
  T(s, m[0], { x: x + 0.25, y: y + 0.65, w: 2.55, h: 0.4, fontSize: 16, bold: true, color: HEX.deep });
  T(s, m[1], { x: x + 0.25, y: y + 1.03, w: 2.55, h: 0.72, fontSize: 13 });
});
notes(s, [
  "TIME: about 0:45 (slide 7 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Here is our analysis in six steps, each using a method from the course. Teal steps answer question 1, orange steps answer question 2.",
  "1. SCORE QUALITY: a Bradley-Terry model, fit as a logistic regression on 44,354 votes, gives every model one quality score, adjusted for who it faced. We also check whether longer answers win just for being longer.",
  "2. MAP PRICE VS QUALITY: k-means clustering sorts models into Premium, Mid and Budget tiers; a linear regression measures how much quality each 10x in price buys.",
  "3. GROUP THE QUESTIONS: k-means on 16 question-only features gives 6 question types, to see if any type clearly needs Premium.",
  "4. BUILD THE ROUTER: three prediction models (logistic regression, CART, random forest) estimate the chance that the Premium answer wins, using only the question. Trained on April to June, tested on July. Anurag then re-ran it with every choice frozen before July.",
  "5. MEASURE SAVINGS: cost-quality curves compare the router with always-Premium, always-Budget, random and rule-of-thumb routing; a bootstrap checks the edge is not luck; a switch analysis finds cheaper near-equals for popular models.",
  "6. PUT DOLLARS ON IT: a 10,000-draw Monte Carlo gives yearly savings for a company with 1 million requests a month, a payback analysis adds router costs, and a Shiny app lets anyone try it.",
]);

// ================= 8. Proof of work =================
s = content("We built every step in R: 9 scripts, run in order", "Method");
s.addImage({ path: SFIG("code_router.png"), x: 0.45, y: 1.2, w: 4.85, h: 4.85 * 770 / 1800, altText: "Screenshot of the router run log with test AUC for each model on the July month" });
s.addImage({ path: SFIG("code_quality.png"), x: 5.5, y: 1.2, w: 4.05, h: 4.05 * 1055 / 2000, altText: "Screenshot of the project files and the R code that fits the Bradley-Terry quality model" });
T(s, [
  { text: "Real run output of our router", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "6,150 training and 2,850 test votes; best July score 0.539, where 0.5 is a coin flip." },
], { x: 0.45, y: 3.45, w: 4.85, h: 1.3, fontSize: 15 });
T(s, [
  { text: "Our project files and code", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Quality scores: one logistic regression on 44,354 votes. Reruns in 3 minutes, seed 565." },
], { x: 5.5, y: 3.45, w: 4.05, h: 1.5, fontSize: 15 });
notes(s, [
  "TIME: about 0:20 (slide 8 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Everything you see in this deck comes from code we wrote. These are screenshots of our project, not mock-ups.",
  "RIGHT: The project folder and the R code that builds the quality scores. Each vote becomes one row. Each model gets a column: +1 if it was answer A, -1 if it was answer B. A logistic regression (glm with family binomial) then finds one strength per model. That is the Bradley-Terry model, the same method Chatbot Arena uses for its leaderboard.",
  "LEFT: The actual output of our router script. 6,150 training votes and 2,850 test votes. Premium won 46.9% of these votes. Cross-validated CART chose zero splits. And the test AUC for each model on July: 0.500 baseline, 0.518 rule of thumb, 0.539 logistic regression, 0.500 CART, 0.534 random forest.",
  "THE PIPELINE: 01 builds the vote table from 1.6 GB of raw files. 02 profiles it. 03 builds quality scores, tiers and the market map. 04 clusters the questions. 05 trains and tests the three router models. 06 runs the switch analysis and the Monte Carlo. 07 bootstraps the router against random routing. 08 and 09 draw the charts. A Shiny app (shiny/app.R) is the live tool. Scripts with random steps use seed 565, so a rerun gives the same numbers.",
]);

pres.addSection({ title: "Question 1" });
// ================= 9. Question 1 =================
s = pres.addSlide({ masterName: "TITLE_LIGHT", sectionTitle: "Question 1" });
s.addText("Question 1: How often is the expensive answer actually better?", { placeholder: "title" });
s.addText([
  { text: "First we score every model fairly, then map price against quality, then compare Premium with Budget head to head.", options: {} },
], { placeholder: "body" });
notes(s, [
  "TIME: about 0:10 (slide 9 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Question 1. To answer it fairly we first need a quality score for every model, then we compare Premium and Budget directly.",
]);

// ================= 10. Length bias =================
s = content("Doubling answer length lifts win odds 31%", "Question 1");
const lb = [["Claude Opus 4", 997, 1050], ["Claude Sonnet 4", 950, 1013], ["GPT-4.1", 1032, 1038], ["o3", 1097, 1123], ["Gemini 2.5 Pro", 1151, 1096], ["Grok 3", 1091, 1032]];
s.addChart(pres.charts.BAR, [
  { name: "Raw votes", labels: lb.map((r) => r[0]), values: lb.map((r) => r[1]) },
  { name: "Style-controlled", labels: lb.map((r) => r[0]), values: lb.map((r) => r[2]) },
], chartBase({ x: 0.4, y: 1.15, w: 5.7, h: 3.95, barDir: "bar", barGapWidthPct: 45, chartColors: [HEX.gray, HEX.teal], valAxisMinVal: 900, valAxisMaxVal: 1200,
  showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 12, showLegend: true, legendPos: "t", valAxisHidden: true, valGridLine: { style: "none" },
  showTitle: false, catAxisOrientation: "maxMin" }));
stat(s, 6.35, 1.2, 3.15, "+31%", "higher odds of winning when the same model's answer is twice as long", HEX.amber);
T(s, [
  { text: "The longer answer wins 61.4% of votes.", options: { bullet: true, breakLine: true } },
  { text: "Rankings move: Claude rises, wordy models fall.", options: { bullet: true, breakLine: true } },
  { text: "We use the style-controlled score.", options: { bullet: true } },
], { x: 6.35, y: 3.35, w: 3.15, h: 1.75, fontSize: 15, paraSpaceAfter: 4 });
notes(s, [
  "TIME: about 0:35 (slide 10 of 28; whole talk 15 minutes).",
  "BRIDGE FROM THE LAST SLIDE: Before we rank the models, we check that the votes are not just rewarding longer answers.",
  "WHAT WE DID: We gave every model one quality score, then checked whether answer length was inflating it.",
  "THE MODEL, BRADLEY-TERRY (fit as a logistic regression). Why: it is the standard way to rank players from head-to-head games; chess ratings work the same way, and Chatbot Arena uses it. Inputs: for each vote, which model was A, which was B, and who won. What it does: finds one strength score per model that best explains all wins and losses, adjusting for how strong each opponent was. Scale: 1000 is an average model; 100 points higher means about a 64% chance of winning.",
  "THE LENGTH CHECK: We fit the same model again and added the style differences between the two answers: the log of the length ratio, plus headers, lists and bold text.",
  "WHERE THE NUMBERS COME FROM. +31%: the length coefficient is 0.389 (standard error 0.017) per unit of log length ratio. Doubling length changes the log ratio by ln 2 = 0.693, so odds multiply by e to the power 0.389 x 0.693 = 1.31, a 31% rise, for the same model. 61.4%: across the 44,231 decisive votes where the two answers had different lengths, the longer one won 61.4%. Chart: each model's score from raw votes (gray) and after holding style equal (teal). Claude Opus 4 moves from 997 to 1050; Gemini 2.5 Pro from 1151 to 1096; Grok 3 from 1091 to 1032. Raw and controlled scores correlate at 0.81.",
  "WHY IT MATTERS: Long answers cost more, because AI is billed per token. Using raw scores would reward padding. Every later step uses the style-controlled score. LMArena's own default leaderboard made the same choice in 2025.",
]);

// ================= 11. Market map =================
s = content("Ten times the price buys only a 57% win chance", "Question 1");
s.addImage({ path: SFIG("market_map.png"), x: 0.35, y: 1.1, w: 6.1, h: 6.1 * 4.1 / 6.3, altText: "Scatter of model quality vs cost per 1,000 requests, colored by tier, with efficient frontier and regression line" });
T(s, [
  { text: "10x the cost = +49 points", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "That is a 57% win chance. Quality rises with price, but slowly (R² 0.40).", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "The step line = best value", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Models to its right pay for quality a cheaper model already gives: Claude Opus 4, Claude Sonnet 4, GPT-4.1." },
], { x: 6.65, y: 1.2, w: 2.9, h: 3.9, fontSize: 15 });
notes(s, [
  "TIME: about 0:45 (slide 11 of 28; whole talk 15 minutes).",
  "WHAT WE DID: For each model we worked out the cost of a typical request: a typical 26-token question times the input price, plus that model's own average answer length times the output price. Then we plotted cost against the style-controlled quality score.",
  "HOW TO READ THE CHART: Each dot is a model, colored by its price-quality tier (we explain how we built the tiers on the next slide). Further right is more expensive; the axis is a log scale, so each grid step is 10 times the price. Higher means people preferred its answers. The dashed line is the regression. The black step line is the efficient frontier: the best quality available at each price.",
  "THE MODEL, LINEAR REGRESSION. Why: to put one number on how much quality extra money buys. Input: log10 of cost per request (log, because prices range more than 100 times). Output: quality score. Fit: quality = 1138 + 48.9 x log10(cost). R squared 0.40, slope p-value below 0.001, on the 46 priced models with at least 300 votes.",
  "WHERE THE NUMBERS COME FROM. +49 points: the slope, 48.9 points per 10 times the cost. 57%: Bradley-Terry turns a score gap d into a win chance of 1 / (1 + 10^(-d/400)); for d = 48.9 that is 57%. R squared 0.40: price explains 40% of the quality differences; the other 60% depends on which model you pick. Frontier, in order of cost: Gemma 3n, QwQ-32B, Gemma 3 27B, Hunyuan TurboS, Gemini 2.5 Flash-Lite, Qwen3-235B, MiniMax M1, Kimi K2, o4-mini, o3.",
  "CAVEAT: Arena token counts cover only the visible answer. Reasoning models such as o3 also bill for hidden thinking tokens, so their real cost is higher and o3's spot on the frontier is flattering. The Monte Carlo (slide 21) tests this with a 1x to 3x multiplier.",
  "WHY IT MATTERS: Paying 10 times more for a 57% win chance is a weak deal. Any model right of the frontier is paying for quality a cheaper model already delivers. This sets up the switch strategy.",
]);

// ================= 12. Tiers =================
s = content("Premium costs 30x more, still loses 1 vote in 3", "Question 1");
table(s, [["Tier", "Models", "Avg quality", "Cost / 1,000 req", "Examples"],
  ["Premium", "11", "1071", "$12.90", "o3, Gemini 2.5 Pro, Grok 4, Claude Opus 4"],
  ["Mid", "18", "1012", "$3.54", "GPT-4.1, DeepSeek R1, Kimi K2, Claude Sonnet 4"],
  ["Budget", "17", "956", "$0.43", "Flash-Lite, Gemma 3, Llama 4, Claude 3.5 Haiku"]],
  0.5, 1.2, 9.0, [1.1, 0.85, 1.15, 1.6, 4.3], { fontSize: 15, rowH: 0.5 });
accentCard(s, 0.5, 3.4, 4.35, 1.6, HEX.teal);
T(s, [{ text: "How we built the tiers", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "k-means (k = 3) on quality and log cost. A second method, Ward clustering, agrees on 80% of models." }],
  { x: 0.75, y: 3.52, w: 3.95, h: 1.4, fontSize: 15 });
accentCard(s, 5.15, 3.4, 4.35, 1.6, HEX.amber);
T(s, [{ text: "What it means", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "A 115-point gap is a 66% win chance: Premium is better, but loses one vote in three at 30x the price." }],
  { x: 5.4, y: 3.52, w: 3.95, h: 1.4, fontSize: 15 });
notes(s, [
  "TIME: about 0:25 (slide 12 of 28; whole talk 15 minutes).",
  "WHAT WE DID: We sorted the models into price and quality tiers.",
  "THE MODEL, K-MEANS CLUSTERING. Why: we wanted the data to draw the tier lines, not our opinions. Inputs: each model's quality score and its log cost, both scaled so they count equally. It covers the 46 models that have a price and at least 300 votes. What it does: splits the models into 3 groups so that models in a group are as close as possible on quality and price. We named the groups by cost. Check: Ward hierarchical clustering, a different method, puts 80% of models in the same groups, so the tiers are stable.",
  "WHERE THE NUMBERS COME FROM. Average quality is the mean style-controlled score in each tier. Cost is the median cost per 1,000 requests. 30x: $12.90 / $0.43 = 30. 115 points: 1071 minus 956. 66%: 1 / (1 + 10^(-115/400)) = 66%. One vote in three: the 34% the stronger tier is expected to lose in decisive votes, from the score gap. This is a model estimate; the observed blind-test shares are on slide 13.",
  "WHY IT MATTERS: Premium is better on average, but the quality gap is small next to the price gap. That is the opening: on many requests, the budget answer is good enough. These tiers also define Premium and Budget for the router.",
]);

// ================= 13. One vote =================
s = content("Answer 1: Premium wins just 47% of blind tests", "Question 1");
const flow = [["Premium: 11 models, $12.90 per 1,000 requests", HEX.deep], ["Budget: 17 models, $0.43 per 1,000 requests", HEX.deep], ["Premium costs 30x more per request", HEX.deep]];
flow.forEach((f, i) => {
  const y = 1.25 + i * 1.12;
  accentCard(s, 0.5, y, 3.7, 0.9, HEX.teal);
  numDot(s, 0.75, y + 0.23, i + 1);
  T(s, f[0], { x: 1.35, y: y + 0.08, w: 2.75, h: 0.75, fontSize: 16, bold: true, valign: "middle" });
});
s.addChart(pres.charts.BAR, [
  { name: "Premium won", labels: ["Votes"], values: [46.9] },
  { name: "Budget won", labels: ["Votes"], values: [27.3] },
  { name: "Tie or both bad", labels: ["Votes"], values: [25.9] },
], chartBase({ x: 4.5, y: 1.15, w: 5.1, h: 2.1, barDir: "bar", barGrouping: "stacked", barGapWidthPct: 25, chartColors: [HEX.blue, HEX.green, HEX.gray],
  valAxisHidden: true, catAxisHidden: true, valGridLine: { style: "none" }, valAxisMaxVal: 100, showValue: true, dataLabelColor: HEX.white,
  dataLabelFontSize: 18, dataLabelFormatCode: "0.0\"%\"", showLegend: true, legendPos: "b", legendFontSize: 15 }));
T(s, [
  { text: "9,000 votes where a Premium model met a Budget model (English, one question, April to July 2025).", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "Paying 30x more bought a clearly better answer in fewer than half of the votes.", options: { bold: true, color: HEX.deep } },
], { x: 4.6, y: 3.4, w: 4.9, h: 1.6, fontSize: 15 });
notes(s, [
  "TIME: about 0:40 (slide 13 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Now the head-to-head. On the left are the two tiers from the last slide: Premium costs 30 times more per request. We took every vote where a Premium model met a Budget model. People picked the Premium answer only 47% of the time. That answers question 1: the expensive answer is clearly better in fewer than half of the cases.",
  "HOW TO READ THE CHART: We took every vote where a Premium-tier model faced a Budget-tier model. Blue is the share where people picked the Premium answer. Green is where they picked the Budget answer. Gray is no clear winner.",
  "WHERE THE NUMBERS COME FROM: 9,000 English, single-question votes from April to July 2025 where one model was Premium-tier and the other Budget-tier (tiers from slide 12). Premium won 46.9%, Budget won 27.3%, tie or both bad 25.9%. These shares are printed in our router log (05_router_log.txt, shown on slide 8).",
  "WHY TIES COUNT AGAINST PREMIUM HERE: If both answers are equally good, the extra money bought nothing. So we only count a clear Premium win as Premium being worth it.",
  "WHY IT MATTERS: This is the opening for saving money. If Premium is clearly better in fewer than half of the cases, many requests could go to a model that costs 30 times less.",
]);

pres.addSection({ title: "Question 2" });
// ================= 14. Question 2 =================
s = pres.addSlide({ masterName: "TITLE_LIGHT", sectionTitle: "Question 2" });
s.addText("Question 2: How much could a company save?", { placeholder: "title" });
s.addText([
  { text: "Answer 1: Premium wins only 47% of blind votes against a model 30 times cheaper.", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "Now we test the two ways to save: route each request, or switch the default model.", options: {} },
], { placeholder: "body" });
notes(s, [
  "TIME: about 0:15 (slide 14 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: So the answer to question 1 is: not often. Premium wins only 47% of blind votes. Question 2 is how much a company could save. We test the two ways: first routing each request, then switching the default.",
]);

// ================= 15. Router setup =================
s = content("The router has to decide before any model answers", "Question 2");
const steps = [["Question", "What the user typed"], ["Features", "11 tags, 13 text features, question type"], ["Model", "Logistic, CART, random forest"], ["Decision", "Low chance Premium wins: Budget"]];
steps.forEach((st, i) => {
  const x = 0.5 + i * 2.32;
  accentCard(s, x, 1.2, 2.0, 1.6, i === 3 ? HEX.amber : HEX.teal);
  T(s, st[0], { x: x + 0.22, y: 1.3, w: 1.7, h: 0.4, fontSize: 17, bold: true, color: HEX.deep });
  T(s, st[1], { x: x + 0.22, y: 1.72, w: 1.7, h: 1.0, fontSize: 15 });
  if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.04, y: 1.85, w: 0.24, h: 0.3, fill: { color: HEX.deep }, line: { color: HEX.deep } });
});
table(s, [["Setting", "Choice"],
  ["Votes", "Premium vs Budget, English, one question: 6,150 train (Apr to Jun), 2,850 test (Jul)"],
  ["Target", "1 = Premium answer won (46.9%); 0 = Budget won, tie or both bad"],
  ["Never used", "Answer text, answer length, answer formatting, July data"]],
  0.5, 3.05, 9.0, [1.6, 7.4], { fontSize: 15, rowH: 0.47 });
notes(s, [
  "TIME: about 0:25 (slide 15 of 28; whole talk 15 minutes).",
  "WHAT WE DID: We built the router: a prediction model that answers one question. Given only what the user typed, what is the chance the Premium answer will clearly win?",
  "INPUTS: 11 tags that come with the dataset (complexity, creativity, domain knowledge, problem solving, real-world, specificity, technical accuracy, creative writing, instruction following, math, code), 13 text features we computed (length, number of lines, code block, share of digits, question mark and keyword groups), and the question type (slide 16).",
  "TARGET: 1 if the Premium answer won; 0 if the Budget answer won, it was a tie, or both were bad. Premium won 46.9% of the 9,000 votes. 6,150 votes from April to June train the models; 2,850 July votes test them.",
  "WHY THREE MODELS: Logistic regression gives each input a weight, so it is easy to explain. CART, a decision tree, gives yes or no rules a manager can read. Random forest averages 500 trees, so it can catch combinations of inputs a single model misses. We tried all three to see whether a more flexible model finds more signal.",
  "THE DECISION: If the predicted chance is below a cut-off, the question goes to Budget; otherwise to Premium. The cut-off sets how much traffic goes to Budget.",
]);

// ================= 16. Router =================
s = content("The question barely predicts the winner (AUC 0.54)", "Question 2");
const cl = [["Advice, comparison", 0.504], ["Creative writing", 0.492], ["Detailed technical", 0.481], ["Pasted code", 0.470], ["Simple chat", 0.462], ["Math", 0.421]];
s.addChart(pres.charts.BAR, [{ name: "Premium won", labels: cl.map((r) => r[0]), values: cl.map((r) => r[1]) }],
  chartBase({ x: 0.4, y: 1.15, w: 5.5, h: 3.95, barDir: "bar", barGapWidthPct: 40, chartColors: [HEX.teal], valAxisMinVal: 0, valAxisMaxVal: 0.65,
    valAxisHidden: true, valGridLine: { style: "none" }, showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0%", showLegend: false, catAxisOrientation: "maxMin",
    showTitle: true, title: "How often Premium won, by question type" }));
accentCard(s, 6.1, 1.2, 3.4, 3.85, HEX.amber);
T(s, [
  { text: "AUC 0.54", options: { bold: true, color: HEX.amber, fontSize: 30, fontFace: "Cambria", breakLine: true } },
  { text: "best of logistic, tree and forest on July (0.5 = coin flip)", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "Why so weak", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Every type: 42% to 50%", options: { bullet: true, breakLine: true } },
  { text: "The winner depends on the answers, which the router cannot see", options: { bullet: true, breakLine: true } },
  { text: "Votes are partly taste", options: { bullet: true } },
], { x: 6.35, y: 1.3, w: 3.05, h: 3.7, fontSize: 14, paraSpaceAfter: 4 });
notes(s, [
  "TIME: about 0:35 (slide 16 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Our router reads only the question, because a real router must decide before any model answers. We tried three models: logistic regression, a decision tree (CART) and a random forest. Trained on April to June, tested on July. The question barely predicts who wins.",
  "THE INPUTS: 11 tags that come with the dataset (complexity, creativity, domain knowledge, problem solving, real-world, specificity, technical accuracy, creative writing, instruction following, math, code), 13 text features we computed (length, lines, code block, share of digits, question mark, keyword groups) and the question type. Target: 1 if the Premium answer won, 0 if Budget won, a tie, or both bad. 6,150 votes train the models; 2,850 July votes test them (slide 15).",
  "HOW TO READ THE CHART: We grouped questions into 6 types with k-means on 16 question-only features (fit on April to June). Each bar is how often the Premium answer won for that type: advice 50%, creative writing 49%, detailed technical 48%, pasted code 47%, simple chat 46%, math 42%. No type clearly needs Premium, so there is no simple rule to learn.",
  "WHAT AUC MEANS: Take one question where Premium won and one where it did not. AUC is the chance the model ranks the first one higher. 0.5 is a coin flip, 1.0 is perfect.",
  "WHERE THE NUMBERS COME FROM (our router log; slide 8 shows it): baseline 0.500, rule of thumb (code, math or complex and technical to Premium) 0.518, logistic regression 0.539, random forest 0.534. Cross-validated CART chose zero splits, so its AUC is 0.500; a forced 3-level tree reaches only 0.525. In logistic regression only one input is significant, specificity (coefficient -0.258, p = 0.002). Anurag's stricter re-test (slide 18) also finds July AUCs of 0.52 to 0.55.",
  "WHY SO WEAK: Premium wins are spread across every question type. Whether a person prefers A or B depends on how each model answered that day, which the router cannot see. And votes are partly personal taste.",
  "WHY IT MATTERS: A question-only router cannot save much money safely. The next two slides put numbers on that.",
]);

// ================= 17. Cost-quality curve =================
s = content("First test: routing saves 18%, short of the 40% target", "Question 2");
s.addImage({ path: SFIG("cost_quality.png"), x: 0.35, y: 1.1, w: 6.1, h: 6.1 * 4.1 / 6.3, altText: "Cost vs quality curves for our router, random routing and a longest-prompt rule, with the target zone" });
T(s, [
  { text: "Quality score", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Answer served won = 1, tie = 0.5, lost = 0.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "At 95% quality", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Router saves 18%. Random saves 13.5%.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "The prize is real", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Perfect hindsight would save 79%." },
], { x: 6.65, y: 1.2, w: 2.9, h: 3.9, fontSize: 15 });
notes(s, [
  "TIME: about 0:35 (slide 17 of 28; whole talk 15 minutes).",
  "WHAT WE DID: We turned the router's predictions into money. We ranked the 2,850 July votes by the router's chance that Premium wins. The top share goes to Premium, the rest to Budget. For each share we worked out the cost and the quality.",
  "HOW WE SCORE QUALITY: The answer we would have served scores 1 if people preferred it, 0.5 for a tie, and 0 if it lost. Quality kept = that average divided by the average for always using Premium (0.602). Always using Budget averages 0.398, which is 66% of Premium.",
  "HOW TO READ THE CHART: Moving left saves money; moving down loses quality. The green box is the target. Blue is our router (random forest), gray is random routing, orange is a rule that sends the longest questions to Premium.",
  "WHERE THE NUMBERS COME FROM: 18%: the router can send 24% of questions to Budget and keep 95.2% of quality; cost falls to 81.7% of always-Premium, an 18.3% saving. Savings are smaller than the 24% moved, likely because the questions kept on Premium have longer, costlier answers (not tested directly). 13.5%: random routing at the same 95% bar. Logistic regression saves 11.6% and the longest-question rule 11.5%, both below random. A rule sending code, math and complex questions to Premium sends 57% there and reaches only 87.8% quality. 79%: a router that knew the winner in advance (not drawn) would save 79.1% at 96% quality. To save 40% our router must send about half the questions to Budget, and quality falls to about 86%.",
  "BE HONEST ABOUT THIS: We picked the 76% operating point by reading the July curve, so the 18% is a slightly optimistic, after-the-fact number. Our teammate Anurag re-ran the study with every choice frozen before July (slide 18). The conclusion holds.",
  "WHY IT MATTERS: The prize is large, but the question alone captures little of it. Getting closer would need signals beyond the question text.",
]);

// ================= 18. Frozen re-test (Anurag) =================
s = content("Stricter re-test: best router saves 43% at 94.8%", "Question 2");
table(s, [["Router", "What it reads", "Quality kept", "Savings", "Meets 95% and 40%?"],
  ["Random", "Nothing", "94.8%", "11.9%", "No"],
  ["Forest", "Question only", "99.2%", "4.4%", "Quality yes, savings no"],
  ["Logistic", "Question only", "93.6%", "12.6%", "No"],
  ["Pair-aware logistic", "Question + which two models", "94.8%", "42.9%", "Misses quality by 0.2"],
  ["Rule chosen in June", "Pair + prices", "91.7%", "57.0%", "Savings yes, quality no"]],
  0.5, 1.15, 9.0, [1.95, 2.55, 1.2, 1.0, 2.3], { fontSize: 14, rowH: 0.43 });
s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 1.15 + 4 * 0.43, w: 9.0, h: 0.43, fill: { type: "none" }, line: { color: HEX.amber, width: 3 } });
T(s, [
  { text: "Closest to the target: ", options: { bold: true, color: HEX.deep } },
  { text: "43% savings at 94.8% quality. Its edge comes from knowing which models are paired, which is the default-model choice. The June pick kept 97.8% in June but 91.7% in July." },
], { x: 0.5, y: 3.88, w: 9.0, h: 0.8, fontSize: 15 });
T(s, "All choices frozen before July: fit Apr to May, calibrate Jun 1 to 15, choose Jun 16 to 30, test once on 1,036 July votes. Re-test by Anurag Muppala.",
  { x: 0.5, y: 4.68, w: 9.0, h: 0.5, fontSize: 13, color: HEX.mute });
notes(s, [
  "TIME: about 0:45 (slide 18 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Our teammate Anurag stress-tested our router. In our first study we picked the operating point by looking at the July results, which flatters the router. So he froze every choice before July and tested once on July.",
  "HOW HE DID IT: Tiers were built on April and May only (31 models). Models were fit on April to May (2,446 votes), probabilities were calibrated on June 1 to 15 (885 votes), and the cut-off was chosen on June 16 to 30 (661 votes) to keep 95% quality. Then everything was frozen and replayed once on July (1,036 Premium vs Budget votes). He also tested routers that know which two models are paired and their prices, not just the question.",
  "WHERE THE NUMBERS COME FROM (validation/results/july_policies.csv, at the 95% target): Random 94.85% quality (shown as 94.8%), 11.87% savings. Question-only random forest 99.23%, 4.39%. Question-only logistic 93.56%, 12.60%. Logistic with the model pair 94.79%, 42.93%. The rule chosen in June (estimated quality gain per extra dollar) 91.72%, 56.97%; its bootstrap range is 87.1% to 96.5% quality and 52.1% to 61.6% savings. Pair-aware logistic has the best July AUC, 0.550.",
  "WHY THE NUMBERS DIFFER FROM SLIDE 17: Different cohort. Tiers built on April and May give 1,036 July votes instead of 2,850, so do not compare the rows one for one.",
  "HOW TO READ THE TABLE: The last column asks whether each router meets both parts of our hypothesis. The boxed row, the pair-aware logistic regression, is the closest: 42.9% savings at 94.79% quality, 0.21 points under the 95% bar. It reads the question plus which two models are in the vote, along with their historical strength, token counts and expected cost.",
  "WHY IT MATTERS: The re-test agrees with our main finding. Routers that only read the question save little. The big savings come from knowing which models are involved and what they cost, which is exactly the default-model decision. Inside one company the router always chooses between the same two models, so most of this edge turns into the question of which cheap model to pair with. Even the best router did not meet both 95% quality and 40% savings.",
  "LAUNCH GATE (from Anurag's deck): the rule chosen in June kept 97.76% of quality in late June, so it qualified, then kept only 91.72% in July. Its bootstrap range, 87.1% to 96.5%, dips below the 95% bar, so there is not enough evidence to promise 95% (validation/results/locked_choices.csv and uncertainty.csv). A rule that passes validation can still fail on new traffic: test on your own requests before you commit.",
  "NEXT: even if quality were fine, a router costs money to build and run. The next slide shows when it pays."
]);

// ================= 19. Payback =================
s = content("A router pays off only at high volume", "Question 2");
s.addChart(pres.charts.BAR, [{ name: "Net yearly savings ($K)", labels: ["100K a month", "1M a month", "5M a month"], values: [-48.6, 54.0, 509.9] }],
  chartBase({ x: 0.4, y: 1.15, w: 5.6, h: 3.95, barDir: "col", barGapWidthPct: 55, chartColors: [HEX.teal], valAxisMinVal: -100, valAxisMaxVal: 600,
    valAxisHidden: true, valGridLine: { style: "none" }, showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '"$"#,##0"K"',
    showLegend: false, showTitle: true, title: "Net yearly savings after router costs" }));
accentCard(s, 6.25, 1.2, 3.25, 3.85, HEX.amber);
T(s, [
  { text: "526K", options: { bold: true, color: HEX.amber, fontSize: 36, fontFace: "Cambria", breakLine: true } },
  { text: "requests a month to break even", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "Assumes $60K to build and maintain in year one, plus $0.20 per 1,000 requests to run it.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "Before counting any quality loss.", options: { bold: true } },
], { x: 6.5, y: 1.3, w: 2.9, h: 3.7, fontSize: 14 });
notes(s, [
  "TIME: about 0:30 (slide 19 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Savings on the model bill are not profit. A router costs money to build, maintain and run. This chart, from Anurag's analysis, asks when the router pays for itself.",
  "HOW TO READ THE CHART: Each bar is the net saving in the first year for a company sending 100,000, 1 million or 5 million requests a month, after paying for the router. At 100,000 requests a month the company loses about $49K. At 1 million it gains about $54K. At 5 million it gains about $510K.",
  "WHERE THE NUMBERS COME FROM (validation/results/business_scenarios.csv): It uses the rule chosen in June, which cut July model spend from $17.02 to $7.33 per 1,000 requests, a gross saving of about $0.0097 per request. Assumed costs: $60,000 fixed in year one (for example $40,000 to build and $20,000 to maintain) and $0.20 per 1,000 requests to run the routing. Break-even = 60,000 / (12 x (0.0097 - 0.0002)) = about 526,000 requests a month.",
  "WHAT IF: A lean $12,000 build breaks even near 105,000 requests a month. If both model prices fall 40%, the $60,000 case needs about 890,000; if they rise 40%, about 374,000. These cost inputs are planning assumptions, not quotes.",
  "THE CATCH: This is the most aggressive rule, which saves 57% but missed the 95% quality bar. A question-only router saves far less (4% to 18%), so it needs far more volume to pay off. None of this counts the cost of worse answers: one extra $5 support contact per 1,000 requests would cost $60,000 a year at 1 million requests a month.",
  "WHY IT MATTERS: For most companies, switching the default is cheaper and simpler than building a router. That is the next slide.",
]);

// ================= 20. Switch =================
s = content("6 of 7 popular defaults have a far cheaper near-equal", "Question 2");
table(s, [["Default model", "Cost / 1,000", "Switch to", "Its cost", "Quality kept", "Savings"],
  ["Claude Opus 4", "$38.69", "MiniMax M1", "$1.47", "97%", "96%"],
  ["Claude Sonnet 4", "$7.26", "Gemini 2.5 Flash-Lite", "$0.49", "96%", "93%"],
  ["GPT-4.1", "$5.73", "Qwen3-235B", "$0.64", "98%", "89%"],
  ["Grok 4", "$20.15", "o4-mini", "$2.88", "97%", "86%"],
  ["ChatGPT-4o latest", "$11.16", "o4-mini", "$2.88", "99%", "74%"],
  ["Gemini 2.5 Pro", "$13.59", "o3", "$7.10", "117%", "48%"],
  ["o3", "$7.10", "none cheaper", "", "", "0%"]],
  0.5, 1.15, 9.0, [1.85, 1.15, 2.3, 1.05, 1.45, 1.2], { fontSize: 14, rowH: 0.4 });
T(s, "Quality kept = expected vote share of the cheaper model divided by the default's (over 100% = cheaper model expected to win). Based on Arena scores: confirm with an A/B test.",
  { x: 0.5, y: 4.45, w: 9.0, h: 0.7, fontSize: 14, color: HEX.mute });
notes(s, [
  "TIME: about 0:35 (slide 20 of 28; whole talk 15 minutes).",
  "WHAT WE DID: A second strategy. Instead of deciding question by question, change the default model once.",
  "HOW: For each popular premium model we looked at every cheaper model. Bradley-Terry turns the quality score gap into an expected win chance. Quality kept = the cheaper model's expected vote share divided by the default's. We picked the cheapest model that keeps at least 95%.",
  "WHERE THE NUMBERS COME FROM: Savings = 1 minus (new cost / old cost) per 1,000 requests. Opus 4: 1 - 1.47 / 38.69 = 96%. Sonnet 4: 1 - 0.49 / 7.26 = 93%. GPT-4.1: 1 - 0.64 / 5.73 = 89%. Grok 4: 1 - 2.88 / 20.15 = 86%. ChatGPT-4o: 1 - 2.88 / 11.16 = 74%. Gemini 2.5 Pro: 1 - 7.10 / 13.59 = 48%. o3 is on the efficient frontier, so nothing cheaper keeps 95%. That is why it is 6 of 7.",
  "BE CAREFUL WITH: These use style-controlled scores. On raw scores, the top three rows still pass (136%, 155%, 112%), but Grok 4, ChatGPT-4o and Gemini 2.5 Pro do not (65%, 79%, 73%). All of this rests on Arena scores, not a held-out test, so a company should A/B test before switching.",
  "WHY IT MATTERS: This is where the hypothesis is met: 6 of 7 defaults keep 95% of quality and save 48% to 96%.",
]);

// ================= 21. Monte Carlo =================
s = content("Switching away from Opus 4 beats routing by far", "Question 2");
s.addImage({ path: SFIG("monte_carlo.png"), x: 0.4, y: 1.15, w: 9.2, h: 9.2 * 4.0 / 9.0, altText: "Median and 90% range of yearly savings for the router and three model switches" });
notes(s, [
  "TIME: about 0:30 (slide 21 of 28; whole talk 15 minutes).",
  "WHAT WE DID: We put dollar values on both strategies for a company sending 1 million requests a month.",
  "THE METHOD, MONTE CARLO SIMULATION. Why: the future is uncertain, so one single guess would mislead. We ran 10,000 possible futures. Inputs varied in each draw: monthly volume (0.8 to 1.2 million requests), future price cuts (0% to 40%), hidden reasoning tokens for thinking models (1x to 3x, because Arena does not count them), and the mix of request types (resampled from July). What it does: works out the yearly saving in each future, so we get a range instead of one number.",
  "CAVEAT ON 7x: $357K / $50K is about 7, but the two start from different bills. The Opus switch starts from Opus 4 at $38.69 per 1,000 requests; the router starts from the average Premium model at $18.20. So 7x compares two companies, not two options for one company.",
  "KEEP IT IN SYNC: The router's $50K uses our first test (18% savings). The stricter re-test (slide 18) found smaller savings for question-only routers, so treat $50K as an upper estimate. The gap to switching only grows.",
  "HOW TO READ THE CHART: The dot is the median saving across 10,000 futures. The bar is the 90% range (5th to 95th percentile).",
  "WHERE THE NUMBERS COME FROM: Router about $50K a year ($30K to $81K). Switching Claude Opus 4 to MiniMax M1 about $357K ($256K to $485K). Opus 4 costs $38.69 per 1,000 requests, so 12 million requests a year cost about $464K at list price. In the simulation, after future price cuts, the median Opus bill is about $386K, and the switch removes about 92% of it (96% before adding hidden reasoning tokens, since MiniMax M1 is a thinking model). 7x: $357K / $50K. Smaller switches: Sonnet 4 to Flash-Lite $62K, GPT-4.1 to Qwen3-235B $42K.",
  "WHY IT MATTERS: Even the worst case of the Opus switch ($256K) beats the best case of the router ($81K). The risk of switching is quality, not cost, so we recommend an A/B test first.",
]);

pres.addSection({ title: "Findings" });
// ================= 22. Answer first =================
s = content("What we found: switching the default beats routing", "Findings");
stat(s, 0.5, 1.2, 2.85, "47%", "Q1: of blind Premium vs Budget votes go to Premium. The rest: Budget wins, tie or both bad.", HEX.teal);
stat(s, 3.575, 1.2, 2.85, "43%", "Q2, routing: best router saves this at 94.8% quality. Question alone: 4% to 18%.", HEX.amber);
stat(s, 6.65, 1.2, 2.85, "48–96%", "Q2, switching: saved by moving to a cheaper default with 95% of the quality.", HEX.teal);
T(s, [
  { text: "Hypothesis: keep 95% of premium quality and cut spend by 40% or more.", options: { bold: true, breakLine: true } },
  { text: "Routing: close, not met (best: 43% at 94.8%).  Switching the default: met for 6 of 7.", options: { breakLine: true } },
  { text: "We also built a live tool: type a prompt and see the right model and the yearly bill.", options: { bold: true, color: HEX.teal } },
], { x: 0.5, y: 3.45, w: 9.0, h: 1.65, fontSize: 17, paraSpaceAfter: 8 });
notes(s, [
  "TIME: about 0:40 (slide 22 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Here are the answers to our two questions, in three numbers, and the verdict on our hypothesis.",
  "47%: In a blind vote between a Premium model and a Budget model, people picked the Premium answer only 47% of the time. In the other 53% the Budget answer won (27%) or there was no clear winner (26%, tie or both bad). Careful: do not say the cheap model won 53%. It won 27%.",
  "43% (AND 4% TO 18%): A router decides, question by question, which AI should answer. Routers that read only the question saved 18% in our first test (random routing: 13.5%) and 4% to 13% in Anurag's stricter re-test. Anurag's best router also knows which two models are being compared; it saved 42.9% at 94.8% quality, just 0.2 points under our 95% bar. So routing comes close but does not meet the hypothesis.",
  "48% to 96%: Replacing an overpriced default with a cheaper model of nearly the same quality saves 48% to 96%.",
  "WHERE THE NUMBERS COME FROM. 47%: 9,000 English, single-question votes where a Premium-tier model met a Budget-tier model, April to July (Premium won 46.9%, Budget won 27.3%, tie or both bad 25.9%). 18%: the router on the unseen July month; it can send 24% of questions to Budget and still keep 95.2% of quality, which cuts cost by 18.3% (slide 17). It saves less than the 24% it moves, likely because the questions it keeps on Premium have longer, costlier answers (we did not test this directly). 48% to 96%: the switch table (slide 20), savings = 1 minus the cheaper model's cost divided by the default's cost. Claude Opus 4 to MiniMax M1 is $38.69 to $1.47 per 1,000 requests, so 96%. Gemini 2.5 Pro to o3 is $13.59 to $7.10, so 48%. The 7th model, o3, has no cheaper near-equal.",
  "WHY IT MATTERS: The best router comes close to the target but does not reach it, and its edge comes from knowing which models are paired, which is really the default-model choice. Picking the right default model does reach the target. So the first question for a company is which model it uses by default, not how clever its routing is.",
  "STRESS TEST: Anurag re-ran the routers with every choice frozen before July (slide 18). Question-only routers saved 4% to 13%; his pair-aware router saved 42.9% at 94.8% quality. No router kept 95% quality while saving 40%.",
  "THE TOOL: Next we show the tool we built so a manager can run this for their own company.",
]);

// ================= 23. Real world =================
s = content("Real world: OpenAI, AWS and Microsoft already route", "Findings");
const rw = [["OpenAI, 2025", "GPT-5 has a built-in real-time router that sends each chat to a fast model or a reasoning model."],
  ["Amazon AWS", "Bedrock Intelligent Prompt Routing picks a model per prompt; AWS claims up to 30% lower cost."],
  ["Microsoft", "The Foundry model router sends each prompt to a model, in balanced, cost or quality mode."],
  ["Berkeley / LMSYS", "RouteLLM research: 95% of GPT-4 quality with 26% of calls to GPT-4 (MT Bench)."]];
rw.forEach((r, i) => {
  const y = 1.2 + i * 0.97;
  card(s, 0.5, y, 5.3, 0.85);
  T(s, r[0], { x: 0.65, y: y + 0.07, w: 1.6, h: 0.72, fontSize: 14, bold: true, color: HEX.teal, valign: "middle" });
  T(s, r[1], { x: 2.3, y: y + 0.07, w: 3.4, h: 0.72, fontSize: 13, valign: "middle" });
});
accentCard(s, 6.05, 1.2, 3.45, 3.83, HEX.amber);
T(s, [
  { text: "Who benefits most", options: { bold: true, color: HEX.deep, fontSize: 17, breakLine: true } },
  { text: "High volume: 526K+ requests a month repays a $60K router (slide 19)", options: { bullet: true, breakLine: true } },
  { text: "Many simple requests, like support chat: Klarna's assistant handled 2.3M chats in its first month", options: { bullet: true, breakLine: true } },
  { text: "Repetitive, easy-to-check tasks: just switch the default", options: { bullet: true } },
], { x: 6.3, y: 1.32, w: 3.1, h: 3.65, fontSize: 13, paraSpaceAfter: 6 });
notes(s, [
  "TIME: about 0:40 (slide 23 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: This is not just a class idea. The biggest AI platforms already route requests. OpenAI built a router into GPT-5. AWS and Microsoft sell routing as a cloud feature. And the published claims match what we found: routing saves money, but the savings depend heavily on the traffic mix.",
  "SOURCES, IN ORDER: (1) OpenAI GPT-5 system card, August 2025: GPT-5 is a system with a fast model, a deeper reasoning model and a real-time router that picks between them based on conversation type, complexity, tool needs and explicit intent. (2) AWS, Amazon Bedrock Intelligent Prompt Routing (preview December 2024): routes within one model family and says it can reduce costs by up to 30% without compromising accuracy; AWS notes results vary by workload. (3) Microsoft Learn, Foundry model router: a trained model that routes each prompt in real time, with balanced, cost and quality modes; Microsoft has not published an average savings figure. (4) RouteLLM, LMSYS and UC Berkeley, July 2024 (arXiv 2406.18665, ICLR 2025): on MT Bench a router reached 95% of GPT-4 quality with 26% of calls to GPT-4, about 48% cheaper than random routing. The often-quoted 'up to 85%' is a best case on one benchmark. (5) Also: Accenture invested in the router startup Martian in September 2024 to add routing to its client 'switchboard' service.",
  "WHO BENEFITS: High-volume teams with mixed workloads, because a router has fixed costs (our payback slide: about 526,000 requests a month to break even under illustrative costs). Customer support is the classic case: Klarna said in February 2024 that its AI assistant handled 2.3 million conversations, two-thirds of its customer service chats, in its first month. That is the kind of volume where routing or a cheaper default pays. Small teams with repetitive, easy-to-review tasks should simply test one cheaper default. Regulated or costly-error workflows need human checks before any switch.",
  "CAREFUL: Vendor numbers are vendor claims, measured on their own tests. We cite them as evidence that routing is used in practice, not as proof of a specific saving.",
]);

// ================= 24. Act now =================
s = content("Act now: cheaper models keep catching up", "Findings");
const an = [["280x", "drop in the cost of GPT-3.5-level performance, Nov 2022 to Oct 2024", "Stanford AI Index 2025"],
  ["~10x", "a year: how fast the price of a fixed level of capability falls", "a16z 2024; Epoch AI: 13x"],
  ["1.7%", "gap between open and closed models on some benchmarks, down from 8% in a year", "Stanford AI Index 2025"],
  ["97%", "of Claude Opus 4's quality from MiniMax M1, at 4% of the price ($1.47 vs $38.69)", "Our data, 2025"]];
an.forEach((a, i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.5 + col * 4.6, y = 1.15 + row * 1.55;
  card(s, x, y, 4.4, 1.4);
  T(s, a[0], { x: x + 0.2, y: y + 0.12, w: 1.45, h: 0.8, fontSize: 30, bold: true, color: i === 3 ? HEX.amber : HEX.teal, fontFace: "Cambria", valign: "middle" });
  T(s, a[1], { x: x + 1.7, y: y + 0.1, w: 2.6, h: 0.9, fontSize: 13, valign: "middle" });
  T(s, a[2], { x: x + 1.7, y: y + 1.0, w: 2.6, h: 0.32, fontSize: 11, color: HEX.mute, italic: true });
});
T(s, [
  { text: "So: ", options: { bold: true, color: HEX.deep } },
  { text: "recheck the default every quarter. A model that was best value last year may now cost 10x more than a near-equal." },
], { x: 0.5, y: 4.32, w: 9.0, h: 0.75, fontSize: 15 });
notes(s, [
  "TIME: about 0:40 (slide 24 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: The case for switching gets stronger every month. Cheaper models keep catching up with the best ones, so a company that checks its default regularly can keep cutting its bill. That is why we say: do not wait, and recheck every quarter.",
  "SOURCES: 280x: Stanford HAI AI Index 2025. The cost of querying a model that scores like GPT-3.5 on MMLU (64.8%) fell from $20 per million tokens in November 2022 to $0.07 by October 2024 (Gemini 1.5 Flash-8B), more than 280-fold. 10x a year: a16z, 'LLMflation', November 2024: the price of a fixed level of LLM performance falls about 10x per year. Epoch AI's later analysis finds about 13x per year (about 47% per quarter), and notes the pace has been slowing; its March 2025 analysis found 9x to 900x per year depending on the benchmark. 1.7%: AI Index 2025, open-weight models narrowed the gap with closed models from 8% to 1.7% on some benchmarks in a single year.",
  "OUR OWN DATA: In our mid-2025 data, MiniMax M1 keeps 96.5% of Claude Opus 4's style-controlled quality score at $1.47 per 1,000 requests against $38.69, which is 3.8% of the price (slide 20).",
  "CAREFUL, IF ASKED: These falling prices are for a fixed level of capability. The very newest frontier models are not getting cheaper; one MIT study (Gundlach et al., 2025) finds the price of running frontier models rising, partly because reasoning models use many more tokens. That is exactly why a company should re-test: the best value moves, and hidden reasoning tokens must be measured, not assumed.",
]);

// ================= 25. The tool =================
s = content("Our tool: pick the model, see the yearly bill", "Findings");
const inH = 3.75, inW = inH * 775 / 1107;
s.addImage({ path: SFIG("app_inputs.png"), x: 0.55, y: 1.2, w: inW, h: inH, altText: "Tool inputs: prompt box, cut-off slider and requests per month" });
s.addShape(pres.shapes.RECTANGLE, { x: 0.55, y: 1.2, w: inW, h: inH, fill: { type: "none" }, line: { color: HEX.line, width: 1 } });
const outW = 3.95, dH = outW * 385 / 1105, cH = outW * 630 / 1105;
s.addImage({ path: SFIG("app_decision.png"), x: 3.4, y: 1.2, w: outW, h: dH, altText: "Tool output: send to a Budget model, with chance and cost per request" });
s.addImage({ path: SFIG("app_cost.png"), x: 3.4, y: 1.2 + dH + 0.1, w: outW, h: cH, altText: "Tool output: yearly cost table and pass or fail on the 95% quality bar" });
[[1, 1.85], [2, 3.05], [3, 4.25]].forEach(([n, y]) => numDot(s, 0.1, y, n, HEX.amber));
numDot(s, 7.15, 1.35, "A", HEX.teal); numDot(s, 7.15, 2.95, "B", HEX.teal);
T(s, [
  { text: "You change", options: { bold: true, color: HEX.amber, breakLine: true } },
  { text: "1 Your prompt", options: { breakLine: true } },
  { text: "2 Cut-off", options: { breakLine: true } },
  { text: "3 Requests a month", options: { breakLine: true } },
  { text: "4 Prompt tags", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "You get", options: { bold: true, color: HEX.teal, breakLine: true } },
  { text: "A Budget or Premium, and cost per request", options: { breakLine: true } },
  { text: "B Yearly bill, quality kept, pass or fail" },
], { x: 7.7, y: 1.25, w: 1.9, h: 3.8, fontSize: 14, paraSpaceAfter: 3 });
notes(s, [
  "TIME: about 1:00 (slide 25 of 28; whole talk 15 minutes).",
  "WHAT WE BUILT: Besides the analysis, we built a working tool in R Shiny (R's way of making a small interactive web page). It turns the router into something a manager can use: type a prompt and see which model it should go to, why, and what that choice costs a year. These are screenshots of the real app.",
  "WHAT YOU CAN CHANGE (amber numbers): 1. The prompt. 2. The cut-off slider: the router gives every prompt a chance that the Premium answer would win; if that chance is below the cut-off, the prompt goes to Budget. 3. Requests per month, so the bill matches your company. 4. The prompt tags (code, math, creative writing and so on), which the app guesses from keywords and you can correct.",
  "WHAT YOU GET (teal letters): A. The decision, the chance that Premium wins and the cost of this one request. B. A yearly cost table for always-Premium, always-Budget and the router at your cut-off: the share sent to Budget, the quality kept, the yearly cost and the savings, plus whether you still meet the 95% quality bar.",
  "WHERE THE NUMBERS COME FROM: The example 'Translate good morning into Spanish' gets an 18% chance of a Premium win, so it goes to Budget. Cost per request: Premium about $0.0182 and Budget about $0.0006, the average cost of the Premium and Budget models in the July test votes (30x apart). The yearly table applies your cut-off to the 2,850 July test votes, so quality and savings are measured on a month the model never saw. At the default cut-off of 0.346: 24% to Budget, 95.2% quality, $178,418 a year against $218,409 for always-Premium, a saving of about $40K.",
  "SECOND TOOL: Anurag also built a planning app (shiny::runApp(\"validation\")). You pick a policy and a quality target, then enter monthly volume, fixed cost, overhead per request and a price multiplier. It replays July and shows net savings, break-even volume and whether the policy met the quality floor.",
  "HOW TO READ THE CHANCE: Treat it as a rough signal, not a promise. The router's AUC is about 0.54 (slide 16).",
  "DEMO SCRIPT (about 1 minute): Type hi: 3% chance, Budget. Type a short translation: 18%, Budget. Pick the buggy code example: 57%, Premium. Then move the slider right and watch the savings go up and quality go down.",
  "IF ASKED WHY THE TOOL SAYS $40K BUT SLIDE 21 SAYS $50K: The tool shows one July estimate at list prices. The Monte Carlo also varies volume, future price cuts and hidden reasoning tokens, which make Premium more expensive, so its middle estimate is a bit higher.",
]);

pres.addSection({ title: "Close" });
// ================= 26. Checklist =================
s = content("What to do: fix the default first, in 6 steps", "Close");
const check = [
  ["Know your bill", "Model, requests a month and cost per request, from the invoice."],
  ["Place it on the market map", "Right of the frontier means you pay for quality a cheaper model gives."],
  ["Shortlist 2 or 3 cheaper models", "Keep those with 95% or more of your model's quality score."],
  ["Test on your own traffic", "Blind-test one cheaper model. Track resolution, repeat contacts, time to finish."],
  ["Count hidden costs", "Reasoning tokens, switching effort and engineering time."],
  ["Switch, monitor, recheck", "Recheck each quarter. Shadow-test a router only at high volume."],
];
check.forEach((c, i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = 0.5 + col * 4.6, y = 1.2 + row * 1.28;
  accentCard(s, x, y, 4.4, 1.13, i === 3 ? HEX.amber : HEX.teal);
  numDot(s, x + 0.22, y + 0.33, i + 1, i === 3 ? HEX.amber : HEX.teal);
  T(s, c[0], { x: x + 0.8, y: y + 0.1, w: 3.5, h: 0.38, fontSize: 16, bold: true, color: HEX.deep });
  T(s, c[1], { x: x + 0.8, y: y + 0.48, w: 3.5, h: 0.62, fontSize: 14 });
});
notes(s, [
  "TIME: about 0:35 (slide 26 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: If you take one thing away, it is this checklist. It works for a company that overspends on Premium and for one that uses only cheap models.",
  "1. KNOW YOUR BILL: From your AI provider's invoice: which model, how many requests a month, and the cost per request.",
  "2. PLACE IT ON THE MARKET MAP: Look up its quality score (public leaderboards such as LMArena) and its cost per request. If cheaper models sit at about the same height, you are right of the frontier and overpaying (slide 11).",
  "3. SHORTLIST: Pick 2 or 3 cheaper models that keep at least 95% of the quality. Use our method: the score gap turns into an expected win chance, 1 / (1 + 10^(-gap/400)) (slide 20).",
  "4. TEST ON YOUR OWN TRAFFIC (the step that matters most, because Arena voters are not your customers): First an offline test: run a few hundred real past requests through your model and the candidates, and have your team or an AI judge compare the answers blind. Then a live A/B test: send 5% to 10% of real traffic to the cheaper model for a few weeks. Track what the business feels: resolution rate, repeat contacts, time to completion, complaints and escalations to a human. As Anurag\'s deck puts it, an answer that triggers a second support contact can erase the token savings.",
  "5. COUNT HIDDEN COSTS: Reasoning models bill for hidden thinking tokens, so measure real tokens, not list prices. Include the engineering time to switch.",
  "6. SWITCH, MONITOR, RECHECK: Keep the quality metrics running and recheck every quarter, because prices fall and new models arrive quickly. Only then consider a router: first shadow-score the same requests without serving them, and promote it only when quality and net savings both clear the bar you agreed on (slide 19 shows the volume it needs).",
  "THE THREE MOVES, RANKED BY PAYOFF (what steps 1 to 6 add up to):",
  "1. Check the default model first. If it sits right of the efficient frontier, switching can save 48% to 96% at 95% quality (slide 20). This is where most of the money is: about $357K a year for Opus 4 to MiniMax M1 at 1M requests a month (slide 21).",
  "2. Add a router only at high volume. A question-only router saves about 18% in our first study (slide 17) and 4% to 13% in the stricter re-test (slide 18). Even the rule chosen in June, which saves 57%, needs about 526,000 requests a month to repay an illustrative $60,000 first-year cost, and that rule missed the 95% gate; a question-only router saves far less, so it would need much more volume. We did not test it on top of a switched default, so do not simply add the two savings together.",
  "3. Test on your own traffic. Arena voters are not your customers, and quality is the real risk, so run an A/B test before switching fully (checklist, slide 26).",
  "LIMITS TO STATE OPENLY: Arena questions come from AI enthusiasts (29% involve code), not a company's customers. We used English, single-question votes only. Switch quality rests on Arena scores, not a held-out test. Hidden reasoning tokens are simulated (1x to 3x), not measured. Mid-2025 prices age fast, but the method carries over to new models. In the first study we chose the router cut-off by looking at July; the frozen re-test (slide 18) fixes that and gives the same conclusion.",
  "WHERE THIS COMES FROM: Steps 2, 3 and 6 use our own methods (market map, switch table, tool). Steps 1, 4 and 5 are standard practice we recommend; we did not test them ourselves.",
]);

// ================= 27. Close =================
s = pres.addSlide({ masterName: "TITLE_LIGHT", sectionTitle: "Close" });
s.addText("Pay for Premium only where it wins", { placeholder: "title" });
s.addText([
  { text: "Premium wins only 47% of blind votes. Our best router came close (43% savings at 94.8% quality); switching the default clears the bar. Fix the default first.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 10 } },
  { text: "Try our tool: type a prompt, set your volume, see the yearly bill.", options: { fontSize: 17, bold: true, color: HEX.teal, breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "Limits: Arena voters, not your customers; English, one question; mid-2025 prices.", options: { fontSize: 14, color: HEX.mute } },
], { placeholder: "body" });
notes(s, [
  "TIME: about 0:20 (slide 27 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Premium wins only 47% of blind votes, and the question alone barely predicts which ones (AUC 0.54). Our best router, which also knows which models are paired, came close: 43% savings at 94.8% quality. Switching the default clears the bar. So pick a good-value default model first, then consider a router only at high volume.",
  "Then open the floor for questions. Backup answers are in the speaker notes of each slide, under WHERE THE NUMBERS COME FROM and IF ASKED.",
]);

// ================= 28. Thank you =================
s = pres.addSlide({ sectionTitle: "Close" });
s.background = { color: HEX.white };
s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 5.2, h: 5.625, fill: { color: HEX.teal }, line: { color: HEX.teal } });
T(s, "Thank you", { x: 0.6, y: 1.55, w: 4.4, h: 1.3, fontSize: 56, bold: true, color: HEX.white, fontFace: "Cambria", valign: "bottom" });
s.addShape(pres.shapes.RECTANGLE, { x: 0.6, y: 3.05, w: 1.4, h: 0.08, fill: { color: "F2C14E" }, line: { color: "F2C14E" } });
T(s, "Anurag Muppala  |  Gunjan Pandey  |  Sandeep Kumar", { x: 0.6, y: 3.3, w: 4.4, h: 0.45, fontSize: 14, bold: true, color: HEX.white });
T(s, "Any questions?", { x: 5.7, y: 2.0, w: 3.9, h: 1.0, fontSize: 40, bold: true, color: HEX.deep, fontFace: "Cambria", valign: "middle" });
s.addShape(pres.shapes.RECTANGLE, { x: 5.75, y: 3.05, w: 1.4, h: 0.08, fill: { color: HEX.amber }, line: { color: HEX.amber } });
notes(s, [
  "TIME: about 0:10 (slide 28 of 28; whole talk 15 minutes).",
  "WHAT TO SAY: Thank you. We are happy to take any questions.",
  "DURING Q&A: move to the next slide (29, project at a glance). It keeps the key numbers and the GitHub link on screen while we answer.",
  "Q&A MAP: data and method questions go to the speaker of slides 3 to 13; router and savings questions to the speaker of slides 14 to 21; the tool and recommendations to the speaker of slides 25 to 27. The appendix slides hold extra detail.",
]);

// ================= 29. At a glance =================
s = content("Project at a glance: data, results and code", "Close");
const glance = [
  ["The data", HEX.teal, [["135,634", "blind votes, 53 models"], ["Apr 16 to Jul 24", "2025, Chatbot Arena"], ["44,354", "clean comparisons"], ["49 of 52", "models priced, July 2025"]]],
  ["Key results", HEX.amber, [["47%", "Premium wins vs Budget"], ["57%", "win chance for 10x the price"], ["0.54", "router AUC (0.5 = coin flip)"], ["43%", "best router savings at 94.8%"]]],
  ["Savings", HEX.teal, [["48% to 96%", "by switching the default (6 of 7)"], ["$357K", "a year: Opus 4 to MiniMax M1"], ["$50K", "a year: question-only router"], ["526K", "requests a month to repay a router"]]],
];
glance.forEach((g, c) => {
  const x = 0.5 + c * 3.07;
  accentCard(s, x, 1.15, 2.9, 3.3, g[1]);
  T(s, g[0], { x: x + 0.25, y: 1.25, w: 2.55, h: 0.4, fontSize: 16, bold: true, color: g[1] });
  g[2].forEach((r, k) => {
    const y = 1.7 + k * 0.67;
    T(s, r[0], { x: x + 0.25, y, w: 2.55, h: 0.32, fontSize: 16, bold: true, color: HEX.deep, fontFace: "Cambria" });
    T(s, r[1], { x: x + 0.25, y: y + 0.3, w: 2.55, h: 0.32, fontSize: 12, color: HEX.ink });
  });
});
T(s, [
  { text: "Code, data steps and results: ", options: { bold: true } },
  { text: "github.com/gunjan203144/ai-model-router", options: { color: HEX.teal, bold: true, hyperlink: { url: "https://github.com/gunjan203144/ai-model-router" } } },
], { x: 0.5, y: 4.55, w: 9.0, h: 0.32, fontSize: 14 });
T(s, "Data: huggingface.co/datasets/lmarena-ai/arena-human-preference-140k  |  Try the tool: shiny::runApp(\"shiny\")", { x: 0.5, y: 4.87, w: 9.0, h: 0.3, fontSize: 12, color: HEX.mute });
notes(s, [
  "REFERENCE SLIDE: leave this on screen during questions.",
  "WHERE EACH NUMBER COMES FROM: 135,634 votes, 53 models, April 16 to July 24 2025 (slide 3). 44,354 clean comparisons (slide 4). 49 of 52 models priced (slide 3). Premium wins 47% (46.9%) of blind votes against Budget (slide 13). 10x the price buys 49 points, a 57% win chance (slide 11). Router AUC about 0.54 (slide 16). Best router: Anurag's pair-aware logistic regression, 42.9% savings at 94.8% quality (slide 18). Switching the default saves 48% to 96% for 6 of 7 popular models (slide 20). Opus 4 to MiniMax M1 saves about $357K a year and the question-only router about $50K a year at 1M requests a month (slide 21). A router breaks even at about 526,000 requests a month under illustrative costs of $60,000 a year plus $0.20 per 1,000 requests (slide 19).",
  "LINKS: The GitHub repository is public and holds the R pipeline, the result tables, the Shiny tool, Anurag's validation study and this deck. The raw data is the public LMArena dataset on Hugging Face.",
]);

pres.addSection({ title: "Appendix" });
// ================= 30. Appendix =================
s = pres.addSlide({ masterName: "TITLE_LIGHT", sectionTitle: "Appendix" });
s.addText("Appendix", { placeholder: "title" });
s.addText([{ text: "Extra detail for questions: bootstrap test, cheap-only companies, the cut-off dial, the cost-aware rule, and our research sources.", options: {} }], { placeholder: "body" });
notes(s, [
  "APPENDIX SLIDE: do not present. Use only if asked.",
]);

// ================= 31. Bootstrap =================
s = content("Same share on Premium, 3.3 points more quality", "Appendix");
stat(s, 0.5, 1.2, 2.85, "95.2%", "quality kept by our router with 76% of questions on Premium", HEX.teal);
stat(s, 3.575, 1.2, 2.85, "91.9%", "quality kept by random routing at the same 76%", HEX.mute);
stat(s, 6.65, 1.2, 2.85, "+3.3 pts", "router edge; the 95% interval (+1.0 to +5.5) never reaches zero", HEX.amber);
accentCard(s, 0.5, 3.45, 9.0, 1.35, HEX.teal);
T(s, [{ text: "How we tested it: bootstrap", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "5,000 resampled copies of the 2,850 July votes. In each, the same share goes to Premium, picked by the router or at random. The router wins in 99.8% of them." }],
  { x: 0.8, y: 3.57, w: 8.5, h: 1.15, fontSize: 16 });
notes(s, [
  "APPENDIX SLIDE: do not present. Use only if asked.",
  "WHAT WE DID: With an AUC of about 0.54, a fair question is whether the router does anything at all, or whether its edge is luck. We tested that.",
  "THE METHOD, BOOTSTRAP. Why: one test month could be lucky. Input: the 2,850 July votes. What it does: builds 5,000 new test sets of the same size by drawing votes at random with repeats allowed. In each, we send the same 76% of questions to Premium, once picked by the router and once at random, and compare the quality kept.",
  "WHERE THE NUMBERS COME FROM: Router 95.2% (95% interval 92.6% to 97.7%). Random 91.9% (90.9% to 92.9%). Difference +3.3 points (+1.0 to +5.5). The random forest beats random in 99.8% of the 5,000 resamples; logistic regression in 96.8%. 76% is the share the router sends to Premium at its 95% operating point.",
  "IF ASKED: On slide 17 logistic regression saves less than random at 95% quality (11.6% vs 13.5%) because it needs 79% of questions on Premium to reach that bar. Here all methods are compared at one fixed share, 76%, where both models beat random. Both statements are true.",
  "CAREFUL WORDING: Both methods send the same 76% of questions to Premium, so the spend is about the same, not exactly the same: answer lengths, and so token bills, differ by question.",
  "WHY IT MATTERS: The edge is small but real. For about the same money, users get slightly better answers.",
]);

// ================= 32. Mirror =================
s = content("Cheap-only? Upgrade the riskiest 20% first", "Appendix");
s.addChart(pres.charts.BAR, [
  { name: "Router picks", labels: ["10%", "20%", "30%", "50%"], values: [15.1, 32.5, 39.9, 61.2] },
  { name: "Random picks", labels: ["10%", "20%", "30%", "50%"], values: [10, 20, 30, 50] },
], chartBase({ x: 0.4, y: 1.15, w: 5.5, h: 3.95, barDir: "col", barGapWidthPct: 50, chartColors: [HEX.teal, HEX.gray], valAxisMinVal: 0, valAxisMaxVal: 72,
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0\"%\"", valAxisHidden: true, valGridLine: { style: "none" }, showLegend: true, legendPos: "t",
  showTitle: false, catAxisTitle: "Share of requests upgraded to Premium", showCatAxisTitle: true, catAxisTitleFontSize: 14, catAxisTitleColor: HEX.ink }));
T(s, [
  { text: "Budget-only keeps 66% of quality", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Upgrading the riskiest 20% closes 32.5% of the gap, 1.6x better than random.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 8 } },
  { text: "But each upgrade costs 30x", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Better first move: a cheap model on the frontier, like Flash-Lite or Qwen3-235B." },
], { x: 6.15, y: 1.2, w: 3.35, h: 3.9, fontSize: 15 });
notes(s, [
  "APPENDIX SLIDE: do not present. Use only if asked.",
  "WHAT WE DID: Professor Wagner suggested the opposite problem: a company that uses only the cheapest models to save money, at the expense of quality. Which questions should it upgrade to Premium first? We used our router models in reverse and upgraded the questions with the highest predicted chance that Premium wins. For this question the script ranks questions with the logistic regression model.",
  "HOW TO READ THE CHART: Each pair of bars is one upgrade level. Teal is how much of the quality gap closes when the router picks the questions to upgrade. Gray is the same with random picks.",
  "WHERE THE NUMBERS COME FROM: Budget-only keeps 66% of premium quality on July (0.398 / 0.602). The gap is the remaining 34 points. Upgrading 10%, 20%, 30%, 50% of questions closes 15.1%, 32.5%, 39.9%, 61.2% of that gap with the router, against 10%, 20%, 30%, 50% at random. 1.6x: 32.5 / 20. Cost: Premium is 30 times Budget per request, so upgrading 20% makes the bill 8.3 times the Budget-only bill (more than the simple 0.8 + 0.2 x 30 = 6.8, because the cost uses each question's real answer lengths, not an average; see output/tables/mirror_cheap_only_budget.csv).",
  "WHY IT MATTERS: The problem is real both ways. All-premium overpays; all-cheap gives up a third of the quality. For a cheap-only company, the router is a sensible way to choose upgrades, but the better first move is a cheap model that sits on the efficient frontier, such as Gemini 2.5 Flash-Lite or Qwen3-235B. Same lesson: fix the default first.",
]);

// ================= 33. Using the tool =================
s = content("The cut-off is a dial: more savings, less quality", "Appendix");
table(s, [["Cut-off", "To Budget", "Quality", "Saved/yr", "95% bar"],
  ["0.300", "15%", "97.4%", "$23K", "Meets"],
  ["0.346 (ours)", "24%", "95.2%", "$40K", "Meets"],
  ["0.400", "36%", "90.6%", "$66K", "Misses"],
  ["0.450", "51%", "85.4%", "$94K", "Misses"],
  ["0.500", "64%", "81.4%", "$122K", "Misses"]],
  0.5, 1.2, 5.4, [1.45, 1.05, 0.95, 1.0, 0.95], { fontSize: 15, rowH: 0.46 });
s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 1.2 + 2 * 0.46, w: 5.4, h: 0.46, fill: { type: "none" }, line: { color: HEX.amber, width: 3 } });
T(s, "At 1M requests a month, July test. 40% savings needs a cut-off near 0.45, where quality drops to 85%.",
  { x: 0.5, y: 4.15, w: 5.4, h: 0.9, fontSize: 14, color: HEX.mute });
accentCard(s, 6.1, 1.2, 3.4, 3.85, HEX.teal);
T(s, [
  { text: "How a manager uses it", options: { bold: true, color: HEX.deep, fontSize: 17, breakLine: true } },
  { text: "1. Set a quality floor, say 95%. Raise the cut-off until it says Misses, then step back.", options: { breakLine: true } },
  { text: "2. Enter your volume. If a router costs more to build than it saves, skip it.", options: { breakLine: true } },
  { text: "3. Check the best-value list. If your default is not on it, switch first." },
], { x: 6.35, y: 1.35, w: 3.05, h: 3.6, fontSize: 15, paraSpaceAfter: 10 });
notes(s, [
  "APPENDIX SLIDE: do not present. Use only if asked.",
  "WHAT THIS SLIDE SHOWS: The cut-off slider is a dial between saving money and keeping quality. Each row is one setting, applied to the 2,850 July test votes at 1 million requests a month.",
  "WHERE THE NUMBERS COME FROM: For each cut-off, 'To Budget' is the share of July questions whose predicted chance of a Premium win is below it. Quality and savings come from the router's cost-quality curve at that share. Saved per year = 12 million requests x (always-Premium cost minus router cost): $23,179, $39,991, $66,247, $94,205 and $122,142.",
  "HOW TO READ THE TABLE: At our setting (0.346, boxed) the router sends 24% to Budget, keeps 95.2% of quality and saves about $40K. At 0.450 you save about $94K, which is 43%, over our 40% target, but quality falls to 85.4%. A question-only router cannot give both 95% quality and 40% savings. That is our hypothesis result in one table.",
  "HOW TO USE IT TO DECIDE: First, set the quality floor your business can accept. Raise the slider until the tool says Misses, then step back one notch: that is the most you can safely save. Second, type your own monthly volume; if a router would cost more in engineering time than it saves, do not build it. Third, look at the best-value list in the tool; if your current default is not there, switching the default is the bigger win (slide 20).",
]);

// ================= 34. How the cost-aware rule decides =================
s = content("How the cost-aware rule values an upgrade", "Appendix");
[["Estimate the benefit", "From past votes, how much would serving Premium raise the vote score? A tie means no gain."],
 ["Estimate the bill", "From prices, prompt tokens and each model's usual answer length. Divide the benefit by the extra dollars."],
 ["Set the cut-off", "In late June, find the cheapest cut-off that keeps 95%. Freeze it and apply it to July."]].forEach((c, i) => {
  const x = 0.5 + i * 3.075;
  accentCard(s, x, 1.25, 2.85, 3.0, i === 2 ? HEX.amber : HEX.teal);
  numDot(s, x + 0.25, 1.42, i + 1, i === 2 ? HEX.amber : HEX.teal);
  T(s, c[0], { x: x + 0.25, y: 1.98, w: 2.45, h: 0.45, fontSize: 17, bold: true, color: HEX.deep });
  T(s, c[1], { x: x + 0.25, y: 2.45, w: 2.45, h: 1.75, fontSize: 15 });
});
T(s, "Result: 57.0% savings but 91.7% quality in July.", { x: 0.5, y: 4.5, w: 9.0, h: 0.5, fontSize: 14, color: HEX.mute });
notes(s, [
  "APPENDIX SLIDE: do not present. Use only if asked.",
  "WHAT IT IS: The rule chosen in June in Anurag's re-test (slide 18). Instead of asking only 'will Premium win?', it asks 'how much quality does each extra dollar buy?'. It estimates the vote-score gain from serving Premium for this pair of models, divides by the extra cost, and upgrades only questions above a cut-off.",
  "WHERE THE NUMBERS COME FROM: validation/results/locked_choices.csv and july_policies.csv. In late June it kept 97.8% of quality with 55% of questions on Premium. In July it kept 91.7% and saved 57.0%.",
  "WHY IT MATTERS: It is the strongest saver we found, and it still missed the 95% bar on new traffic.",
]);

// ================= 35. Sources =================
s = content("Sources", "Appendix");
T(s, [
  { text: "Data", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "LMArena, arena-human-preference-140k (Hugging Face), April to July 2025, prompts under CC-BY-4.0", options: { bullet: true, breakLine: true } },
  { text: "Provider pricing pages and the OpenRouter models API; July 2025 list prices (data/processed/model_prices.csv)", options: { bullet: true, breakLine: true } },
  { text: "Real-world routing", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "OpenAI, GPT-5 system card (Aug 2025); AWS, Amazon Bedrock Intelligent Prompt Routing; Microsoft Learn, Foundry model router", options: { bullet: true, breakLine: true } },
  { text: "Ong et al., RouteLLM (LMSYS / UC Berkeley, arXiv 2406.18665, 2024); Accenture newsroom, investment in Martian (Sep 2024)", options: { bullet: true, breakLine: true } },
  { text: "Klarna press release, AI assistant first month (Feb 2024)", options: { bullet: true, breakLine: true } },
  { text: "Falling model prices", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Stanford HAI, AI Index Report 2025; a16z, LLMflation (Nov 2024); Epoch AI, LLM inference price trends (2025)", options: { bullet: true, breakLine: true } },
  { text: "Gundlach et al., The Price of Progress (MIT, arXiv 2511.23455, 2025)", options: { bullet: true } },
], { x: 0.5, y: 1.15, w: 9.0, h: 3.95, fontSize: 13, paraSpaceAfter: 3 });
notes(s, [
  "APPENDIX SLIDE: do not present. Use only if asked.",
  "Use this slide if someone asks where a number comes from. Our own numbers come from the R scripts and output/tables/ in the repository; Anurag's re-test numbers come from validation/results/.",
]);

(async () => {
  const out = process.env.DECK_OUT || path.join(__dirname, "FINAL AI-Model-Router-Group3-Story.pptx");
  await pres.writeFile({ fileName: out });
  const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");
  await applyTheme(out, THEME);
  console.log("Wrote", out);
})();
