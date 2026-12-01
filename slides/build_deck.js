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
pres.author = "OPMGT 565 Project Group 3";
const C = pres.SchemeColor;

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: HEX.deep },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.35, w: 8.8, h: 1.5, fontSize: 38, bold: true, color: C.background1, fontFace: "Cambria", valign: "bottom" }, text: "" } },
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
s.addText("Is the premium AI model worth it?", { placeholder: "title" });
s.addText([
  { text: "Using 135,634 human votes to route AI requests to cheaper models", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "OPMGT 565 Business Analytics | Project Group 3 | December 2026", options: { fontSize: 13, color: "A9C7C4" } },
], { placeholder: "body" });
s.addNotes("Opening, about 30 seconds. Most companies send every AI request to one premium model. We asked whether that is money well spent, using 135,634 real human judgments from Chatbot Arena and 2025 list prices. Everything you will see was built in R.");

// ================= 2. Answer first =================
s = content("The answer: the big saving comes from the default model", "Opening");
stat(s, 0.5, 1.2, 2.85, "47%", "of Premium vs Budget battles are won by Premium. The other 53% tie or go to the 30x cheaper model.", HEX.teal);
stat(s, 3.575, 1.2, 2.85, "18%", "saved by our prompt-only router at 95% of premium quality. Real, but short of the 40% target.", HEX.amber);
stat(s, 6.65, 1.2, 2.85, "48–96%", "saved by switching the default to a frontier model, keeping 95% of its Arena quality score.", HEX.teal);
T(s, [
  { text: "Hypothesis: keep at least 95% of premium quality and cut spend by at least 40%.", options: { bold: true, breakLine: true } },
  { text: "Per-prompt routing alone: not met (18%).  Switching to a frontier model: met for 6 of 7 popular defaults.", options: { breakLine: true } },
  { text: "Monte Carlo, 1M requests a month: router about $50K a year; switching Claude Opus 4 to MiniMax M1 about $357K a year." },
], { x: 0.5, y: 3.05, w: 9.0, h: 1.4, fontSize: 14, paraSpaceAfter: 6 });
s.addNotes("Give the answer first. Three numbers. One: Premium is strictly better in only 47% of head-to-head battles against budget models. Two: a router that only reads the prompt saves 18% at 95% quality, which beats random but misses our 40% target. Three: switching the default model to one on the efficient frontier saves 48 to 96% at the same quality bar. So the hypothesis holds for model choice, and fails for per-prompt routing alone.");

// ================= 3. Question and rules =================
s = content("The question, the hypothesis and three rules we set", "Opening");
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
s.addNotes("The hypothesis came from our proposal: 95% of the quality for at least 40% less money. We set three rules so the result holds up under questions. Test on an unseen month, never let the router see the answers, and check whether people simply prefer longer answers.");

// ================= 4. Data =================
pres.addSection({ title: "Data" });
s = content("Data: 135,634 Chatbot Arena votes and 2025 list prices", "Data");
s.addChart(pres.charts.BAR, [
  { name: "All votes", labels: ["Apr", "May", "Jun", "Jul (test)"], values: [8782, 28265, 53522, 45065] },
  { name: "English, single-turn, decisive", labels: ["Apr", "May", "Jun", "Jul (test)"], values: [3622, 9979, 16835, 13918] },
], chartBase({ x: 0.4, y: 1.15, w: 5.2, h: 3.9, barDir: "col", barGapWidthPct: 60, chartColors: [HEX.gray, HEX.teal],
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "#,##0", dataLabelFontSize: 9, valAxisHidden: true, valGridLine: { style: "none" },
  showLegend: true, legendPos: "t", legendFontFace: "+mn-lt", legendFontSize: 11, legendColor: HEX.ink, showTitle: true, title: "Votes per month, 2025" }));
const funnel = [["135,634", "votes, 53 models, Apr 16 to Jul 24 2025"], ["44,354", "English, single-turn, decisive votes (market map)"], ["9,000", "Premium vs Budget battles incl. ties (router): 6,150 train, 2,850 test"], ["49 of 52", "models priced from provider pages, each with a source"]];
funnel.forEach((f, i) => {
  const y = 1.2 + i * 0.95;
  card(s, 5.9, y, 3.6, 0.82);
  T(s, f[0], { x: 6.05, y: y + 0.08, w: 1.35, h: 0.66, fontSize: 20, bold: true, color: HEX.teal, fontFace: "Cambria", valign: "middle" });
  T(s, f[1], { x: 7.4, y: y + 0.08, w: 2.0, h: 0.66, fontSize: 11, valign: "middle" });
});
s.addNotes("Each Arena vote is a person typing a prompt, two anonymous models answering, and the person picking A, B, tie or both bad. We kept English single-turn conversations. For the router we keep ties, because a tie means the cheap answer was good enough. Prices are July 2025 list prices from provider pages, hand-checked with a source per row.");

// ================= 5. Length bias =================
pres.addSection({ title: "Market map" });
s = content("People reward longer answers, so we score content", "Market map");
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
s.addNotes("Rule three. We fit a Bradley-Terry logistic regression, the same model Arena uses, and then added the style differences between the two answers. Length matters most: twice as long means about 31% higher odds of winning, for the same model. Once we hold style equal, Claude models gain 50 to 100 points and long-answer models like Gemini 2.5 Pro and Grok 3 drop. So the market map uses the style-controlled score.");

// ================= 6. Market map =================
s = content("Market map: 10x more spend buys only 49 quality points", "Market map");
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
s.addNotes("Each dot is a model. The x axis is cost per 1,000 requests on a log scale, the y axis is the style-controlled quality score. The dashed line is our regression: every 10 times more spend buys 49 points, which is only a 57% chance of winning a head-to-head vote. The solid step is the efficient frontier. Most premium models sit well to the right of it.");

// ================= 7. Tiers =================
s = content("Three tiers: Premium costs 30x Budget for a 66% win chance", "Market map");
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
s.addNotes("Clustering on quality and cost gives three clean tiers. Premium averages 1071 points at about 13 dollars per thousand requests. Budget averages 956 points at 43 cents. That is 30 times the price for a 66% win chance. That gap is the opening for routing.");

// ================= 8. Prompt types =================
pres.addSection({ title: "Router" });
s = content("Six prompt types: Premium wins about half the time in each", "Router");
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
s.addNotes("Clustering the prompts gives six types you can name. The bars show how often Premium beat Budget in each. Every type sits between 42 and 50 percent. No type is an obvious always-premium group. Math is the lowest, which surprised us.");

// ================= 9. Router setup =================
s = content("The router reads only the prompt to predict a Premium win", "Router");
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
s.addNotes("The router works in four steps. It reads only the prompt: the dataset's prompt tags, 13 text features we compute, and the prompt type. The target is one when the Premium answer won. Ties count as zero because the cheap answer was good enough. We fit the three course models in order: logistic regression, CART, then random forest.");

// ================= 10. Router results =================
s = content("The prompt alone barely predicts the winner (best AUC 0.54)", "Router");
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
s.addNotes("This is the honest core finding. On the July month the best AUC is 0.54. CART cross-validation chose no splits at all, which is CART telling us the features do not separate the outcome. The vote depends mostly on the two answers and the person voting, not the prompt. The same holds for Premium versus Mid.");

// ================= 11. Cost-quality curve =================
pres.addSection({ title: "Savings" });
s = content("At 95% quality: router saves 18%, random routing 13.5%", "Savings");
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
s.addNotes("We rank July prompts by the router's chance that Premium wins, send the top share to Premium, and trace cost against quality. The random forest reaches 95% quality at 82% of the cost, an 18% saving. Random routing gets 13.5%. The rule that sends code, math and complex prompts to Premium does worse than random. Perfect hindsight would save 79%, so better prompt signals are worth a lot.");

// ================= 12. Bootstrap =================
s = content("Small but real: the router beats random in 99.8% of resamples", "Savings");
stat(s, 0.5, 1.25, 2.85, "95.2%", "quality kept by the random forest with 76% sent to Premium (95% interval 92.6 to 97.7)", HEX.teal);
stat(s, 3.575, 1.25, 2.85, "91.9%", "quality kept by random routing at the same 76% (90.9 to 92.9)", HEX.gray);
stat(s, 6.65, 1.25, 2.85, "+3.3 pts", "router advantage (95% interval +1.0 to +5.5); logistic wins in 96.8% of resamples", HEX.amber);
card(s, 0.5, 3.1, 9.0, 1.7);
T(s, [{ text: "How we tested it", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "5,000 bootstrap resamples of the 2,850 July battles. In each, the same share of prompts goes to Premium, picked by the router or at random, and we compare the quality kept. Same cost, more quality: that is the router's value." }],
  { x: 0.75, y: 3.25, w: 8.5, h: 1.45, fontSize: 14 });
s.addNotes("With an AUC of 0.53 you might ask whether the router does anything. We bootstrapped the July battles 5,000 times. At the same cost, the router keeps 95.2% of premium quality and random routing keeps 91.9%. The router wins in 99.8% of resamples. Small, but real.");

// ================= 13. Switch strategy =================
s = content("The bigger lever: switch the default to a frontier model", "Savings");
table(s, [["Default model", "Cost / 1,000", "Cheapest switch keeping 95%", "Its cost", "Quality kept (style ctrl / raw)", "Savings"],
  ["Claude Opus 4", "$38.69", "MiniMax M1", "$1.47", "96% / 136%", "96%"],
  ["Claude Sonnet 4", "$7.26", "Gemini 2.5 Flash-Lite", "$0.49", "96% / 155%", "93%"],
  ["GPT-4.1", "$5.73", "Qwen3-235B", "$0.64", "98% / 112%", "89%"],
  ["Grok 4", "$20.15", "o4-mini", "$2.88", "97% / 66%", "86%"],
  ["ChatGPT-4o latest", "$11.16", "o4-mini", "$2.88", "99% / 79%", "74%"],
  ["Gemini 2.5 Pro", "$13.59", "o3", "$7.10", "117% / 73%", "48%"],
  ["o3", "$7.10", "none cheaper", "", "", "0%"]],
  0.5, 1.15, 9.0, [1.6, 1.05, 2.15, 0.9, 2.2, 1.1], { fontSize: 11, rowH: 0.36 });
T(s, "Quality kept = expected vote share vs the default, from Arena scores (over 100% = the cheaper model is expected to win). Top three pass on raw votes too. Not a held-out test: confirm with an A/B test before switching.",
  { x: 0.5, y: 4.15, w: 9.0, h: 0.8, fontSize: 12, color: HEX.mute });
s.addNotes("This is where the hypothesis is met. For each popular default we found the cheapest model that keeps at least 95% of its quality score. Claude Opus 4 to MiniMax M1 saves 96%. Claude Sonnet 4 to Gemini Flash-Lite saves 93%. GPT-4.1 to Qwen3 saves 89%. Be careful with the bottom rows: they pass only with the style-controlled score.");

// ================= 14. Mirror =================
s = content("Cheap-only company: upgrade the riskiest prompts, or switch", "Savings");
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
s.addNotes("Professor Wagner suggested the mirror problem: a company that only uses cheap models. Starting from Budget-only, the router tells it which prompts to upgrade first. Upgrading the riskiest 20% closes a third of the quality gap, versus a fifth for random upgrades. But premium is 30 times the price, so the smarter first step is to make sure the cheap model itself is on the frontier.");

// ================= 15. Monte Carlo =================
s = content("At 1M requests a month: router $50K a year, switch to $357K", "Savings");
s.addImage({ path: FIG("08_monte_carlo_savings.png"), x: 0.7, y: 1.05, w: 8.6, h: 3.96, altText: "Distribution of annual savings for the router and three switch strategies" });
s.addNotes("We ran 10,000 draws varying the request mix, monthly volume, price cuts and hidden reasoning tokens. The router saves about 50 thousand dollars a year, with a 90% range of 30 to 81 thousand. Switching Claude Opus 4 to MiniMax M1 saves about 357 thousand, range 256 to 485 thousand. The switch saving is large; its risk is quality, not cost, so a company should A/B test before switching fully.");

// ================= 16. Demo =================
pres.addSection({ title: "Close" });
s = content("Live demo: type a prompt, see where it goes and why", "Close");
s.addImage({ path: FIG("09_shiny_demo.jpg"), x: 0.4, y: 1.1, w: 6.2, h: 3.85, altText: "Screenshot of the Shiny router demo sending a translation prompt to a Budget model" });
T(s, [
  { text: "Demo script (1 minute)", options: { bold: true, color: HEX.deep, breakLine: true } },
  { text: "\"hi\": 3% Premium win chance, goes to Budget", options: { bullet: true, breakLine: true } },
  { text: "Short translation: 18%, Budget", options: { bullet: true, breakLine: true } },
  { text: "Buggy code example: 57%, Premium", options: { bullet: true, breakLine: true } },
  { text: "Move the slider to show the cost and quality trade-off", options: { bullet: true, breakLine: true } },
  { text: " ", options: { breakLine: true, fontSize: 6 } },
  { text: "Run: shiny::runApp(\"shiny\")", options: { fontFace: "Courier New", fontSize: 11 } },
], { x: 6.8, y: 1.15, w: 2.75, h: 3.8, fontSize: 12.5, paraSpaceAfter: 3 });
s.addNotes("Switch to the live app here. Type hi, it goes to Budget. A short translation goes to Budget. The buggy code example goes to Premium. Move the slider to show the trade-off. The app shows the caveat on screen: AUC is only 0.53, so this is a modest helper.");

// ================= 17. Recommendations =================
s = content("What we would tell a CFO", "Close");
const recs = [
  ["Check your default model first", "If it sits right of the efficient frontier, switching can save 48% to 96% at 95% quality. This is the big lever."],
  ["Add a simple router second", "A prompt-only router shaves about another 18%, with a measurable and testable quality cost."],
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
s.addNotes("Our recommendation in three steps. First, make sure the default model is on the efficient frontier, which is where most of the money is. Second, a simple router can take off roughly another fifth. Third, test any change on your own traffic. Our main limits: Arena users are not a company's customers, hidden reasoning tokens are not counted, and prices change fast.");

// ================= 18. Thank you =================
s = pres.addSlide({ masterName: "TITLE_DARK", sectionTitle: "Close" });
s.addText("Questions", { placeholder: "title" });
s.addText([
  { text: "Pay for premium where it wins. Today that is about half the time, and the prompt alone rarely tells you which half.", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "Code, data steps and a full Q&A guide are in the project folder.", options: { fontSize: 13, color: "A9C7C4" } },
], { placeholder: "body" });
s.addNotes("Close on the one-line takeaway and take questions. Backup answers are in the project guide, section Q&A prep.");

(async () => {
  const out = process.env.DECK_OUT || path.join(__dirname, "AI-Model-Router-Group3.pptx");
  await pres.writeFile({ fileName: out });
  const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");
  await applyTheme(out, THEME);
  console.log("Wrote", out);
})();
