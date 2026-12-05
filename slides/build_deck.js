// build_deck.js : builds slides/AI-Model-Router-Group3.pptx
// Run from the slides folder:  set NODE_PATH to the global npm folder, then  node build_deck.js
const pptxgen = require("pptxgenjs");
const path = require("path");
const FIG = (f) => path.join(__dirname, "..", "output", "figures", f);

const THEME = {
  name: "Router",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "16232A", lt1: "FFFFFF", dk2: "0E3B43", lt2: "EEF3F2",
    accent1: "0E7C7B", accent2: "E39B2D", accent3: "8A9A9B", accent4: "3D5A80",
    accent5: "C8553D", accent6: "5B8E7D", hlink: "0E7C7B", folHlink: "3D5A80",
  },
};
const HEX = { ink: "16232A", deep: "0E3B43", teal: "0E7C7B", amber: "E39B2D", gray: "8A9A9B", light: "EEF3F2", white: "FFFFFF", mute: "5A6B6E", red: "C8553D" };

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "AI Model Router: is the premium model worth it?";
pres.author = "Anurag Muppala, Gunjan Pandey, Sandeep Kumar (OPMGT 565 Project Group 3)";
const C = pres.SchemeColor;

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: HEX.deep },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.35, w: 8.8, h: 1.5, fontSize: 38, bold: true, color: C.background1, fontFace: "Cambria", valign: "bottom", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.0, w: 8.8, h: 1.6, fontSize: 16, color: "D7E6E4", valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.white },
  margin: [0.4, 0.5, 0.45, 0.5],
  slideNumber: { x: 9.2, y: 5.25, w: 0.5, h: 0.25, fontSize: 9, color: HEX.gray, align: "right" },
  objects: [
    { text: { text: "OPMGT 565 | Group 3 | AI model router", options: { x: 0.5, y: 5.25, w: 5, h: 0.25, fontSize: 9, color: HEX.gray } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.25, w: 9.0, h: 0.75, fontSize: 22, bold: true, color: C.text2, fontFace: "Cambria", valign: "middle", align: "left" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION",
  background: { color: HEX.teal },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.9, w: 8.8, h: 1.0, fontSize: 34, bold: true, color: C.background1, fontFace: "Cambria" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 2.95, w: 8.8, h: 1.0, fontSize: 16, color: "E3F1F0" }, text: "" } },
  ],
});

// ---------- helpers ----------
const T = (s, txt, o) => s.addText(txt, Object.assign({ isTextBox: true, fontSize: 14, color: HEX.ink, valign: "top", margin: 0 }, o));
function card(s, x, y, w, h, fill) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill || HEX.light }, line: { color: fill || HEX.light } });
}
function stat(s, x, y, w, big, label, color) {
  card(s, x, y, w, 1.55);
  T(s, big, { x: x + 0.2, y: y + 0.15, w: w - 0.4, h: 0.75, fontSize: 36, bold: true, color: color || HEX.teal, fontFace: "Cambria", valign: "middle" });
  T(s, label, { x: x + 0.2, y: y + 0.9, w: w - 0.4, h: 0.6, fontSize: 12, color: HEX.ink });
}
function numDot(s, x, y, n, color) {
  s.addShape(pres.shapes.OVAL, { x, y, w: 0.42, h: 0.42, fill: { color: color || HEX.teal }, line: { color: color || HEX.teal } });
  T(s, String(n), { x, y, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: HEX.white, align: "center", valign: "middle" });
}
const chartBase = (extra) => Object.assign({
  catAxisLabelColor: HEX.mute, valAxisLabelColor: HEX.mute, catAxisLabelFontSize: 11, valAxisLabelFontSize: 10,
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", dataLabelFontSize: 11,
  dataLabelColor: HEX.ink, valGridLine: { color: "DDE5E4", size: 0.5 }, catGridLine: { style: "none" },
  titleFontFace: "+mn-lt", titleColor: HEX.ink, titleFontSize: 12,
}, extra);
function table(s, rows, x, y, w, colW, opts) {
  const hdr = rows[0].map((t) => ({ text: t, options: { bold: true, color: HEX.white, fill: { color: HEX.deep } } }));
  const body = rows.slice(1).map((r, i) => r.map((t) => ({ text: String(t), options: { fill: { color: i % 2 ? HEX.white : HEX.light } } })));
  s.addTable([hdr, ...body], Object.assign({ x, y, w, colW, fontSize: 11, fontFace: "Calibri", color: HEX.ink, border: { type: "solid", pt: 0.5, color: "D5DEDD" }, margin: 0.05, valign: "middle" }, opts));
}
const content = (title, section) => { const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section }); s.addText(title, { placeholder: "title" }); return s; };

// ================= 1. Title =================
pres.addSection({ title: "Opening" });
let s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "Opening" });
s.addText("Is premium AI worth 30 times the price?", { placeholder: "title" });
s.addText([
  { text: "Using 135,634 human votes to route AI requests to cheaper models", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "Anurag Muppala  |  Gunjan Pandey  |  Sandeep Kumar", options: { fontSize: 15, bold: true, color: "FFFFFF", breakLine: true } },
  { text: "OPMGT 565 Business Analytics | Project Group 3 | December 2026", options: { fontSize: 13, color: "A9C7C4" } },
], { placeholder: "body" });
s.addNotes([
  "WHAT TO SAY (about 30 seconds): Most companies send every AI request to one expensive model. That is like shipping every package overnight, even the ones that could go by regular mail. We asked two simple questions. How often is the expensive answer actually better? And how much could a company save by using cheaper models where they are good enough?",
  "WHAT WE USED: 135,634 real votes from Chatbot Arena. On that public website a person types a question, two anonymous AI models answer side by side, and the person picks the better answer (or calls it a tie). We joined these votes to each model's 2025 list price. All the analysis was done in R.",
  "WHY IT MATTERS: AI is becoming a real line in company budgets. If a cheaper model gives an answer people like just as much, the extra money buys nothing.",
].join("\n\n"));

// ================= 2. Answer first =================
s = content("Fix the default model before building a router", "Opening");
stat(s, 0.5, 1.2, 2.85, "47%", "of Premium vs Budget battles are won by Premium. The other 53% tie or go to the 30x cheaper model.", HEX.teal);
stat(s, 3.575, 1.2, 2.85, "18%", "saved by our prompt-only router at 95% of premium quality. Real, but short of the 40% target.", HEX.amber);
stat(s, 6.65, 1.2, 2.85, "48–96%", "saved by switching the default to a frontier model, keeping 95% of its Arena quality score.", HEX.teal);
T(s, [
  { text: "Hypothesis: keep at least 95% of premium quality and cut spend by at least 40%.", options: { bold: true, breakLine: true } },
  { text: "Per-prompt routing alone: not met (18%).  Switching to a frontier model: met for 6 of 7 popular defaults.", options: { breakLine: true } },
  { text: "Monte Carlo, 1M requests a month: router about $50K a year; switching Claude Opus 4 to MiniMax M1 about $357K a year.", options: { breakLine: true } },
  { text: "We also built a live tool: type any prompt and see the model it needs and the yearly bill.", options: { bold: true, color: HEX.teal } },
], { x: 0.5, y: 3.0, w: 9.0, h: 1.9, fontSize: 14, paraSpaceAfter: 6 });
s.addNotes([
  "WHAT TO SAY: We give the answer first, in three numbers.",
  "47%: When a premium model faced a budget model, the premium answer was clearly better only 47% of the time. In the other 53% the budget answer tied or won, and the budget model costs about 30 times less.",
  "18%: Our router is a small model that reads the question and decides which AI should answer it. It saves 18% while keeping 95% of premium quality. That beats picking at random (13.5%), but it misses our 40% target.",
  "48% to 96%: Simply replacing an overpriced default model with a cheaper model of similar quality saves 48% to 96%.",
  "WHY IT MATTERS: Our hypothesis was 95% of the quality for at least 40% less money. Routing alone does not get there. Picking the right default model does, for 6 of the 7 popular models we checked. So the first question a company should ask is which model it uses by default, not how clever its routing is.",
  "THE TOOL: We also turned the router into a live tool. A manager types a prompt and sees which model it needs, what it costs and the yearly bill for their own volume. We demo it near the end (slides 16 and 17).",
].join("\n\n"));

// ================= 3. Question and rules =================
s = content("Target: 95% of the quality for 40% less money", "Opening");
card(s, 0.5, 1.2, 4.2, 3.6, HEX.deep);
T(s, "Business question", { x: 0.75, y: 1.4, w: 3.7, h: 0.4, fontSize: 16, bold: true, color: "A9C7C4" });
T(s, "Most companies send every request to one premium model. In our data a premium answer costs about 30 times a budget one. Can an explainable R model tell which requests really need premium?", { x: 0.75, y: 1.85, w: 3.7, h: 1.5, fontSize: 14, color: HEX.white });
T(s, "Hypothesis", { x: 0.75, y: 3.45, w: 3.7, h: 0.35, fontSize: 16, bold: true, color: "A9C7C4" });
T(s, "Keep at least 95% of premium quality while cutting AI spend by at least 40%.", { x: 0.75, y: 3.85, w: 3.7, h: 0.8, fontSize: 14, color: HEX.white });
const rules = [
  ["Test on an unseen month", "Train on April to June 2025, test on July 2025. July never touches fitting or tuning."],
  ["No peeking at answers", "The router sees only the prompt, because a real router decides before any model answers."],
  ["Check for length bias", "Raters may just prefer longer answers. We measure it and correct for it."],
];
rules.forEach((r, i) => {
  const y = 1.25 + i * 1.2;
  numDot(s, 5.05, y, i + 1);
  T(s, r[0], { x: 5.65, y: y - 0.02, w: 3.85, h: 0.35, fontSize: 15, bold: true, color: HEX.deep });
  T(s, r[1], { x: 5.65, y: y + 0.36, w: 3.85, h: 0.75, fontSize: 13 });
});
s.addNotes([
  "WHAT WE DID: We wrote down a clear, testable target before looking at any results: keep at least 95% of premium quality and cut AI spend by at least 40%. Then we set three rules so the numbers would hold up under questions.",
  "RULE 1, TEST ON AN UNSEEN MONTH: A real router is built today and used on tomorrow's requests. So we trained on April to June and tested on July only. If we tested on the same months we trained on, the results would look better than they really are.",
  "RULE 2, NO PEEKING AT ANSWERS: A real router must decide before any AI has answered. So it may use only the question. Using anything from the answers would be cheating (analysts call this data leakage).",
  "RULE 3, CHECK FOR LENGTH BIAS: People often prefer longer answers even when they are not better. Longer answers also cost more, because AI is billed per word (per token). If we ignored this, we would reward wordy, expensive models.",
  "WHY IT MATTERS: These three rules are what make the savings numbers believable to a CFO.",
].join("\n\n"));

// ================= 4. Data =================
pres.addSection({ title: "Data" });
s = content("From 135,634 raw votes to 44,354 clean comparisons", "Data");
s.addChart(pres.charts.BAR, [
  { name: "All votes", labels: ["Apr", "May", "Jun", "Jul (test)"], values: [8782, 28265, 53522, 45065] },
  { name: "English, single-turn, decisive", labels: ["Apr", "May", "Jun", "Jul (test)"], values: [3622, 9979, 16835, 13918] },
], chartBase({ x: 0.4, y: 1.15, w: 5.2, h: 3.9, barDir: "col", barGapWidthPct: 60, chartColors: [HEX.gray, HEX.teal],
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "#,##0", dataLabelFontSize: 9, valAxisHidden: true, valGridLine: { style: "none" },
  showLegend: true, legendPos: "t", legendFontFace: "+mn-lt", legendFontSize: 11, legendColor: HEX.ink, showTitle: true, title: "Votes per month, 2025" }));
const funnel = [["135,634", "votes, 53 models, Apr 16 to Jul 24 2025"], ["44,354", "English, single-turn, decisive votes (market map)"], ["9,000", "Premium vs Budget battles incl. ties (router): 6,150 train, 2,850 test"], ["49 of 52", "analysis models priced, each with a source link"]];
funnel.forEach((f, i) => {
  const y = 1.2 + i * 0.95;
  card(s, 5.9, y, 3.6, 0.82);
  T(s, f[0], { x: 6.05, y: y + 0.08, w: 1.35, h: 0.66, fontSize: 20, bold: true, color: HEX.teal, fontFace: "Cambria", valign: "middle" });
  T(s, f[1], { x: 7.4, y: y + 0.08, w: 2.0, h: 0.66, fontSize: 11, valign: "middle" });
});
s.addNotes([
  "WHAT WE DID: The raw data was 7 files, 1.6 GB, with answers nested inside each row. We flattened it into one row per vote: which two models met, who won, the date, the language, the question text and the question tags. We deleted the answer text so the router could never see it.",
  "HOW WE FILTERED: We kept English votes, so our keyword features work. We kept single-turn chats (one question, one answer), so the question fully describes the task. For the quality scores we kept only decisive votes (a clear winner), which gives 44,354 votes. For the router we kept ties, because a tie means the cheap answer was good enough.",
  "HOW TO READ THE CHART: Gray bars are all votes each month. Teal bars are the votes we used. July is held back as the test month.",
  "PRICES: We built a hand-checked table of July 2025 list prices, with a source link for every model. 49 of 52 models got a price. The 3 without one were experimental models that were never sold. If asked why 53 models but 52 in the price table: Qwen3 Coder appears in only 2 votes, both ties or both bad, so it never enters the analysis.",
  "WHY IT MATTERS: Clean, honest inputs. The test month stays untouched, and the router cannot cheat.",
].join("\n\n"));

// ================= 5. Length bias =================
pres.addSection({ title: "Market map" });
s = content("Doubling length lifts win odds 31%, so we scored content", "Market map");
const lb = [["Claude Opus 4", 997, 1050], ["Claude Sonnet 4", 950, 1013], ["GPT-4.1", 1032, 1038], ["o3", 1097, 1123], ["Gemini 2.5 Pro", 1151, 1096], ["Grok 3", 1091, 1032]];
s.addChart(pres.charts.BAR, [
  { name: "Raw votes", labels: lb.map((r) => r[0]), values: lb.map((r) => r[1]) },
  { name: "Style-controlled", labels: lb.map((r) => r[0]), values: lb.map((r) => r[2]) },
], chartBase({ x: 0.4, y: 1.15, w: 5.6, h: 3.9, barDir: "bar", barGapWidthPct: 50, chartColors: [HEX.gray, HEX.teal], valAxisMinVal: 900, valAxisMaxVal: 1180,
  showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 9, showLegend: true, legendPos: "t", legendFontFace: "+mn-lt", legendFontSize: 11, legendColor: HEX.ink,
  showTitle: true, title: "Quality score (1000 = average model)", catAxisOrientation: "maxMin" }));
stat(s, 6.3, 1.2, 3.2, "+31%", "higher odds of winning when an answer is twice as long, same model (log-odds 0.389, SE 0.017)", HEX.amber);
T(s, [
  { text: "Longer answer wins 61.4% of decisive votes.", options: { bullet: true, breakLine: true } },
  { text: "Bold, headers and lists add small boosts too.", options: { bullet: true, breakLine: true } },
  { text: "We use the style-controlled score; LMArena also publishes a style-controlled board.", options: { bullet: true } },
], { x: 6.3, y: 3.0, w: 3.2, h: 1.9, fontSize: 13, paraSpaceAfter: 6 });
s.addNotes([
  "WHAT WE DID: We gave every model one quality score, then checked whether length was inflating it.",
  "THE MODEL, BRADLEY-TERRY (fit as a logistic regression). Why we used it: it is the standard way to rank players from head-to-head games. Chess ratings work the same way, and Chatbot Arena uses it for its own leaderboard. Inputs: for each vote, which model was on the left, which was on the right, and who won. What it does: it finds one strength score per model that best explains all the wins and losses, while taking into account how strong each opponent was. Scale: 1000 is an average model, and a model 100 points higher wins about 64% of the time.",
  "THE LENGTH CHECK: We fit the same model again and added the style differences between the two answers: length, headers, lists and bold text. Result: for the same model, an answer twice as long has about 31% higher odds of winning. Overall, the longer answer wins 61.4% of decisive votes.",
  "WHAT IT SHOWS: Rankings move. Once style is held equal, Claude models gain 50 to 100 points, and long-answer models such as Gemini 2.5 Pro and Grok 3 drop.",
  "WHY IT MATTERS: Long answers cost more, because AI is billed per token. If we used the raw score we would partly reward padding. So every later step uses the style-controlled score.",
].join("\n\n"));

// ================= 6. Market map =================
s = content("Ten times the price buys only a 57% win chance", "Market map");
s.addImage({ path: FIG("01_market_map.png"), x: 0.4, y: 1.05, w: 6.15, h: 4.0, altText: "Scatter of model quality vs cost per 1,000 requests, colored by tier, with efficient frontier and regression line" });
T(s, [
  { text: "Value regression", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "quality = 1138 + 48.9 x log10(cost), R squared 0.40, p < 0.001", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 6 } },
  { text: "49 points = a 57% win chance", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Quality rises with price, but slowly.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 6 } },
  { text: "Efficient frontier", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Includes Gemma 3, Qwen3-235B, MiniMax M1, Kimi K2, o4-mini and o3. Models to the right pay for quality a cheaper model already gives." },
], { x: 6.75, y: 1.15, w: 2.8, h: 3.9, fontSize: 13 });
s.addNotes([
  "WHAT WE DID: For each model we worked out the cost of a typical request: a typical 26-token question times the input price, plus that model's own average answer length times the output price. Then we plotted cost against the style-controlled quality score.",
  "HOW TO READ THE CHART: Each dot is a model. Further right means more expensive (the axis is on a log scale, so each step is 10 times the price). Higher means people preferred its answers. The dashed line is the regression. The step line is the efficient frontier: the best quality you can get at each price.",
  "THE MODEL, LINEAR REGRESSION. Why we used it: to put one number on how much quality extra money buys. Input: log10 of cost per request (we use the log because prices range over 100 times). Output: quality score. Result: every 10 times more spend buys about 49 points, which is only a 57% chance of winning a head-to-head vote. R squared is 0.40, so price explains 40% of the quality differences. The other 60% depends on which model you pick.",
  "WHY IT MATTERS: Paying 10 times more for a 57% win chance is a weak deal. And any model to the right of the frontier is paying for quality that a cheaper model already delivers. This sets up the switch strategy later in the deck.",
].join("\n\n"));

// ================= 7. Tiers =================
s = content("Premium costs 30x more and still loses one vote in three", "Market map");
table(s, [["Tier", "Models", "Avg quality", "Median cost / 1,000 req", "Examples"],
  ["Premium", "11", "1071", "$12.90", "o3, Gemini 2.5 Pro, Grok 4, Claude Opus 4"],
  ["Mid", "18", "1012", "$3.54", "GPT-4.1, DeepSeek R1, Kimi K2, Claude Sonnet 4"],
  ["Budget", "17", "956", "$0.43", "Gemini 2.5 Flash-Lite, Gemma 3, Llama 4, Claude 3.5 Haiku"]],
  0.5, 1.25, 9.0, [1.1, 0.9, 1.1, 1.9, 4.0], { fontSize: 12, rowH: 0.45 });
card(s, 0.5, 3.35, 4.35, 1.5);
T(s, [{ text: "How we built the tiers", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "k-means (k = 3) on scaled quality and log cost, 46 priced models with 300+ battles. Ward hierarchical clustering agrees on 80% of models." }],
  { x: 0.7, y: 3.5, w: 3.95, h: 1.25, fontSize: 13 });
card(s, 5.15, 3.35, 4.35, 1.5);
T(s, [{ text: "What it means", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "A 115-point gap is about a 66% win chance. Premium is better, but still loses about a third of decisive votes while costing 30x more." }],
  { x: 5.35, y: 3.5, w: 3.95, h: 1.25, fontSize: 13 });
s.addNotes([
  "WHAT WE DID: We sorted the models into price-quality tiers.",
  "THE MODEL, K-MEANS CLUSTERING. Why we used it: we wanted the data to draw the tier lines, not our own opinions. Inputs: each model's quality score and its log cost, both scaled so they count equally. What it does: it splits the models into 3 groups so that models in the same group are as close as possible on quality and price. We named the groups by cost. As a check, Ward hierarchical clustering, a different method, put 80% of models in the same groups, so the tiers are stable.",
  "WHAT IT SHOWS: Premium averages 1071 points at $12.90 per 1,000 requests. Budget averages 956 points at $0.43. That is 30 times the price for a 115-point gap, which means Premium wins about 66% of decisive votes and loses about one in three.",
  "WHY IT MATTERS: Premium is better on average, but the gap is small next to the price gap. That is the opening: on many requests, the budget answer is good enough. These tiers also define what Premium and Budget mean for the router.",
].join("\n\n"));

// ================= 8. Prompt types =================
pres.addSection({ title: "Router" });
s = content("No type of question clearly needs Premium, not even code", "Router");
const cl = [["Advice and comparison", 0.504], ["Creative writing", 0.492], ["Detailed technical", 0.481], ["Pasted code", 0.470], ["Simple chat, quick asks", 0.462], ["Math", 0.421]];
s.addChart(pres.charts.BAR, [{ name: "Premium strictly better", labels: cl.map((r) => r[0]), values: cl.map((r) => r[1]) }],
  chartBase({ x: 0.4, y: 1.15, w: 5.6, h: 3.9, barDir: "bar", barGapWidthPct: 45, chartColors: [HEX.teal], valAxisMinVal: 0, valAxisMaxVal: 0.6,
    valAxisLabelFormatCode: "0%", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0%", showLegend: false, catAxisOrientation: "maxMin",
    showTitle: true, title: "Share of Premium vs Budget battles Premium won (Apr to Jun)" }));
T(s, [
  { text: "k-means on 16 prompt-only features", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Fit on April to June only; July prompts go to the nearest centre. k = 6 chosen for clear, nameable groups (the elbow had no sharp bend).", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 6 } },
  { text: "Surprise: Math needs Premium least", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Our guess: many Arena math prompts are textbook-style, and both answers are often right." },
], { x: 6.3, y: 1.2, w: 3.2, h: 3.8, fontSize: 13 });
s.addNotes([
  "WHAT WE DID: We grouped the questions into types, to see whether some kinds of questions clearly need a premium model.",
  "THE MODEL, K-MEANS CLUSTERING (again, this time on questions). Why we used it: to find natural groups of questions without labeling them by hand. Inputs: 16 features we can read from the question alone: the dataset's 11 tags (such as complexity, code and math), the question's length, whether it contains a code block, and three keyword flags (creative, editing and advice words). We fit it on April to June only, and each July question joins its nearest group. What it does: it puts similar questions together. We chose 6 groups because they were easy to name: Math, Advice and comparison, Detailed technical questions, Simple chat, Pasted code and Creative writing.",
  "HOW TO READ THE CHART: Each bar is how often the Premium answer beat the Budget answer for that type of question.",
  "WHAT IT SHOWS: Every type sits between 42% and 50%. There is no type where Premium clearly wins. Math is the lowest. Our best guess, which we did not test, is that many Arena math questions are textbook-style and both models get them right.",
  "WHY IT MATTERS: If one type clearly needed Premium, a simple rule would be enough. None does, so routing is harder than it looks. The question type also becomes one input to the router.",
].join("\n\n"));

// ================= 9. Router setup =================
s = content("The router has to decide before any model answers", "Router");
const steps = [["Prompt", "What the user typed"], ["Features", "11 dataset tags + 13 text features + prompt type"], ["Model", "Logistic regression, CART, random forest"], ["Decision", "Low chance Premium wins: send to Budget"]];
steps.forEach((st, i) => {
  const x = 0.5 + i * 2.32;
  card(s, x, 1.3, 2.0, 1.5, i === 3 ? HEX.deep : HEX.light);
  T(s, st[0], { x: x + 0.15, y: 1.42, w: 1.7, h: 0.4, fontSize: 16, bold: true, color: i === 3 ? HEX.white : HEX.deep });
  T(s, st[1], { x: x + 0.15, y: 1.85, w: 1.7, h: 0.9, fontSize: 12, color: i === 3 ? HEX.white : HEX.ink });
  if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.04, y: 1.92, w: 0.24, h: 0.26, fill: { color: HEX.gray }, line: { color: HEX.gray } });
});
table(s, [["Setting", "Choice"],
  ["Battles", "Premium-tier vs Budget-tier, English single-turn: 6,150 train (Apr to Jun), 2,850 test (Jul)"],
  ["Target y", "1 = Premium answer won (46.9%); 0 = tie or both bad (25.9%) or Budget won (27.3%)"],
  ["Never used", "Answer text, answer length, answer formatting, the July month"]],
  0.5, 3.1, 9.0, [1.5, 7.5], { fontSize: 12, rowH: 0.42 });
s.addNotes([
  "WHAT WE DID: We built the router itself. It is a prediction model that answers one question: given only what the user typed, what is the chance the Premium answer will clearly win?",
  "INPUTS: 11 tags that come with the dataset (for example complexity, creativity, domain knowledge, code, math), 13 text features we computed (length, number of lines, code block, share of digits, question mark, and keyword groups) and the question type from the previous slide.",
  "TARGET: 1 if the Premium answer won. 0 if it was a tie, both answers were bad, or the Budget answer won. Premium won 46.9% of the time. We use 9,000 Premium vs Budget battles: 6,150 to train (April to June) and 2,850 to test (July).",
  "WHY THREE MODELS: Logistic regression is simple: each input gets a weight, so it is easy to explain. CART, a decision tree, gives yes or no rules a manager can read. Random forest averages many trees, so it can catch combinations of inputs that a single model misses. We tried all three to see whether a more flexible model finds more signal.",
  "THE DECISION: If the predicted chance is low, the question goes to Budget. Otherwise it goes to Premium. The cut-off sets how much traffic goes to Budget.",
  "WHY IT MATTERS: This is the practical tool, a cheap model that sits in front of the AI models and saves money on every easy question.",
].join("\n\n"));

// ================= 10. Router results =================
s = content("The question tells us little about who will win (AUC 0.54)", "Router");
const auc = [["Baseline", 0.5], ["Rule of thumb", 0.518], ["CART (CV: 0 splits)", 0.5], ["CART depth 3", 0.525], ["Random forest", 0.534], ["Logistic regression", 0.539]];
s.addChart(pres.charts.BAR, [{ name: "Test AUC", labels: auc.map((r) => r[0]), values: auc.map((r) => r[1]) }],
  chartBase({ x: 0.4, y: 1.15, w: 5.0, h: 3.9, barDir: "bar", barGapWidthPct: 45, chartColors: [HEX.teal], valAxisMinVal: 0.45, valAxisMaxVal: 0.6,
    valAxisLabelFormatCode: "0.00", showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.000", showLegend: false, catAxisOrientation: "maxMin",
    showTitle: true, title: "AUC on the unseen July month (0.5 = coin flip)" }));
s.addImage({ path: FIG("05_cart_tree.png"), x: 5.6, y: 1.15, w: 3.9, h: 2.11, altText: "Depth 3 CART tree whose leaves range from 40% to 53% Premium wins" });
T(s, [
  { text: "CART cross-validation chose zero splits. A forced depth-3 tree has leaves from only 40% to 53%.", options: { bullet: true, breakLine: true } },
  { text: "Logistic: only specificity is significant (-0.26, p = 0.002).", options: { bullet: true, breakLine: true } },
  { text: "Premium vs Mid gives the same story (AUC 0.51 to 0.52).", options: { bullet: true } },
], { x: 5.6, y: 3.4, w: 3.9, h: 1.7, fontSize: 12, paraSpaceAfter: 4 });
s.addNotes([
  "WHAT WE DID: We tested all three router models on July, the month they never saw.",
  "WHAT AUC MEANS: Take one question where Premium won and one where it did not. AUC is the chance the model gives the first one the higher score. 0.5 is a coin flip and 1.0 is perfect. Our best is 0.539 for logistic regression and 0.534 for the random forest.",
  "CART: We let cross-validation pick the tree size. It tests many tree sizes on held-out parts of the training data. It picked zero splits, which means no rule did better than just guessing the average. To show what a tree would look like, we forced a 3-level tree. Its end groups range from only 40% to 53% Premium wins, all close to a coin flip.",
  "LOGISTIC REGRESSION: Only one input was significant: specificity, and its sign is negative. Very specific questions are slightly less likely to need Premium, probably because a clear request is easier for any model.",
  "Premium vs Mid gives the same story (AUC 0.51 to 0.52).",
  "WHY IT MATTERS: The winner depends mostly on the two actual answers and the person voting, not on the question. This is an honest and useful finding: a company should not expect a question-only router to work magic.",
].join("\n\n"));

// ================= 11. Cost-quality curve =================
pres.addSection({ title: "Savings" });
s = content("Routing saves 18%, less than half of the 40% target", "Savings");
s.addImage({ path: FIG("03_cost_quality_curve.png"), x: 0.4, y: 1.05, w: 6.3, h: 3.98, altText: "Cost vs quality curves for random forest, logistic regression, random and rule-based routing" });
T(s, [
  { text: "Quality score", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Served answer won = 1, tie = 0.5, lost = 0. Budget-only keeps 66% of premium quality at 1/30 of the cost.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 6 } },
  { text: "Hypothesis for routing", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Not met: 18% vs 40% target.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 6 } },
  { text: "The prize is real", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "A router with perfect hindsight would save 79% at 95% quality." },
], { x: 6.9, y: 1.15, w: 2.65, h: 3.9, fontSize: 12.5 });
s.addNotes([
  "WHAT WE DID: We turned the router's predictions into money. We ranked the July questions by the router's chance that Premium wins. The top share goes to Premium and the rest goes to Budget. For each share we worked out the cost and the quality.",
  "HOW WE SCORE QUALITY: The answer we would have served scores 1 if people preferred it, 0.5 for a tie and 0 if it lost. 95% quality means the average score is at least 95% of what always using Premium would get.",
  "HOW TO READ THE CHART: Moving left saves money. Moving down loses quality. The green zone is our target. The lines are the random forest, logistic regression, random routing and a simple rule that sends the longest questions to Premium. The single marked point is a second rule that sends code, math and complex questions to Premium.",
  "WHAT IT SHOWS: The random forest reaches 95% quality at 82% of the cost, an 18% saving. Random routing saves 13.5%. The longest-question rule saves only 11.5%, less than random. The code, math and complex rule sends 57% of questions to Premium and still reaches only 87.8% quality, short of the 95% bar. A router with perfect hindsight (not drawn) would save 79%.",
  "WHY IT MATTERS: The prize is large (79%), but the question alone cannot capture most of it. To get closer, a router would need signals beyond the question text. Those are ideas to test, not results we have.",
].join("\n\n"));

// ================= 12. Bootstrap =================
s = content("Same spend, 3.3 more points of quality than random", "Savings");
stat(s, 0.5, 1.25, 2.85, "95.2%", "quality kept by the random forest with 76% sent to Premium (95% interval 92.6 to 97.7)", HEX.teal);
stat(s, 3.575, 1.25, 2.85, "91.9%", "quality kept by random routing at the same 76% (90.9 to 92.9)", HEX.gray);
stat(s, 6.65, 1.25, 2.85, "+3.3 pts", "router advantage (95% interval +1.0 to +5.5); logistic wins in 96.8% of resamples", HEX.amber);
card(s, 0.5, 3.1, 9.0, 1.7);
T(s, [{ text: "How we tested it", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "5,000 bootstrap resamples of the 2,850 July battles. In each, the same share of prompts goes to Premium, picked by the router or at random, and we compare the quality kept. Same cost, more quality: that is the router's value." }],
  { x: 0.75, y: 3.25, w: 8.5, h: 1.45, fontSize: 14 });
s.addNotes([
  "WHAT WE DID: With an AUC of 0.53, a fair question is whether the router does anything at all, or whether its edge is luck. We tested that.",
  "THE METHOD, BOOTSTRAP. Why we used it: one test month could be lucky. Input: the 2,850 July battles. What it does: it builds 5,000 new test sets of the same size by drawing battles at random, with repeats allowed. In each one we send the same 76% of questions to Premium, once picked by the router and once picked at random, and compare the quality kept.",
  "WHAT IT SHOWS: The router keeps 95.2% of premium quality and random routing keeps 91.9%, a gain of 3.3 points. The 95% interval runs from +1.0 to +5.5 points, so it never reaches zero. The random forest beats random in 99.8% of the 5,000 test sets, and logistic regression in 96.8%.",
  "WHY IT MATTERS: The edge is small but real. For the same money, users get slightly better answers.",
  "IF ASKED: On the previous slide, logistic regression saves less than random at 95% quality (11.6% vs 13.5%), because it needs 79% of questions sent to Premium to reach that bar. Here we compare all methods at one fixed share, 76%, where both models beat random. Both statements are true.",
].join("\n\n"));

// ================= 13. Switch strategy =================
s = content("6 of 7 popular defaults have a far cheaper near-equal", "Savings");
table(s, [["Default model", "Cost / 1,000", "Cheapest switch keeping 95%", "Its cost", "Quality kept (style ctrl / raw)", "Savings"],
  ["Claude Opus 4", "$38.69", "MiniMax M1", "$1.47", "96% / 136%", "96%"],
  ["Claude Sonnet 4", "$7.26", "Gemini 2.5 Flash-Lite", "$0.49", "96% / 155%", "93%"],
  ["GPT-4.1", "$5.73", "Qwen3-235B", "$0.64", "98% / 112%", "89%"],
  ["Grok 4", "$20.15", "o4-mini", "$2.88", "97% / 66%", "86%"],
  ["ChatGPT-4o latest", "$11.16", "o4-mini", "$2.88", "99% / 79%", "74%"],
  ["Gemini 2.5 Pro", "$13.59", "o3", "$7.10", "117% / 73%", "48%"],
  ["o3", "$7.10", "none cheaper", "", "", "0%"]],
  0.5, 1.15, 9.0, [1.6, 1.05, 2.15, 0.9, 2.2, 1.1], { fontSize: 11, rowH: 0.36 });
T(s, "Quality kept = the cheaper model's expected vote share divided by the default's, from Arena scores (over 100% = the cheaper model is expected to win). Top three pass on raw votes too. Not a held-out test: confirm with an A/B test before switching.",
  { x: 0.5, y: 4.15, w: 9.0, h: 0.8, fontSize: 12, color: HEX.mute });
s.addNotes([
  "WHAT WE DID: We tried a second strategy. Instead of deciding question by question, change the default model once.",
  "HOW: For each popular premium model, we looked at every cheaper model. The quality scores tell us how often people would prefer the cheaper model over the default (the Bradley-Terry model turns a score gap into a win chance). Quality kept is the cheaper model's expected vote share divided by the default's. We picked the cheapest model that keeps at least 95%.",
  "WHAT IT SHOWS: Claude Opus 4 to MiniMax M1 saves 96%. Claude Sonnet 4 to Gemini 2.5 Flash-Lite saves 93%. GPT-4.1 to Qwen3-235B saves 89%. Over 100% means the cheaper model is expected to win. o3 is already on the frontier, so there is nothing cheaper to switch to.",
  "BE CAREFUL WITH: The table has two quality columns. The top three rows pass on both the style-controlled and the raw score. Grok 4, ChatGPT-4o and Gemini 2.5 Pro pass only on the style-controlled score. All of this rests on Arena scores, not a held-out test, so a company should run an A/B test before switching.",
  "WHY IT MATTERS: This is where the hypothesis is met. 6 of 7 defaults keep 95% of the quality and save 48% to 96%.",
].join("\n\n"));

// ================= 14. Mirror =================
s = content("Upgrade the riskiest 20% to close a third of the gap", "Savings");
s.addChart(pres.charts.BAR, [
  { name: "Router picks", labels: ["10%", "20%", "30%", "50%"], values: [15.1, 32.5, 39.9, 61.2] },
  { name: "Random picks", labels: ["10%", "20%", "30%", "50%"], values: [10, 20, 30, 50] },
], chartBase({ x: 0.4, y: 1.15, w: 5.4, h: 3.9, barDir: "col", barGapWidthPct: 60, chartColors: [HEX.teal, HEX.gray], valAxisMinVal: 0, valAxisMaxVal: 70,
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0\"%\"", valAxisHidden: true, valGridLine: { style: "none" }, showLegend: true, legendPos: "t",
  legendFontFace: "+mn-lt", legendFontSize: 11, legendColor: HEX.ink, showTitle: true, title: "Share of the quality gap closed, by share of prompts upgraded to Premium",
  catAxisTitle: "Share of prompts upgraded", showCatAxisTitle: true, catAxisTitleFontSize: 11, catAxisTitleColor: HEX.mute }));
T(s, [
  { text: "Start from Budget-only (66% of premium quality)", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "Upgrading the riskiest 20% closes 32% of the gap, 1.6x what random upgrades buy.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 6 } },
  { text: "But each upgrade costs 30x", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "20% upgraded already means 8.3x the Budget bill. The better first move is a cheap frontier model such as Gemini 2.5 Flash-Lite or Qwen3-235B." },
], { x: 6.1, y: 1.2, w: 3.4, h: 3.8, fontSize: 13 });
s.addNotes([
  "WHAT WE DID: Professor Wagner suggested the mirror question. Picture a startup that uses only budget models. Which questions should it upgrade to Premium first? We used the same router in reverse: upgrade the questions with the highest predicted chance that Premium wins.",
  "HOW TO READ THE CHART: Each pair of bars is one upgrade level. Teal is how much of the quality gap closes when the router picks which questions to upgrade. Gray is the same when they are picked at random.",
  "WHAT IT SHOWS: Budget-only keeps 66% of premium quality. Upgrading the riskiest 20% of questions closes 32.5% of the gap, against 20% for random picks, so the router is 1.6 times better. But Premium costs 30 times more, so upgrading just 20% makes the bill 8.3 times bigger.",
  "WHY IT MATTERS: For a cheap-only company, the router is a sensible way to choose which questions to upgrade first. But the better first move is to make sure its cheap model is itself on the efficient frontier, such as Gemini 2.5 Flash-Lite or Qwen3-235B.",
].join("\n\n"));

// ================= 15. Monte Carlo =================
s = content("Dropping Claude Opus 4 saves 7x what the router saves", "Savings");
s.addImage({ path: FIG("08_monte_carlo_savings.png"), x: 0.7, y: 1.05, w: 8.6, h: 3.96, altText: "Distribution of annual savings for the router and three switch strategies" });
s.addNotes([
  "WHAT WE DID: We put dollar values on both strategies for a company sending 1 million requests a month.",
  "THE METHOD, MONTE CARLO SIMULATION. Why we used it: the future is uncertain, so one single guess would be misleading. Instead we ran 10,000 possible futures. Inputs we varied: monthly volume (0.8 to 1.2 million requests), future price cuts (0% to 40%), hidden reasoning tokens for the thinking models (1x to 3x, because Arena does not count them) and the mix of request types. What it does: it works out the yearly saving in each future, so we get a range instead of one number.",
  "HOW TO READ THE CHART: Each shape shows the spread of yearly savings for one strategy across the 10,000 futures.",
  "WHAT IT SHOWS: The router saves about $50K a year (90% range $30K to $81K). Switching Claude Opus 4 to MiniMax M1 saves about $357K ($256K to $485K). The Opus number is so large because Opus 4 is very expensive ($38.69 per 1,000 requests), and the switch removes about 92% of that bill in the simulation (96% before adding hidden reasoning tokens, since MiniMax M1 is a thinking model). The smaller switches save $62K (Sonnet 4 to Flash-Lite) and $42K (GPT-4.1 to Qwen3).",
  "WHY IT MATTERS: Even the worst case of the Opus switch ($256K) beats the best case of the router ($81K). The risk of switching is quality, not cost, which is why we recommend an A/B test first.",
].join("\n\n"));

// ================= 16. The tool =================
pres.addSection({ title: "The tool" });
s = content("Our tool: type a prompt, get the right model and a yearly bill", "The tool");
const shotW = 6.1, shotH = shotW * 1340 / 2800;
s.addShape(pres.shapes.RECTANGLE, { x: 0.38, y: 1.08, w: shotW + 0.04, h: shotH + 0.04, fill: { color: "D5DEDD" }, line: { color: "D5DEDD" } });
s.addImage({ path: FIG("09_shiny_demo.jpg"), x: 0.4, y: 1.1, w: shotW, h: shotH, altText: "Screenshot of the router tool sending a translation prompt to a Budget model, with the yearly cost table" });
// markers on the screenshot: amber = what you change, teal = what you get
const marks = [[1, 0.0, 1.5, HEX.amber], [2, 0.0, 2.2, HEX.amber], [3, 0.0, 2.88, HEX.amber], [4, 0.0, 3.3, HEX.amber], ["A", 6.52, 1.25, HEX.teal], ["B", 6.52, 2.62, HEX.teal]];
marks.forEach(([n, x, y, c]) => numDot(s, x, y, n, c));
T(s, [
  { text: "What you change", options: { bold: true, color: HEX.amber, breakLine: true } },
  { text: "1  Your prompt", options: { breakLine: true } },
  { text: "2  Cut-off: prompts whose chance of a Premium win is below it go to Budget", options: { breakLine: true } },
  { text: "3  Requests per month", options: { breakLine: true } },
  { text: "4  Prompt tags: guessed for you, fix them if wrong", options: { breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 5 } },
  { text: "What you get", options: { bold: true, color: HEX.teal, breakLine: true } },
  { text: "A  Budget or Premium, the chance Premium wins, and the cost of this one request", options: { breakLine: true } },
  { text: "B  Yearly bill, quality kept and savings, with a pass or fail on the 95% bar" },
], { x: 7.05, y: 1.1, w: 2.55, h: 3.95, fontSize: 11.5, paraSpaceAfter: 3 });
T(s, "Example: \"Translate good morning into Spanish\" has an 18% chance of a Premium win, so it goes to Budget at $0.0006 instead of $0.0182.",
  { x: 0.4, y: shotH + 1.25, w: shotW, h: 0.6, fontSize: 11.5, color: HEX.mute });
s.addNotes([
  "WHAT WE BUILT: Besides the analysis, we built a working tool in R Shiny (R's way of making a small interactive web page). It turns our router into something a manager can use: type a prompt and see which model it should go to, why, and what that choice costs a year.",
  "WHAT YOU CAN CHANGE (the amber numbers): 1. The prompt itself. 2. The cut-off slider. The router gives every prompt a chance that the Premium answer would win. If that chance is below the cut-off, the prompt goes to Budget. 3. Requests per month, so the bill matches your company's size. 4. The prompt tags, such as code, math or creative writing. The app guesses them from keywords, and you can tick or untick them.",
  "WHAT YOU GET (the teal letters): A. The decision, Budget or Premium, with the chance that Premium wins and the cost of this one request. B. A yearly cost table for three options: always Premium, always Budget, and our router at the cut-off you picked. It shows the share of prompts sent to Budget, the quality kept, the yearly cost and the savings, and says whether you still meet the 95% quality bar.",
  "HOW TO READ THE CHANCE: Treat the chance that Premium wins as a rough signal, not a promise. The router's AUC is only about 0.53 (slide 10), so it is better than a coin flip, but not by much.",
  "HOW THE NUMBERS ARE MADE: The decision comes from the random forest trained on April to June. The yearly table applies your cut-off to the 13,918 July test prompts, so the quality and savings are measured on a month the model never saw. Costs use 2025 list prices and typical answer lengths.",
  "DEMO SCRIPT (about 1 minute): Type hi: 3% chance, Budget. Type a short translation: 18%, Budget. Pick the buggy code example: 57%, Premium. Then move the slider right and watch the savings go up and the quality kept go down.",
  "IF ASKED WHY THE TOOL SAYS $40K BUT SLIDE 15 SAYS $50K: The tool shows one July estimate at today's list prices. The Monte Carlo on slide 15 also varies volume, future price cuts and hidden reasoning tokens, which make Premium more expensive, so its middle estimate is a bit higher.",
].join("\n\n"));

// ================= 17. Using the tool to decide =================
s = content("The cut-off is a dial: more savings means less quality", "The tool");
table(s, [["Cut-off", "To Budget", "Quality", "Saved/yr*", "95% bar"],
  ["0.300", "15%", "97.4%", "$23K", "Meets"],
  ["0.346 (our setting)", "24%", "95.2%", "$40K", "Meets"],
  ["0.400", "36%", "90.6%", "$66K", "Misses"],
  ["0.450", "51%", "85.4%", "$94K", "Misses"],
  ["0.500", "64%", "81.4%", "$122K", "Misses"]],
  0.5, 1.2, 5.2, [1.6, 0.95, 0.85, 0.95, 0.85], { fontSize: 12, rowH: 0.42 });
s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 1.2 + 2 * 0.42, w: 5.2, h: 0.42, fill: { type: "none" }, line: { color: HEX.amber, width: 2 } });
T(s, "*At 1M requests a month, July test month. Saving 40% or more needs a cut-off near 0.45, where quality drops to 85%. That is why routing alone misses our target.",
  { x: 0.5, y: 3.85, w: 5.0, h: 1.0, fontSize: 11.5, color: HEX.mute });
card(s, 5.85, 1.2, 3.65, 3.75, HEX.deep);
T(s, [
  { text: "How a manager uses it", options: { bold: true, color: "A9C7C4", fontSize: 14, breakLine: true } },
  { text: "1. Pick your quality floor, say 95% of always-Premium. Slide the cut-off up until the tool says \"Misses\", then step back. That is your safe saving.", options: { breakLine: true } },
  { text: "2. Enter your volume. Compare the yearly saving with the cost of building and running a router. If the router costs more, skip it.", options: { breakLine: true } },
  { text: "3. Check the best-value list. If your default model is not on it, switch the default first. That saves far more (slide 15)." },
], { x: 6.05, y: 1.35, w: 3.3, h: 3.5, fontSize: 13, color: HEX.white, paraSpaceAfter: 10 });
s.addNotes([
  "WHAT THIS SLIDE SHOWS: The cut-off slider is a dial between saving money and keeping quality. Each row is one slider setting, applied to the July test prompts at 1 million requests a month.",
  "HOW TO READ THE TABLE: At 0.300 the router sends 15% of prompts to Budget, keeps 97.4% of premium quality and saves about $23K a year. At our setting, 0.346 (boxed), it sends 24% to Budget, keeps 95.2% and saves about $40K. Push the dial to 0.450 and you save about $94K, which is over 40%, but quality falls to 85.4%. So routing alone cannot give both 95% quality and 40% savings. That is our hypothesis result in one table.",
  "HOW TO USE IT TO DECIDE: First, set the quality floor your business can accept. Move the slider up until the tool says Misses, then step back one notch: that is the most you can safely save. Second, type in your own monthly volume. The yearly saving tells you whether a router is worth building at all. If it would cost more in engineering time than it saves, do not build it. Third, look at the best-value list in the tool. If your current default model is not there, switching the default is the bigger win, as slide 15 showed.",
  "WHY IT MATTERS: The tool turns our analysis into a decision a manager can make in a few minutes, with their own volume and their own quality bar, instead of trusting one number from us.",
].join("\n\n"));

// ================= 18. Recommendations =================
pres.addSection({ title: "Close" });
s = content("Three moves, ranked by payoff", "Close");
const recs = [
  ["Check your default model first", "If it sits right of the efficient frontier, switching can save 48% to 96% at 95% quality. This is the big lever."],
  ["Add a simple router second", "A prompt-only router saves about 18% against always using Premium, at a quality cost you can measure."],
  ["A/B test on your own traffic", "Arena voters are not your customers. Quality is the real risk, so test before switching fully."],
];
recs.forEach((r, i) => {
  const x = 0.5 + i * 3.075;
  card(s, x, 1.25, 2.85, 2.55);
  numDot(s, x + 0.2, 1.45, i + 1, i === 0 ? HEX.amber : HEX.teal);
  T(s, r[0], { x: x + 0.2, y: 2.0, w: 2.45, h: 0.65, fontSize: 15, bold: true, color: HEX.deep });
  T(s, r[1], { x: x + 0.2, y: 2.65, w: 2.45, h: 1.1, fontSize: 12.5 });
});
T(s, [{ text: "Limits: ", options: { bold: true } },
  { text: "Arena prompts come from enthusiasts (29% involve code), not your customers; switch quality rests on Arena scores, not a held-out test; hidden reasoning tokens are simulated (1x to 3x); mid-2025 prices age fast." }],
  { x: 0.5, y: 4.05, w: 9.0, h: 0.9, fontSize: 12, color: HEX.mute });
s.addNotes([
  "WHAT TO SAY: Our advice comes in three steps, in order of payoff.",
  "1. Check the default model first. If it sits to the right of the efficient frontier, switching can save 48% to 96% at 95% quality. This is where most of the money is.",
  "2. Add a simple router second. On its own it saves about 18% against always using Premium, and its quality cost can be measured. We did not test it on top of a switched default, so do not simply add the two savings together.",
  "3. Test on your own traffic. Arena voters are not your customers, and quality is the real risk, so run an A/B test before switching fully.",
  "LIMITS TO STATE OPENLY: Arena questions come from AI enthusiasts (29% involve code), not a company's customers. Switch quality rests on Arena scores, not a held-out test. Hidden reasoning tokens are simulated (1x to 3x), not measured. Mid-2025 prices age fast, but the method carries over to new models.",
].join("\n\n"));

// ================= 18. Thank you =================
s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "Close" });
s.addText("Pay for Premium only where it wins", { placeholder: "title" });
s.addText([
  { text: "Premium wins about half the time, and the question alone rarely tells you which half. Pick a good-value default first, then let a router fine-tune.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "Try our router tool: type a prompt, set your volume and see the yearly bill.", options: { fontSize: 13, color: "A9C7C4" } },
], { placeholder: "body" });
s.addNotes([
  "WHAT TO SAY: Premium wins about half the time, and the question alone rarely tells you which half. So pick a good-value default model first, then let a simple router fine-tune.",
  "Then open the floor for questions. Backup answers are in the project guide, in the Q&A prep section.",
].join("\n\n"));

(async () => {
  const out = process.env.DECK_OUT || path.join(__dirname, "AI-Model-Router-Group3.pptx");
  await pres.writeFile({ fileName: out });
  const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");
  await applyTheme(out, THEME);
  console.log("Wrote", out);
})();
