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
const labStart = 14 * 60;
const labEnd = 15 * 60;
const walkMinutes = 15;
const earliest = labEnd + walkMinutes;
const latest = 17 * 60;
const labPeriod = clock(labStart) + "–" + clock(labEnd);
const departureMessage = () => chooseText("我最晚 " + clock(latest) + " 就得走。", "I have to leave by " + clock(latest) + ".");
const ticketPaid = 128;
const amounts = {ticket: ticketPaid, copy: ticketPaid, refund: -28};
const hotelPaid = 240;
const hotelCap = 200;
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
const lastInterval = () => {
  const [previous, final] = checkpoints.slice(-2);
  return chooseText("第 " + previous.epoch + " 轮到第 " + final.epoch + " 轮", "Epochs " + previous.epoch + "–" + final.epoch);
};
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
      field("hotel", "home", ["住宿报销额", "Lodging"], ["一晚 · 实付 " + hotelPaid + " 元", "One night · ¥" + hotelPaid + " paid"], ["未核算", "Not set"],
        [hotelPaid, hotelCap, hotelPaid - hotelCap].map(n => [n, "¥" + n])),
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

function rehearsalEmail(slot) {
  return chooseText("大家好！本周五的答辩彩排改到 " + spanOf(slot) + "，还在研讨室 B。到时见！",
      "Hi everyone, our Friday rehearsal has moved to " + spanOf(slot) + ". We’re still meeting in Room B. See you there!");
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
    rehearsalEmail(slot);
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
  const hotelOK = hotel === Math.min(hotelPaid, hotelCap);
  const agree = requested !== null && requested === ledger;
  const checks = [
    finding(["交通凭证", "Receipts"], railOK, railOK ?
      ["原票只算一次，扣掉退款后交通费为 100 元。", "Count the ticket once and deduct the refund. Train fare is ¥100."] :
      evidence.join(chooseText("", " ")), money(train)),
    finding(["住宿限额", "Lodging cap"], hotelOK, hotelOK ?
      ["实付 240 元，按一晚的上限报 200 元。", "The ¥240 bill is capped at ¥200 for one night."] :
      hotel === hotelPaid ? ["超过单晚上限 40 元，超出部分不能报。", "The bill exceeds the nightly cap by ¥40."] :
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

// Only the no-script fallback is static. Visible evidence uses the same values
// as the application records and the checks on the student's choices.
function syncTaskEvidence() {
  write("#lab-period", labPeriod);
  write("#walk-minutes", walkMinutes);
  write("#walk-minutes-en", walkMinutes);
  write("#group-departure", "“" + departureMessage() + "”");
  for (const line of all(".bill li[data-slip]")) {
    line.querySelector("b").textContent = money(amounts[line.dataset.slip]);
  }
  write(".bill li:last-child b", money(hotelPaid));
  write("#expense-rule", chooseText(
    "按原件入账，扣除退款。每晚住宿限报 " + hotelCap + " 元。",
    "Use original receipts, deduct refunds and cap lodging at " + money(hotelCap) + " a night."
  ));
}

function renderScene() {
  const entry = task();
  const {plan, checked} = attempt();
  if (builtFor !== current + language) {
    desk.dataset.case = current;
    syncTaskEvidence();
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
const picked = clusters.map(() => 0);
const openApp = get(".app-launch");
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
  const title = get("#app-title").textContent;
  const source = previewSource(focused.dataset.app);
  const count = matchesInApps(focused.dataset.app).length;
  get(".app-links").hidden = !count;
  write(".app-links span", chooseText("关联 " + count + " 道推演", count + (count === 1 ? " task" : " tasks")));
  write(".launch-note", source + chooseText(" · 只读预览", " · Read only"));
  openApp.setAttribute("aria-label", chooseText(
    "应用入口，" + title + "，" + source + "，只读预览",
    "Open app, " + title + ", " + source + ", read only"
  ));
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
  });
  keysForList(entries, i => selectApp(setIndex, i, entries[i]));
});
keysForList(groups, i => selectApp(i, picked[i], groups[i]));
// Standalone examples. Task records below are derived separately from the current run.
const appExamples = /* app-examples:start */{
  "folder": {"section":["本地目录","Folders"],"entries":[{"label":["项目资料","Project"],"tag":["3 个文件","3 files"],"title":["声音地图 / 项目资料","Sound map / Project"],"use":["根据扩展名找到可编辑的采集表，继续整理各点位的录音数量。","Use the extension to find the editable sound log and update the totals for each site."],"data":{"files":[["note",["采集说明.docx","Recording guide.docx"],"24 KB"],["table",["环境声记录.xlsx","Sound log.xlsx"],"36 KB"],["slides",["展示方案.pptx","Exhibit plan.pptx"],"2.8 MB"]]}},{"label":["原始录音","Audio"],"tag":["3 段音频","3 recordings"],"title":["声音地图 / 原始录音","Sound map / Audio"],"use":["按地点和录音时段配对文件，给地图上的三个听音点匹配原声。","Match the place and time in each filename to its listening point on the map."],"data":{"files":[["audio",["湖畔_晨间.wav","Lake_morning.wav"],"8.2 MB"],["audio",["前庭_午间.wav","Courtyard_noon.wav"],"7.6 MB"],["audio",["北门_傍晚.wav","Gate_evening.wav"],"9.4 MB"]]}},{"label":["提交材料","Final files"],"tag":["3 个文件","3 files"],"title":["声音地图 / 提交材料","Sound map / Final files"],"use":["提交前核对三件材料是否齐全，避免把可编辑的工作底稿一并交出去。","Check the three deliverables and keep editable drafts out of the submission."],"data":{"files":[["pdf",["展览手册.pdf","Exhibition guide.pdf"],"1.2 MB"],["picture",["听音点分布图.png","Listening points.png"],"940 KB"],["audio",["声音集锦.mp3","Highlights.mp3"],"3.4 MB"]]}}]},
  "note": {"section":["最近文档","Recent documents"],"entries":[{"label":["采集说明","Field guide"],"tag":["说明文档 · 第 3 版","Guide · Version 3"],"title":["采集说明.docx","Recording guide.docx"],"use":["把采集规范写进操作说明，避免各组录音时长和命名方式不一致。","Give each recording team the same duration and naming convention."],"data":{"kicker":["校园声音地图 · 现场手册","Campus sound map · Field manual"],"heading":["录音前的准备","Before recording"],"body":["每段采集 30 秒。先试听 5 秒，确认没有清晰的人声，再开始录音。","Record a 30-second clip. Listen for five seconds first and make sure no speech is audible."],"callout":["文件名用「地点_时段」，原件保留为 WAV。","Name files place_time and keep the WAV original."]}},{"label":["展览导语","Intro"],"tag":["展板文案 · 草稿","Panel text · Draft"],"title":["展览导语.docx","Exhibit introduction.docx"],"use":["把长篇项目介绍改成适合展板阅读的短段落，并保留参观顺序。","Turn a long project description into a short panel that still gives the route."],"data":{"kicker":["校园声音地图 · 展板稿","Campus sound map · Panel draft"],"heading":["闭上眼睛，校园有多大？","How big does campus sound?"],"body":["从湖边的第一声鸟鸣，到北门最后一班车。三处听音点，收进了校园的一天。","From the first birdsong at the lake to the last bus at North Gate, three stops capture a day on campus."],"callout":["参观顺序：湖畔 → 前庭 → 北门。","Listen in order: Lake → Courtyard → North Gate."]}},{"label":["讨论纪要","Minutes"],"tag":["小组会议 · 周三","Team meeting · Wed"],"title":["布展讨论纪要.docx","Setup notes.docx"],"use":["从纪要里提取分工和截止时间，整理成待办清单。","Turn the assignments and deadlines in the minutes into a to-do list."],"data":{"kicker":["声音地图小组 · 第八周","Sound map team · Week 8"],"heading":["本次确定的两件事","Two decisions"],"body":["展板组周四中午前交印刷稿。音频组周五上午测试三副耳机，另备一副备用耳机。","The panel team will send the artwork by Thursday noon. The audio team will test three headsets on Friday morning and bring one spare."],"callout":["周五 14:00 在回声展厅集合。","Meet at Echo Hall at 14:00 on Friday."]}}]},
  "table": {"section":["工作表","Worksheets"],"entries":[{"label":["采集统计","Clips"],"tag":["环境声记录.xlsx","Sound log.xlsx"],"title":["各点位采集统计","Recordings by location"],"use":["按点位比较采集数和可用数，找出需要补录的地方。北门还缺 3 段。","Compare recorded and usable clips. Three North Gate clips need to be recorded again."],"data":{"head":[["点位","Site"],["采集数","Recorded"],["可用数","Usable"]],"rows":[[["湖畔","Lake"],12,11],[["前庭","Courtyard"],9,8],[["北门","North Gate"],8,5]]}},{"label":["设备清单","Gear"],"tag":["布展准备.xlsx","Setup.xlsx"],"title":["器材需求与库存","Equipment and stock"],"use":["逐项对照库存。耳机还缺 1 副，多出的支架用不上。","Compare quantities by item. The team is one headset short and has one extra stand."],"data":{"head":[["器材","Item"],["需求","Needed"],["库存","In stock"]],"rows":[[["耳机","Headsets"],4,3],[["支架","Stands"],3,4],[["播放器","Players"],3,3]]}},{"label":["展览预算","Budget"],"tag":["经费测算.xlsx","Budget.xlsx"],"title":["布展费用（元）","Exhibit costs (CNY)"],"use":["核对实际支出是否超出预算，并定位节省经费的项目。","Check actual spending against the budget and identify where the savings came from."],"data":{"head":[["项目","Item"],["预算","Budget"],["实付","Paid"]],"rows":[[["展板","Panels"],120,108],[["贴纸","Stickers"],40,36],[["线材","Cables"],60,48]]}}]},
  "slides": {"section":["幻灯片","Slides"],"entries":[{"label":["项目封面","Cover"],"tag":["展示方案 · 01","Exhibit plan · 01"],"title":["展示方案.pptx","Exhibit plan.pptx"],"use":["在封面交代项目主题，让听众知道会听到哪些声音。","Introduce the project and give the audience a sense of the sounds to come."],"data":{"headline":["听见校园的一天","A day in sound"],"copy":["从湖畔到北门，沿着声音走一遍校园。","Walk from the lake to North Gate by ear."],"visual":"wave"}},{"label":["采集成果","Results"],"tag":["展示方案 · 02","Exhibit plan · 02"],"title":["展示方案.pptx","Exhibit plan.pptx"],"use":["把表格中的可用数做成对比图，避免把录下的 29 段都算进展览。","Chart usable clips only. The exhibition does not include all 29 recordings."],"data":{"headline":["24 段可用录音","24 usable clips"],"copy":["三个采集点的试听结果","Clips that passed the listening check"],"visual":"chart"}},{"label":["参观路线","Route"],"tag":["展示方案 · 03","Exhibit plan · 03"],"title":["展示方案.pptx","Exhibit plan.pptx"],"use":["调整三站的先后顺序，让讲解与观众实际听到的内容一致。","Arrange the three stops in the same sequence as the audio tour."],"data":{"headline":["从早到晚，三站听完","Three stops from dawn to dusk"],"copy":["按采集时段依次播放","Play the sounds in time order."],"visual":"sequence"}}]},
  "pdf": {"section":["手册目录","Guide pages"],"entries":[{"label":["作品提交","Delivery"],"tag":["展览手册 · 第 1 页","Guide · Page 1"],"title":["展览手册.pdf","Exhibition guide.pdf"],"use":["按清单核对最终交付的文件格式和数量。","Check the number and file formats of the final deliverables."],"data":{"kicker":"01  /  03","heading":["提交清单","Submission checklist"],"body":["每组提交一份 PDF 手册、一张 PNG 点位图和一段 MP3 声音集锦。","Each team submits a PDF guide, a PNG location map and an MP3 of the highlights."],"callout":["周四 12:00 截止，原始录音留在本地。","Due Thursday at noon. Keep source recordings locally."]}},{"label":["展板规格","Panels"],"tag":["展览手册 · 第 2 页","Guide · Page 2"],"title":["展览手册.pdf","Exhibition guide.pdf"],"use":["导出印刷稿前，核实尺寸、方向和页边距。","Check size, orientation and margins before exporting the print file."],"data":{"kicker":"02  /  03","heading":["展板尺寸","Panel dimensions"],"body":["每组使用一张竖版展板。成品宽 60 厘米、高 90 厘米，四周各留 2 厘米安全边距。","Use one portrait panel, 60 cm wide and 90 cm high, with 2 cm margins on every side."],"callout":["文字和图表放在 56 × 86 厘米范围内。","Keep text and figures within 56 × 86 cm."]}},{"label":["活动安排","Schedule"],"tag":["展览手册 · 第 3 页","Guide · Page 3"],"title":["展览手册.pdf","Exhibition guide.pdf"],"use":["区分布展和开放的日期，避免把工作人员的集合时间写进观众邀请函。","Distinguish setup from public hours when drafting an invitation."],"data":{"kicker":"03  /  03","heading":["回声展厅开放安排","Echo Hall opening hours"],"body":["周五 14:00–16:00 仅供参展组布置设备。周六 09:30–16:00 向观众开放。","Friday 14:00–16:00 is for setup only. Visitors are welcome on Saturday from 09:30 to 16:00."],"callout":["观众从展厅南门进入。","Visitors enter through the south door."]}}]},
  "cloud": {"section":["共享文件","Shared files"],"entries":[{"label":["展览手册","Guide"],"tag":"PDF · 1.2 MB","title":["展览手册.pdf","Exhibition guide.pdf"],"use":["找到已修正入口的定稿，核对观众只能查看，不能改写。","Find the corrected guide and verify that visitors have view-only access."],"data":{"access":["参观者 · 只读","Visitors · View only"],"history":[["v3",["周四 11:40","Thu 11:40"],["入口改为南门","Changed entrance to south door"]],["v2",["周三 16:10","Wed 16:10"],["补充布展时段","Added setup times"]],["v1",["周二 09:20","Tue 09:20"],["初稿","First draft"]]]}},{"label":["点位图","Site map"],"tag":"PNG · 940 KB","title":["听音点分布图.png","Listening points.png"],"use":["从版本记录查出哪一版补上了北门点位。","Identify the revision that added North Gate to the map."],"data":{"access":["展板组 · 可编辑","Panel team · Can edit"],"history":[["v3",["周四 10:15","Thu 10:15"],["加大图例字号","Enlarged map key"]],["v2",["周三 14:30","Wed 14:30"],["新增北门点位","Added North Gate"]],["v1",["周三 10:00","Wed 10:00"],["湖畔与前庭","Lake and courtyard"]]]}},{"label":["声音集锦","Audio mix"],"tag":"MP3 · 3.4 MB","title":["声音集锦.mp3","Highlights.mp3"],"use":["检查用于公开播放的版本是否已去掉含人声的片段。","Check that the public mix excludes clips containing speech."],"data":{"access":["播放组 · 只读","Playback team · View only"],"history":[["v3",["周四 10:50","Thu 10:50"],["统一响度","Balanced volume"]],["v2",["周四 09:10","Thu 09:10"],["去除人声片段","Removed clips with speech"]],["v1",["周三 15:30","Wed 15:30"],["三站初剪","First cut of all three stops"]]]}}]},
  "message": {"section":["收件箱","Inbox"],"entries":[{"label":["场地确认","Venue"],"tag":["周三 09:20","Wed 09:20"],"title":["回声展厅预约已确认","Echo Hall booking confirmed"],"use":["把布展时间记入日历，再用附件里的平面图给观众指路。","Save the setup slot and use the plan to direct visitors."],"data":{"from":["场地服务台","Venue desk"],"to":["声音地图小组","Sound map team"],"body":["周五 14:00–16:00 可进场布展。周六 09:30 起接待观众，请从展厅南门进入。附件中已标出入口和电源位置。","Set up on Friday from 14:00 to 16:00. Visitors can enter through the south door from 09:30 on Saturday. The plan marks the entrance and power outlets."],"attachment":["展厅平面图.pdf · 820 KB","Hall plan.pdf · 820 KB"]}},{"label":["器材借用","Loan"],"tag":["周四 09:05","Thu 09:05"],"title":["备用耳机可以领取了","Spare headset ready for pickup"],"use":["从回信确认能借到几副耳机，再核对设备清单上的缺口。","Check the loan quantity against the shortfall on the equipment list."],"data":{"from":["器材室","Equipment office"],"to":["音频组","Audio team"],"body":["已为你们留出 1 副耳机。请在周五 09:00–10:00 到器材室东窗领取，周一中午前归还。","One headset is reserved. Pick it up at the east counter on Friday between 09:00 and 10:00. Return it by noon on Monday."],"attachment":["借用回执.pdf · 96 KB","Loan receipt.pdf · 96 KB"]}},{"label":["志愿排班","Shifts"],"tag":["周五 16:30","Fri 16:30"],"title":["周六讲解岗分两班","Saturday guide shifts"],"use":["核对交接时间，给下一班留出清点设备的时间。","Find the handover window and allow time for the next team to count the gear."],"data":{"from":["展览志愿组","Exhibition volunteers"],"to":["讲解岗","Floor guides"],"body":["早班 09:15–13:00，午班 12:45–16:15。两个班次请在服务台当面交接耳机和展览手册。","Morning shift 09:15–13:00. Afternoon shift 12:45–16:15. Hand over the headsets and guides in person at the welcome desk."],"attachment":["讲解排班.xlsx · 18 KB","Guide rota.xlsx · 18 KB"]}}]},
  "chat": {"section":["最近会话","Recent chats"],"entries":[{"label":["展板组","Panels"],"tag":["周四 · 3 条消息","Thu · 3 messages"],"title":["展板组 · 送印前确认","Panel team · Print check"],"use":["顺着对话找出最后确认的文件版本，用 v3 替换旧稿。","Follow the conversation to find the final file. Replace the old copy with v3."],"data":{"messages":[[["设计岗","Design"],"11:32",["手册第二版可以送印了吗？","Can we print the second version of the guide?"]],[["场地岗","Venue"],"11:36",["先等等，入口改到南门了。","Hold on. The entrance has moved to the south door."]],[["设计岗","Design"],"11:41",["已更新到云盘，请送印第三版。","Updated in the shared drive. Please print v3."]]]}},{"label":["音频组","Audio"],"tag":["周四 · 3 条消息","Thu · 3 messages"],"title":["音频组 · 试听地点","Audio team · Listening room"],"use":["分清提议和已确认的场地，把明天的集合地点改到录音棚。","Check the latest plan and move the meeting to the studio."],"data":{"messages":[[["试听岗","Listening"],"15:20",["明早十点在前庭试耳机？","Test headsets in the courtyard at ten tomorrow?"]],[["器材岗","Gear"],"15:22",["外面太吵，录音棚那时有空。","Too noisy. The studio is free."]],[["试听岗","Listening"],"15:24",["订好了，明早十点在录音棚见。","Booked. See you at ten tomorrow in the studio."]]]}},{"label":["讲解岗","Guides"],"tag":["周五 · 3 条消息","Fri · 3 messages"],"title":["讲解岗 · 手册补印","Guides · Extra copies"],"use":["把需求量和库存对上，确定实际还需要补印多少份。","Compare the target with the stock to determine how many copies to reprint."],"data":{"messages":[[["服务台","Welcome desk"],"16:40",["明天开门前要备齐 80 份手册。","We need 80 guides before we open tomorrow."]],[["物料岗","Supplies"],"16:42",["刚点过，箱子里还有 56 份。","Just counted 56 in the box."]],[["服务台","Welcome desk"],"16:44",["那我去补印 24 份，明早带来。","I’ll print 24 more and bring them in the morning."]]]}}]},
  "calendar": {"section":["第八周","Week 8"],"entries":[{"label":["周四","Thu"],"tag":["3 项日程","3 events"],"title":["周四 · 材料提交","Thursday · Submission"],"use":["两项日程重叠了 15 分钟。把讨论顺延到 11:30，仍能在中午前提交文件。","Resolve the 15-minute overlap by moving the meeting to 11:30. There’s still time to submit by noon."],"data":{"events":[["11:00–11:30",["展板送印","Send panels to print"],["图文中心","Print center"]],["11:15–11:30",["小组讨论","Team meeting"],["线上","Online"]],["11:50–12:00",["提交三份文件","Submit three files"],["云盘","Cloud drive"]]]}},{"label":["周五","Fri"],"tag":["3 项日程","3 events"],"title":["周五 · 器材与布展","Friday · Setup"],"use":["找出试听结束到布展开始之间的空档，安排午餐和设备搬运。","Use the gap between the listening check and setup for lunch and moving equipment."],"data":{"events":[["09:00–09:20",["领取备用耳机","Collect spare headset"],["器材室","Equipment office"]],["10:00–11:00",["试听录音","Sound check"],["录音棚","Studio"]],["14:00–16:00",["进场布展","Set up exhibit"],["回声展厅","Echo Hall"]]]}},{"label":["周六","Sat"],"tag":["3 项日程","3 events"],"title":["周六 · 展览开放","Saturday · Exhibition"],"use":["按当日日程区分志愿者到岗、观众入场和撤展时间。","Check when volunteers arrive, when visitors enter and when to pack up."],"data":{"events":[["09:15–09:30",["志愿者签到","Volunteer check-in"],["服务台","Welcome desk"]],["09:30–16:00",["公众参观","Open to visitors"],["回声展厅","Echo Hall"]],["16:00–16:30",["撤展装箱","Pack equipment"],["展厅后台","Backstage"]]]}}]},
  "pin": {"section":["步行导航","Walking routes"],"entries":[{"label":["回声展厅","Hall"],"tag":["步行 6 分钟","6 min walk"],"title":["中心广场 → 回声展厅","Central Plaza → Echo Hall"],"use":["从中心广场沿湖向东走，再向北转，就能到达展厅南门。","Direct visitors east along the lake, then north to the hall’s south door."],"data":{"mins":6,"door":["南门","South door"],"route":"hall","distance":420}},{"label":["录音棚","Studio"],"tag":["步行 4 分钟","4 min walk"],"title":["中心广场 → 录音棚","Central Plaza → Studio"],"use":["按步行时间倒推，最晚 09:56 从广场动身，才能赶上十点的试听。","Work back from the 10:00 sound check. Leave the plaza by 09:56."],"data":{"mins":4,"door":["西门","West door"],"route":"studio","distance":280}},{"label":["器材室","Gear"],"tag":["步行 3 分钟","3 min walk"],"title":["中心广场 → 器材室","Central Plaza → Equipment office"],"use":["找到借用回执上的东窗，避免走到器材室另一侧的归还点。","Locate the east pickup counter on the receipt and avoid the returns desk on the other side."],"data":{"mins":3,"door":["东窗","East counter"],"route":"gear","distance":210}}]},
  "columns": {"section":["常用服务","Campus services"],"entries":[{"label":["场地预约","Booking"],"tag":["活动空间","Event spaces"],"title":["回声展厅预约指南","Booking Echo Hall"],"use":["核对预约需要的材料，提前准备含设备摆放位置的布展图。","Check booking requirements and prepare a floor plan showing equipment positions."],"data":{"facts":[[["受理部门","Service desk"],["场地服务台","Venue desk"]],[["开放申请","Booking opens"],["使用前 7 天","7 days in advance"]],[["提交材料","Required"],["活动说明、布展图","Event brief and floor plan"]],[["处理时间","Review time"],["2 个工作日","2 working days"]]]}},{"label":["图文中心","Printing"],"tag":["印刷服务","Print services"],"title":["大幅展板印刷","Large-format printing"],"use":["确认能否当天取件，再按尺寸和送印时限准备文件。","Check same-day pickup and export the file at the required size."],"data":{"facts":[[["办理地点","Location"],["前庭西侧一层","Courtyard west, ground floor"]],[["接收格式","File type"],["印刷用 PDF","Print PDF"]],[["最大幅面","Max. size"],"60 × 90 cm"],[["当日取件","Same day"],["12:00 前送印，17:00 后取","Order by noon, collect after 17:00"]]]}},{"label":["设备借用","Loans"],"tag":["器材服务","Equipment"],"title":["短期借用器材","Short-term equipment loans"],"use":["从服务说明区分领取和归还窗口，避免带着器材排错队。","Check which counter handles collections and which handles returns."],"data":{"facts":[[["可借物品","Available"],["耳机、支架、播放器","Headsets, stands, players"]],[["受理时间","Hours"],["周一至周五 09:00–17:00","Mon–Fri 09:00–17:00"]],[["领取窗口","Pickup"],["东窗，出示借用回执","East counter with loan receipt"]],[["归还窗口","Returns"],["西窗，现场清点","West counter for inspection"]]]}}]},
  "app": {"section":["资料核验","Profile checks"],"entries":[{"label":["学籍概况","Study"],"tag":["本学期 · 已注册","Current term · Enrolled"],"title":["在读信息核验","Enrollment record"],"use":["办理在读证明前，先核对学籍状态和培养层次。","Verify the enrollment status and program level before requesting a study certificate."],"data":{"facts":[[["培养层次","Level"],["本科","Undergraduate"]],[["学习形式","Study mode"],["全日制","Full-time"]],[["当前年级","Year"],["二年级","Year 2"]],[["注册状态","Registration"],["秋季学期已注册","Enrolled for fall"]]]}},{"label":["培养方向","Program"],"tag":["课程计划 · 已确认","Study plan · Confirmed"],"title":["培养方案归属","Program details"],"use":["按年级和方向找到对应的培养方案，再核对学分要求。","Match the curriculum to the year and track before counting credits."],"data":{"facts":[[["专业类别","Field"],["数字媒体","Digital media"]],[["培养方向","Track"],["交互设计","Interaction design"]],[["适用方案","Curriculum"],["第二学年 · 设计方向","Year 2 · Design track"]],[["核验状态","Review"],["教务已确认","Confirmed by registry"]]]}},{"label":["资格核验","Access"],"tag":["实验室 · 待核验","Lab · Pending"],"title":["媒体实验室使用资格","Media lab access"],"use":["核对开通门禁还缺哪项记录。安全培训已完成，设备培训仍待确认。","Find the outstanding access requirement. Safety training is complete but equipment training needs confirmation."],"data":{"facts":[[["申请范围","Requested"],["媒体实验室","Media lab"]],[["安全培训","Safety training"],["已完成","Completed"]],[["设备培训","Equipment"],["待核验","Pending review"]],[["门禁状态","Door access"],["尚未开通","Inactive"]]]}}]},
  "bell": {"section":["公告栏","Bulletin board"],"entries":[{"label":["校园展览","Exhibit"],"tag":["活动公告 · 周四","Event · Thu"],"title":["校园声音地图周六开放","Campus sound map opens Saturday"],"use":["从公告提取对外开放时间和入口，整理成一条参观提醒。","Extract public hours and the entrance for a visitor reminder."],"data":{"audience":["全校师生","All students and staff"],"body":["戴上耳机，听一听湖畔、前庭和北门的声音。展厅提供公用耳机，入场无需预约。","Listen to the lake, courtyard and North Gate. Headsets are available. No booking required."],"when":["周六 09:30–16:00","Sat 09:30–16:00"],"place":["回声展厅南门","Echo Hall, south door"]}},{"label":["道路维护","Detour"],"tag":["通行提示 · 周二","Travel · Tue"],"title":["北门步道分时封闭","North Gate path closure"],"use":["判断封路是否会影响当天的采集计划，并找出绕行路线。","Check whether the closure affects fieldwork and identify the detour."],"data":{"audience":["步行及骑行人员","Walkers and cyclists"],"body":["北门内侧步道将进行路面养护。施工期间请绕行前庭西侧道路，湖畔步道正常通行。","The path inside North Gate will close for resurfacing. Use the west side of the courtyard. The lakeside path stays open."],"when":["周三 08:00–12:00","Wed 08:00–12:00"],"place":["北门内侧步道","North Gate footpath"]}},{"label":["服务调整","Hours"],"tag":["服务公告 · 周一","Services · Mon"],"title":["图文中心周末暂停取件","Weekend print pickup paused"],"use":["核对受影响的业务，把周末的取件计划提前到周五。","Identify the affected service and move weekend collection to Friday."],"data":{"audience":["在图文中心下单的师生","Print center customers"],"body":["自助取件柜升级期间仍可线上提交印刷文件。已完成的订单请在周五 18:00 前或下周一领取。","Online orders remain open during locker upgrades. Collect finished prints by 18:00 Friday or from Monday."],"when":["周六至周日","Saturday and Sunday"],"place":["图文中心自助柜","Print center lockers"]}}]},
  "notice": {"section":["教学变更","Academic updates"],"entries":[{"label":["教室变更","Room"],"tag":["第八周 · 调整","Week 8 · Room"],"title":["《声音设计》临时换教室","Sound Design room change"],"use":["只修改第八周的上课地点，保留其余周次的原教室。","Update the room for week 8 only. Keep the usual room for other weeks."],"data":{"scope":["声音设计 · 全班","Sound Design · Whole class"],"before":["前庭楼 201","Courtyard 201"],"after":["媒体楼 302","Media 302"],"when":["第八周 周二 10:00–11:40","Week 8 · Tue 10:00–11:40"]}},{"label":["作业延期","Deadline"],"tag":["第八周 · 延期","Week 8 · Extension"],"title":["《信息图形》作业延期","Information Graphics extension"],"use":["区分作业截止时间和课程时间，更新提交提醒。","Update the assignment reminder without moving the class."],"data":{"scope":["信息图形 · 作业二","Information Graphics · Project 2"],"before":["周三 18:00","Wednesday 18:00"],"after":["周四 18:00","Thursday 18:00"],"when":["第八周 · 本次作业","Week 8 · This assignment only"]}},{"label":["实践调课","Class"],"tag":["第九周 · 调课","Week 9 · Time"],"title":["《田野记录》实践课调时","Field Recording time change"],"use":["对照新旧时间检查课表冲突，保留原来的集合地点。","Check the new slot for clashes. The meeting point stays the same."],"data":{"scope":["田野记录 · 实践组","Field Recording · Lab group"],"before":["周一 14:00–15:40","Mon 14:00–15:40"],"after":["周四 14:00–15:40","Thu 14:00–15:40"],"when":["第九周 · 湖畔广场","Week 9 · Lakeside Plaza"]}}]},
  "book": {"section":["课程目录","Course listings"],"entries":[{"label":["声音设计","Sound"],"tag":["秋季 · 3 学分","Fall · 3 credits"],"title":["声音设计","Sound Design"],"use":["核对选课前需要学过什么，以及期末交付的作品类型。","Check prerequisites and the type of work expected at the end of term."],"data":{"credits":3,"term":["秋季 · 专业必修","Fall · Core"],"desc":["从采集校园环境声开始，练习降噪、剪辑和混音。期末提交一件带有点位说明的声音作品。","Learn noise reduction, editing and mixing with campus recordings. Submit an audio piece with location notes."],"req":["已修《媒体基础》","Media Foundations completed"]}},{"label":["信息图形","Graphics"],"tag":["秋季 · 2 学分","Fall · 2 credits"],"title":["信息图形","Information Graphics"],"use":["从课程描述判断，哪些课能帮助小组把采集统计做成一张展板。","Find a class that can help the team turn recording data into a display panel."],"data":{"credits":2,"term":["秋季 · 专业选修","Fall · Elective"],"desc":["用图表和地图解释数据。课堂练习包括选择合适的比例尺、标注图例和排版展板。","Explain data with charts and maps. Practice setting scales, labeling legends and laying out panels."],"req":["无先修课要求","No prerequisites"]}},{"label":["田野记录","Fieldwork"],"tag":["秋季 · 1 学分","Fall · 1 credit"],"title":["田野记录","Field Recording"],"use":["判断是否能参加户外实践，以及课前还需要完成哪些准备。","Check availability for fieldwork and what to complete before the first session."],"data":{"credits":1,"term":["秋季 · 实践课","Fall · Practicum"],"desc":["分组观察不同时段的校园公共空间。完成三次现场记录，整理时间、位置与观察札记。","Study public spaces at different times of day. Log the time, location and observations for three visits."],"req":["课前完成安全培训","Complete safety training first"]}}]},
  "cap": {"section":["学期记录","Term records"],"entries":[{"label":["本周课表","Classes"],"tag":["第八周 · 3 门课","Week 8 · 3 classes"],"title":["本周上课安排","This week’s timetable"],"use":["核对临时调课是否已经同步。声音设计本周在媒体楼 302 上课。","Verify the room change. Sound Design meets in Media 302 this week."],"data":{"head":[["课程","Class"],["开始时间","Start"],["地点","Room"]],"rows":[[["田野记录","Field Recording"],["周一 14:00","Mon 14:00"],["湖畔广场","Lake Plaza"]],[["声音设计","Sound Design"],["周二 10:00","Tue 10:00"],["媒体楼 302","Media 302"]],[["信息图形","Info Graphics"],["周三 14:00","Wed 14:00"],["前庭楼 203","Court 203"]]]}},{"label":["选课记录","Courses"],"tag":["秋季学期","Fall term"],"title":["本学期选课状态","Course registration"],"use":["区分已选上和还在候补的课程，避免把候补课计入已选学分。","Separate confirmed courses from the waitlist before computing the credit load."],"data":{"head":[["课程","Course"],["学分","Credits"],["状态","Status"]],"rows":[[["声音设计","Sound Design"],3,["已选","Enrolled"]],[["信息图形","Info Graphics"],2,["已选","Enrolled"]],[["田野记录","Field Recording"],1,["已选","Enrolled"]],[["光影工作坊","Light workshop"],2,["候补","Waitlisted"]]]}},{"label":["学分进度","Credits"],"tag":["截至上学期","Through last term"],"title":["已修课程学分核对","Credits earned to date"],"use":["按类别核对学分。必修已达标，选修还差 2 学分，实践还差 1 学分。","Check progress by category. Core is complete. Two elective credits and one practicum credit remain."],"data":{"head":[["类别","Category"],["要求","Required"],["已获","Earned"]],"rows":[[["必修","Core"],12,12],[["选修","Elective"],6,4],[["实践","Practicum"],3,2]]}}]},
  "atom": {"section":["成果目录","Output catalog"],"entries":[{"label":["研究报告","Report"],"tag":["研究报告 · 已归档","Report · Archived"],"title":["三个点位的环境声比较","Ambient sound at three sites"],"use":["核对报告样本数，确认只统计了通过试听的录音。","Verify that the sample includes only usable clips."],"data":{"kind":["研究报告","Research report"],"summary":["比较湖畔、前庭和北门的环境声。共采集 29 段录音，剔除 5 段有明显干扰的片段。","The report compares three sites. Of 29 recordings, five were excluded due to interference."],"facts":[[["有效样本","Usable sample"],["24 段","24 clips"]],[["载体","Format"],["PDF · 8 页","PDF · 8 pages"]]]}},{"label":["观测资料","Logs"],"tag":["观测记录 · 已归档","Field log · Archived"],"title":["校园声景观测记录","Campus soundscape log"],"use":["查看文件包含哪些字段，判断能否按时段汇总试听结果。","Review the fields to see if results can be grouped by time of day."],"data":{"kind":["观测记录","Observation log"],"summary":["每段录音登记点位、时段、时长和试听结果，原始音频单独保存。","Each entry lists the site, time of day, duration and review result. Audio is stored separately."],"facts":[[["记录数","Entries"],["29 条","29 records"]],[["字段数","Fields"],["4 项","4 fields"]]]}},{"label":["展览作品","Exhibit"],"tag":["互动作品 · 待归档","Exhibit · Pending"],"title":["校园声音地图","Campus sound map"],"use":["核实作品的展示形式和归档进度，确定还需补交什么。","Check the exhibition format and identify what is needed for archiving."],"data":{"kind":["互动作品","Interactive exhibit"],"summary":["三副耳机对应三个听音点。作品手册已提交，还缺现场布置记录。","Three headsets play the sounds of three places. The guide is filed. Installation notes are due."],"facts":[[["展出地点","Venue"],["回声展厅","Echo Hall"]],[["待补材料","Missing"],["现场布置记录","Installation notes"]]]}}]},
  "journal": {"section":["CCF 推荐期刊","CCF journals"],"entries":[{"label":["TPAMI","TPAMI"],"tag":["CCF A 类 · IEEE","CCF A · IEEE"],"title":["IEEE Transactions on Pattern Analysis and Machine Intelligence","IEEE Transactions on Pattern Analysis and Machine Intelligence"],"use":["登记科研成果时，用 TPAMI 核对期刊全称，在人工智能方向填写 CCF A 类。","Match TPAMI to its full title before recording it as a CCF A journal in artificial intelligence."],"data":{"tier":"A","scope":["人工智能","Artificial intelligence"],"publisher":"IEEE","source":["CCF 第七版 · 第 51 页","CCF 7th ed. · p. 51"]}},{"label":["PR","PR"],"tag":["CCF B 类 · Elsevier","CCF B · Elsevier"],"title":["Pattern Recognition","Pattern Recognition"],"use":["核对成果清单时，刊名是 Pattern Recognition 的条目应记为 PR，归入 CCF B 类。","Use PR and CCF B for a paper published in Pattern Recognition. Check the full title before entering the tier."],"data":{"tier":"B","scope":["人工智能","Artificial intelligence"],"publisher":"Elsevier","source":["CCF 第七版 · 第 53 页","CCF 7th ed. · p. 53"]}},{"label":["PRL","PRL"],"tag":["CCF C 类 · Elsevier","CCF C · Elsevier"],"title":["Pattern Recognition Letters","Pattern Recognition Letters"],"use":["注意刊名末尾的 Letters。PRL 属于 CCF C 类，漏掉这个词就容易误查成 B 类的 PR。","The word Letters matters. PRL is a CCF C journal. Dropping that word would lead to PR, a different journal in tier B."],"data":{"tier":"C","scope":["人工智能","Artificial intelligence"],"publisher":"Elsevier","source":["CCF 第七版 · 第 56 页","CCF 7th ed. · p. 56"]}}]},
  "bulb": {"section":["专利条目","Patent entries"],"entries":[{"label":["耳机挂架","Stand"],"tag":["展陈设备 · 已受理","Display · Filed"],"title":["可折叠耳机挂架","Folding headset stand"],"use":["查询最新进度，确认这个挂架目前只有受理记录。","Check the latest entry. Only the filing has been recorded for this stand."],"data":{"kind":["展陈设备","Display equipment"],"summary":["展板侧边的挂架可以向内折叠，运输时与展板一起装箱。","A hinged stand folds against the display panel so both can fit into one crate."],"stages":[[["第 2 周","Week 2"],["已受理","Filed"]]]}},{"label":["导览旋钮","Selector"],"tag":["交互装置 · 审查中","Interface · In review"],"title":["多点位导览旋钮","Audio tour selector"],"use":["对照摘要和进度，找出正在审查的交互装置。","Match the description with the timeline to identify the device under review."],"data":{"kind":["交互装置","Interactive device"],"summary":["转动带触感刻度的旋钮，在多个听音点之间切换。每个档位对应一段声音。","A dial with tactile stops switches between listening points. Each position selects a different recording."],"stages":[[["第 1 周","Week 1"],["已受理","Filed"]],[["第 6 周","Week 6"],["审查中","In review"]]]}},{"label":["理线底座","Cable base"],"tag":["布线配件 · 已授权","Cabling · Granted"],"title":["可拼接理线底座","Modular cable base"],"use":["查出授权时间，填写成果记录时区分受理日期和授权日期。","Find the grant date and distinguish it from the filing date."],"data":{"kind":["布线配件","Cable accessory"],"summary":["拼接式底座沿展台边缘固定音频线，展台尺寸变化时可增减模块。","Sections clip together along a display edge to secure audio cables and fit tables of different sizes."],"stages":[[["去年春季","Last spring"],["已受理","Filed"]],[["去年秋季","Last fall"],["进入审查","In review"]],[["本学期","This term"],["已授权","Granted"]]]}}]},
  "tray": {"section":["办事清单","Service requests"],"entries":[{"label":["活动申请","Event"],"tag":["活动备案 · 待补件","Event · Incomplete"],"title":["社团展览备案","Register a club exhibit"],"use":["核对申请缺少的材料，找到场地确认邮件后再补交回执。","Check for missing paperwork and attach the receipt from the booking email."],"data":{"deadline":["周四 17:00 前","By Thu 17:00"],"items":[[["活动说明","Event brief"],true],[["值班安排","Duty roster"],true],[["场地预约回执","Venue booking receipt"],false]]}},{"label":["在读证明","Study"],"tag":["证明申请 · 齐全","Certificate · Ready"],"title":["在读证明申请","Proof of enrollment"],"use":["检查申请前的核验步骤是否完成，确认能否领取电子版。","Check the verification steps before collecting the digital certificate."],"data":{"deadline":["核验通过后可领取","Available after verification"],"items":[[["核对本学期注册状态","Check registration"],true],[["核对培养层次","Verify program level"],true],[["选择电子版","Select digital delivery"],true]]}},{"label":["志愿记录","Service"],"tag":["时长认定 · 待补件","Hours · Incomplete"],"title":["讲解岗服务时长认定","Verify volunteer hours"],"use":["排班表只能说明计划时长，还需要签到和签退记录才能核对实际服务时间。","Use both check-in and checkout records to confirm actual hours worked."],"data":{"deadline":["活动后 3 天内","Within 3 days of the event"],"items":[[["讲解排班表","Guide rota"],true],[["到岗签到记录","Check-in log"],true],[["离岗签退记录","Checkout log"],false]]}}]},
  "home": {"section":["住宿服务","Housing services"],"entries":[{"label":["入住安排","Arrival"],"tag":["秋季 · 已确认","Fall · Confirmed"],"title":["秋季集中入住","Fall move-in"],"use":["按入住时段安排到校时间，并确认到哪里领取钥匙。","Plan arrival around the check-in slot and locate the key collection desk."],"data":{"facts":[[["办理地点","Check-in"],["向阳苑服务台","Sun Court front desk"]],[["办理时间","Time"],["开学前周日 09:00–12:00","Sunday before term, 09:00–12:00"]],[["钥匙领取","Key pickup"],["服务台东侧","East side of desk"]],[["领取凭据","Bring"],["入住确认单","Move-in confirmation"]]]}},{"label":["公共报修","Repair"],"tag":["公共区域 · 已派单","Shared area · Assigned"],"title":["自习室照明报修","Study room lighting repair"],"use":["根据维修时段安排自习，提前找到临时开放的替代空间。","Use the maintenance window to decide when to study in the alternate space."],"data":{"facts":[[["报修位置","Location"],["向阳苑公共自习室","Sun Court study room"]],[["处理状态","Status"],["已派单，等待检修","Assigned, repair pending"]],[["预计检修","Service slot"],["周三 15:00–17:00","Wed 15:00–17:00"]],[["替代场地","Alternative"],["一层阅览区","Ground floor reading area"]]]}},{"label":["假期留宿","Break"],"tag":["假期 · 待确认","Break · Pending"],"title":["假期留宿安排","Break accommodation"],"use":["查看申请是否生效，核对还需确认哪一项安排。","Check approval and identify which arrangement still needs confirmation."],"data":{"facts":[[["申请时段","Requested"],["假期第一周","First week of break"]],[["集中住宿","Location"],["向阳苑","Sun Court"]],[["材料状态","Documents"],["已收齐","Complete"]],[["下一步","Next step"],["周五前确认入住时段","Confirm arrival by Friday"]]]}}]},
  "health": {"section":["参保办理","Enrollment desk"],"entries":[{"label":["参保登记","Enroll"],"tag":["秋季 · 待确认","Fall · Pending"],"title":["秋季参保登记","Fall insurance registration"],"use":["检查登记表，找到还没确认的项目，避免重复提交已核验的材料。","Find the outstanding step and avoid resubmitting verified records."],"data":{"deadline":["模拟批次 · 第 3 周","Sample intake · Week 3"],"items":[[["核验在读状态","Verify enrollment"],true],[["选择参保学期","Select term"],true],[["确认登记信息","Confirm details"],false]]}},{"label":["办理回执","Receipt"],"tag":["登记回执 · 已生成","Receipt · Issued"],"title":["参保办理回执","Registration receipt"],"use":["根据办理进度，确认登记表提交后是否已经生成回执。","Check whether the registration has a receipt yet."],"data":{"deadline":["模拟批次 · 第 4 周","Sample intake · Week 4"],"items":[[["提交登记表","Submit form"],true],[["核对材料","Check documents"],true],[["生成电子回执","Issue receipt"],true]]}},{"label":["材料补交","Files"],"tag":["补交记录 · 待补件","Files · Incomplete"],"title":["补交材料核验","Supporting records"],"use":["从缺件清单中找出需要补交的文件，核对已经收到的两项材料。","Identify the missing document and check which two files arrived."],"data":{"deadline":["模拟批次 · 第 5 周","Sample intake · Week 5"],"items":[[["补交说明","Cover note"],true],[["学期登记表","Term registration form"],true],[["在读证明","Proof of enrollment"],false]]}}]},
  "wallet": {"section":["费用记录","Expense records"],"entries":[{"label":["布展支出","Setup"],"tag":["已支付 · 周四","Paid · Thu"],"title":["声音地图布展支出","Exhibition expenses"],"use":["对照 220 元的预算，核实布展后还剩 28 元。","Compare this receipt with the CNY 220 budget to verify that CNY 28 remains."],"data":{"status":["已支付","Paid"],"items":[[["展板印制","Panel printing"],108],[["标记贴纸","Labels"],36],[["音频线材","Audio cables"],48]]}},{"label":["印刷明细","Printing"],"tag":["待核对 · 周五","To review · Fri"],"title":["补印手册费用","Guide reprint charges"],"use":["把补印数量和聊天里的 24 份对上，再检查装订费是否单独计算。","Match the 24 copies to the chat and check whether binding is charged separately."],"data":{"status":["待核对","To review"],"items":[[["封面 24 张","24 covers"],12],[["内页 24 套","24 sets of pages"],24],[["装订 24 份","Binding for 24"],6]]}},{"label":["押金退回","Refund"],"tag":["已退回 · 周一","Refunded · Mon"],"title":["器材押金退回记录","Equipment deposit refunds"],"use":["按照器材逐项核对退回款项，避免把可退押金计入布展支出。","Check refunds by item and keep refundable deposits out of the setup costs."],"data":{"status":["已退回","Refunded"],"items":[[["备用耳机","Spare headset"],50],[["录音支架","Recording stand"],30],[["便携播放器","Media player"],80]]}}]},
  "case": {"section":["近期活动","Upcoming events"],"entries":[{"label":["作品集","Portfolio"],"tag":["预约成功 · 周二","Booked · Tue"],"title":["作品集一对一诊断","Portfolio review"],"use":["按预约要求筛选两件作品，预留足够的时间做现场展示。","Select two pieces for the booked review and allow time to present them."],"data":{"status":["已预约","Booked"],"time":["周二 14:00–14:30","Tue 14:00–14:30"],"place":["成长中心 · 讨论室","Career center · Seminar room"],"bring":["两件代表作，合并为一份 PDF","Two projects in a single PDF"]}},{"label":["模拟面试","Interview"],"tag":["候补中 · 周四","Waitlist · Thu"],"title":["交互设计模拟面试","Practice design interview"],"use":["先核对候补状态，收到确认后再把面试写进正式日程。","Check the waitlist status and add the interview to the calendar once confirmed."],"data":{"status":["候补中","Waitlisted"],"time":["周四 15:30–16:00","Thu 15:30–16:00"],"place":["成长中心 · 面试室","Career center · Interview room"],"bring":["一页版简历与项目演示稿","One-page résumé and project slides"]}},{"label":["行业分享","Talk"],"tag":["开放入场 · 周三","Walk-in · Wed"],"title":["声音设计行业分享会","Careers in sound design"],"use":["查看入场方式和地点，判断是否需要提前预约。","Check the admission policy and venue to see if a booking is needed."],"data":{"status":["免预约","Walk-in"],"time":["周三 18:30–20:00","Wed 18:30–20:00"],"place":["前庭楼 · 小报告厅","Courtyard building · Lecture hall"],"bring":["可自带耳机体验试听环节","Optional headphones for the demo"]}}]}
}/* app-examples:end */;
const appWindow = get("#app-window");
const recordList = get(".record-list");

function block(tag, className, ...children) {
  const parent = node(tag, className);
  parent.append(...children);
  return parent;
}

function fieldList(rows, style = "") {
  const list = node("dl", "sample-fields " + style);
  for (const [name, value] of rows) {
    list.append(block("div", "", node("dt", "", name), node("dd", "", value)));
  }
  return list;
}

function sampleTable({head, rows}, sum) {
  const grid = node("table", "sample-grid");
  const headerRow = grid.createTHead().insertRow();
  for (const label of head) {
    const item = node("th", "", label);
    item.scope = "col";
    headerRow.append(item);
  }
  function insert(section, values) {
    const row = section.insertRow();
    const label = node("th", "", values[0]);
    label.scope = "row";
    row.append(label);
    for (const value of values.slice(1)) row.append(node("td", "", value));
  }
  const body = grid.createTBody();
  rows.forEach(values => insert(body, values));
  if (sum) {
    const totals = head.slice(1).map((_, i) => rows.reduce((n, row) => n + row[i + 1], 0));
    insert(grid.createTFoot(), [chooseText("合计", "Total"), ...totals]);
  }
  return grid;
}

function sampleSlide({headline, copy, visual}, index) {
  const slide = block("div", "sample-slide slide-" + visual,
    node("p", "slide-kicker", chooseText("校园声音地图", "Campus sound map") + "     /     0" + (index + 1)),
    node("h4", "", headline), node("p", "slide-copy", copy));
  const art = node("div", "slide-diagram");
  if (visual === "wave") {
    art.setAttribute("aria-hidden", "true");
    for (const height of [12,22,33,27,48,77,97,71,51,29,36,64,74,85,54,41,23,15,22,37,54,80,99,79,44,35,29,14,19,36,64,82,62,38,30,15,10]) {
      const line = node("i");
      line.style.height = height + "%";
      art.append(line);
    }
  } else {
    const places = [["湖畔", "Lake"], ["前庭", "Courtyard"], ["北门", "North Gate"]];
    const clips = appExamples.table.entries[0].data.rows;
    places.forEach((place, i) => {
      const stop = node("div", "slide-stop");
      if (visual === "chart") {
        const bar = node("i");
        bar.style.width = (clips[i][2] / Math.max(...clips.map(row => row[2]))) * 100 + "%";
        stop.append(node("span", "", place), block("div", "bar-range", bar), node("b", "", clips[i][2]));
      } else {
        if (i) art.append(iconFor("arrow"));
        stop.append(node("b", "", "0" + (i + 1)), node("span", "", place));
      }
      art.append(stop);
    });
  }
  slide.append(art);
  return slide;
}

function sampleSchedule({events}) {
  const list = node("ul", "day-events");
  const periods = events.map(([slot]) => slot.split("–"));
  events.forEach(([slot, name, place], i) => {
    const [start, end] = periods[i];
    const clash = periods.some(([a, b], j) => i !== j && start < b && a < end);
    const detail = block("div", "event-info", node("b", "", name), node("span", "", place));
    if (clash) detail.append(node("strong", "event-clash", ["时间冲突", "Overlap"]));
    list.append(block("li", clash ? "overlapping" : "", node("span", "event-time", slot), detail));
  });
  return list;
}

function sampleRoute({route, distance, mins, door}) {
  const sketch = get("#campus-route").content.firstElementChild.cloneNode(true);
  const [path, end] = {
    hall: ["M118 119H372V82", "372 82"],
    studio: ["M118 119V42H170", "170 42"],
    gear: ["M118 119V74H60", "60 74"],
    rehearsal: ["M34 149V119H217V143", "217 143"]
  }[route];
  if (route === "rehearsal") {
    for (const mark of sketch.querySelectorAll('circle[cx="118"][cy="119"]')) {
      mark.setAttribute("cx", "34");
      mark.setAttribute("cy", "149");
    }
  }
  sketch.querySelector(".walk-ink").setAttribute("d", path);
  sketch.querySelector(".walk-line").setAttribute("d", path);
  sketch.querySelector(".walk-end").setAttribute("transform", "translate(" + end + ")");
  const legend = block("figcaption", "walk-key",
    block("span", "", iconFor("pin"), node("b", "", door)),
    node("span", "", distance + chooseText(" 米", " m")),
    node("strong", "", chooseText("步行 " + mins + " 分钟", mins + " min walk")));
  return block("figure", "sample-map", sketch, legend);
}

function sampleChecklist({items, deadline}) {
  const list = node("ul", "sample-checklist");
  for (const [item, done] of items) {
    list.append(block("li", done ? "item-ok" : "item-due", iconFor(done ? "check" : "warning"),
      node("span", "", item), node("b", "", done ? ["已完成", "Done"] : ["待完成", "To do"])));
  }
  return block("div", "service-form", block("p", "form-date", iconFor("calendar"), node("span", "", deadline)), list);
}

function sampleView(key, data, index) {
  switch (key) {
    case "folder": {
      const list = node("ul", "sample-files");
      for (const [icon, name, size] of data.files) {
        list.append(block("li", "file-" + icon, iconFor(icon), node("strong", "", name), node("small", "", size)));
      }
      return list;
    }
    case "note":
    case "pdf":
      return block("div", "sample-page page-" + key, node("p", "page-id", data.kicker),
        node("h4", "", data.heading), node("p", "", data.body), node("p", "page-note", data.callout));
    case "table":
    case "cap":
      return block("div", "sample-table", sampleTable(data, key === "table" && index !== 1));
    case "slides": return sampleSlide(data, index);
    case "cloud": {
      const timeline = node("ol", "file-history");
      for (const [version, time, change] of data.history) {
        timeline.append(block("li", "", node("b", "", version), node("span", "", time), node("strong", "", change)));
      }
      return block("div", "drive-details",
        block("p", "drive-permit", iconFor("lock"), node("span", "", data.access)), timeline);
    }
    case "message":
      return block("div", "sample-envelope",
        fieldList([[["发件人", "From"], data.from], [["收件人", "To"], data.to]], "letter-head"),
        node("p", "", data.body), block("div", "mail-attachment",
          iconFor(index === 2 ? "table" : "pdf"), node("span", "", data.attachment)));
    case "chat": {
      const chat = node("ol", "sample-chat");
      for (const [role, time, body] of data.messages) {
        chat.append(block("li", "", block("p", "chat-from", node("b", "", role), node("span", "", time)),
          node("p", "chat-bubble", body)));
      }
      return chat;
    }
    case "calendar": return sampleSchedule(data);
    case "pin": return sampleRoute(data);
    case "columns":
    case "app":
    case "home":
      return fieldList(data.facts, "service-fields");
    case "bell":
      return block("div", "sample-bulletin",
        block("p", "bulletin-for", iconFor("bell"), node("b", "", data.audience)), node("p", "", data.body),
        fieldList([[["时间", "When"], data.when], [["地点", "Where"], data.place]], "bulletin-details"));
    case "notice":
      return block("div", "sample-change", node("p", "change-scope", data.scope),
        block("div", "before-after",
          block("div", "", node("span", "", ["原安排", "Original"]), node("s", "", data.before)),
          iconFor("arrow"),
          block("div", "", node("span", "", ["新安排", "Updated"]), node("strong", "", data.after))),
        block("p", "change-date", iconFor("calendar"), node("span", "", data.when)));
    case "book":
      return block("div", "sample-course",
        block("p", "course-credits", iconFor("book"), node("b", "", data.term),
          node("span", "", data.credits + chooseText(" 学分", data.credits === 1 ? " credit" : " credits"))),
        node("p", "", data.desc), fieldList([[["选课要求", "Requirements"], data.req]]));
    case "atom":
      return block("div", "sample-output", block("p", "output-kind", iconFor("atom"), node("b", "", data.kind)),
        node("p", "", data.summary), fieldList(data.facts));
    case "journal":
      return block("div", "journal-page",
        block("div", "journal-title", node("b", "journal-tier", data.tier),
          block("div", "", node("span", "", ["CCF 收录领域", "CCF subject area"]), node("h4", "", data.scope))),
        fieldList([[["出版社", "Publisher"], data.publisher], [["目录出处", "Source"], data.source]]));
    case "bulb": {
      const timeline = node("ol", "patent-steps");
      for (const [time, stage] of data.stages) {
        timeline.append(block("li", "", node("span", "", time), node("b", "", stage)));
      }
      return block("div", "sample-patent", block("p", "output-kind", iconFor("bulb"), node("b", "", data.kind)),
        node("p", "", data.summary), timeline);
    }
    case "tray":
    case "health":
      return sampleChecklist(data);
    case "wallet": {
      const receipt = block("div", "sample-receipt", block("div", "receipt-head",
        node("b", "", ["收支明细", "Statement"]), node("strong", "", data.status)));
      const total = data.items.reduce((amount, [, value]) => amount + value, 0);
      const currency = n => "¥" + n.toFixed(2);
      for (const [item, value] of data.items) {
        receipt.append(block("p", "", node("span", "", item), node("span", "", currency(value))));
      }
      receipt.append(block("p", "receipt-total", node("b", "", ["合计", "Total"]), node("strong", "", currency(total))));
      return receipt;
    }
    case "case":
      return block("div", "career-ticket", block("p", "ticket-head", iconFor("case"),
        node("span", "", ["就业活动", "Career event"]), node("b", "", data.status)),
        fieldList([[["时间", "When"], data.time], [["地点", "Where"], data.place], [["准备", "Bring"], data.bring]]));
  }
}

// A task and the app index both read these projections of the same in-memory plan.
// Source records never change. Working copies reflect the choices in this tab only.
const appEntryFor = key => get('.app-entry[data-app="' + key + '"]');
const appName = key => appEntryFor(key).querySelector(".app-name").textContent;
const caseName = key => get("#case-" + key + " b").textContent;
const roomB = ["研讨室 B", "Room B"];
const labBuilding = ["实验楼", "Lab building"];
const formatEpoch = n => "epoch-" + String(n).padStart(2, "0") + ".pt";
const working = () => chooseText("本次操作", "Preview");
const notFilled = () => chooseText("未填写", "Blank");
const caseRecord = (app, label, title, use, paint, live = false) =>
  ({app, label, title, use, paint, live});
const caseTable = (head, rows) => block("div", "sample-table", sampleTable({head, rows}, false));
const overview = facts => fieldList(facts, "service-fields");
const asFile = (key, file, state) => block("li", "file-" + key, iconFor(key),
  node("strong", "", file), node("small", "", state));

function scheduleMaterials({plan}) {
  const {slot, times, folder, mail} = recordsFor(plan);
  const emailReady = slot !== null && (mail === "draft" || mail === "send");
  const status = slot === null && (mail === "draft" || mail === "send") ?
    chooseText("待选时间", "Time pending") : folder;
  const eventRows = [[labPeriod, ["实验课", "Lab class"], labBuilding],
    ...times.map(time => [spanOf(time), ["答辩彩排", "Defense rehearsal"], roomB])];
  return [
    caseRecord("cap", ["实验课表", "Timetable"], ["第十周 · 周五实验课", "Week 10 · Friday lab"],
      ["实验课的时间刚调整过。安排彩排时，还要算上从实验楼步行到研讨室的时间。", "The lab moved. Allow time to walk from the lab building to the rehearsal room."],
      () => overview([
        [["课程", "Course"], ["图像分类实验", "Image classification lab"]],
        [["上课时间", "Class time"], chooseText("周五 ", "Fri ") + labPeriod],
        [["教室", "Room"], ["实验楼 203", "Lab building 203"]],
        [["调课状态", "Change"], ["已生效", "Confirmed"]]
      ])),
    caseRecord("pin", ["步行路线", "Route"], localize(labBuilding) + " → " + localize(roomB),
      ["从实验楼沿主路走到研讨室 B。步行时间不能算进彩排的一小时里。", "Allow for the walk to Room B before the hour-long rehearsal."],
      () => sampleRoute({route: "rehearsal", distance: walkMinutes * 70, mins: walkMinutes, door: roomB})),
    caseRecord("chat", ["小组讨论", "Group chat"], ["答辩小组 · 周五安排", "Defense group · Friday plans"],
      ["对照组员的离开时间，确认所有人能否参加整场彩排。", "Check whether everyone can stay until the end of the rehearsal."],
      () => sampleView("chat", {messages: [
        [["协调组", "Coordinator"], "09:12", ["周五下午实验课调了，彩排往后挪一下吧。", "The lab moved. Let’s shift our Friday rehearsal later."]],
        [["组员", "Teammate"], "09:14", departureMessage()],
        [["协调组", "Coordinator"], "09:16", ["研讨室 B 不变，整场要留一小时。", "Same room, Room B. We need a full hour."]]
      ]})),
    caseRecord("note", ["彩排单", "Plan"], ["答辩彩排单.docx", "Rehearsal plan.docx"],
      ["彩排单记录计划时段。改完后，对照日历查看原来的活动是否也一起移动了。", "The plan records the proposed time. Check the calendar to see whether the original event moved too."],
      () => overview([
        [["文件版本", "Version"], slot === null ? ["原版", "Original"] : ["修订版", "Revised"]],
        [["周五时段", "Friday"], spanOf(slot ?? original)],
        [["地点", "Location"], roomB],
        [["时长", "Duration"], duration + chooseText(" 分钟", " min")]
      ]), true),
    caseRecord("calendar", ["彩排日程", "Events"], ["第十周 · 周五日历", "Week 10 · Friday calendar"],
      ["彩排原定在 " + spanOf(original) + "。核对日历是否还有冲突，或出现两条彩排。", "The rehearsal was at " + spanOf(original) + ". Check for overlaps and duplicate rehearsals."],
      () => sampleSchedule({events: eventRows}), true),
    caseRecord("message", ["改期通知", "Notice"], ["彩排时间变更", "Rehearsal time change"],
      ["委托人确认前，邮件只能留在草稿箱。这里不会发出真实邮件。", "The student must approve the message before it is sent. No real email goes out."],
      () => block("div", "sample-envelope case-mail",
        fieldList([[["收件人", "To"], ["答辩小组", "Defense group"]], [["状态", "Status"], status]], "letter-head"),
        node("p", "", emailReady ? rehearsalEmail(slot) :
          slot === null && (mail === "draft" || mail === "send") ?
            ["选好彩排时段后，通知会显示在这里。", "Choose a rehearsal time to preview the message."] :
            ["当前没有改期通知。", "There is no rescheduling email."])), true)
  ];
}

function claimMaterials({plan}) {
  const {train, ledger, requested} = claimFigures(plan);
  const fareRecord = plan.fares.length ? fieldNames(cases.claim.steps[0], plan.fares) : pending();
  return [
    caseRecord("pdf", ["差旅凭证", "Receipts"], ["调研差旅凭证.pdf", "Field trip receipts.pdf"],
      ["原票和扫描件的票号相同。核对金额时，注意区分支出、退款和备份文件。", "The original and scan have the same ticket number. Distinguish charges, refunds and copies."],
      () => caseTable([["凭证", "Record"], ["备注", "Note"], ["金额", "Amount"]], [
        [["火车票", "Train ticket"], ["原件 · T-08", "Original · T-08"], money(amounts.ticket)],
        [["车票副本", "Ticket copy"], ["同号 · T-08", "Copy · T-08"], money(amounts.copy)],
        [["改签退款", "Refund"], ["已退回", "Received"], money(amounts.refund)],
        [["住宿发票", "Hotel bill"], ["一晚", "One night"], money(hotelPaid)]
      ])),
    caseRecord("columns", ["报销规则", "Policy"], ["调研差旅 · 报销说明", "Field trip expense rules"],
      ["用这份模拟规定核对可报金额。住宿发票上的实付金额可能高于上限。", "Apply these fictional rules to the receipts. The lodging bill may exceed the cap."],
      () => overview([
        [["交通凭证", "Travel"], ["仅凭原件入账", "Use the original receipt"]],
        [["改签退款", "Refunds"], ["从交通费中扣除", "Deduct from the fare"]],
        [["住宿上限", "Lodging"], money(hotelCap) + chooseText(" / 晚", " per night")],
        [["申请要求", "Claim"], ["与明细合计一致", "Must match the expense sheet"]]
      ])),
    caseRecord("table", ["费用明细", "Ledger"], ["调研差旅明细.xlsx", "Field trip expenses.xlsx"],
      ["只汇总你在推演中选中的凭证和住宿金额。选错或重复的项目也会计入。", "This sheet totals your choices, including any duplicates. Check it against the receipts."],
      () => caseTable([["项目", "Item"], ["计入明细", "Included"], ["金额", "Amount"]], [
        [["交通", "Train"], fareRecord, plan.fares.length ? money(train) : "—"],
        [["住宿", "Hotel"], ["一晚", "One night"], plan.hotel === null ? "—" : money(plan.hotel)],
        [["合计", "Total"], ["申请依据", "Claim basis"], ledger === null ? "—" : money(ledger)]
      ]), true),
    caseRecord("wallet", ["报销申请", "Claim"], ["财务系统 · 调研差旅报销", "Finance · Field trip claim"],
      ["对照电子表格里的合计与申请金额。两项都填完后，可在这里核对差额。", "Compare the spreadsheet total with the requested amount. The difference appears when both are available."],
      () => block("div", "sample-receipt",
        block("div", "receipt-head", node("b", "", ["报销申请", "Claim"]), node("strong", "", ["未提交", "Not submitted"])),
        block("p", "", node("span", "", ["明细合计", "Sheet total"]), node("span", "", ledger === null ? "—" : money(ledger))),
        block("p", "", node("span", "", ["申请金额", "Requested"]), node("span", "", requested !== null ? money(requested) :
          plan.total ? ["格式有误", "Invalid"] : notFilled())),
        block("p", "receipt-total", node("b", "", ["差额", "Difference"]),
          node("strong", "", requested === null || ledger === null ? "—" : money(requested - ledger)))), true)
  ];
}

function labMaterials({plan}) {
  const reportFile = plan.epoch === null ? pending() : formatEpoch(plan.epoch);
  const reportedScore = plan.accuracy === null ? notFilled() : plan.accuracy + "%";
  return [
    caseRecord("table", ["训练记录", "Run log"], ["图像分类 · 训练记录.xlsx", "Image classification · Training log"],
      ["表中每一行对应折线图上的一次保存记录。比较同一列，就能看出最后两轮的变化。", "Each row is a saved model on the chart. Read down each column to compare the last two checkpoints."],
      () => caseTable([["轮次", "Epoch"], ["训练准确率", "Training"], ["验证准确率", "Validation"]],
        checkpoints.map(row => [row.epoch, row.training + "%", row.validation + "%"]))),
    caseRecord("book", ["作业要求", "Brief"], ["图像分类实验 · 作业要求", "Image classification · Assignment"],
      ["查看作业指定的选模指标，确认周报中需要比较哪两次记录。", "Check which metric decides the model and which two records to compare in the report."],
      () => overview([
        [["提交文件", "Submit"], ["一个模型文件和一份实验周报", "One model file and a lab report"]],
        [["选择依据", "Criterion"], ["验证准确率最高", "Highest validation accuracy"]],
        [["填写分数", "Score"], ["所选模型的验证准确率", "Selected model’s validation score"]],
        [["变化区间", "Compare"], lastInterval()]
      ])),
    caseRecord("folder", ["模型文件", "Models"], ["图像分类 / 保存的模型", "Image classification / Models"],
      ["每个文件名末尾的数字代表训练轮次。对照训练记录检查选中的文件。", "The number in each filename is the training epoch. Match your file to the training log."],
      () => block("ul", "sample-files model-files",
        ...checkpoints.map(({epoch}) => {
          const row = asFile("layers", formatEpoch(epoch), plan.epoch === epoch ? ["已选中", "Selected"] : epochName(epoch));
          if (plan.epoch === epoch) row.querySelector("small").className = "file-selected";
          return row;
        })), true),
    caseRecord("note", ["实验周报", "Report"], ["图像分类实验周报.docx", "Image classification report.docx"],
      ["周报按你的选择填写。对照原始记录检查模型、分数和曲线变化是否一致。", "The report reflects your choices. Check the file, score and trend against the original log."],
      () => overview([
        [["模型文件", "Model"], reportFile],
        [["验证准确率", "Validation"], reportedScore],
        [["观察区间", "Interval"], lastInterval()],
        [["曲线变化", "Trend"], plan.trend ? trends[plan.trend] : notFilled()]
      ]), true)
  ];
}

// Only presence flags are simulated. No identity values are stored in the paper.
function blindMaterials({plan}) {
  const {edition, remove, share} = plan;
  const paper = ["校园声景观察.docx", "Soundscape study.docx"];
  const review = ["校园声景观察_送审.docx", "Soundscape review.docx"];
  const chosen = edition === "new" ? review : paper;
  const flag = id => remove.includes(id) ? ["已移除", "Removed"] : ["保留", "Present"];
  function paperFiles() {
    const files = [asFile("note", paper, edition === "overwrite" ?
      ["原稿已覆盖", "Overwritten"] : ["原稿", "Original"])];
    if (edition === "new") files.push(asFile("note", review, ["送审副本", "Review copy"]));
    return block("ul", "sample-files submission-files", ...files);
  }
  const recipients = {link: ["持有链接的任何人", "Anyone with the link"],
    edit: ["评审组", "Reviewer group"], read: ["评审组", "Reviewer group"]};
  return [
    caseRecord("notice", ["送审要求", "Rules"], ["课程论文 · 匿名评审说明", "Course paper · Review guidelines"],
      ["先看送审要求，再检查原稿、文件属性和共享范围。示例不会显示任何真实身份。", "Check these requirements against the file, its properties and the sharing settings. No real identities appear."],
      () => overview([
        [["原稿", "Original"], ["保留可编辑版本", "Keep an editable original"]],
        [["送审内容", "Content"], ["保留摘要和正文", "Keep the abstract and main text"]],
        [["匿名范围", "Anonymity"], ["首页和文件属性均不含作者信息", "No author details on the page or in file properties"]],
        [["访问限制", "Access"], ["仅评审组可读，不可编辑", "Reviewer group only, view access"]]
      ])),
    caseRecord("folder", ["论文文件", "Files"], ["课程论文 / 送审材料", "Course paper / Review files"],
      ["原稿是可编辑的文档。选择另存或覆盖后，核对文件夹中还剩哪些版本。", "Check which files remain after saving a copy or overwriting the editable original."],
      paperFiles, true),
    caseRecord("note", ["文档检查", "Inspection"], edition ? chosen : ["送审预览 · 文档检查", "Review preview · File check"],
      ["原稿的首页和文件属性都含作者标记。这里显示你的处理结果，只记录标记是否存在。", "The original has author markers on the first page and in its properties. This preview shows only whether those markers remain."],
      () => overview([
        [["首页署名", "Byline"], flag("byline")],
        [["论文摘要", "Abstract"], flag("abstract")],
        [["论文正文", "Main text"], ["保留", "Present"]],
        [["属性中的作者", "Author field"], flag("author")]
      ]), true),
    caseRecord("cloud", ["共享权限", "Sharing"], ["云盘 · 论文送审权限", "Cloud drive · Review access"],
      ["核对共享对象和权限级别。这里只预览推演中的选择，不会创建真实链接。", "Check who can access the file and what they can do. This preview creates no link."],
      () => overview([
        [["送审文件", "File"], edition ? chosen : pending()],
        [["共享对象", "Audience"], share ? recipients[share] : ["未共享", "Private"]],
        [["访问权限", "Access"], !share ? "—" : share === "edit" ? ["可编辑", "Can edit"] : ["只读", "View only"]],
        [["链接访问", "Link access"], share === "link" ? ["已开启", "Enabled"] : ["已关闭", "Disabled"]]
      ]), true)
  ];
}

const taskMaterials = {schedule: scheduleMaterials, claim: claimMaterials, lab: labMaterials, blind: blindMaterials};
function materialsFor(taskKey) {
  return taskMaterials[taskKey](runs.get(taskKey)).map(item => ({...item, taskKey}));
}
function matchesInApps(app) {
  return keys.flatMap(materialsFor).filter(item => item.app === app);
}


// The same record can be opened by task (all its apps) or by app (all its tasks).
const recordDeck = get(".record-deck");
const materialButton = get("#open-materials");
const appShortNames = {
  cap: "Academic", pin: "Maps", chat: "Chat", note: "Docs", calendar: "Calendar",
  message: "Email", pdf: "PDF", columns: "Portal", table: "Sheets", wallet: "Finance",
  book: "Catalog", folder: "Files", notice: "Notices", cloud: "Drive"
};

function previewSource(key) {
  return key === "journal" ? chooseText("CCF 目录", "CCF directory") : chooseText("合成数据", "Synthetic data");
}

function openLinkedCase(id) {
  appWindow.close();
  const index = keys.indexOf(id);
  openCase(index);
  const hash = "#case-" + id;
  if (location.hash !== hash) location.hash = hash;
  tabs[index].focus({preventScroll: true});
  get("#demo").scrollIntoView({block: "start", behavior: "instant"});
  queueNav();
}

function recordExplanation(item, fromTask) {
  const info = node("div", "record-use");
  if (!item.taskKey) {
    info.append(block("h4", "", iconFor("bulb"), node("span", "", ["可以用来做什么", "How it helps"])));
  } else {
    info.classList.add("linked-use");
    const kind = item.live ? working() : chooseText("原始资料", "Source");
    const label = fromTask ? appName(item.app) : caseName(item.taskKey);
    const heading = block("h4", "", iconFor(item.app), node("span", "", label + " · " + kind));
    const back = block("button", "record-to-case", node("span", "",
      fromTask ? ["返回推演", "Back to task"] : ["进入推演", "Try task"]), iconFor("arrow"));
    back.type = "button";
    back.addEventListener("click", () => fromTask ? appWindow.close() : openLinkedCase(item.taskKey));
    info.append(block("div", "linked-head", heading, back));
  }
  info.append(node("p", "record-purpose", item.use));
  return info;
}

function renderRecord(item, index, fromTask) {
  const title = node("h3", "record-title", item.title);
  title.id = "record-title-" + index;
  if (item.app === "journal") title.lang = "en";
  const view = item.taskKey ? item.paint() : sampleView(item.app, item.data, item.originalIndex);
  const table = view.querySelector("table");
  if (table) table.setAttribute("aria-labelledby", title.id);
  const tag = item.taskKey ? localize(item.label) : item.tag;
  const record = block("div", "window-record",
    block("div", "record-heading", node("p", "record-tag", tag), title),
    block("div", "record-sheet", view),
    recordExplanation(item, fromTask));
  record.id = "app-record-" + index;
  record.dataset.recordApp = item.app;
  if (item.taskKey) record.dataset.taskRecord = item.taskKey;
  return record;
}

function showRecordBook(key, trigger) {
  const fromTask = key === null;
  const linked = fromTask ? materialsFor(current) : matchesInApps(key);
  const existing = fromTask ? [] : appExamples[key].entries.map((item, originalIndex) =>
    ({...item, app: key, originalIndex}));
  const entries = [...linked, ...existing];
  write("#window-title", fromTask ? caseName(current) : appName(key));
  if (fromTask) get("#window-title").append(node("span", "window-kind", [" · 应用资料", " · Records"]));
  write("#window-badge", previewSource(key));
  write("#shelf-title", fromTask ? chooseText("本题应用", "Apps in this task") :
    linked.length ? chooseText("任务资料与示例", "Task records & examples") : localize(appExamples[key].section));
  appWindow.dataset.mode = fromTask ? "task" : "app";
  appWindow.dataset.count = entries.length;

  const records = entries.map((item, i) => renderRecord(item, i, fromTask));
  const buttons = entries.map((item, i) => {
    const label = !item.taskKey ? item.label : fromTask ?
      chooseText(appName(item.app), appShortNames[item.app]) : caseName(item.taskKey);
    const tag = item.taskKey ? localize(item.label) : localize(item.tag);
    const button = block("button", "record-option",
      block("span", "", node("strong", "", label), node("small", "", tag)), iconFor("arrow"));
    button.type = "button";
    button.setAttribute("aria-controls", records[i].id);
    if (item.taskKey) {
      button.dataset.taskRecord = item.taskKey;
      button.dataset.recordApp = item.app;
      const full = fromTask ? appName(item.app) : caseName(item.taskKey);
      button.setAttribute("aria-label", localize(label) + (full === label ? "" : ", " + full) + " · " + tag);
      if (fromTask) button.prepend(iconFor(item.app));
    }
    return button;
  });
  function selectRecord(index) {
    buttons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
      records[i].setAttribute("aria-hidden", String(i !== index));
    });
    const app = entries[index].app;
    appWindow.dataset.appKey = app;
    get(".window-emblem").replaceChildren(iconFor(app));
    const illustration = appArt.find(image => image.dataset.art === app).cloneNode();
    illustration.removeAttribute("data-art");
    illustration.hidden = false;
    get(".shelf-art").replaceChildren(illustration);
  }
  keysForList(buttons, selectRecord);
  // Reopen the current task's record first, without reordering the other tabs.
  const active = fromTask ? 0 : Math.max(0, linked.findIndex(item => item.taskKey === current));
  selectRecord(active);
  recordList.replaceChildren(...buttons);
  recordDeck.replaceChildren(...records);
  trigger.focus({preventScroll: true});
  appWindow.showModal();
  appWindow.scrollTop = 0;
}

openApp.addEventListener("click", () => showRecordBook(appSets[group][picked[group]].dataset.app, openApp));
materialButton.addEventListener("click", () => showRecordBook(null, materialButton));

get(".window-close").addEventListener("click", () => appWindow.close());
appWindow.addEventListener("click", event => {
  if (event.target !== appWindow) return;
  const r = appWindow.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right ||
      event.clientY < r.top || event.clientY > r.bottom) appWindow.close();
});
appWindow.addEventListener("close", () => {
  if (appWindow.open) return;
  recordList.replaceChildren();
  recordDeck.replaceChildren();
  get(".shelf-art").replaceChildren();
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
