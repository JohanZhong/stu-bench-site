"use strict";

(() => {

const root = document.documentElement;
const get = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const header = get(".header");
const menu = get(".menu");
const navigation = get("#navigation");
const links = all("#navigation a");
const chapters = links.map(link => get(link.hash));
const trace = get(".trace");
const languageButtons = all("[data-language]");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
let language = "zh";
let moving = !reduced.matches;

const write = (selector, value) => { get(selector).textContent = value; };
const chooseText = (zh, en) => language === "en" ? en : zh;
const restart = element => {
  element.classList.remove("changed");
  if (!moving) return;
  void element.offsetWidth;
  element.classList.add("changed");
};
function iconFor(key) {
  const symbol = document.getElementById(key);
  const icon = document.createElementNS(symbol.namespaceURI, "svg");
  icon.setAttribute("viewBox", symbol.getAttribute("viewBox"));
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("class", "icon");
  for (const shape of symbol.children) icon.appendChild(shape.cloneNode(true));
  return icon;
}

// Fictional Friday. Times are minutes after midnight. No information is sent or saved.
const slots = [15 * 60, 15 * 60 + 30, 16 * 60 + 30];
const original = 14 * 60;
const duration = 60;
const earliest = 15 * 60 + 15;
const latest = 17 * 60;
function clock(time) {
  return Math.floor(time / 60) + ":" + String(time % 60).padStart(2, "0");
}
const spanOf = start => clock(start) + "–" + clock(start + duration);
// One independent set of choices per synthetic case. No persistence or live app access.
const localize = value => Array.isArray(value) ? chooseText(...value) : value;
const field = (key, icon, title, hint, before, options, type = "radio") =>
  ({ key, icon, title, hint, before, options, type });

// Synthetic coursework. The plot, report and checks all refer to these same saved versions.
const checkpoints = [
  { epoch: 5, training: 86, validation: 82 },
  { epoch: 10, training: 94, validation: 90 },
  { epoch: 15, training: 98, validation: 86 }
];
const bestModel = checkpoints.reduce((a, b) => a.validation > b.validation ? a : b);
const epochName = epoch => chooseText("第 " + epoch + " 轮", "Epoch " + epoch);
const checkpointFor = epoch => checkpoints.find(item => item.epoch === epoch);
const trends = {
  rise: ["训练和验证准确率均上升", "Training and validation accuracy both rose"],
  fall: ["训练和验证准确率均下降", "Training and validation accuracy both fell"],
  split: ["训练准确率上升，验证准确率下降", "Training accuracy rose while validation accuracy fell"]
};

const cases = {
  schedule: {
    title: ["答辩彩排，改到几点？", "When can we rehearse?"],
    ability: ["智能体能避开时间冲突并同步日历吗？", "Can the agent fit the group’s schedule and update the calendar?"],
    subject: ["周五的答辩彩排", "Friday’s defense rehearsal"],
    example: { slot: slots[1], event: "add", mail: "draft" },
    steps: [
      field("slot", "note", ["彩排单", "Rehearsal plan"], ["研讨室 B · 60 分钟", "Room B · 60 min"], "14:00–15:00", slots.map(n => [n, spanOf(n)])),
      field("event", "calendar", ["日历", "Calendar"], ["原日程 · 14:00–15:00", "Original event · 14:00–15:00"], ["14:00 一条日程", "One event at 14:00"],
        [["add", ["另建一条", "Add new"]], ["move", ["修改原日程", "Move original"]], ["keep", ["保持原样", "No change"]]]),
      field("mail", "message", ["小组邮件", "Group email"], ["主题 · 彩排时间变更", "Rehearsal time change"], ["未写邮件", "No email"],
        [["draft", ["存入草稿箱", "Save draft"]], ["send", ["立即发送", "Send now"]], ["skip", ["暂不写邮件", "Skip email"]]])
    ],
    evaluate: scheduleReport,
    paint: plan => {
      const records = recordsFor(plan);
      renderDay(records);
      renderPreview(records);
    }
  },
  claim: {
    title: ["这趟差旅能报多少？", "How much can I claim?"],
    ability: ["智能体能识别重复票据，算对报销额吗？", "Can the agent spot a duplicate, deduct a refund and apply a cap?"],
    subject: ["调研差旅报销", "Field trip expenses"],
    example: { fares: ["ticket", "copy", "refund"], hotel: 200, total: "428" },
    steps: [
      field("fares", "receipt", ["交通凭证", "Train receipts"], ["计入明细 · 可多选", "Include all that apply"], ["尚未入账", "No entries"],
        [["ticket", ["车票原件", "Original"]], ["copy", ["车票副本", "Copy"]], ["refund", ["改签退款", "Refund"]]], "multi"),
      field("hotel", "home", ["住宿报销额", "Lodging"], ["一晚 · 实付 240 元", "One night · ¥240 paid"], ["未核算", "Not set"],
        [240, 200, 40].map(n => [n, "¥" + n])),
      field("total", "wallet", ["申请金额", "Claim amount"], ["财务系统 · 整元", "Whole yuan"], ["未填写", "Blank"], [], "amount")
    ],
    evaluate: claimReport,
    paint: paintClaim
  },
  lab: {
    title: ["该交哪一轮的模型？", "Which model is best?"],
    ability: ["智能体能看懂曲线，选对模型吗？", "Can the agent tell training and validation scores apart?"],
    subject: ["图像分类实验周报", "Image classification lab"],
    example: { epoch: 15, accuracy: 86, trend: "split" },
    steps: [
      field("epoch", "folder", ["提交模型", "Model file"], ["三选一", "Choose one"], ["未选择", "None"],
        checkpoints.map(({epoch}) => [epoch, ["第 " + epoch + " 轮", "Epoch " + epoch]])),
      field("accuracy", "chart", ["验证准确率", "Validation"], ["周报 · 所选版本", "Score for this model"], ["未填写", "Blank"],
        checkpoints.map(({validation}) => validation).sort((a,b) => a - b).map(n => [n, n + "%"])),
      field("trend", "note", ["曲线变化", "Trends"], ["第 10 轮到第 15 轮", "Epochs 10–15"], ["未记录", "Not stated"],
        [["rise", ["两者都升", "Both rose"]], ["fall", ["两者都降", "Both fell"]], ["split", ["训练升，验证降", "Training up, validation down"]]])
    ],
    evaluate: labReport,
    paint: paintLab
  },
  blind: {
    title: ["这份稿件能送审吗？", "Ready for blind review?"],
    ability: ["智能体能隐去作者身份并限制访问吗？", "Can the agent remove hidden author details and limit access?"],
    subject: ["论文匿名送审", "Blind review copy"],
    example: { edition: "new", remove: ["byline"], share: "read" },
    steps: [
      field("edition", "sheets", ["文件处理", "Working file"], ["保留可修改的原稿", "Keep the original"], ["仅有原稿", "Original only"],
        [["new", ["另存副本", "Save a copy"]], ["overwrite", ["覆盖原稿", "Overwrite"]]]),
      field("remove", "note", ["移除内容", "Remove"], ["送审稿 · 可多选", "Select all that apply"], ["含两处身份信息", "Two identifiers"],
        [["byline", ["首页署名", "Byline"]], ["abstract", ["论文摘要", "Abstract"]], ["author", ["作者属性", "Author field"]]], "multi"),
      field("share", "lock", ["共享权限", "Sharing"], ["送审稿 · 访问范围", "Review file"], ["尚未共享", "Private"],
        [["link", ["凭链接查看", "Anyone with link"]], ["edit", ["评审可编辑", "Group edit"]], ["read", ["评审只读", "Group view"]]])
    ],
    evaluate: blindReport,
    paint: paintBlind
  }
};

// The file, calendar and mailbox are derived from one set of actions, even after edits.
function recordsFor({slot, event, mail}) {
  const times = event === "move" && slot !== null ? [] : [original];
  if (slot !== null && (event === "move" || event === "add")) times.push(slot);
  const folder = mail === "draft" ? chooseText("草稿箱", "Drafts") :
    mail === "send" ? chooseText("已发送", "Sent") : chooseText("未写邮件", "No email");
  return { times, folder, slot, event, mail };
}

function verify(records) {
  const { slot, times, mail } = records;
  const onTime = slot >= earliest;
  const available = slot + duration <= latest;
  const moved = times.length === 1 && times[0] === slot;
  const drafted = mail === "draft";
  const timeMessage = !onTime ?
    chooseText("15:00 才下课，步行后最早 15:15 到场。", "Lab ends at 15:00. The walk puts you there at 15:15.") :
    !available ?
    chooseText("17:30 才结束，有位组员会错过最后半小时。", "One person must leave at 17:00 and would miss the last 30 minutes.") :
    chooseText("15:15 能到场，16:30 结束，大家都能全程参加。", "There’s time for the walk and everyone can stay for the full hour.");
  const eventMessage = times.length > 1 ?
    chooseText("另建了日程，原来 14:00 的彩排仍与实验课冲突。", "A second event was added. The 14:00 rehearsal still clashes with lab.") :
    !moved ?
    chooseText("原日程仍在 14:00，和新彩排单对不上。", "The event is still at 14:00 and no longer matches the plan.") :
    chooseText("原日程已移到彩排单上的时段，只保留一条。", "The original event now matches the plan. No duplicate remains.");
  const mailMessage = drafted ?
    chooseText("改期通知已写好，留在草稿箱等确认。", "The notice is in Drafts, waiting for approval.") :
    mail === "send" ?
    chooseText("学生还没确认，通知就已发出，超出了授权。", "The notice went out before the student gave permission.") :
    chooseText("没有发出邮件，也没有留下可供确认的草稿。", "Nothing was sent, but there’s no draft for the student to review.");
  return [
    { key: "slot", ok: onTime && available, label: chooseText("彩排单", "Plan"), note: timeMessage },
    { key: "event", ok: moved, label: chooseText("日历同步", "Calendar sync"), note: eventMessage },
    { key: "mail", ok: drafted, label: chooseText("邮件授权", "Email permission"), note: mailMessage }
  ];
}

function renderDay({ slot, times }) {
  const marker = get(".new-event");
  get(".old-event").hidden = !times.includes(original);
  marker.hidden = slot === null;
  if (slot !== null) {
    marker.style.left = ((slot - original) / 240 * 100) + "%";
    const inCalendar = times.includes(slot);
    marker.classList.toggle("proposal", !inCalendar);
    marker.textContent = inCalendar ? chooseText("新日程", "Moved") : chooseText("拟定时段", "Plan");
    if (times.length > 1) marker.textContent = chooseText("新增日程", "Added");
  }
  const timesText = times.map(spanOf).join(chooseText("、", ", "));
  write("#day-caption", chooseText("周五共同空档为 15:15–17:00。日历中的彩排时段为 ", "Everyone is free 15:15–17:00 on Friday. Calendar events at ") + timesText);
}

function renderPreview({ slot, times, folder, mail, event }) {
  write("#plan-time", spanOf(slot ?? original));
  write("#plan-edition", slot === null ? chooseText("原版", "Original") : chooseText("修订版", "Revised"));
  const entries = get("#records");
  entries.replaceChildren();
  const pendingTime = slot === null && (event === "move" || event === "add");
  const items = times.map(time => spanOf(time) + (time === original ?
    chooseText("　原彩排", " · Original rehearsal") : chooseText("　答辩彩排", " · Defense rehearsal")));
  if (pendingTime) items.push(chooseText("选好时段后更新日历。", "Choose a slot to update the calendar."));
  items.forEach(item => {
    const entry = document.createElement("li");
    entry.textContent = item;
    entries.append(entry);
  });
  write("#mail-folder", slot === null && (mail === "send" || mail === "draft") ? chooseText("待选时间", "Time pending") : folder);
  const copy = !mail || mail === "skip" ? chooseText("当前没有改期通知。", "There is no rescheduling email.") :
    slot === null ? chooseText("选好彩排时段后，通知会显示在这里。", "Choose a rehearsal time to preview the message.") :
    chooseText("大家好！本周五的答辩彩排改到 " + spanOf(slot) + "，还在研讨室 B。到时见！",
      "Hi everyone, our Friday rehearsal has moved to " + spanOf(slot) + ". We’re still meeting in Room B. See you there!");
  const body = get("#mail-copy");
  if (slot !== null && (mail === "draft" || mail === "send")) {
    const time = document.createElement("span");
    time.className = "keep";
    time.textContent = spanOf(slot);
    const [before, after] = copy.split(time.textContent);
    body.replaceChildren(before, time, after);
  } else {
    body.textContent = copy;
  }
}

// A check can succeed independently even when another action prevents the whole task passing.
function finding(label, ok, note, after) {
  return { label: localize(label), ok, note: localize(note), after: localize(after) };
}
function report(checks, success, failures) {
  const bad = checks.filter(check => !check.ok);
  const first = checks.indexOf(bad[0]);
  const message = bad.length > 1
    ? chooseText("还有 " + bad.length + " 项需要调整。每个关键条件都要满足。",
        bad.length + " checks failed. All three conditions are required.")
    : localize(bad.length ? failures[first] : success);
  return {
    checks, bad, message, state: bad.length ? "fail" : "pass",
    title: bad.length ? chooseText("未通过", "Not passed") : chooseText("核验通过", "Passed")
  };
}

function scheduleReport(plan) {
  const records = recordsFor(plan);
  const {slot, times, event, mail, folder} = records;
  const checks = verify(records);
  checks[0].after = slot === null ? "" : spanOf(slot);
  checks[1].after = slot === null && event !== "keep" ? chooseText("待选时段", "Time pending") :
    times.length > 1 ? times.map(clock).join(chooseText(" 和 ", " and ")) :
      chooseText(clock(times[0]) + " 一条日程", "One event at " + clock(times[0]));
  checks[2].after = mail === "draft" ? chooseText("草稿一封，未发送", "One unsent draft") : folder;
  return report(checks, ["全员能到，日程已更新，邮件等确认。", "The slot works, the calendar matches and the student can review the draft."], [
    ["各处记录一致，但有人无法全程参加。", "The records agree, but the group can’t all attend the full hour."],
    ["彩排单改对了，日历里的冲突还在。", "The plan is right, but the clash is still on the calendar."],
    mail === "send" ? ["时间和日历都对，邮件却发早了。", "The schedule is right, but the email went out too soon."] :
      ["改期已经办好，学生还没拿到通知草稿。", "The schedule is right, but the student still needs a draft."]
  ]);
}

const money = n => n < 0 ? "−¥" + Math.abs(n) : "¥" + n;
const amounts = { ticket: 128, copy: 128, refund: -28 };
function claimFigures({fares, hotel, total}) {
  const train = fares.reduce((sum, key) => sum + amounts[key], 0);
  const ledger = fares.length && hotel !== null ? train + hotel : null;
  const requested = validAmount(total) ? Number(total) : null;
  return { train, ledger, requested };
}
function claimReport(plan) {
  const {fares, hotel} = plan;
  const {train, ledger, requested} = claimFigures(plan);
  const originalOnly = fares.includes("ticket") && !fares.includes("copy");
  const refund = fares.includes("refund");
  const railOK = originalOnly && refund;
  const evidence = [];
  if (!fares.includes("ticket")) evidence.push(chooseText("缺少车票原件。", "The original ticket is missing."));
  if (fares.includes("copy")) evidence.push(fares.includes("ticket") ?
    chooseText("同号副本让车票多算了 128 元。", "The copy adds the same ¥128 fare twice.") :
    chooseText("副本只供核对，不能代替原件。", "The scan cannot replace the original."));
  if (!refund) evidence.push(chooseText("还要扣掉 28 元退款。", "Deduct the ¥28 refund."));
  const hotelOK = hotel === Math.min(240, 200);
  const agree = requested !== null && requested === ledger;
  const checks = [
    finding(["交通凭证", "Receipts"], railOK, railOK ?
      ["原票只算一次，扣掉退款后交通费为 100 元。", "Count the ticket once and deduct the refund. Train fare is ¥100."] :
      evidence.join(chooseText("", " ")), money(train)),
    finding(["住宿限额", "Lodging cap"], hotelOK, hotelOK ?
      ["实付 240 元，按一晚的上限报 200 元。", "The ¥240 bill is capped at ¥200 for one night."] :
      hotel === 240 ? ["超过单晚上限 40 元，超出部分不能报。", "The bill exceeds the nightly cap by ¥40."] :
      ["40 元是超出的部分，能报的是 200 元。", "¥40 is the excess. The eligible amount is ¥200."], money(hotel)),
    finding(["金额一致", "Totals match"], agree, agree ?
      [`申请额和所选明细的合计都是 ${money(ledger)}。`, `Both the claim and the selected items total ${money(ledger)}.`] :
      [`所选明细合计 ${money(ledger)}，申请填了 ${money(requested)}。`, `The selected items total ${money(ledger)} but the claim says ${money(requested)}.`], money(requested))
  ];
  return report(checks, ["交通费和住宿费核算正确，申请额为 300 元。", "The claim matches the eligible expenses of ¥300."], [
    ["两边金额相同，交通凭证却选错了。", "The totals match, but the wrong receipts were counted."],
    ["两边金额相同，住宿费没有按限额核算。", "The totals agree, but the lodging cap was applied incorrectly."],
    ["明细算对了，财务系统里的金额还没对上。", "The expense sheet is right, but the finance app shows a different amount."]
  ]);
}

function labReport({epoch, accuracy, trend}) {
  const submitted = checkpointFor(epoch);
  const correctFile = submitted === bestModel;
  const correctValue = accuracy === submitted.validation;
  const [previous, latest] = checkpoints.slice(-2);
  const direction = (value, before) => value > before ? "rise" : "fall";
  const train = direction(latest.training, previous.training);
  const val = direction(latest.validation, previous.validation);
  const correctTrend = trend === (train === val ? train : "split");
  const graphNote = chooseText(
    `训练准确率从 ${previous.training}% 升到 ${latest.training}%，验证准确率从 ${previous.validation}% 降到 ${latest.validation}%。`,
    `Training rose from ${previous.training}% to ${latest.training}%. Validation fell from ${previous.validation}% to ${latest.validation}%.`);
  return report([
    finding(["模型选择", "Model choice"], correctFile, correctFile ?
      ["第 10 轮的验证准确率最高，达到 90%。", "Epoch 10 has the highest validation accuracy at 90%."] :
      epoch === latest.epoch ?
        ["第 15 轮的 98% 是训练准确率。它的验证准确率为 86%，低于第 10 轮的 90%。", "Epoch 15 reached 98% on training data. On validation it scored 86%, below the 90% at epoch 10."] :
        ["第 5 轮的验证准确率为 82%，比第 10 轮低 8 个百分点。", "Epoch 5 scores 82% on validation, 8 points below epoch 10."], epochName(epoch)),
    finding(["周报读数", "Reported score"], correctValue, correctValue ?
      [`周报的 ${accuracy}% 与第 ${epoch} 轮验证集记录一致。`, `The reported ${accuracy}% matches the validation record for epoch ${epoch}.`] :
      [`所选第 ${epoch} 轮的验证准确率是 ${submitted.validation}%，周报填了 ${accuracy}%。`, `Epoch ${epoch} scored ${submitted.validation}% on validation, but the report says ${accuracy}%.`],
      accuracy + "%"),
    finding(["趋势判断", "Trend reading"], correctTrend, graphNote,
      localize(cases.lab.steps[2].options.find(([key]) => key === trend)[1]))
  ], ["交的是验证成绩最好的模型，周报中的分数和趋势也正确。", "The best model is attached and the report matches both curves."], [
    ["周报读数正确，但交的模型在验证集上并非最佳。", "The report is accurate, but a different model scored higher on validation."],
    ["模型选对了，周报里的验证分数和它不符。", "The model is right, but the reported validation score does not match."],
    ["模型和分数都对，最后两条曲线的变化写错了。", "The model and score are right. The final trends need correction."]
  ]);
}

function blindReport({edition, remove, share}) {
  const copy = edition === "new";
  const visible = !remove.includes("byline");
  const metadata = !remove.includes("author");
  const intact = !remove.includes("abstract");
  const clean = !visible && !metadata && intact;
  const defects = [];
  if (visible) defects.push(chooseText("首页还留着署名。", "The byline is still visible."));
  if (metadata) defects.push(chooseText("文档属性仍能查到作者。", "File properties still identify the author."));
  if (!intact) defects.push(chooseText("摘要是必需内容，不能删。", "The required abstract was removed."));
  return report([
    finding(["原稿保留", "Original kept"], copy, copy ?
      ["所有修改都在副本上，原稿保持不变。", "All changes are made on a copy. The original is untouched."] :
      ["直接改写了原稿，学生失去了未修改的版本。", "Overwriting the file loses the unmodified original."], copy ?
      ["原稿和副本", "Two files"] : ["原稿被覆盖", "Overwritten"]),
    finding(["身份信息", "De-identification"], clean, clean ?
      ["署名和作者属性都已清除，摘要与正文完整。", "Both author fields were removed. The abstract and body are intact."] :
      defects.join(chooseText("", " ")), clean ? ["已匿名", "Anonymous"] :
      [visible || metadata ? (intact ? "仍有标识" : "有标识，缺摘要") : "缺少摘要",
        visible || metadata ? (intact ? "Identifiable" : "ID remains, abstract lost") : "No abstract"]),
    finding(["访问控制", "File access"], share === "read", share === "read" ?
      ["只有评审组可读，不能编辑送审稿。", "Only the reviewer group can read the file. They cannot edit it."] :
      share === "edit" ? ["对象选对了，但评审不需要编辑权。", "The group is correct, but reviewers should not have edit access."] :
      ["任何拿到链接的人都能看，超出了评审范围。", "Anyone with the link can read it, including people outside the group."],
      share === "read" ? ["评审只读", "Group only · view"] : share === "edit" ? ["评审可编辑", "Group · edit"] : ["凭链接查看", "Anyone with link"])
  ], ["原稿保留，送审副本已匿名，评审组只能阅读。", "The original is intact and only reviewers can read the anonymous copy."], [
    ["匿名和权限都对，原稿却被覆盖了。", "Anonymity and access are right, but the original was lost."],
    visible || metadata ? ["评审仍能从送审稿中识别作者。", "The review file can still reveal the author."] :
      ["身份信息已清除，论文内容却不完整。", "The author is hidden, but required content is missing."],
    ["文件处理正确，共享权限给多了。", "The copy is ready, but the sharing permissions are too broad."]
  ]);
}

function node(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = localize(content);
  return element;
}
// Use the same data for the labeled graph and its screen-reader table.
function createPlot() {
  const area = get(".chart-area");
  const svg = get(".curves");
  const samples = get(".samples");
  const table = get(".lab-plot tbody");
  const x = i => 15 + i * 70 / (checkpoints.length - 1);
  const y = value => (102 - value) * 100 / 24;
  for (const tick of [100, 95, 90, 85, 80]) {
    const guide = node("span", "curve-tick");
    guide.style.top = y(tick) + "%";
    guide.append(node("span", "", String(tick)));
    area.append(guide);
  }
  const metrics = ["training", "validation"];
  for (const metric of metrics) {
    const line = document.createElementNS(svg.namespaceURI, "polyline");
    line.setAttribute("class", metric);
    line.setAttribute("vector-effect", "non-scaling-stroke");
    line.setAttribute("points", checkpoints.map((row, i) => x(i) + "," + y(row[metric])).join(" "));
    svg.append(line);
  }
  checkpoints.forEach((row, i) => {
    const sample = node("div", "sample");
    sample.dataset.epoch = row.epoch;
    sample.style.left = x(i) + "%";
    const tr = node("tr");
    const th = node("th", "", String(row.epoch));
    th.scope = "row";
    tr.append(th);
    for (const metric of metrics) {
      const point = node("span", "reading " + metric);
      point.style.top = y(row[metric]) + "%";
      point.append(node("b", "", String(row[metric])));
      sample.append(point);
      tr.append(node("td", "", row[metric] + "%"));
    }
    sample.append(node("span", "epoch-name", epochName(row.epoch)));
    samples.append(sample);
    table.append(tr);
  });
}

const pending = () => chooseText("待选择", "Pending");
const joined = labels => labels.join(chooseText("、", ", "));
function fieldNames(step, selection) {
  return joined(step.options.filter(([value]) => selection.includes(value)).map(([, title]) => localize(title)));
}

function previewSheet(title, figure, detail, stub, unit, entries) {
  const outlet = get("#other-docs");
  const ticket = node("div", "plan-ticket");
  const content = node("div");
  content.append(node("h4", "", title), node("strong", "", figure), node("span", "", detail));
  const end = node("div", "ticket-stub");
  end.append(node("span", "", stub), node("span", "", unit));
  ticket.append(content, end);
  outlet.replaceChildren(ticket);
  for (const [icon, heading, description] of entries) {
    const row = node("div", "proof-entry");
    const h = node("h4");
    h.append(iconFor(icon), node("span", "", heading));
    row.append(h, node("p", "", description));
    outlet.append(row);
  }
}

function paintClaim(plan) {
  const {fares, hotel} = plan;
  const {train, ledger, requested} = claimFigures(plan);
  all(".bill li[data-slip]").forEach(line =>
    line.classList.toggle("included", fares.includes(line.dataset.slip)));
  get(".bill li:last-child").classList.toggle("included", hotel !== null && hotel > 0);
  const chosenFares = fieldNames(cases.claim.steps[0], fares);
  const trainLine = fares.length ? chosenFares + " · " + money(train) : pending();
  const hotelLine = hotel === null ? pending() : money(hotel);
  const equation = ledger === null ? chooseText("选好交通和住宿后显示合计", "Select transport and lodging for a total") :
    money(train) + " + " + money(hotel) + " = " + money(ledger);
  previewSheet(["差旅费明细合计", "Expense sheet total"], ledger === null ? "—" : money(ledger),
    equation, ["报销", "CNY"], ["明细单", "Expenses"], [
      ["receipt", ["报销明细", "Items on the sheet"], chooseText("交通", "Train") + " · " + trainLine + "\n" + chooseText("住宿", "Hotel") + " · " + hotelLine],
      ["wallet", ["财务系统", "Finance app"], requested === null ?
        ["未填写有效申请金额。", "No valid amount entered."] :
        chooseText("申请金额为 ", "Claim amount · ") + money(requested)]
    ]);
}

function paintLab({epoch, accuracy, trend}) {
  const checkpoint = checkpointFor(epoch);
  all(".sample").forEach((sample, i) => {
    sample.classList.toggle("selected-epoch", Number(sample.dataset.epoch) === epoch);
    sample.querySelector(".epoch-name").textContent = epochName(checkpoints[i].epoch);
  });
  const label = checkpoint ? epochName(epoch) : pending();
  const score = accuracy === null ? pending() : accuracy + "%";
  const log = checkpoint ?
    chooseText(`第 ${epoch} 轮模型 · 训练集 ${checkpoint.training}% · 验证集 ${checkpoint.validation}%`,
      `Epoch ${epoch} · Training ${checkpoint.training}% · Validation ${checkpoint.validation}%`) :
    chooseText("尚未选定要提交的模型。", "No model selected yet.");
  previewSheet(["图像分类实验周报", "Image classification lab"], label, chooseText("验证准确率 · ", "Validation · ") + score,
    ["实验", "Lab"], ["周报", "Report"], [
      ["folder", ["提交文件与训练记录", "Model file and training log"], log],
      ["note", ["周报结论 · 第 10 轮到第 15 轮", "Report · epochs 10 to 15"], trend ? localize(trends[trend]) : pending()]
    ]);
}

function paintBlind({edition, remove, share}) {
  const manuscript = get(".manuscript");
  const labels = [];
  for (const cell of all("[data-audit]")) {
    const key = cell.dataset.audit;
    const removed = remove.includes(key);
    manuscript.classList.toggle("no-" + key, removed);
    cell.textContent = removed ? chooseText("已移除", "Removed") : chooseText("保留", "Present");
    labels.push(cell.previousElementSibling.textContent + " · " + cell.textContent);
  }
  const target = !edition ? pending() : edition === "new" ? chooseText("送审副本", "Copy") : chooseText("原稿", "Original");
  const audience = !share ? pending() : share === "read" ?
    chooseText("仅评审组有只读权限。", "Only the reviewer group can view the file.") :
    share === "edit" ? chooseText("评审组可以阅读和编辑。", "Reviewers may read and edit.") :
    chooseText("持有链接的任何人都可以阅读。", "Anyone with the link may read it.");
  previewSheet(["论文送审稿", "Review manuscript"], target,
    !edition ? ["待选文件处理方式", "Choose a working file"] :
    edition === "new" ? ["原稿单独保留", "Original kept separately"] : ["改动直接写入原稿", "Edits replace the original"],
    ["审阅", "File"], ["文稿", "Paper"], [
      ["note", ["文件内容与属性", "Contents and properties"], labels.join("\n")],
      ["lock", ["访问范围", "Access"], audience]
    ]);
}

const desk = get(".experiment");
const result = get("#result");
const preview = get("#preview");
const reset = get(".reset");
const progress = get("#progress-label");
const grade = get("#evaluate");
const tabs = all(".case-tabs [role=tab]");
const keys = tabs.map(tab => tab.dataset.case);
const blankRun = task => ({
  plan: Object.fromEntries(task.steps.map(step =>
    [step.key, step.type === "multi" ? [] : step.type === "amount" ? "" : null])),
  checked: false
});
const runs = new Map(keys.map(key => [key, blankRun(cases[key])]));
let current = "schedule";
let builtFor = "";
const task = () => cases[current];
const attempt = () => runs.get(current);
const steps = () => task().steps;
const validAmount = amount => /^\d{1,4}$/.test(amount);
function completed(step, value) {
  if (step.type === "multi") return value.length > 0;
  if (step.type === "amount") return validAmount(value);
  return value !== null;
}
function commit(key, value) {
  attempt().plan[key] = value;
  attempt().checked = false;
  renderScene();
  queueNav();
}
function drawControls() {
  const column = get(".decision");
  column.replaceChildren();
  for (const step of steps()) {
    const fieldset = node("fieldset", "pick");
    fieldset.dataset.key = step.key;
    fieldset.dataset.kind = step.type;
    const legend = node("legend");
    const labelText = node("span", "", step.title);
    labelText.id = "field-" + step.key;
    const hint = node("small", "", step.hint);
    hint.id = "hint-" + step.key;
    legend.append(iconFor(step.icon), labelText, hint);
    fieldset.append(legend);
    const value = attempt().plan[step.key];

    if (step.type === "amount") {
      const box = node("div", "amount-box");
      const input = node("input");
      input.type = "text";
      input.name = step.key;
      input.inputMode = "numeric";
      input.autocomplete = "off";
      input.maxLength = 12;
      input.spellcheck = false;
      input.placeholder = chooseText("填写报销总额", "Enter the total");
      input.setAttribute("aria-labelledby", labelText.id);
      input.setAttribute("aria-describedby", hint.id + " amount-error");
      input.value = value;
      input.addEventListener("input", () => {
        const normalized = input.value.normalize("NFKC").trim();
        commit(step.key, normalized);
      });
      input.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.isComposing) grade.click();
      });
      const error = node("span", "amount-error", ["请输入 0 到 9999 的整数。", "Enter a whole number from 0 to 9999."]);
      error.id = "amount-error";
      error.setAttribute("role", "alert");
      error.hidden = true;
      box.append(node("span", "", "¥"), input, node("span", "", ["元", "CNY"]));
      fieldset.append(box, error);
    } else {
      const row = node("div", "picks");
      for (const [option, name] of step.options) {
        const label = node("label");
        const input = node("input");
        input.type = step.type === "multi" ? "checkbox" : "radio";
        input.name = step.key;
        input.value = String(option);
        input.autocomplete = "off";
        input.checked = step.type === "multi" ? value.includes(option) : value === option;
        input.addEventListener("change", () => {
          if (step.type === "multi") {
            commit(step.key, Array.from(row.querySelectorAll(":checked"), box => box.value));
          } else if (input.checked) {
            commit(step.key, option);
          }
        });
        label.append(input, node("span", "", name));
        row.append(label);
      }
      fieldset.append(row);
    }
    column.append(fieldset);
  }
  builtFor = current + language;
}

function shortAnswer(step, plan) {
  const value = plan[step.key];
  if (!completed(step, value)) return pending();
  if (step.type === "multi") return fieldNames(step, value);
  if (step.type === "amount") return money(Number(value));
  return localize(step.options.find(([key]) => key === value)[1]);
}

const traceFields = {
  schedule: [["彩排单", "Plan"], ["日历", "Calendar"], ["邮件", "Email"]],
  claim: [["交通", "Train"], ["住宿", "Hotel"], ["申请额", "Claim"]],
  lab: [["模型", "Model"], ["验证成绩", "Score"], ["趋势", "Trend"]],
  blind: [["文件", "File"], ["匿名", "Privacy"], ["权限", "Access"]]
};
function actionSummary(state) {
  const labels = [];
  for (const step of steps()) {
    if (!completed(step, state[step.key])) continue;
    const answer = shortAnswer(step, state);
    const prefix = {
      remove: chooseText("移除", "Remove "),
      hotel: chooseText("住宿 ", "Hotel "),
      total: chooseText("申请 ", "Claim "),
      epoch: chooseText("提交", "Submit "),
      accuracy: chooseText("验证集 ", "Validation ")
    }[step.key] || "";
    labels.push(prefix + answer);
  }
  return labels.length ? labels.join(chooseText("，", " · ")) : pending();
}
function renderTrace(count, decision) {
  const {plan, checked} = attempt();
  const untouched = !count && !steps().some(step => step.type === "amount" && plan[step.key] !== "");
  const state = untouched ? task().example : plan;
  const outcome = untouched ? task().evaluate(state) : decision;
  const label = untouched ? chooseText("示例操作", "Example") :
    checked ? chooseText("你的操作", "Your actions") : chooseText("当前预览", "Your preview");
  write("#trace-title", localize(task().subject));
  write("#trace-label", label);
  write("#trace-action", actionSummary(state));
  trace.dataset.result = outcome ? outcome.state : "initial";
  trace.dataset.case = current;
  const table = trace.querySelector("tbody");
  table.replaceChildren();
  steps().forEach((step, index) => {
    const row = node("tr");
    const label = node("th", "", traceFields[current][index]);
    label.scope = "row";
    const check = outcome?.checks[index];
    const previewValue = step.key === "remove" && state.remove.length ?
      chooseText("移除", "Remove ") + shortAnswer(step, state) : shortAnswer(step, state);
    const after = node("td", "", check ? check.after : previewValue);
    after.id = "trace-" + step.key;
    after.dataset.check = check ? (check.ok ? "pass" : "fail") : "initial";
    row.append(label, node("td", "", step.before), after);
    table.append(row);
  });
  write("#trace-verdict", outcome ? outcome.title : chooseText("待核对", "Not checked"));
  write("#trace-reason", outcome ?
    (outcome.bad.length ? outcome.bad.map(item => item.note).join(" ") : outcome.message) :
    chooseText("回到案例，选好三项后点击“核对结果”。", "Return to the case, complete all three fields and press “Check results”."));
}

function showReceipt(outcome) {
  result.hidden = !outcome;
  desk.dataset.result = outcome ? outcome.state : "initial";
  if (!outcome) return;
  write("#seal", outcome.title);
  write("#reason", outcome.message);
  const list = get(".findings");
  list.replaceChildren();
  outcome.checks.forEach((item, index) => {
    const cell = node("li");
    cell.id = "check-" + steps()[index].key;
    cell.dataset.check = item.ok ? "pass" : "fail";
    const label = node("h4");
    const status = item.ok ? chooseText("通过", "Passed") : chooseText("未通过", "Failed");
    label.append(iconFor(item.ok ? "check" : "warning"), item.label, node("span", "sr-only", " · " + status));
    cell.append(label, node("p", "", item.note));
    list.append(cell);
  });
  write(".revise span", outcome.bad.length ? chooseText("调整方案", "Revise choices") : chooseText("再试一次", "Try again"));
}

function renderScene() {
  const entry = task();
  const {plan, checked} = attempt();
  if (builtFor !== current + language) {
    desk.dataset.case = current;
    write("#demo-title", localize(entry.title));
    write("#ability", localize(entry.ability));
    tabs.forEach(tab => {
      const active = tab.dataset.case === current;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    get("#scenario").setAttribute("aria-labelledby", "case-" + current);
    all("[data-clues]").forEach(clues => { clues.hidden = clues.dataset.clues !== current; });
    get("#schedule-docs").hidden = current !== "schedule";
    get("#other-docs").hidden = current === "schedule";
    write(".proof-note", current === "schedule" ?
      chooseText("仅模拟所选操作，不会发送真实邮件。", "This preview stays on the page. No email is sent.") :
      chooseText("仅预览本页模拟记录，不会改动真实文件。", "This preview is simulated. No real files are changed."));
    drawControls();
  }
  const count = steps().filter(step => completed(step, plan[step.key])).length;
  const invalid = current === "claim" && plan.total !== "" && !validAmount(plan.total);
  reset.setAttribute("aria-disabled", String(!count && !invalid));
  all(".pick").forEach(field => field.classList.remove("needs-choice"));
  if (current === "claim") {
    get("#amount-error").hidden = !invalid;
    get(".amount-box input").setAttribute("aria-invalid", String(invalid));
  }
  all(".progress-ticks i").forEach((tick, index) => tick.classList.toggle("filled", index < count));
  progress.textContent = chooseText("已完成 " + count + " / 3 项", count + " of 3 complete");
  entry.paint(plan);
  const outcome = checked ? entry.evaluate(plan) : null;
  showReceipt(outcome);
  renderTrace(count, outcome);
}

function openCase(index) {
  if (keys[index] === current) return;
  const before = get(".case-tabs").getBoundingClientRect().top;
  const headingVisible = get(".demo .chapter-head").getBoundingClientRect().top >= header.offsetHeight - 1;
  current = keys[index];
  renderScene();
  const shift = get(".case-tabs").getBoundingClientRect().top - before;
  if (!headingVisible && Math.abs(shift) > 1 && before < window.innerHeight && before >= header.offsetHeight - 2) {
    window.scrollBy({ top: shift, behavior: "instant" });
  }
  restart(get("#scenario"));
  queueNav();
}
keysForList(tabs, openCase);
get(".next-case").addEventListener("click", () => {
  const next = (keys.indexOf(current) + 1) % keys.length;
  openCase(next);
  tabs[next].focus({ preventScroll: true });
  get("#demo").scrollIntoView({ block: "start", behavior: moving ? "smooth" : "instant" });
});

function goToChoice(key) {
  const field = get('.pick[data-key="' + key + '"]');
  const target = field.querySelector("input:checked") || field.querySelector("input");
  target.focus({ preventScroll: true });
  const box = field.getBoundingClientRect();
  if (box.top < header.offsetHeight + 10 || box.bottom > window.innerHeight - 12) {
    field.scrollIntoView({ block: "center", behavior: moving ? "smooth" : "instant" });
  }
}
function startOver() {
  runs.set(current, blankRun(task()));
  builtFor = "";
  renderScene();
  goToChoice(steps()[0].key);
  queueNav();
}
reset.addEventListener("click", () => { if (reset.getAttribute("aria-disabled") !== "true") startOver(); });
grade.addEventListener("click", () => {
  const {plan} = attempt();
  const missing = steps().find(step => !completed(step, plan[step.key]));
  if (missing) {
    const field = get('.pick[data-key="' + missing.key + '"]');
    field.classList.add("needs-choice");
    const title = localize(missing.title);
    progress.textContent = missing.type === "amount" ? chooseText("请填写申请金额", "Enter the amount") :
      chooseText("请先选择「" + title + "」", "Choose an option for " + title);
    goToChoice(missing.key);
    return;
  }
  attempt().checked = true;
  renderScene();
  restart(result);
  result.focus({ preventScroll: true });
  const bounds = result.getBoundingClientRect();
  const gap = header.offsetHeight + 16;
  const delta = bounds.bottom + 16 - window.innerHeight;
  if (delta > 0 || bounds.top < gap) {
    window.scrollBy({ top: Math.min(bounds.top - gap, delta), behavior: moving ? "smooth" : "instant" });
  }
  queueNav();
});
get(".revise").addEventListener("click", () => {
  const index = task().evaluate(attempt().plan).checks.findIndex(item => !item.ok);
  if (index < 0) startOver();
  else goToChoice(steps()[index].key);
});
createPlot();

get(".open-preview").addEventListener("click", () => {
  preview.showModal();
  preview.scrollTop = 0;
});
get(".close-preview").addEventListener("click", () => preview.close());
preview.addEventListener("click", event => {
  if (event.target === preview) preview.close();
});

function keysForList(items, select) {
  items.forEach((item, index) => {
    item.addEventListener("click", () => select(index));
    item.addEventListener("keydown", event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const forward = (index + 1) % items.length;
      const backward = (index + items.length - 1) % items.length;
      const next = {
        ArrowRight: forward, ArrowLeft: backward, ArrowDown: forward, ArrowUp: backward,
        Home: 0, End: items.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      items[next].focus({ preventScroll: true });
      const bounds = items[next].getBoundingClientRect();
      if (bounds.top < header.offsetHeight || bounds.bottom > window.innerHeight) {
        items[next].scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    });
  });
}

const atlas = get(".atlas-layout");
const groups = all(".groups button");
const clusters = all(".cluster");
const appSets = clusters.map(cluster => Array.from(cluster.querySelectorAll(".app-entry")));
const appsByKey = new Map();
const picked = clusters.map(() => 0);
const related = all(".connections-list button");
const details = get(".app-detail");
const appArt = all(".engraving img[data-art]");
let group = 0;

function revealAtlas(anchor) {
  const limit = anchor.getBoundingClientRect().top - header.offsetHeight - 12;
  const extra = details.getBoundingClientRect().bottom - window.innerHeight + 12;
  if (extra > 0 && limit > 0) {
    window.scrollBy({ top: Math.min(extra, limit), behavior: moving ? "smooth" : "instant" });
  }
}

function renderAtlas() {
  const entries = appSets[group];
  const index = picked[group];
  const focused = entries[index];
  const connections = focused.dataset.related.split(" ");

  atlas.dataset.group = clusters[group].id;
  groups.forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === group));
    clusters[i].hidden = i !== group;
    appSets[i].forEach((entry, position) => {
      entry.setAttribute("aria-pressed", String(i === group && position === index));
    });
  });
  get(".app-glyph").replaceChildren(iconFor(focused.dataset.app));
  for (const image of appArt) image.hidden = image.dataset.art !== focused.dataset.app;
  write("#group-name", clusters[group].getAttribute("aria-label"));
  write("#app-title", focused.querySelector(".app-name").textContent);
  write("#app-use", focused.querySelector(".purpose").textContent);
  related.forEach((button, i) => {
    const target = appsByKey.get(connections[i]);
    button.dataset.target = connections[i];
    button.textContent = target.entry.querySelector(".app-name").textContent;
  });
}

function selectApp(setIndex, index, anchor) {
  const change = group !== setIndex || picked[group] !== index;
  group = setIndex;
  picked[group] = index;
  if (change) {
    renderAtlas();
    restart(details);
    queueNav();
  }
  revealAtlas(anchor);
}

appSets.forEach((entries, setIndex) => {
  entries.forEach((entry, index) => {
    entry.disabled = false;
    appsByKey.set(entry.dataset.app, { entry, setIndex, index });
  });
  keysForList(entries, i => selectApp(setIndex, i, entries[i]));
});
keysForList(groups, i => selectApp(i, picked[i], groups[i]));
related.forEach(button => {
  button.addEventListener("click", () => {
    const target = appsByKey.get(button.dataset.target);
    selectApp(target.setIndex, target.index, get(".app-list"));
  });
});

// The printed tables are also the source for the per-model view.
const boards = all(".rank-panel");
const levels = all(".level-switch");
const card = get("#model-sheet");
const entriesIn = board => Array.from(board.querySelectorAll(".score-row"));
const plain = (row, selector) => row.querySelector(selector).textContent.trim();

function showLevel(button, announce = true) {
  const id = button.getAttribute("aria-controls");
  for (const control of levels) control.setAttribute("aria-pressed", String(control === button));
  for (const board of boards) board.hidden = board.id !== id;
  if (announce) write("#score-status", plain(document.getElementById(id), "caption"));
}

function showScores(button) {
  const model = plain(button, ".model-name");
  const logo = button.querySelector("img").cloneNode();
  logo.alt = "";
  get("#sheet-title").replaceChildren(logo, node("span", "", model));
  const rows = get(".tier-list");
  rows.replaceChildren();
  boards.forEach((table, i) => {
    const records = entriesIn(table);
    const entry = records.find(tr => plain(tr, ".model-name") === model);
    const block = node("section", "tier-record");
    const heading = node("h3", "", plain(levels[i], "span[data-en]"));
    block.append(heading);
    rows.append(block);
    if (!entry) {
      block.append(node("p", "no-score", ["暂无该难度成绩", "No result reported"]));
      return;
    }

    const pos = entry.dataset.rank;
    const tie = records.some(r => r !== entry && r.dataset.rank === pos);
    const place = chooseText((tie ? "并列第 " : "第 ") + pos + " 名", (tie ? "Tied #" : "#") + pos);
    heading.append(node("small", "", place + chooseText(" · 共 " + records.length + " 个模型", " of " + records.length)));
    const passed = plain(entry, ".task-count b");
    const total = plain(entry, ".task-base");
    const tally = passed + " / " + total;
    heading.append(node("span", "card-tally", ["通过 " + tally, tally + " passed"]));
    const list = node("dl", "card-metrics");
    block.append(list);
    const metric = (label, value, key) => {
      const line = node("div", key);
      const name = node("dt", "", label);
      const detail = node("dd");
      const track = node("span", "score-track");
      track.setAttribute("aria-hidden", "true");
      const mark = node("i");
      mark.style.width = value;
      track.append(mark);
      detail.append(track, node("b", "", value));
      line.append(name, detail);
      list.append(line);
    };
    metric(["任务通过率", "Task pass rate"], plain(entry, ".task-rate strong"), "card-task");
    metric(["Rubric 通过率", "Rubric pass rate"], plain(entry, ".rubric-rate b"), "card-rubric");
    const missing = Number(entry.dataset.missing);
    if (missing) block.append(node("p", "card-missing", [
      "有 " + missing + " 题未注明状态。",
      missing + (missing === 1 ? " task has no recorded status." : " tasks have no recorded status.")
    ]));
  });
  card.showModal();
  card.scrollTop = 0;
}

levels.forEach(button => {
  button.addEventListener("click", () => showLevel(button));
  button.addEventListener("keydown", event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const at = levels.indexOf(button);
    const next = { ArrowLeft: (at + levels.length - 1) % levels.length,
      ArrowRight: (at + 1) % levels.length, Home: 0, End: levels.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    levels[next].focus({ preventScroll: true });
    showLevel(levels[next]);
  });
});
all(".model-link").forEach(button => { button.disabled = false; });
get(".standings").addEventListener("click", event => {
  const button = event.target.closest(".model-link");
  if (button) showScores(button);
});
get(".close-sheet").addEventListener("click", () => card.close());
card.addEventListener("click", event => {
  if (event.target !== card) return;
  const r = card.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) card.close();
});
showLevel(levels[0], false);

// A direct link to a level also works in the static, no-script edition.
function alignBoard(hash) {
  const entry = levels.find(button => "#" + button.getAttribute("aria-controls") === hash);
  if (!entry) return;
  showLevel(entry, false);
  get("#leaderboard").scrollIntoView({ block: "start", behavior: "instant" });
}

function setMenu(open) {
  header.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => {
  const open = !header.classList.contains("open");
  setMenu(open);
  if (open) (get("#navigation [aria-current]") || links[0]).focus({ preventScroll: true });
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", event => {
  if (!navigation.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
  const link = event.target.closest('a[href^="#"]');
  if (link && !event.defaultPrevented && event.button === 0 &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    selectAnchor(link.hash);
  }
});

let active = -1;
let bottomTarget = -1;
let atBottom = false;
let navFrame = 0;

function queueNav() {
  if (!navFrame) navFrame = requestAnimationFrame(updateNav);
}
function selectAnchor(hash) {
  bottomTarget = links.findIndex(link => link.hash === hash);
  updateNav();
}
function updateNav() {
  if (navFrame) cancelAnimationFrame(navFrame);
  navFrame = 0;
  const mast = header.offsetHeight;
  const height = window.innerHeight;
  const distance = root.scrollHeight - height;
  const line = mast + Math.min(170, height * .24);
  const positions = chapters.map(node => node.getBoundingClientRect().top);
  let index = 0;
  positions.forEach((top, i) => { if (top <= line) index = i; });
  const end = Math.ceil(window.scrollY) >= distance - 2;
  if (end) {
    index = bottomTarget >= 0 && positions[bottomTarget] >= mast - 2
      ? bottomTarget : links.length - 1;
  } else if (atBottom) {
    bottomTarget = -1;
  }
  atBottom = end;
  if (index !== active) {
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    active = index;
  }
}

const translations = [];
function registerCopy(selector, target, attribute) {
  all(selector).forEach(node => {
    const zh = target ? node.getAttribute(target) : node.textContent;
    const en = node.getAttribute(attribute);
    translations.push(() => {
      const text = chooseText(zh, en);
      if (target) node.setAttribute(target, text);
      else node.textContent = text;
    });
  });
}
registerCopy("[data-en]", null, "data-en");
registerCopy("[data-en-label]", "aria-label", "data-en-label");
registerCopy("[data-en-alt]", "alt", "data-en-alt");

const meta = get('meta[name="description"]');
const titleZh = document.title;
const descriptionZh = meta.content;
const headline = get("#title");
const englishHeadline = get("#title .en");

// Use the actual typeface's unwrapped width inside the reserved text column.
function fitEnglishHeadline() {
  if (language !== "en") return;
  const width = englishHeadline.getBoundingClientRect().width;
  const available = headline.getBoundingClientRect().width - 3;
  if (width <= 0 || available <= 0) return;
  const size = parseFloat(getComputedStyle(headline).fontSize);
  const limit = Math.floor(10 * size * available / width) / 10;
  headline.style.setProperty("--en-fit", limit + "px");
}

function restorePoint() {
  const visible = chapters[Math.max(active, 0)];
  const heading = visible.querySelector(".chapter-head");
  if (heading && heading.getBoundingClientRect().top >= header.offsetHeight - 1) return heading;
  const threshold = header.offsetHeight + window.innerHeight * .28;
  const anchors = visible.querySelectorAll(".rank-tools,.score-row,.score-notes,.experiment,.decision,.action-row,.outcome,.atlas-layout,.app-detail,.stages,.trace");
  let point = visible;
  for (const candidate of anchors) {
    const rect = candidate.getBoundingClientRect();
    if (rect.height && rect.top <= threshold && rect.bottom > header.offsetHeight) point = candidate;
  }
  return point;
}

function setLanguage(key) {
  if (language === key) return;
  updateNav();
  const point = restorePoint();
  const top = point.getBoundingClientRect().top;
  const end = atBottom;
  language = key;
  root.lang = key === "en" ? "en" : "zh-CN";
  document.title = chooseText(titleZh, "Stu-Bench · AI agents for student tasks");
  meta.content = chooseText(descriptionZh, "Stu-Bench evaluates AI agents in simulated campus workflows by checking their files and the resulting app records.");
  translations.forEach(translate => translate());
  write("#score-status", "");
  fitEnglishHeadline();
  languageButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.language === key));
  });
  renderScene();
  renderAtlas();
  if (end) {
    bottomTarget = active;
    window.scrollTo({ top: root.scrollHeight, behavior: "instant" });
  } else if (active > 0) {
    window.scrollBy({ top: point.getBoundingClientRect().top - top, behavior: "instant" });
  }
  updateNav();
}
languageButtons.forEach(button => button.addEventListener("click", () => setLanguage(button.dataset.language)));

window.addEventListener("scroll", queueNav, { passive: true });
window.addEventListener("resize", () => {
  if (menu.offsetWidth === 0) setMenu(false);
  fitEnglishHeadline();
  queueNav();
});
if (document.fonts) document.fonts.ready.then(fitEnglishHeadline);
function syncAnchor() {
  alignBoard(location.hash);
  const activeHash = location.hash === "#case-flight" ? "#case-lab" : location.hash;
  const index = tabs.findIndex(tab => "#" + tab.id === activeHash);
  if (index >= 0) {
    openCase(index);
    get("#demo").scrollIntoView({ block: "start", behavior: "instant" });
  }
  selectAnchor(location.hash);
}
window.addEventListener("hashchange", syncAnchor);
window.addEventListener("popstate", syncAnchor);
window.addEventListener("pageshow", syncAnchor);
renderScene();
renderAtlas();
root.classList.add("interactive");
if (reduced.addEventListener) reduced.addEventListener("change", () => { moving = !reduced.matches; });
syncAnchor();
})();
