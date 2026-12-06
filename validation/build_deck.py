"""Build the separate executive deck from validated CSV outputs. Requires python-pptx."""
from pathlib import Path
import csv
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.chart import XL_CHART_TYPE, XL_LABEL_POSITION
from pptx.chart.data import CategoryChartData

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "validation/results"
def read(name, directory=OUT):
    with (directory / (name + ".csv")).open(encoding="utf-8-sig") as stream:
        return list(csv.DictReader(stream))
def pct(x): return f"{100*float(x):.1f}%"
def money(x): return f"${float(x):,.0f}".replace("$-", "-$")
def by(rows, key, value): return next(row for row in rows if row[key] == value)
old = ROOT / "output/tables"
prior = by(read("hypothesis_test_budget",old),"method","Random forest")
policies = [r for r in read("july_policies") if r["floor"]=="0.95"]
choice = by(read("locked_choices"),"floor","0.95")
policy = by(policies,"method",choice["method"])
end = by(read("endpoints"),"option","Premium")
sample = {r["period"]: int(r["n"]) for r in read("sample")}
scenarios = [r for r in read("business_scenarios") if float(r["fixed"])==60000 and float(r["price_factor"])==1]
switch = read("switch_strategy",old)[0]
ci = by(read("uncertainty"),"metric","retained")
p = Presentation()
p.slide_width,p.slide_height=Inches(13.333), Inches(7.5)
ink="142E34"; teal="006F69"; muted="52676A"; paper="F8F7F2"; gold="AF5D27"
def rgb(s): return RGBColor.from_string(s)
def text(sl,x,y,w,h,s,size=22,color=ink,bold=False):
    sh=sl.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf=sh.text_frame; tf.word_wrap=True
    tf.margin_left=tf.margin_right=Inches(.02); tf.margin_top=Inches(.02)
    par=tf.paragraphs[0]; par.text=s
    par.font.name="Aptos"; par.font.size=Pt(size); par.font.bold=bold; par.font.color.rgb=rgb(color)
    return sh
def rect(sl,x,y,w,h,color):
    sh=sl.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    sh.fill.solid(); sh.fill.fore_color.rgb=rgb(color); sh.line.fill.background()
def slide(title,src,dark=False):
    sl=p.slides.add_slide(p.slide_layouts[6]); sl.background.fill.solid()
    sl.background.fill.fore_color.rgb=rgb(ink if dark else paper)
    text(sl,.7,.45,11.95,1.05,title,35,"FFFFFF" if dark else ink,True)
    rect(sl,.72,1.62,1.05,.055,"64CEC0" if dark else teal)
    text(sl,.72,7.06,11.6,.28,src,10,"C8DBD7" if dark else muted)
    text(sl,12.3,7.02,.6,.35,str(len(p.slides)),12,"C8DBD7" if dark else muted)
    return sl
def columns(sl,items,dark=False):
    w=11.88/len(items)
    for i,(head,body) in enumerate(items):
        x=.72+i*w
        text(sl,x,2.08,w-.32,.93,head,28,"74DBCC" if dark else teal,True)
        text(sl,x,3.19,w-.40,2.77,body,23,"FFFFFF" if dark else ink)
def bottom(sl,s):text(sl,.74,6.08,11.8,.78,s,19,muted)
def table(sl,headers,rows,widths):
    t=sl.shapes.add_table(len(rows)+1,len(headers), Inches(.72), Inches(2.00), Inches(sum(widths)), Inches(min(3.65,.55*(len(rows)+1)))).table
    for j,w in enumerate(widths):t.columns[j].width= Inches(w)
    for i,row in enumerate([headers]+rows):
        for j,value in enumerate(row):
            cell=t.cell(i,j); cell.text=str(value); cell.fill.solid()
            cell.fill.fore_color.rgb=rgb(teal if i==0 else ("FFFFFF" if i%2 else "EAF0EC"))
            par=cell.text_frame.paragraphs[0];par.font.name="Aptos";par.font.size=Pt(17)
            par.font.bold=i==0 or j==0;par.font.color.rgb=rgb("FFFFFF" if i==0 else ink)
def chart(sl,names,values):
    data=CategoryChartData();data.categories=names;data.add_series("Projected year-one net savings",values)
    ch=sl.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, Inches(.72), Inches(1.97), Inches(7.1), Inches(3.8),data).chart
    ch.has_legend=False;ch.value_axis.tick_labels.number_format='"$"0"K"'
    ch.series[0].format.fill.solid();ch.series[0].format.fill.fore_color.rgb=rgb(teal)
    ch.plots[0].has_data_labels=True; dl=ch.plots[0].data_labels;dl.position=XL_LABEL_POSITION.OUTSIDE_END;dl.number_format='"$"0"K"'
    ch.category_axis.tick_labels.font.size=Pt(12);ch.value_axis.tick_labels.font.size=Pt(11)
    ch.value_axis.minimum_scale=-150;ch.value_axis.maximum_scale=650
s=slide("Which AI requests are worth the premium?", "UW Foster School of Business  /  Business Analytics     |     July replay: july_policies.csv",True)
columns(s,[(pct(policy["savings"])+" lower bill","A rule that prioritized expected quality per extra dollar cut model charges in the July replay."),
           (pct(policy["retained"])+" quality kept","The project requires 95%. Keep the incumbent while testing cheaper defaults on company tasks.")],True)
s=slide("Set two buying conditions before evaluating a router","Original project target: slides/build_deck.js  |  Metric definitions: R/05_router.R")
columns(s,[("Quality floor","Keep at least 95% of the average human preference score earned by always buying Premium."),
           ("Spend target","Reduce model charges by at least 40%. Then subtract implementation and operating costs to judge payback.")])
bottom(s,"For a support team, an answer that triggers a second contact can erase the token savings.")
s=slide("Each vote compares two answers to one prompt","LMArena / arena-human-preference-140k  |  R/01_build_votes.R  |  results/sample.csv")
columns(s,[("135,634 votes","A voter compared two answers to one question. We know which models answered, which answer the voter preferred and how many tokens (pieces of text) each used."),
           ("One scored choice","Suppose the voter chooses Budget. Serving Budget earns one point and Premium earns zero. Either choice gets half a point for a tie or both bad.")])
bottom(s,f"The new July replay keeps {sample['test']:,} English single-turn comparisons with one eligible model in each tier.")
s=slide("Rehearse the purchase before opening July's results","validation/evaluate.R  |  sample.csv  |  frozen_market.csv")
table(s,["Period","Battles","Decision made"],[
["April and May",f"{sample['fit']:,}","Learn tiers, token estimates, prompt groups and predictors."],
["June 1–15",f"{sample['calibrate']:,}","Adjust predicted probabilities against observed wins."],
["June 16–30",f"{sample['select']:,}","Choose method and cutoff at the agreed quality floor."],
["July",f"{sample['test']:,}","Apply the frozen rule and price the answer it would serve."]],[2.2,1.25,8.36])
bottom(s,"Each replay chooses between the two models in that recorded battle. A business would need to specify its own pair.")
s=slide("What the original 18% result established","Original: hypothesis_test_budget.csv and router_vs_random_bootstrap.csv  |  R/08_final_charts.R")
columns(s,[(f"{float(prior['savings_pct']):.1f}% savings","On the original July cohort, the forest stayed just above the 95% quality floor. July also supplied the operating cutoff."),
           ("What changed","The new study fixes tiers and thresholds earlier. Its smaller July cohort permits a fair comparison among new policies.")])
bottom(s,"The original bootstrap held the share sent to Premium constant. The two policies could still spend different amounts.")
s=slide("Predicting the winner remains difficult","july_models.csv  |  AUC is evaluated with a fixed direction")
models=read("july_models")
table(s,["Method","What it learns","July AUC"],[[label,how,f"{float(by(models,'method',key)['auc']):.3f}"] for key,label,how in [
("Logistic","Logistic regression","An additive score from prompt features"),("CART","Decision tree","A short sequence of prompt rules"),
("Forest","Random forest","A vote across 500 trees"),("Boost1","Shallow boosting","Successive corrections to earlier predictions"),
("PairLogistic","Pair-aware regression","Adds historical strength, token count and expected cost")]], [3.25,6.94,1.62])
bottom(s,"AUC is the chance of ranking a Premium win above a non-win. Chance is 0.50. Even the best score here is about 0.55.")
s=slide("How the router values a Premium upgrade","validation/evaluate.R  |  frozen_market.csv  |  locked_choices.csv")
columns(s,[("Estimate the benefit","Use historical pairs to estimate how much the vote score would improve by serving Premium. A tie implies zero improvement."),
("Estimate the bill","Use known rates, prompt tokens and each candidate's historical reply length. Divide estimated benefit by extra dollars."),
("Set the cutoff","Use late June to find the cheapest qualifying rule. Apply that numeric cutoff to incoming July prompts.")])
s=slide("The cost-sensitive rule missed the July quality floor","july_policies.csv  |  thresholds fixed at the 95% June quality floor")
table(s,["Policy","Quality retained","Gross savings"],[[label,pct(by(policies,"method",key)["retained"]),pct(by(policies,"method",key)["savings"])] for key,label in [
("Random","Random allocation"),("Forest","Prompt-only forest"),("PairLogistic","Pair-aware regression"),("CheapUpgrade","Cheapest upgrades first*"),("GainPerDollar","June-selected benefit per dollar")]], [6.05,2.91,2.85])
bottom(s,"*Supplementary price-only benchmark. The forest cleared the quality floor but missed the spending target.")
s=slide("Quality uncertainty matters at the launch gate","uncertainty.csv  |  locked_choices.csv  |  july_policies.csv")
columns(s,[(pct(choice["retained"])+" in June","The selected policy met the validation floor, which made it eligible to advance."),
           (pct(policy["retained"])+" in July",f"The session-bootstrap interval spans {pct(ci['lower'])} to {pct(ci['upper'])}. There is insufficient evidence to promise a 95% floor.")])
bottom(s,"Use a new company-traffic pilot with independent quality review before committing spend.")
s=slide("Volume sets the payback threshold","business_scenarios.csv  |  Illustrative costs and July 2025 model prices; dollars in thousands")
chart(s,["100k / month","1m / month","5m / month"],[float(r["annual_net"])/1000 for r in scenarios])
text(s,8.2,2.12,4.25,.85,f"{float(scenarios[0]['break_even_monthly'])/1000:.0f}k requests/month",25,teal,True)
text(s,8.2,3.05,4.18,2.6,"Illustrative break-even with $60,000 in year-one engineering and maintenance plus $0.20 per thousand requests for routing.",20)
bottom(s,"These dollar amounts assume the July mix. They exclude the economic cost of the observed quality loss.")
s=slide("A cheaper default deserves its own pilot","output/tables/switch_strategy.csv  |  historical list prices and style-adjusted Arena ratings")
columns(s,[("Opus 4",f"Typical historical cost was {money(switch['default_cost_1k'])} per thousand requests. A switch avoids maintaining a per-request decision service."),
           ("MiniMax M1",f"Estimated cost was ${float(switch['switch_cost_1k']):.2f} per thousand. Ratings imply {float(switch['quality_retained_pct']):.1f}% retained preference in this comparison.")])
bottom(s,"Verify compliance, migration effort, task accuracy, latency and current contract prices on the named pair.")
s=slide("Use the planning tool to challenge the business case","Prototype: validation/app.R  |  july_policies.csv and endpoints.csv")
columns(s,[("Choose a policy","Select the June winner or a benchmark and a quality requirement. The tool reports the observed July outcome."),
("Price your traffic","Enter monthly volume, fixed spending, per-request overhead and a price multiplier. Compare projected net savings with the measured quality loss.")])
bottom(s,"A smaller contract price gap or higher retry rate reduces the money available to fund routing.")
s=slide("Approve a measured pilot before a rollout","Decision based on locked_choices.csv, july_policies.csv and switch_strategy.csv",True)
columns(s,[("Start with the default","For repetitive, reviewable tasks, blind-test one cheaper model against the incumbent. Record resolution rate, repeats and time to completion."),
("Test routing next","Where traffic is diverse and volume covers overhead, shadow-score the same requests. Promote only after quality and net savings both clear agreed thresholds.")],True)
s=slide("Appendix  /  How to interpret the evidence","validation/evaluate.R  |  results/session.txt  |  historical baseline in output/tables/")
table(s,["Question","Measurement"],[
["Quality","Mean served-answer vote score divided by mean always-Premium score."],
["Cost","Prompt tokens × input price plus chosen reply tokens × output price."],
["Calibration","Early-June logistic recalibration. Compare mean squared probability error."],
["Uncertainty","2,000 resamples of July sessions with the selected policy held fixed."],
["Scope","English single-turn traffic, historical list prices, observable model pairs."]],[2.65,9.17])
bottom(s,"Previously inspected July data are a retrospective check. A prospective deployment test remains necessary.")
p.save(ROOT / "slides/AI-Model-Router-Executive-Validation.pptx")

