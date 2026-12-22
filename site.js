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
  write("#atlas .instruction", workspace.tip(focused.dataset.app));
  const source = previewSource(focused.dataset.app);
  const count = matchesInApps(focused.dataset.app).length;
  get(".app-links").hidden = !count;
  write(".app-links span", chooseText("关联 " + count + " 道推演", count + (count === 1 ? " task" : " tasks")));
  write(".launch-note", source + chooseText(" · 本页模拟", " · Simulation"));
  openApp.setAttribute("aria-label", chooseText(
    "打开应用，" + title + "，" + source + "，本页模拟",
    "Open app, " + title + ", " + source + ", simulation"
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

function sampleSlide({headline, copy, visual}, index, dataRows) {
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
    const clips = dataRows || appExamples.table.entries[0].data.rows;
    places.forEach((place, i) => {
      const stop = node("div", "slide-stop");
      if (visual === "chart") {
        const bar = node("i");
        bar.style.width = (clips[i][2] / Math.max(1,...clips.map(row => row[2]))) * 100 + "%";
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

function handbookPage(data) {
  return block("div", "sample-page page-pdf", node("p", "page-id", data.kicker),
    node("h4", "", data.heading), node("p", "", data.body), node("p", "page-note", data.callout));
}

function chatTranscript({messages}) {
  const chat = node("ol", "sample-chat");
  for (const [role, time, body] of messages) {
    chat.append(block("li", "", block("p", "chat-from", node("b", "", role), node("span", "", time)),
      node("p", "chat-bubble", body)));
  }
  return chat;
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
      () => chatTranscript({messages: [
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

/* workspace:start */
// A local simulation. Store edits by stable record ID, never by translated text.
// Source records, task choices, and drafts have separate lifetimes.
const workspace = (() => {
"use strict";
const t = chooseText, L = localize, n = node;
const div = (classes, ...children) => block("div", classes, ...children.filter(Boolean));
const span = (text, cls = "") => n("span", cls, text);
const strong = text => n("strong", "", text);
const para = (text, cls = "") => n("p", cls, text);
const hint = text => para(text, "studio-hint");
const row = (...items) => div("studio-row", ...items);
const stack = (...items) => div("studio-stack", ...items);
const panel = (...items) => div("studio-panel", ...items);
const label = text => n("h4", "studio-label", text);
const note = text => span(text, "studio-muted");
const chip = (text, cls = "") => span(text, "studio-chip " + cls);
const space = () => div("studio-space");
const list = (...items) => div("studio-lines", ...items);
const pad = num => String(num).padStart(2, "0");
const source = (key, index) => appExamples[key].entries[index];
const allApps = Object.keys(appExamples);
const pop = get("#studio-pop"), content = get(".pop-content"), actions = get(".pop-actions");
const search = get("#record-search"), onlySaved = get("#only-saved");
const shelf = get(".studio-shelf"), foot = get(".studio-foot");
const mobile = matchMedia("(max-width: 760px)");
const memory = new Map(), starred = new Set(), lastOpened = new Map();
const work = (key, id = 0) => {
  const uid = key + ":" + id;
  if (!memory.has(uid)) memory.set(uid, {});
  return memory.get(uid);
};
const theme = {
  folder: "gold", note: "blue", table: "jade", slides: "coral", pdf: "coral", cloud: "blue",
  message: "blue", chat: "jade", calendar: "coral", pin: "jade", columns: "gold", app: "blue",
  bell: "coral", notice: "gold", book: "blue", cap: "jade", atom: "jade", journal: "blue",
  bulb: "gold", tray: "jade", home: "gold", health: "blue", wallet: "jade", case: "coral"
};
const paths = {
  undo: "M10 5 3 11l7 6M4 11h10q7 0 7 7v1",
  redo: "M14 5l7 6-7 6m6-6H10q-7 0-7 7v1",
  apps: "M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
  left: "m14 5-7 7 7 7", right: "m10 5 7 7-7 7",
  prev: "M20 12H4m7-7-7 7 7 7", up: "M5 14l7-7 7 7", down: "m5 10 7 7 7-7",
  expand: "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",
  shrink: "M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",
  close: "M5 5l14 14M19 5 5 19", search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Zm-2 5 5 5",
  star: "m12 2 3 6.5 7 1-5 5 1.25 7L12 18l-6.25 3.5 1.25-7-5-5 7-1Z",
  add: "M5 12h14M12 5v14", minus: "M5 12h14", list: "M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12",
  edit: "m4 16-1 5 5-1L21 7l-4-4Zm10-10 4 4M13 21h8",
  send: "M2 4l20 8-20 8 3-8ZM5 12h11", reply: "M10 5 3 12l7 7v-4c6 0 8 1 11 5-1-9-5-11-11-11Z",
  link: "M9 14l6-6m-7-2 2-2a6 6 0 0 1 9 8l-2 2m-2 3-2 2a6 6 0 0 1-9-8l2-2",
  external: "M14 4h6v6M20 4 9 15m1-10H4v15h15v-6",
  eye: "M2 12q10-16 20 0-10 16-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  time: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 6v6l4 2",
  bold: "M6 3h7a4.5 4.5 0 0 1 0 9H6Zm0 9h8a4.5 4.5 0 0 1 0 9H6Z",
  align: "M4 5h16M7 10h10M4 15h16M8 20h8",
  play: "M6 4v16l14-8Z", stop: "M5 5h14v14H5Z", pause: "M8 5v14M16 5v14",
  trash: "M4 6h16m-11 0V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  save: "M4 3h13l4 4v14H4ZM8 3v6h8V3M8 20v-7h9v7",
  filter: "M3 4h18l-7 8v6l-4 2v-8Z", clip: "m8 13 7-7a3 3 0 0 1 4 4L9 20a5 5 0 0 1-7-7L13 2",
  tick: "M4 12l5 5L20 6", more: "M4 12h1m6 0h1m6 0h1",
  person: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a8 6 0 0 1 16 0v2Z"
};
function glyph(key) {
  if (!Object.hasOwn(paths, key)) return iconFor(key);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  path.setAttribute("d", paths[key]);
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "icon");
  svg.append(path);
  return svg;
}
function nameControl(el, text) {
  el.setAttribute("aria-label", L(text));
  el.title = L(text);
  return el;
}
function iconControl(el, icon, text) {
  el.replaceChildren(glyph(icon));
  return nameControl(el, text);
}
function button(text, handler, icon = "", cls = "") {
  const el = n("button", "studio-btn " + cls);
  el.type = "button";
  if (icon) el.append(glyph(icon));
  if (text) el.append(span(text));
  el.addEventListener("click", handler);
  return el;
}
function tool(icon, text, handler, cls = "") {
  return nameControl(button(null, handler, icon, "studio-icon " + cls), text);
}
function primary(text, fn, icon = "") { return button(text, fn, icon, "solid"); }
function pressed(el, value) {
  el.setAttribute("aria-pressed", String(!!value));
  return el;
}
function fieldBox(caption, el) { return block("label", "studio-field", span(caption), el); }
function input(text, value = "", multiline = false, limit = 120) {
  const el = n(multiline ? "textarea" : "input", "studio-input");
  if (!multiline) el.type = "text";
  el.autocomplete = "off";
  el.spellcheck = false;
  el.maxLength = limit;
  el.value = value;
  nameControl(el, text);
  return el;
}
function select(text, options, value, fn) {
  const el = n("select", "studio-input");
  for (const [key, title] of options) {
    const option = n("option", "", title);
    option.value = String(key);
    el.append(option);
  }
  if (value !== undefined) el.value = String(value);
  if (fn) el.addEventListener("change", () => fn(el.value));
  return nameControl(el, text);
}
function segment(options, value, fn) {
  const bar = div("studio-segments");
  for (const [key, text, icon] of options) bar.append(pressed(button(text, () => fn(key), icon), value === key));
  return bar;
}
function toggleLine(text, checked, fn, caption) {
  const input = n("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => fn(input.checked));
  return block("label", "studio-tick", input, span(text), caption ? note(caption) : span(""));
}
function summaryLine(title, value, icon) {
  return div("summary-line", icon && glyph(icon), note(title), strong(value));
}
function localOnly() { return t("仅在本页模拟，刷新后清空。", "Simulation only. Reload to clear changes."); }
const action = (app, id, text) => button(text || appName(app), () => {
  if(app==="calendar"&&typeof id==="number")work("calendar","prefs").view="day";
  jump(app,id);
},app,"jump");
let route, entries, active, favoriteOnly = false;
const back = [], forward = [];
let toastTimer, stopMedia, popKeys;
function say(message) {
  const box = get(".studio-toast");
  clearTimeout(toastTimer);
  box.textContent = L(message);
  box.hidden = false;
  toastTimer = setTimeout(() => { box.hidden = true; }, 2200);
}
function stopSound() {
  if (stopMedia) stopMedia();
  stopMedia = null;
}
function closePop() {
  if (pop.open) pop.close();
  stopSound();
  popKeys = null;
}
function popup(title, body, buttons = [], cls = "") {
  popKeys = null;
  pop.className = cls;
  pop.dataset.tone = appWindow.open&&active?theme[active.app]:"gold";
  write("#pop-title", L(title));
  iconControl(get(".pop-close"), "close", ["关闭", "Close"]);
  content.replaceChildren(body);
  actions.replaceChildren(...buttons);
  actions.hidden = !buttons.length;
  content.scrollTop = 0;
  if (!pop.open) pop.showModal();
}
function ask(title, message, text, handler) {
  popup(title, para(message), [
    button(["取消", "Cancel"], closePop), primary(text, () => { closePop(); handler(); }, "tick")
  ]);
}
function meter(value, max, text) {
  const fill = n("i");
  fill.style.width = (max > 0 ? Math.min(100, 100 * value / max) : 0) + "%";
  return div("studio-meter", row(strong(text), space(), span(value + " / " + max)), div("meter-rail", fill));
}
function starId(item) { return item.app + ":" + (item.taskKey || item.originalIndex); }
function nameOf(item) {
  if (route.task) return t(appName(item.app), appShortNames[item.app]);
  if (item.taskKey) return caseName(item.taskKey);
  return L(item.label);
}
function renamedFile(item){
  if(item.taskKey||item.originalIndex>0&&item.app!=="slides"&&item.app!=="pdf")return;
  switch(item.app){
    case "note":return work("folder",0).names?.[0];
    case "table":return work("folder",0).names?.[1];
    case "slides":return work("folder",0).names?.[2];
    case "pdf":return work("folder",2).names?.[0];
  }
}
function displayTitle(item){
  if(item.app==="cap"&&item.originalIndex===0&&work("cap",0).week===9)return t("下周上课安排","Next week’s classes");
  if(item.app!=="table"&&renamedFile(item))return renamedFile(item);
  return L(item.title);
}
function liveTag(item){
  if(item.taskKey)return L(item.label);
  const {app,originalIndex:i}=item,state=work(app,i),tag=L(item.tag);
  if(app==="table"&&renamedFile(item))return renamedFile(item);
  if(app==="calendar"&&state.events)return t(state.events.length+" 项日程",state.events.length+" events");
  if(app==="chat"){
    const count=item.data.messages.length+(state.mine?.length||0);
    return (state.draft||state.draftFile?t("草稿 · ","Draft · "):"")+tag.split(" · ")[0]+" · "+t(count+" 条消息",count+" messages");
  }
  if(app==="case"&&state.cancelled)return i===0?t("已取消预约","Booking canceled"):t("已退出候补","Off waitlist");
  if(app==="cap"&&i===0&&state.week===9)return t("第九周 · 3 门课","Week 9 · 3 courses");
  if(app==="home"&&state.confirmed)return t("入住时段已确认","Arrival time saved");
  if(app==="columns"&&state.request)return t("已提交 · 待处理","Submitted · Pending");
  if(app==="cloud"&&state.restores?.length)return state.restores[0][0]+" · "+tag;
  if(app==="message"&&(state.draft||state.draftFile))return t("草稿 · ","Draft · ")+tag;
  if(app==="message"&&state.outbox?.length)return t("已回复 · ","Replied · ")+tag;
  if(app==="bulb"&&state.follow)return t("已关注 · ","Following · ")+tag;
  if(app==="bell"&&state.read)return t("已读 · ","Read · ")+tag;
  if(app==="tray"||app==="health"){
    if(state.filed)return t("已办理 · 模拟回执","Filed · Demo slip");
    if(state.checked&&!(app==="health"&&i===1)){
      const n=state.checked.filter(Boolean).length;
      return t("已核对 "+n+" / "+state.checked.length,n+" / "+state.checked.length+" checked");
    }
  }
  return tag;
}
function refreshTag(){
  const tag=liveTag(active),heading=recordDeck.querySelector(".record-tag");
  if(heading)heading.textContent=tag;
  renderList();
}
function records(view) {
  if (view.task) return materialsFor(view.task);
  const examples = appExamples[view.app].entries.map((item, originalIndex) =>
    ({...item, app: view.app, originalIndex}));
  return [...examples, ...matchesInApps(view.app)];
}
function idOf(item) { return route.task ? item.app : item.taskKey || item.originalIndex; }
function jump(app, id = 0) {
  closePop();
  if (route && !route.task && route.app === app && route.id === id) return;
  back.push({...route});
  if (back.length > 30) back.shift();
  forward.length = 0;
  visit({app, id});
}
function moveHistory(from, to) {
  if (!from.length) return;
  to.push({...route});
  visit(from.pop());
}
function visit(target) {
  route = target;
  favoriteOnly = false;
  search.value = "";
  appWindow.classList.remove("search-open");
  paint(false);
}
function selectEntry(id) {
  if (route.id === id) return;
  route.id = id;
  forward.length = 0;
  appWindow.classList.remove("search-open");
  paint(false);
}
function openStudio(target, trigger) {
  back.length = 0;
  forward.length = 0;
  trigger.focus({preventScroll: true});
  visit(target);
  appWindow.showModal();
  revealEntry();
}
function update(message, keep = true) {
  paint(keep);
  if (message) say(message);
}
function revealEntry() {
  const selected = recordList.querySelector('[aria-pressed=true]');
  if (!selected || !appWindow.open) return;
  if (mobile.matches && !appWindow.classList.contains("search-open")) {
    recordList.scrollLeft = selected.offsetLeft - (recordList.clientWidth - selected.offsetWidth) / 2;
  } else {
    const box = selected.getBoundingClientRect(), clip = recordList.getBoundingClientRect();
    if (box.top < clip.top) recordList.scrollTop += box.top - clip.top;
    if (box.bottom > clip.bottom) recordList.scrollTop += box.bottom - clip.bottom;
  }
}
function showSearch(show) {
  appWindow.classList.toggle("search-open", show);
  get("#find-record").setAttribute("aria-expanded",String(show));
  if (show) search.focus();
  else { search.value = ""; favoriteOnly = false; renderList(); revealEntry(); }
}
function renderList() {
  const query = search.value.normalize("NFKC").trim().toLowerCase();
  const oldScroll = recordList.scrollTop;
  const items = entries.filter(item => {
    if (favoriteOnly && !starred.has(starId(item))) return false;
    if (!query) return true;
    const indexed=searchRecord(item).text;
    return searchKey(query).split(" ").every(word=>indexed.includes(word));
  });
  pressed(onlySaved, favoriteOnly);
  recordList.replaceChildren();
  let inTasks = false;
  const buttons = [];
  for (const item of items) {
    if (item.taskKey && !route.task && !inTasks) {
      recordList.append(n("p", "shelf-divider", ["任务推演", "Tasks"]));
      inTasks = true;
    }
    const id = idOf(item), chosen = id === route.id;
    const label = nameOf(item), tag = liveTag(item);
    const isStar = starred.has(starId(item));
    const control = pressed(button(null, () => {
      if (mobile.matches) { search.value = ""; favoriteOnly = false; }
      if(item.app==="calendar"&&!item.taskKey&&work("calendar","prefs").view!=="day"){
        work("calendar","prefs").view="day";
        if(chosen){showSearch(false);paint(false);return;}
      }
      if (chosen) { showSearch(false); return; }
      selectEntry(id);
      const selected = recordList.querySelector('[aria-pressed=true]');
      selected?.focus({preventScroll: true});
    }, "", "record-option"), chosen);
    control.dataset.recordApp = item.app;
    control.dataset.entry = String(id);
    if (item.taskKey) control.dataset.taskRecord = item.taskKey;
    control.setAttribute("aria-controls", "studio-record");
    const mark = div("entry-icon", item.taskKey ? glyph(item.app) : entryIcon(item));
    const title = strong(label);
    if (isStar) title.append(glyph("star"));
    control.append(mark, div("entry-caption", title, n("small", "", tag)));
    if (item.app === "message" && !item.taskKey && !work("message", id).read) control.append(span("", "unread-dot"));
    nameControl(control, label + " · " + tag);
    control.addEventListener("keydown", event => {
      const i = buttons.indexOf(control);
      const next = {ArrowDown:i+1, ArrowRight:i+1, ArrowUp:i-1, ArrowLeft:i-1, End:buttons.length-1, Home:0}[event.key];
      if (next === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      buttons[(next+buttons.length)%buttons.length].click();
    });
    recordList.append(control);
    buttons.push(control);
  }
  if (!buttons.length) recordList.append(div("studio-empty",
    glyph(favoriteOnly ? "star" : "search"), para(favoriteOnly ? ["没有匹配的收藏", "No matching stars"] : ["没有匹配的记录", "No matching records"]),
    button(["显示全部", "Show all"], () => { showSearch(false); })));
  recordList.scrollTop = oldScroll;
}
function entryIcon(item) {
  const {app, originalIndex:i, data} = item;
  if (app === "calendar") return span(t(["四","五","六"][i],["Th","Fr","Sa"][i]), "day-index");
  if (app === "journal") return span(data.tier, "journal-idx");
  if (app === "pdf" || app === "slides") return span(pad(i + 1));
  if (app === "chat" || app === "message") return span(L(app === "chat" ? item.label : data.from).slice(0,1));
  if (app === "cloud") return glyph(["pdf", "picture", "audio"][i]);
  if (app === "cap") return glyph(["calendar", "book", "chart"][i]);
  return glyph(app);
}
function resetApp() {
  const app = active.app;
  ask(t("还原", "Reset ") + appName(app), [
    "清除本应用的临时编辑、草稿、收藏和关联提醒。保留推演中的选择。", "Clear this app’s edits, drafts, stars and linked reminders. Your task choices will stay intact."
  ], ["确认还原", "Reset app"], () => {
    pruneRecent(app);
    if(app==="pin")for(const {event} of routeEvents())delete event.buffer;
    const calendar=reminders();
    for(const [key,reminder] of Object.entries(calendar))if(reminder.app===app)delete calendar[key];
    for (const key of memory.keys()) if (key.startsWith(app + ":")) memory.delete(key);
    for (const key of starred) if (key.startsWith(app + ":")) starred.delete(key);
    visit({app, id:0});
    say(["已恢复初始示例", "Original examples restored"]);
  });
}

// Files and creation. All saved copies belong to this page only.
function explorer(item, state, i) {
  const prefs = work("folder","view");
  const files = item.data.files.map(([kind,name,size], j) => ({
    kind, name: state.names?.[j] || L(name), size, j
  }));
  if (prefs.order === "size") files.sort((a,b) => parseFloat(b.size) * (b.size.includes("MB") ? 1024 : 1) - parseFloat(a.size) * (a.size.includes("MB") ? 1024 : 1));
  if (prefs.order === "name") files.sort((a,b) => a.name.localeCompare(b.name));
  const focus = {...(files.find(f => f.j === state.selected) || files[0])};
  const kinds = {note:["文档","Document"],table:["电子表格","Sheet"],slides:["演示文稿","Slides"],pdf:["PDF","PDF"],picture:["图片","Image"],audio:["音频","Audio"]};
  function open(f) {
    if (["note","slides","pdf","table"].includes(f.kind)) return jump(f.kind,0);
    if (f.kind === "audio") return audioPopup(f.name, i === 1 ? f.j : 3);
    return pointMap(f.name);
  }
  function rename() {
    const split = focus.name.lastIndexOf("."), type = focus.name.slice(split);
    const name = input(["文件名", "File name"],focus.name.slice(0,split),false,45);
    const error = para("", "studio-error");
    function apply() {
      const proposed = name.value.trim().replace(/[. ]+$/g,"");
      if (!proposed || /[\\/:*?"<>|]/.test(proposed) || files.some(f => f.j !== focus.j && f.name.toLowerCase() === (proposed+type).toLowerCase())) {
        error.textContent = t("请使用有效且不重复的文件名。","Enter a valid, unique file name.");
        name.focus(); return;
      }
      (state.names ||= {})[focus.j] = proposed + type;
      state.searchText = Object.values(state.names).join(" ");
      closePop(); update(["本地副本已重命名","Local copy renamed"]);
    }
    name.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) apply(); });
    popup(["重命名","Rename"], stack(fieldBox(["文件名","File name"],name), note(t("文件类型保持为 ", "File extension stays ")+type),error),
      [button(["取消","Cancel"],closePop),primary(["保存","Save"],apply,"tick")]);
    name.select();
  }
  const bar = row(button(["打开","Open"],()=>open(focus),"external"), button(["重命名","Rename"],rename,"edit"), space(),
    select(["排序","Sort"],[["default",["默认顺序","Original"]],["name",["名称","Name"]],["size",["大小","Size"]]],prefs.order || "default", v => { prefs.order=v; update(); }),
    pressed(tool("apps",["网格视图","Grid view"],()=>{prefs.grid=true;update();}),!!prefs.grid),
    pressed(tool("list",["列表视图","List view"],()=>{prefs.grid=false;update();}),!prefs.grid));
  bar.classList.add("files-toolbar");
  const area=div("file-browser"+(prefs.grid?" as-grid":""));
  if (!prefs.grid) area.append(div("file-columns", span(["名称","Name"]),span(["类型","Type"]),span(["大小","Size"])));
  files.forEach(f=>{
    const openItem = pressed(button(null, () => {
      if (state.selected === f.j) { open(f); return; }
      state.selected = f.j;
      for (const child of area.querySelectorAll("button")) pressed(child, child === openItem);
      Object.assign(focus,f);
      updateFile();
    }, "", "file-item"), focus.j === f.j);
    openItem.dataset.kind=f.kind;
    openItem.append(div("file-emblem",glyph(f.kind)), strong(f.name), note(kinds[f.kind]),note(f.size));
    openItem.addEventListener("dblclick",()=>{if(openItem.isConnected)open(f);});
    area.append(openItem);
  });
  const aside = div("file-inspect");
  function updateFile(){
    const recent = [ ["周四 11:40","Thu 11:40"],["周三 16:20","Wed 16:20"],["周四 11:52","Thu 11:52"] ][i];
    aside.replaceChildren(div("inspect-type",glyph(focus.kind)),div("inspect-title",strong(focus.name),note(L(kinds[focus.kind])+" · "+focus.size+" · "+L(recent))),
      button(["发到…","Send to…"],()=>shareProjectFile(i,focus.j),"clip","file-share"),
      primary(["打开文件","Open file"],()=>open(focus),"right"));
    if(i===2)aside.append(action("cloud",focus.j,["查看云端版本","Cloud versions"]));
  }
  updateFile();
  return stack(bar,area,aside,row(button(["办理材料夹","Service files"],()=>showLauncher("papers"),"folder","open-papers"),space(),
    hint(["双击或打开文件查看内容，也可发到聊天或邮件草稿。","Open a file to view it, or send a copy to a chat or mail draft."])));
}
function listeningPoints(rows) {
  const map = div("listening-map");
  const places=[["湖畔","Lake"],["前庭","Courtyard"],["北门","North Gate"]];
  const info=div("summary-line");
  const spots=places.map((place,i)=>button(place,()=>show(i),"pin","spot spot-"+i));
  function show(i) {
    spots.forEach((b,j)=>pressed(b,i===j));
    const data=rows[i];
    info.replaceChildren(strong(places[i]),span(t("采集 "+data[1]+" 段","Clips "+data[1])),span(t("可用 "+data[2]+" 段","Usable "+data[2])));
  }
  map.append(...spots);show(0);
  return stack(map,info);
}
function pointMap(title){
  popup(title,listeningPoints(sheetRows(0)),[action("table",0,["采集统计","Open counts"])]);
}
// Generate a short, voice-free audition on demand. No files or microphones.
function audioPopup(name,index) {
  const bars = div("audio-bars");
  const el = span("0:00 / 0:06","audio-timer");
  let timer, ctx;
  for (let k=0;k<70;k++) {
    const bar=n("i");
    bar.style.height = 10 + 81*Math.abs(Math.sin(k*1.41+index)*Math.cos(k*.18+index))+"%";
    bars.append(bar);
  }
  const play = primary(["试听","Play"], start,"play");
  function stop() {
    clearInterval(timer);
    if(ctx){ ctx.close().catch(()=>{}); ctx=null; }
    play.replaceChildren(glyph("play"),span(["重新试听","Replay"]));
    stopMedia=null;
  }
  function start() {
    if(ctx){stop();return;}
    if(!window.AudioContext) { el.textContent=t("当前浏览器不支持试听","Playback unavailable");return; }
    ctx=new AudioContext();
    stopMedia=stop;
    const master=ctx.createGain(); master.gain.value=.055; master.connect(ctx.destination);
    const frames=6*ctx.sampleRate;
    const buffer=ctx.createBuffer(1,frames,ctx.sampleRate), wave=buffer.getChannelData(0);
    let low=0;
    for(let i=0;i<frames;i++){
      const time=i/ctx.sampleRate, scene=index===3?Math.floor(time/2):index;
      const u=time%2, gate=Math.min(1,u*10,(2-u)*10);
      low=.957*low+.043*(Math.random()*2-1);
      let value=low*(1.3+.7*Math.sin(4*time));
      if(scene===0) value+=Math.sin(2*Math.PI*(1340*u+400*u*u))*.21*Math.pow(Math.max(0,Math.sin(12*u)),12);
      if(scene===1) value+=Math.sin(2*Math.PI*180*u)*.36*Math.exp(-30*(u%.48));
      if(scene===2) value+=Math.sin(2*Math.PI*(124*u-12*u*u))*.45*Math.sin(u*Math.PI/2);
      wave[i]=gate*value;
    }
    const audio=ctx.createBufferSource(); audio.buffer=buffer; audio.connect(master);audio.start();
    play.replaceChildren(glyph("stop"),span(["停止","Stop"]));
    timer=setInterval(()=>{
      const sec=Math.min(6,ctx.currentTime);
      el.textContent="0:0"+Math.floor(sec)+" / 0:06";
      [...bars.children].forEach((b,i)=>b.classList.toggle("played",i<sec/6*70));
      if(sec>=6)stop();
    },55);
  }
  popup(name,stack(bars,el,hint(["6 秒合成试听，不包含真实录音。","Six seconds of synthesized audio. No recorded voices."])),[play]);
}
function fitText(area){
  if(!area.isConnected)return;
  area.style.height="auto";area.style.height=(area.scrollHeight+4)+"px";
}
let lastWidth;
const editorSize=new ResizeObserver(([entry])=>{
  const width=entry.contentRect.width;
  if(width!==lastWidth)recordDeck.querySelectorAll(".edit-paper textarea").forEach(fitText);
  lastWidth=width;
});
editorSize.observe(recordDeck);
function documentEditor(item,state,i) {
  const data=item.data;
  const doc = (state[language] ||= {heading:L(data.heading), body:L(data.body), callout:L(data.callout)});
  const sheet=div("edit-paper"), stats=span(""), status=span(["本页自动保存","Autosaved on page"]);
  const font = select(["字号","Font size"],[[15,["小号","Small"]],[17,["正文","Normal"]],[20,["大号","Large"]]],state.font||17,v=>{state.font=+v;style();});
  function style(){
    sheet.style.setProperty("--doc-font",(state.font||17)+"px");
    sheet.classList.toggle("is-bold",!!state.bold);
    sheet.classList.toggle("is-centered",!!state.center);
    requestAnimationFrame(()=>sheet.querySelectorAll("textarea").forEach(fitText));
  }
  function format(key,icon,text) {
    const el=pressed(tool(icon,text,()=>{state[key]=!state[key];pressed(el,state[key]);style();}),state[key]);
    return el;
  }
  const original=button(["还原文稿","Revert"],()=>ask(["还原文稿","Revert document"],["将还原这份文稿的内容和排版。","Revert the text and formatting for this document?"],["还原","Revert"],()=>{
    delete state[language];delete state.bold;delete state.center;delete state.font;delete state.searchText;update();
  }),"reset");
  const bar=row(font,format("bold","bold",["加粗正文","Bold text"]),format("center","align",["居中","Center"]),space(),original);
  function counts(){
    const length=[...Object.values(doc).join("").replace(/\s/g,"")].length;
    stats.textContent=length+t(" 字符"," characters");
    state.searchText=Object.values(doc).join(" ");
  }
  sheet.append(para(data.kicker,"paper-kicker"));
  for(const [key,text] of [["heading",["标题","Heading"]],["body",["正文","Body"]],["callout",["备注","Note"]]]) {
    const area=input(text,doc[key],true,key==="heading"?100:1800);
    area.className="editable-"+key;
    area.placeholder=L(text);
    area.rows=1;
    const fit=()=>fitText(area);
    area.addEventListener("input",()=>{doc[key]=area.value;counts();status.textContent=t("已保存到本页","Saved on this page");fit();});
    area.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();say(["已保存到本页","Saved on this page"]);}});
    sheet.append(area);
    requestAnimationFrame(fit);
  }
  counts();style();
  return stack(bar,div("paper-desk",sheet),row(div("doc-status",glyph("tick"),status),space(),note("1 / 1"),stats));
}
function sheetRows(index) {
  const original=source("table",index).data.rows;
  const edits=work("table",index).edits;
  return original.map((r,j)=>[r[0],edits?.[j+"1"] ?? r[1],edits?.[j+"2"] ?? r[2]]);
}
function workbook(item,state,i) {
  const head=item.data.head;
  const metric=[["可用率","Yield"],["缺口","Shortfall"],["结余","Balance"]][i];
  const suffix = i===2 ? t(" 元"," CNY") : "";
  const compute=(a,b)=> i===0 ? a ? (b*100/a).toFixed(1)+"%" : "—" : i===1 ? Math.max(0,a-b) : a-b;
  const numbers=sheetRows(i);
  const caps=[["段"," clips"],["件"," items"],["元"," CNY"]];
  const tabs=segment([["grid",["表格","Sheet"],"table"],["plot",["图表","Chart"],"chart"]],state.view||"grid",v=>{state.view=v;update();});
  const history=sheetHistory(state);
  const bar=row(tabs,space(),history.tools);
  bar.classList.add("sheet-bar");
  bar.addEventListener("keydown",history.keyboard);
  if(state.view==="plot"){
    const max=Math.max(...numbers.flatMap(r=>r.slice(1)),1);
    const plot=panel(row(label(item.title),space(),note(caps[i])),row(chip(head[1]),chip(head[2],"warm")));
    for(const [title,...pair] of numbers) {
      const line=div("chart-pair",strong(title));
      pair.forEach((v,j)=>{
        const stick=n("i");stick.style.width=v/max*100+"%";
        line.append(div("plot-value",div("plot-scale plot-"+j,stick),strong(v+suffix)));
      });
      plot.append(line);
    }
    return stack(bar,plot,i===0?action("slides",1,["查看成果幻灯片","View results slide"]):hint(["图表随表格数值更新。","The chart follows your working sheet."]));
  }
  const grid=n("table","editor-grid"), body=grid.createTBody();
  const values=[],out=[];
  const addr=span("B2","formula-ref"), formula=span("","formula-text");
  function inspect(ref,expr) {addr.textContent=ref;formula.textContent=expr;}
  const error=para("","studio-error");error.setAttribute("role","status");
  const seq=body.insertRow();
  for(const l of ["#","A","B","C","D"])seq.append(n("th","",l));
  const names=body.insertRow();for(const text of ["1",...head,metric])names.append(n("th","",text));
  for(const [r,record] of numbers.entries()){
    const line=body.insertRow();
    line.append(n("th","",r+2),n("th","",record[0]));
    const lineValues=[];
    for(const c of [1,2]){
      const ref=" ABC"[c+1]+(r+2);
      const el=input(ref+" · "+L(record[0])+" · "+L(head[c]),record[c],false,6);
      el.inputMode="numeric";
      el.dataset.cell=ref;el.className="sheet-input";
      bindSheetCell(el,ref,r,c,{state,i,history,values,numbers,inspect,error,calculate});
      line.insertCell().append(el);
      lineValues.push(el);
    }
    values.push(lineValues);
    const at=r+2,expr=i===0?"=C"+at+"/B"+at:i===1?"=MAX(0, B"+at+"-C"+at+")":"=B"+at+"-C"+at;
    const calc=button("—",()=>inspect("D"+at,expr),"","formula-cell");
    line.insertCell().append(calc);out.push(calc);
  }
  const totals=grid.createTFoot().insertRow();
  totals.append(n("th","","5"),n("th","",["合计","Total"]));
  const sums=["B","C","D"].map(col=>{
    const expr=col==="D"&&i===0?"=C5/B5":"=SUM("+col+"2:"+col+"4)";
    const cell=button("—",()=>inspect(col+"5",expr),"","formula-cell");
    totals.insertCell().append(cell);return cell;
  });
  const review=div("sheet-review");
  function calculate(){
    history.refresh();
    const differences=i===2?billMismatches():[];
    for(const [r,inputs] of values.entries()){
      inputs.forEach((cell,c)=>{
        cell.classList.toggle("modified",cell.value!==""&&numbers[r][c+1]!==item.data.rows[r][c+1]);
        cell.classList.toggle("mismatch",c===1&&differences.some(row=>row.j===r));
      });
    }
    review.hidden=!differences.length;
    if(differences.length&&review.dataset.count!==String(differences.length)){
      review.dataset.count=String(differences.length);
      review.replaceChildren(glyph("wallet"),strong(t(differences.length+" 笔实付与账单不符",differences.length+(differences.length===1?" amount differs":" amounts differ")+" from bill")),space(),billButton());
    }
    error.textContent=i===0&&numbers.some(r=>r[2]>r[1])?t("可用数超过采集数，请检查当前副本。","Usable clips exceed the total. Check this copy."):"";
    const a=numbers.reduce((s,r)=>s+r[1],0),b=numbers.reduce((s,r)=>s+r[2],0);
    numbers.forEach((r,j)=>out[j].textContent=compute(r[1],r[2]));
    [a,b,i===1?numbers.reduce((s,r)=>s+compute(r[1],r[2]),0):compute(a,b)].forEach((v,j)=>sums[j].textContent=v);
  }
  grid.addEventListener("keydown",history.keyboard);
  calculate();inspect("B2",values[0][0].value);
  return stack(bar, div("spreadsheet",div("formula-box",addr,n("i","","fx"),formula),grid),error,review,
    row(hint(["B、C 列可编辑或整块粘贴。点计算结果查看公式。","Edit or paste into B and C. Select a result to see its formula."]),space(),
      i===0?action("slides",1,["成果幻灯片","Results slide"]):i===2?action("wallet",0,["核对支出","Check costs"]):action("columns",2,["借用器材","Borrow gear"])));
}
function slideData(i) {
  const data = source("slides",i).data;
  const count=sheetRows(0).reduce((sum,r)=>sum+r[2],0);
  const headline = i===1 ? t(count+" 段可用录音",count+" usable recordings") : L(data.headline);
  return {...data,headline};
}
function slideCard(i) {
  return div("show-canvas theme-"+(work("slides","deck").theme||"paper"),sampleSlide(slideData(i),i,sheetRows(0)));
}
function slideEditor(item,state,i) {
  const deck=work("slides","deck");
  const scheme=select(["主题","Theme"],[["paper",["暖白","Paper"]],["spruce",["墨绿","Spruce"]],["sun",["日光","Sun"]]],deck.theme||"paper",v=>{deck.theme=v;update();});
  const prev = tool("left",["上一张","Previous"],()=>selectEntry(i-1));
  const next = tool("right",["下一张","Next"],()=>selectEntry(i+1));
  prev.disabled=i===0;next.disabled=i===2;
  const notes=input(["演讲者备注","Speaker notes"],state.notes||"",true,800);
  notes.rows=2;notes.placeholder=t("添加演讲者备注…","Add speaker notes…");
  notes.addEventListener("input",()=>{state.notes=notes.value;state.searchText=notes.value;});
  function present(at) {
    const go=d=>present((at+d+3)%3);
    const card=slideCard(at);
    card.querySelector("h4").setAttribute("aria-level","3");
    popup(t("幻灯片放映","Slide show")+" · "+(at+1)+" / 3",card,
      [button(["上一张","Previous"],()=>go(-1),"left"),button(["下一张","Next"],()=>go(1),"right")],"show-pop");
    popKeys=e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();go(e.key==="ArrowLeft"?-1:1);}};
  }
  return stack(row(scheme,space(),prev,span((i+1)+" / 3"),next,primary(["放映","Present"],()=>present(i),"play")),
    slideCard(i),fieldBox(["演讲者备注","Speaker notes"],notes),i===1?action("table",0,["查看图表数据","Source sheet"]):null);
}
function pdfReader(item,state,i) {
  const prefs=work("pdf","reader");
  const previous=tool("left",["上一页","Previous page"],()=>selectEntry(i-1));
  const next=tool("right",["下一页","Next page"],()=>selectEntry(i+1));
  previous.disabled=i===0;next.disabled=i===2;
  const zoom=select(["缩放","Zoom"],[90,100,120,150].map(x=>[x,x+"%"]),prefs.zoom||100,v=>{prefs.zoom=+v;update();});
  const page=handbookPage(item.data);
  page.classList.add("handbook-page");
  page.style.setProperty("--zoom", (prefs.zoom||100)/100);
  if(i===0)page.append(list(...source("folder",2).data.files.map(([type,name,size],j)=>button(name,()=>jump("cloud",j),type,"in-paper"))));
  if(i===1)page.append(div("print-layout",div("safe-area",strong("56 × 86 cm")),note("60 × 90 cm")));
  if(i===2)page.append(list(...source("calendar",2).data.events.map(([time,name])=>summaryLine(name,time,"time"))));
  const annotation=input(["本页批注","Page annotation"],state.annotation||"",false,220);
  annotation.placeholder=t("在这页写一条批注…","Write a note on this page…");
  annotation.addEventListener("input",()=>{state.annotation=annotation.value;state.searchText=annotation.value;});
  return stack(row(previous,strong((i+1)+" / 3"),next,space(),zoom),div("paper-desk",page),fieldBox(["批注","Annotation"],annotation));
}
function drive(item,state,i) {
  const {data}=item;
  const history=[...(state.restores || []),...data.history];
  const head=history[0][0],original=v=>state.origin?.[v]||v;
  // A revision stores a complete snapshot. Restoring a restored copy points to the source.
  function snapshot(v){
    const after=original(v),first=after==="v1",latest=after==="v3";
    return [
      [[["观众入口","Entrance"],latest?["展厅南门","South entrance"]:["入口待确认","Not confirmed"]],
       [["布展时间","Setup"],first?["尚未标注","Not listed"]:["周五 14:00–16:00","Fri 14:00–16:00"]]],
      [[["听音点","Stops"],first?["湖畔、前庭","Lake, Courtyard"]:["湖畔、前庭、北门","Lake, Courtyard, North Gate"]],
       [["图例字号","Legend"],latest?"16 pt":"12 pt"]],
      [[["音频剪辑","Edit"],first?["三站初剪","Rough cut"]:["已清理人声","Voices removed"]],
       [["响度","Loudness"],latest?["已统一","Normalized"]:["待统一","Not normalized"]]]
    ][i];
  }
  function compare(version){
    const now=snapshot(head),then=snapshot(version);
    if(version===head)return fieldList(now,"version-facts");
    const difference=sampleTable({head:[["内容","Content"],version,head+t(" · 当前"," · Current")],
      rows:then.map(([name,value],j)=>[name,value,now[j][1]])});
    then.forEach(([,value],j)=>{if(L(value)!==L(now[j][1]))difference.tBodies[0].rows[j].className="changed-field";});
    return difference;
  }
  const grant=select(["共享权限","Access"],[
    ["original",data.access],["private",["仅自己","Only me"]],["view",["项目组 · 只读","Project team · View"]],["edit",["项目组 · 可编辑","Project team · Edit"]]
  ],state.access||"original",v=>{state.access=v;say(["权限已在本页更新","Access updated locally"]);});
  const rows=list();
  for(const [j,[version,time,desc]] of history.entries()){
    const open=()=>popup(L(item.title)+" · "+version,stack(
      summaryLine(["修改时间","Modified"],time),summaryLine(["版本说明","Change"],desc),compare(version),
      hint(j===0?["这是当前版本。","This is the current version."]:["恢复时会创建新版本，历史记录保留。","Restoring creates a new revision and keeps the history."])),
      j===0?[button(["关闭","Close"],closePop)]:[button(["取消","Cancel"],closePop),primary(["恢复此版","Restore"],()=>{
        const sourceLabel=state.origin?.[version] || version;
        const revision="v"+(history.length+1);
        (state.origin ||= {})[revision]=sourceLabel;
        (state.restores ||= []).unshift([revision,["刚刚","Just now"],["从 "+sourceLabel+" 恢复","Restored from "+sourceLabel]]);
        closePop();update(["已保留原版本","Revision saved"]);
      },"reset")]);
    const control=button(null,open,"","version-item");
    control.append(strong(version),div("",strong(desc),note(time)),j===0?chip(["当前","Current"]):glyph("right"));
    rows.append(control);
  }
  return stack(panel(row(div("inspect-type",glyph(["pdf","picture","audio"][i])),div("inspect-title",strong(item.title),note(source("folder",2).data.files[i][2])),space(),
    button(["本地原件","Local file"],()=>i===0?jump("pdf",0):i===1?pointMap(item.title):audioPopup(item.title,3),"eye")),
    row(glyph("lock"),label(["共享权限","Sharing"]),space(),grant),div("drive-summary",chip(head),...snapshot(head).map(([,value])=>span(value)))),
    row(label(["版本历史","Version history"]),space(),note(t("共 "+history.length+" 版",history.length+" versions"))),rows);
}

// Inbox and group conversations. All correspondents are fictional roles.
function mailbox({data},state,i) {
  const {from,to,body,attachment}=data;
  const draft=input(["回复草稿","Reply draft"],state.draft||"",true,900);
  draft.placeholder=t("写一封模拟回复…","Draft a simulated reply…");
  draft.rows=3;
  const status=note(localOnly());
  const reply=primary(["模拟回复","Simulate reply"],()=>{
    if(!draft.value.trim()&&!state.draftFile)return;
    (state.outbox||=[]).push({text:draft.value.trim(),file:state.draftFile});
    draft.value="";state.draftFile=null;state.read=true;sync();
    update(["回复已留在本页","Reply added locally"]);
    recordDeck.scrollTop=recordDeck.scrollHeight;
  },"reply");
  const attached=attachControl(state,()=>{sync();refreshTag();});
  function sync(){
    const wasDraft=!!(state.draft||state.draftFile);
    state.draft=draft.value;
    state.searchText=[...(state.outbox||[]).flatMap(m=>[m.text,m.file?L(m.file.name):""]),state.draft,state.draftFile?L(state.draftFile.name):""].join(" ");
    if(wasDraft!==!!(state.draft||state.draftFile))refreshTag();
    reply.disabled=!draft.value.trim()&&!state.draftFile;
    status.textContent=reply.disabled?localOnly():t("草稿已保存在本页","Draft saved here");
  }
  draft.addEventListener("input",sync);sync();
  function attachmentView() {
    const plan=div("hall-plan",span(["展板","Exhibit"],"hall-exhibit"),span(["电源 A","Outlet A"],"hall-power"),
      span(["电源 B","Outlet B"],"hall-power"),span(["服务台","Desk"],"hall-desk"),span(["南门入口 ↑","South entrance ↑"],"hall-door"));
    const pickup=fieldList([[["物品","Item"],["备用耳机 × 1","Spare headphones × 1"]],[["领取","Pickup"],["周五 09:00–10:00 · 东窗","Fri 09:00–10:00 · East desk"]],[["归还","Return"],["周一 12:00 前 · 西窗","Mon before 12:00 · West desk"]]]);
    const shifts=sampleTable({head:[["班次","Shift"],["时段","Time"],["交接","Handoff"]],rows:[
      [["早班","Early"],"09:15–13:00",["服务台","Desk"]],[["午班","Late"],"12:45–16:15",["服务台","Desk"]]]});
    popup(attachment,stack([plan,pickup,shifts][i],hint([["布展电源位于展板两侧，访客从南门进入。","Power outlets flank the exhibit. Visitors enter from the south."],
      ["凭此模拟回执核对器材和借还时间。","Check the item and pickup window on this sample slip."],
      ["12:45–13:00 两班重叠，交接耳机和手册。","Handoff from 12:45 to 13:00. Pass on the headphones and guides."]][i])),
      [button(["关闭","Close"],closePop),[action("pin",0,["去展厅","Find the hall"]),action("pin",2,["去器材室","Find the desk"]),action("calendar",2,["周六日程","Saturday"] )][i]]);
  }
  const attach=button(null,attachmentView,"","attachment");
  attach.append(div("file-emblem",glyph(i===2?"table":"pdf")),strong(attachment),glyph("eye"));
  const thread=(state.outbox||[]).map(({text,file})=>div("sent-letter",row(glyph("reply"),strong(["我","Me"]),chip(["模拟回复","Simulated"])),text?para(text):null,file?attachedCopy(file):null));
  const mailProof=button(mailReceipts[i].name,()=>openPaper(mailReceipts[i]),"receipt","mail-proof");
  return stack(div("mail-body",row(span(L(from).slice(0,1),"role-emblem"),div("inspect-title",strong(from),note(t("收件人　","To  ")+L(to))),space(),
    button(state.read?["标为未读","Mark unread"]:["标为已读","Mark read"],()=>{state.read=!state.read;update();},state.read?"message":"tick")),
    para(body,"mail-prose"),attach,...thread),
    row(mailProof,space(),[action("calendar",1),action("columns",2),action("chat",2)][i],i===0?action("pin",0):null),
    div("reply-box",draft,attached.slot,row(attached.add,status,space(),reply)));
}
function messenger(item,state,i){
  const data=item.data.messages;
  const log=div("chat-log"), draft=input(["模拟消息","Simulated message"],state.draft||"",true,400);
  draft.rows=2;draft.placeholder=t("输入消息，回车发送到本页…","Type here, Enter to post locally…");
  const messages=(state.mine ||= []);
  function quote(j) {
    if(j===undefined)return null;
    return para(L(data[j][0])+" · "+L(data[j][2]),"quoted-text");
  }
  const pending=div("quoted");
  function showQuote() {
    pending.hidden=state.quote===undefined;
    if(!pending.hidden)pending.replaceChildren(quote(state.quote),tool("close",["取消引用","Remove quote"],()=>{delete state.quote;showQuote();draft.focus();}));
  }
  function draw(){
    log.replaceChildren();
    data.forEach(([role,time,text],j)=>{
      const author=span(L(role).slice(0,1),"role-emblem group-"+(j%2));
      log.append(div("chat-post",author,div("chat-text",row(strong(role),note(time)),para(text,"bubble")),
        tool("reply",["引用这条消息","Quote message"],()=>{state.quote=j;showQuote();draft.focus();})));
    });
    messages.forEach(({msg,ref,file},j)=>{
      const own=div("chat-post mine",div("chat-text",row(strong(["我","Me"]),note(["仅本页","On this page"])),div("bubble",quote(ref),msg?para(msg):null,file?attachedCopy(file):null)));
      if(j===messages.length-1)own.prepend(button(["撤回","Undo"],()=>{
        const last=messages.pop();
        if(!draft.value&&!state.draftFile){
          state.draft=draft.value=last.msg;state.quote=last.ref;state.draftFile=last.file;attached.render();
        }
        draw();showQuote();sync();refreshTag();draft.focus();
      }));
      log.append(own);
    });
    log.scrollTop=log.scrollHeight;
  }
  const send=primary(["模拟发送","Post locally"],post,"send");
  const attached=attachControl(state,()=>{sync();refreshTag();});
  function sync(){
    const wasDraft=!!state.draft;
    state.draft=draft.value;
    if(wasDraft!==!!state.draft)refreshTag();
    state.searchText=[...messages.flatMap(x=>[x.msg,x.file?L(x.file.name):""]),draft.value,state.draftFile?L(state.draftFile.name):""].join(" ");
    send.disabled=!draft.value.trim()&&!state.draftFile;
  }
  function post(){
    if(!draft.value.trim()&&!state.draftFile)return;
    get(".studio-toast").hidden=true;
    messages.push({msg:draft.value.trim(),ref:state.quote,file:state.draftFile});delete state.quote;
    state.draftFile=null;attached.render();
    draft.value="";draw();showQuote();sync();refreshTag();draft.focus();
  }
  draft.addEventListener("keydown",e=>{if(!e.isComposing&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();post();}});
  draft.addEventListener("input",sync);draw();sync();showQuote();
  requestAnimationFrame(()=>log.scrollTop=log.scrollHeight);
  const target=[action("cloud",0,["手册版本","Guide versions"]),action("calendar",1,["试听日程","Sound check"]),action("wallet",1,["补印明细","Reprint bill"])][i];
  return div("conversation",row(chip(["群聊","Group"]),strong(item.label),space(),target),log,div("chat-compose",pending,draft,attached.slot,row(attached.add,note(localOnly()),space(),send)));
}
// Cross-app reminders retain a stable link back to each originating record.
function reminders(){return (work("calendar","saved").items ||= {});}
function reminderButton(app,i,when,place,title=source(app,i).title){
  const saved=reminders(), key=app+i;
  return pressed(button(saved[key]?["已加入日历","In calendar"]:["加入日历","Add to calendar"],()=>{
    if(saved[key])delete saved[key];else saved[key]={app,i,title,when,place};
    update(saved[key]?["已加入「我的提醒」","Added to My reminders"]:["已移除提醒","Reminder removed"]);
  },saved[key]?"tick":"calendar","reminder-btn"),!!saved[key]);
}
function seeReminders(){
  return button(["我的提醒","My reminders"],()=>{work("calendar","prefs").view="saved";jump("calendar",0);},"calendar","jump");
}
function eventsFor(index){
  return (work("calendar",index).events ||= source("calendar",index).data.events.map(([slot,name,place])=>({slot,name,place})));
}
function threeDays(){
  const grid=div("three-days");
  let count=0,overlap=0;
  for(const index of [0,1,2]){
    const data=source("calendar",index),entries=eventsFor(index);
    function showDay(position){
      work("calendar","prefs").view="day";
      if(route.id===index)paint(false);else selectEntry(index);
      const focus=recordDeck.querySelectorAll(".agenda-item")[position];
      if(focus)focus.focus();
    }
    const day=div("calendar-day",button(L(data.label)+" · "+entries.length,()=>showDay(0),"","calendar-day-head"));
    if(!entries.length)day.append(hint(["暂无安排","No events"]));
    entries.forEach(({slot,name,place},j)=>{
      const [a,b]=slot.split("–");
      const clash=entries.some(({slot:span},k)=>{
        const [x,y]=span.split("–");return j!==k&&a<y&&x<b;
      });
      const card=button(null,()=>showDay(j),"","day-card"+(clash?" day-clash":""));
      card.append(strong(slot),span(name),note(place));
      if(clash){card.append(chip(["冲突","Overlap"],"warn"));overlap++;}
      day.append(card);count++;
    });
    grid.append(day);
  }
  return stack(row(label(["周四至周六","Thursday to Saturday"]),space(),
    chip(t(count+" 项日程",count+" events")),overlap?chip(t(overlap+" 项冲突",overlap+" overlapping"),"warn"):null),
    grid,hint(["选择一项日程，查看当天的安排。","Select an event to open its day."]));
}
function agenda(item,state,i) {
  const prefs=work("calendar","prefs"), saved=reminders();
  const events=eventsFor(i);
  const points=events.map(timePair);
  const clashes=points.map((pair,j)=>points.some((other,k)=>j!==k&&intervalsTouch(pair,other)));
  const edit=(j,slot)=>editAgendaItem(i,j,slot);
  const board=list();
  const mode=prefs.view||"day";
  const tabs=segment([["day",["日程","Day"],"time"],["range",["三日","3 days"],"calendar"],["saved",["提醒","Reminders"],"bell"]],mode,v=>{prefs.view=v;update();});
  tabs.classList.add("agenda-modes");
  if(mode==="range")return stack(tabs,threeDays());
  if(mode==="saved"){
    for(const {event,day} of routeEvents())board.append(walkSummary(event,day));
    for(const [k,entry] of Object.entries(saved)){
      const open=button(null,()=>jump(entry.app,entry.i),entry.app,"linked-item");
      open.append(div("inspect-title",strong(entry.title),note(L(entry.when)+" · "+L(entry.place))));
      board.append(row(open,tool("trash",["移除提醒","Remove reminder"],()=>{delete saved[k];update(["已移除","Removed"]);})));
    }
    return stack(row(tabs,space(),chip(t(board.childElementCount+" 条提醒",board.childElementCount+" saved"))),
      board.childElementCount?board:div("studio-empty",glyph("bell"),strong(["还没有提醒","No reminders yet"]),hint(["可以从公告、教学通知和就业活动添加。","Add reminders from notices, course updates and career events."])),
      row(action("bell",0),action("notice",0),action("case",0)));
  }
  const timeline=div("agenda-list");
  let until=0;
  events.forEach(({slot,name,place},j)=>{
    const [start,end]=points[j];
    if(until&&start>until){
      const gap=clockLabel(until)+"–"+clockLabel(start);
      const free=button(t("空闲 "+(start-until)+" 分钟",(start-until)+" min free"),()=>edit(-1,gap),"add","free-time gap-add");
      free.title=t("在这段空闲时间添加日程","Schedule this free time");
      timeline.append(free);
    }
    until=Math.max(until,end);
    const el=button(null,()=>edit(j),"","agenda-item"+(clashes[j]?" conflict":""));
    el.append(div("time-slot",strong(slot.slice(0,5)),note(slot.slice(6))),div("agenda-body",strong(name),row(glyph("pin"),note(place))));
    if(clashes[j])el.append(chip(["冲突","Overlap"],"warn"));
    el.append(glyph("edit"));timeline.append(el);
    const event=events[j];
    if(event.buffer!==undefined){
      const {id,leave}=routeTimes(event);
      const text=t(clockLabel(leave)+" 从中心广场出发","Leave Central Plaza at "+clockLabel(leave));
      timeline.append(button(text,()=>routePlanner(id,event),"bell","departure"));
    }
  });
  return stack(row(tabs,space(),primary(["新建日程","New event"],()=>edit(-1),"add")),
    agendaBar(events,clashes,i,edit),
    events.length?timeline:hint(["当天还没有日程。","No events for this day."]),
    row(hint(["选择日程可调整时间和地点。","Select an event to edit its time and location."]),space(),[action("pdf",0),action("pin",1),action("message",2)][i]));
}
function campusMap(item,state,i){
  return mapView(sampleRoute(item.data),item.data.route,state,[
    action("message",0,["场地确认","Booking"]),action("chat",1,["试听安排","Sound check"]),action("message",1,["领取凭证","Pickup slip"])
  ][i],button(["出发提醒","Plan walk"],()=>routePlanner(i),"time","plan-walk"));
}
function mapView(map,via,state,related,planner){
  const svg=map.querySelector("svg"), path=svg.querySelector(".walk-line");
  const marker=document.createElementNS(svg.namespaceURI,"circle");
  marker.setAttribute("r","5");marker.setAttribute("fill","#ffe05c");marker.setAttribute("stroke","#1b231e");
  const viewport=div("map-viewport");
  viewport.tabIndex=0;viewport.setAttribute("role","region");
  nameControl(viewport,["校园路线图，方向键平移","Campus route map, arrow keys to pan"]);
  map.prepend(viewport);viewport.append(svg);svg.append(marker);
  const stops={
    hall:[[0,["从中心广场出发","Start at Central Plaza"]],[254,["沿主路向东，到路口左转","Go east and turn left at the junction"]],[291,["展厅南门入场","Enter the south door of the hall"]]],
    studio:[[0,["从中心广场出发","Start at Central Plaza"]],[77,["沿主路向北，到路口右转","Go north and take the right turn"]],[129,["从西门进入录音棚","Use the west entrance to the studio"]]],
    gear:[[0,["从中心广场出发","Start at Central Plaza"]],[45,["向北走到第一个路口，左转","Go north to the first junction, turn left"]],[103,["到器材室东窗领取","Pick up at the east desk"]]],
    rehearsal:[[0,["从实验楼出发","Start at the lab building"]],[30,["到主路后右转","Turn right onto the main road"]],[213,["沿主路向东，再右转","Head east, then turn right"]],[237,["到达研讨室 B","Arrive at Room B"]]]
  }[via];
  const steps=div("route-turns"), zoom=span(""), minus=tool("minus",["缩小","Zoom out"],()=>adjust(-1)), plus=tool("add",["放大","Zoom in"],()=>adjust(1));
  const progress=note("");
  let raf, at;
  function pinAt(len,follow=true) {
    const point=path.getPointAtLength(len);
    marker.setAttribute("cx",point.x);marker.setAttribute("cy",point.y);
    if(follow){
      viewport.scrollLeft=point.x*svg.clientWidth/440-viewport.clientWidth/2;
      viewport.scrollTop=point.y*svg.clientHeight/176-viewport.clientHeight/2;
    }
    at=len;
  }
  function adjust(d) {
    state.zoom=Math.max(0,Math.min(3,(state.zoom||0)+d));
    const scale=100+state.zoom*50;
    svg.style.width=scale+"%";svg.toggleAttribute("data-fit",scale===100);zoom.textContent=scale+"%";
    minus.disabled=!state.zoom;plus.disabled=state.zoom===3;
    pinAt(at||0);
  }
  function go(index,animate=true){
    const from=at||0, to=stops[index][0];
    state.step=index;
    [...steps.children].forEach((el,j)=>pressed(el,j===index));
    progress.textContent=(index+1)+" / "+stops.length;
    cancelAnimationFrame(raf);
    if(!animate||matchMedia("(prefers-reduced-motion: reduce)").matches){pinAt(to);return;}
    const start=performance.now();
    function move(now){
      if(!svg.isConnected)return;
      const p=Math.min(1,(now-start)/500);
      pinAt(from+(to-from)*(.5-.5*Math.cos(Math.PI*p)));
      if(p<1)raf=requestAnimationFrame(move);
    }
    raf=requestAnimationFrame(move);
  }
  stops.forEach(([,text],j)=>{
    const b=button(null,()=>go(j),"","route-step");
    b.append(span(j+1),strong(text));steps.append(b);
  });
  adjust(0);go(state.step||0,false);
  requestAnimationFrame(()=>{if(svg.isConnected)pinAt(at);});
  return stack(row(planner||chip(["步行导航","Walking"]),space(),minus,zoom,plus),map,row(label(["路线分段","Directions"]),progress,space(),related),steps);
}

// Student services, notices and the academic term.
function receipt(title,rows,caption){
  return div("proof-slip",row(chip(["模拟回执","Demo slip"]),space(),glyph("receipt")),strong(title),
    fieldList(rows),hint(caption||localOnly()));
}
function serviceDesk(item,state,i){
  const title=[["申请场地","Request a space"],["预约印刷","Book a print job"],["借用设备","Borrow equipment"]][i];
  const types=[[[ "声音地图展览","Sound map exhibit"],["小组研讨","Group workshop"],["志愿者培训","Volunteer training"]],
    [["展板 · 60 × 90 cm","Poster · 60 × 90 cm"],["展板 · 40 × 60 cm","Poster · 40 × 60 cm"],["手册 · A5","Guide · A5"]],
    [["耳机","Headphones"],["支架","Stand"],["播放器","Player"]]][i];
  const slots=[["14:00–16:00","16:00–18:00"],["17:00–17:30","17:30–18:00"],["09:00–10:00","10:00–11:00","14:00–15:00"]][i];
  const days=i===1?[["周四","Thursday"],["周五","Friday"]]:[["周五","Friday"],["下周一","Next Monday"]];
  const typeLabel=[["活动","Activity"],["印刷规格","Print format"],["物品","Item"]][i];
  const timeLabel=i===0?["使用时段","Time slot"]:["领取时段","Pickup time"];
  const qtyLabel=i===0?["参加人数","Attendance"]:["数量","Quantity"];
  const quantities=[[6,12,20,30],[1,2,3,24,80],[1,2,3]][i];
  const ref=[action("message",0,["场地确认邮件","Booking email"]),action("pdf",1,["查看印刷要求","Print specs"]),action("table",1,["核对库存","Inventory"])][i];
  const queue=state.request;
  const header=row(chip(["办事指南","Guide"]),space(),ref);
  let view;
  if(!queue){
    const choose=(name,values,k)=>select(name,values.map((x,j)=>[j,x]),state[k]||0,v=>state[k]=+v);
    const type=choose(typeLabel,types,"type"),amount=choose(qtyLabel,quantities,"qty");
    const day=choose(["日期","Day"],days,"day"),slot=choose(timeLabel,slots,"slot");
    const submit=primary(["模拟提交","Simulate request"],()=>{
      state.request={type:+type.value,qty:+amount.value,day:+day.value,slot:+slot.value};
      update(["已生成本页回执","Demo slip created"]);
      recordDeck.scrollTop=recordDeck.scrollHeight;
    },"send");
    const ok=toggleLine([["已备齐活动说明和布展图","Activity brief and floor plan ready"],["已准备印刷用 PDF","Print PDF ready"],["已了解领取与归还窗口","Pickup and return desks checked"]][i],
      state.ok,value=>{state.ok=value;submit.disabled=!value;});
    submit.disabled=!state.ok;
    view=panel(row(glyph("edit"),label(title)),div("service-inputs",fieldBox(typeLabel,type),fieldBox(qtyLabel,amount),
      fieldBox(["日期","Day"],day),fieldBox(timeLabel,slot)),ok,row(hint(localOnly()),space(),submit));
  }else{
    const when=[0,1].map(lang=>days[queue.day][lang]+" "+slots[queue.slot]);
    const rows=[[typeLabel,types[queue.type]],[qtyLabel,quantities[queue.qty]],[timeLabel,when],[["进度","Progress"],["已提交 · 待处理","Submitted · Pending"]]];
    state.slip={id:"columns"+i,app:"columns",index:i,name:item.label,rows};
    view=stack(receipt(item.label,rows,["模拟申请已放入材料夹。","A sample receipt has been added to Files."]),
      row(button(["撤销申请","Withdraw"],()=>ask(["撤销申请","Withdraw"],["一并移除本次预约的提醒。","Also remove this booking’s reminder."],["确认撤销","Withdraw"],()=>{
        delete state.request;delete state.slip;delete reminders()["columns"+i];update(["已撤销","Withdrawn"]);
      }),"reset"),space(),reminderButton("columns",i,when,[["回声展厅","Echo Hall"],["图文中心","Print center"],["器材室","Equipment desk"]][i],item.label),seeReminders()));
  }
  return stack(header,div("desk-request",fieldList(item.data.facts,"service-fields"),view));
}
function studentPortal(item,state,i){
  const fields=item.data.facts;
  const checked=(state.include ||= fields.map((_,j)=>j===0||j===3));
  const preview=primary(["预览所选信息","Preview fields"],()=>{
    popup(["核验信息预览","Verification preview"],div("proof-slip",chip(["模拟信息 · 无证明效力","Demo · Not valid as proof"]),strong(item.title),
      fieldList(fields.filter((_,j)=>checked[j])),hint(["只展示所选字段，不包含姓名和学号。","Selected fields only. No names or student numbers."])),
      [button(["返回","Back"],closePop),[action("tray",1),action("cap",2),action("columns",2)][i]]);
  },"eye");
  const blurb=note("");
  function refresh(){
    preview.disabled=!checked.some(Boolean);
    const count=checked.filter(Boolean).length;
    blurb.textContent=t("选中 "+count+" 项",count+" selected");
  }
  refresh();
  const lines=list(...fields.map(([field,value],j)=>toggleLine(field,checked[j],v=>{checked[j]=v;refresh();},value)));
  return stack(div("portal-id",div("portrait",glyph(i===2?"lock":"cap")),div("",note(["校园身份 · 匿名档案","Student profile · Anonymous"]),strong(fields[0][1])),space(),chip(fields[3][1])),
    row(label(["选择核验字段","Choose fields"]),space(),blurb),lines,row(hint(["只勾选本次办理需要的信息。","Choose only the fields needed for this request."]),space(),preview));
}
function bulletin(item,state,i){
  const {audience,body,when,place}=item.data;
  const jumpTo=[action("pin",0,["展厅路线","Hall route"]),action("pin",1,["校园地图","Campus map"]),action("columns",1,["图文中心","Print center"])][i];
  const dept=[["展览工作组","Exhibits office"],["校园维护中心","Campus maintenance"],["图文中心","Print center"]][i];
  const article=div("notice-page",row(glyph("bell"),strong(dept),space(),chip(audience)),para(body,"mail-prose"),
    fieldList([[["时间","Time"],when],[["地点","Place"],place]],"bulletin-details"),row(jumpTo,space(),
      pressed(button(state.read?["已读","Read"]:["标为已读","Mark read"],()=>{state.read=!state.read;update();},"tick"),state.read)));
  return stack(article,row(reminderButton("bell",i,when,place),seeReminders()));
}
const courseTime = ["10:00–11:40","14:00–15:40","14:00–15:40"];
const courseDays = [["周二","Tue"],["周三","Wed"],["周一","Mon"],["周四","Thu"]];
function meeting(j,week=8){
  const row=source("cap",0).data.rows[[1,2,0][j]];
  const day=j===2&&week===9?3:j;
  const place=j===0&&week===9?source("notice",0).data.before:row[2];
  return {day,when:courseDays[day].map(x=>x+" "+courseTime[j]),place,name:row[0]};
}
function changes(item,state,i){
  const {scope,before,after,when}=item.data;
  const time=i===0?when:after.map((value,j)=>(i===1?["第八周","Week 8"]:["第九周","Week 9"])[j]+" · "+value);
  const place=i===0?after:i===1?scope:meeting(i,9).place;
  const compare=div("revision",div("old",note(["原安排","Before"]),strong(before)),glyph("arrow"),div("new",note(["新安排","Now"]),strong(after)));
  return stack(row(glyph("notice"),strong(scope),space(),chip(when)),compare,
    panel(summaryLine(["生效时间","When"],time,"calendar"),summaryLine(i===1?["作业","Assignment"]:["上课地点","Where"],place,i===1?"book":"pin"),
      toggleLine(["已确认这次调整","I’ve reviewed the update"],state.read,v=>{state.read=v;})),
    row(reminderButton("notice",i,time,place),seeReminders(),space(),i===1?action("book",1):button(["查看课表","Timetable"],()=>{
      work("cap",0).week=i===2?9:8;jump("cap",0);
    },"cap","jump")));
}
function coursePicks(){return [0,1,2].filter(j=>work("book",j).picked);}
function compareCourses(){
  const picks=coursePicks(), entries=picks.map(j=>source("book",j));
  const table=sampleTable({head:[["课程","Course"],["学分","Credits"],["第八周","Week 8"],["地点","Room"]],rows:entries.map(({title,data},k)=>{
    const {when,place}=meeting(picks[k]);return [title,data.credits,when,place];
  })});
  const credits=entries.reduce((sum,x)=>sum+x.data.credits,0);
  popup(["课程对比","Compare courses"],stack(table,summaryLine(["合计学分","Total credits"],credits,"cap"),
    hint(["对比清单不改变选课结果。","The shortlist does not affect enrollment."])),[button(["返回","Back"],closePop),action("cap",1,["选课记录","Enrollment"])]);
}
function courseCatalog(item,state,i){
  const data=item.data;
  const units=[
    [["声音采集 · 环境与设备","Field recording and equipment"],["剪辑练习 · 分轨混音","Editing and mixing"],["期末作品 · 试听与互评","Final listening session"]],
    [["图表语法 · 比例与刻度","Scale and axes"],["地图练习 · 点位与图例","Mapping and legends"],["展板输出 · 印刷校样","Print proofing"]],
    [["现场准备 · 安全与分工","Safety and field roles"],["定点观察 · 分时采样","Observations at fixed intervals"],["记录归档 · 整理札记","Organizing field notes"]]
  ][i];
  const lesson=meeting(i);
  const picks=coursePicks(), compare=button(t("对比清单 ("+picks.length+")","Compare ("+picks.length+")"),compareCourses,"layers");
  compare.disabled=!picks.length;
  const go=pressed(button(state.picked?["已加入对比","Shortlisted"]:["加入对比","Shortlist"],()=>{state.picked=!state.picked;update();},state.picked?"tick":"add"),state.picked);
  const catalog=div("course-synopsis",div("course-points",strong(data.credits),span(["学分","Credits"])),div("inspect-title",strong(data.term),para(data.desc)));
  return stack(catalog,row(go,compare,space(),action("notice",i,["教学通知","Course update"])),
    fieldList([[["先修要求","Prerequisite"],data.req],[["第八周","Week 8"],lesson.when],[["地点","Location"],lesson.place]],"service-fields"),
    label(["教学安排","Syllabus"]),list(...units.map((unit,j)=>summaryLine(["01–04","05–10","11–16"][j]+t(" 周"," wk"),unit))));
}
function academics(item,state,i){
  const rows=item.data.rows;
  if(i===0){
    const w=state.week||8;
    const weeks=segment([[8,["第八周","Week 8"]],[9,["第九周","Week 9"]]],w,n=>{state.week=n;update();});
    const grid=div("timetable week-"+w);
    const columns=[2,0,1,3];
    grid.append(span(["时间","Time"]),...columns.map(j=>strong(courseDays[j])));
    for(const hour of ["10:00","14:00"]){
      grid.append(span(hour));
      for(const d of columns){
        const j=[0,1,2].find(j=>meeting(j,w).day===d&&courseTime[j].startsWith(hour));
        if(j===undefined){grid.append(div("timetable-empty"));continue;}
        const m=meeting(j,w);
        const el=button(null,()=>jump("book",j),"","timetable-class lesson-"+j);
        el.append(strong(m.name),note(m.place));grid.append(el);
      }
    }
    return stack(row(weeks,space(),note(["秋季学期","Fall term"])),grid,
      row(glyph("notice"),span(w===8?["本周声音设计换教室","Sound Design moved rooms"]:["田野记录调到周四","Field Notes moved to Thursday"]),space(),action("notice",w===8?0:2,["变更详情","Details"])),
      hint(["选择课表中的课程可查看课程介绍。","Select a meeting to view the course description."]));
  }
  if(i===1){
    const view=state.filter||"all";
    const lines=list();
    rows.forEach(([name,credits,status],j)=>{
      if(view==="chosen"&&j===3||view==="wait"&&j<3)return;
      const detail=button(null,()=>j===3?popup(name,stack(summaryLine(["选课状态","Enrollment"],status),summaryLine(["学分","Credits"],credits),hint(["候补课程暂不计入已选学分。","Waitlisted courses are excluded from enrolled credits."])),[primary(["知道了","OK"],closePop)]):jump("book",j),"","course-entry");
      detail.append(strong(name),span(credits+t(" 学分"," credits")),chip(status,j===3?"warn":""),glyph("right"));
      lines.append(detail);
    });
    return stack(row(segment([["all",["全部","All"]],["chosen",["已选","Enrolled"]],["wait",["候补","Waitlist"]]],view,v=>{state.filter=v;update();}),space(),note(["已选 6 学分","6 enrolled credits"])),lines,action("cap",0,["打开课表","Timetable"]));
  }
  const total=rows.reduce((s,r)=>s+r[2],0),goal=rows.reduce((s,r)=>s+r[1],0);
  const ring=div("credit-ring",strong(Math.round(total/goal*100)+"%"));
  ring.style.setProperty("--arc",total/goal*360+"deg");
  return stack(div("credit-summary",ring,div("inspect-title",note(["已获学分 / 要求学分","Earned / Required"]),strong(total+" / "+goal),span(t("还需 "+(goal-total)+" 学分",(goal-total)+" credits remaining")))),
    ...rows.map(([name,required,earned])=>meter(earned,required,name)),row(button(["学分试算","Credit planner"],()=>compareCredits(state),"chart","credit-estimate"),space(),action("cap",1,["查看在修","Enrollment"])),hint(["不含本学期在修课程。","Courses in progress are excluded."]));
}

// Research records. Keep published classifications separate from synthetic outputs.
function outputs(item,state,i) {
  const {kind,summary,facts}=item.data;
  const attachments=[
    [["table",0,["各点位采集统计","Clip counts"]],["note",0,["采集说明","Recording protocol"]]],
    [["folder",1,["原始录音","Raw audio"]],["table",0,["观测汇总","Observation sheet"]]],
    [["pdf",0,["展览手册","Exhibition guide"]],["cloud",1,["听音点分布图","Listening map"]]]
  ][i];
  const area=div("dossier",row(glyph("atom"),strong(kind),space(),chip(i===2?["待归档","Pending"]:["已归档","Filed"])),para(summary,"mail-prose"),fieldList(facts,"service-fields"));
  const tabs=segment([["files",["关联材料","Files"],"folder"],["notes",["归档笔记","Notes"],"edit"]],state.view||"files",key=>{state.view=key;update();});
  if(state.view==="notes"){
    const notes=input(["归档笔记","Archive notes"],state.notes||"",true,1200);notes.rows=5;
    notes.placeholder=t("记录核对意见或需要补交的材料…","Add review notes or missing materials…");
    notes.addEventListener("input",()=>{state.notes=state.searchText=notes.value;});
    return stack(area,tabs,notes,hint(["笔记保存在本页，不改变原始档案。","Notes stay on this page. The original record remains unchanged."]));
  }
  const checked=(state.checked ||= []);
  const files=list();
  const progress=note("");
  const count=()=>progress.textContent=t("已核对 ","Reviewed ")+checked.filter(Boolean).length+" / "+attachments.length;
  attachments.forEach(([app,id,name],j)=>{
    const see=button(name,()=>jump(app,id),app,"linked-item");see.append(glyph("external"));
    files.append(row(see,space(),toggleLine(["已核对","Checked"],checked[j],v=>{checked[j]=v;count();})));
  });count();
  return stack(area,row(tabs,space(),progress),files,i===2?hint(["待补现场布置记录。核对材料不会改变归档状态。","An installation record is still missing. Reviewing files does not change the filing status."]):
    hint(["档案为原始快照，关联文件可在本页编辑。","The archive is a snapshot. Linked working copies can be edited."]));
}
function periodicals(item,state,i){
  const {tier,scope,publisher,source:page}=item.data;
  const items=appExamples.journal.entries;
  const over=work("journal","prefs");
  const cover=div("journal-cover tier-"+tier,span("CCF"),strong(tier),span(item.label));
  function record(j){
    const a=items[j],d=a.data;
    const open=pressed(button(null,()=>{closePop();selectEntry(j);},"","journal-line"),j===i);
    open.append(span(d.tier,"tier-mark tier-"+d.tier),div("inspect-title",strong(a.title),note(L(a.label)+" · "+d.publisher+" · "+L(d.source))),glyph("right"));
    return open;
  }
  const mark=pressed(button(state.compare?["移出对比","Remove"]:["加入对比","Compare"],()=>{state.compare=!state.compare;update();},state.compare?"tick":"add"),state.compare);
  const picked=[0,1,2].filter(j=>work("journal",j).compare);
  const compare=button(t("对比清单 ("+picked.length+")","Shortlist ("+picked.length+")"),()=>{
    const matrix=sampleTable({head:[["期刊","Journal"],["类别","Class"],["出版社","Publisher"],["目录页","Page"]],rows:picked.map(j=>{
      const {label,data}=items[j];
      return [label,data.tier,data.publisher,L(data.source).match(/([0-9]+)[^0-9]*$/)?.[1]||L(data.source)];
    })});
    matrix.setAttribute("aria-label",t("期刊对比","Journal comparison"));
    const detail=div("journal-picks");
    picked.forEach(j=>{
      const line=record(j);
      line.querySelector(".studio-muted").textContent=L(items[j].label);
      detail.append(line);
    });
    const clear=button(["清空对比","Clear list"],()=>{
      for(const j of picked)work("journal",j).compare=false;
      closePop();update(["对比清单已清空","Shortlist cleared"]);
    },"reset","clear-journals");
    popup(["期刊对比","Compare journals"],stack(hint(["CCF 第七版 · 人工智能 · 期刊","CCF 7th edition · Artificial intelligence · Journals"]),matrix,
      n("h3","studio-label",["查看期刊","Open a journal"]),detail),[clear,button(["关闭","Close"],closePop)],"compare-pop journal-comparison");
  },"layers");
  compare.disabled=!picked.length;
  const tierFilter=segment([["*",["全部","All"]],["A","A"],["B","B"],["C","C"]],over.tier||"*",k=>{over.tier=k;update();});
  const selected=[0,1,2].filter(j=>!over.tier||over.tier==="*"||items[j].data.tier===over.tier);
  return stack(div("journal-summary",cover,stack(strong(L(item.label)+" · "+t("CCF "+tier+" 类","CCF "+tier)),
    fieldList([[["领域","Field"],scope],[["出版社","Publisher"],publisher],[["出处","Source"],page]],"journal-meta"))),
    row(mark,compare),row(label(["目录选摘","Selected journals"]),space(),tierFilter),list(...selected.map(record)));
}
function patentFigure(i){
  const diagram=document.createElementNS("http://www.w3.org/2000/svg","svg");
  diagram.setAttribute("viewBox","0 0 330 194");diagram.setAttribute("aria-hidden","true");
  // Three original line drawings. Solid outlines, center lines, and a dashed folded position.
  const outlines=[
    ["M64 18h25v158H64ZM89 86h27v28H89M114 92h128v-22h12v33H114M107 114v12h56v-23M100 114v25h72v-36M94 32h-9m9 126h-9",
      "M107 88V19h13v69M123 26q53 3 61 56m-7-7 7 9 6-10M47 18h-9v158h9M148 114q0 55 60 55t60-55"],
    ["M75 102a90 67 0 1 0 180 0 90 67 0 1 0-180 0M75 102v11a90 67 0 1 0 180 0v-11M112 78v28a53 38 0 1 0 106 0V78M112 78a53 38 0 1 0 106 0 53 38 0 1 0-106 0M166 56v-15h-5v15zm-42 47v25m14-18v28m15-23v28m15-26v26m15-28v27m16-34v26m13-37v27M86 99h12m-4-25 9 4m137 23h-11m5-25-9 5",
      "M103 34Q166-1 226 34m-5-12 7 13-16 1M165 10v169M45 101h242"],
    ["M33 107l69 31 51-26-70-30zM33 107v25l69 31 51-25v-26m-51 26v25M59 118V78q0-17 15-24l25-12 13 6-28 14q-11 4-11 21v40M111 49v42M177 76l69 31 51-26-70-30zM177 76v25l69 31 51-25V81m-51 26v25M202 87V47q0-17 15-24l25-12 13 6-28 14q-11 4-11 21v40M254 17v42M151 119l15-7v13l-13 6m24-46-13 6v11l13-6",
      "M29 154l116-57m18 9 48-21m-64 9 46-22M100 175l69-34m68-1 72-36"]
  ][i];
  outlines.forEach((d,j)=>{
    const path=document.createElementNS(diagram.namespaceURI,"path");path.setAttribute("d",d);path.setAttribute("fill","none");
    path.setAttribute("stroke","currentColor");path.setAttribute("stroke-width",j?"1.35":"2");path.setAttribute("stroke-linejoin","round");
    if(j)path.setAttribute("stroke-dasharray","5 4");
    diagram.append(path);
  });
  return div("patent-figure",diagram,span("FIG. 0"+(i+1)));
}
function patents(item,state,i){
  const {kind,summary,stages}=item.data;
  const art=button(null,()=>popup(item.title,stack(patentFigure(i),para(summary),hint(["概念示意图 · 非正式专利附图","Concept sketch · For demonstration only"])),[button(["关闭","Close"],closePop)],"compare-pop"),"","patent-view");
  nameControl(art,["放大示意图","Enlarge drawing"]);art.append(patentFigure(i),glyph("expand"));
  const selected=state.step??stages.length-1;
  const detail=[
    ["已登记摘要和结构示意图，材料已收齐。","Summary and drawings received. The submission is on file."],
    ["已进入结构说明和附图的核对环节。","The structural description and drawings are under review."],
    ["授权记录已归档，可回看之前的办理节点。","Grant archived. Select an earlier milestone to review it."]
  ][selected];
  const rail=div("milestones");
  stages.forEach(([time,stage],j)=>{
    const step=pressed(button(null,()=>{state.step=j;update();},"","milestone"),j===selected);
    step.append(note(time),span(""),strong(stage));rail.append(step);
  });
  return stack(div("patent-brief",art,stack(row(chip(kind),note(["模拟档案","Sample file"])),para(summary),
    pressed(button(state.follow?["已关注进度","Following"]:["关注进度","Follow"],()=>{state.follow=!state.follow;update(state.follow?["已在本页关注","Following on this page"]:["不再关注","Unfollowed"]);},"bell"),state.follow))),
    label(["办理记录","Timeline"]),rail,div("stage-detail",strong(stages[selected][1]),para(detail)));
}

// Simulated campus services. No personal information or external submissions.
function checklist(item,state,i){
  const {deadline,items}=item.data, health=item.app==="health";
  const checked=(state.checked ||= items.map(x=>x[1]));
  const done=checked.filter(Boolean).length, all=done===items.length;
  const proof=!!state.filed||health&&i===1;
  const openReceipt=()=>openPaper(applicationSlip(item.app,i));
  const submit=primary(proof?["查看回执","View slip"]:["模拟提交","Submit locally"],()=>{
    if(proof){openReceipt();return;}
    ask(["核对材料","Review materials"],["三项材料都已勾选，确认生成本页模拟回执？","All three items are checked. Create a demo receipt?"],["生成回执","Create slip"],()=>{
      state.filed=true;update(["回执已生成","Receipt created"]);openReceipt();
    });
  },proof?"receipt":"send");
  submit.disabled=!all;
  const ticks=list();
  items.forEach(([title],j)=>{
    const ready=checked[j];
    const tick=toggleLine(title,ready,value=>{
      checked[j]=value;
      if(j===2){
        if(!value)delete state.imported;
        else if(!health&&i===0)state.imported=mailReceipts[0];
        else if(health&&i===2)state.imported=availablePapers().find(v=>v.id==="tray1");
      }
      update();
    },ready?["已核对","Checked"]:["待核对","Pending"]);
    tick.querySelector("input").disabled=proof||(health&&i===2&&j===2&&!ready&&!work("tray",1).filed);
    tick.classList.add(ready?"done":"pending");ticks.append(tick);
  });
  const back=button(["重新填写","Edit again"],()=>{state.filed=false;update();},"edit");
  const link=health?[action("app",0),action("health",0),action("tray",1)][i]:[action("message",0),action("app",0),action("message",2)][i];
  return stack(div("check-header "+(health?"health":"student"),row(glyph(health?"health":"tray"),label(health?["医保服务记录","Insurance filing"]:["申请材料","Application documents"]),space(),chip(deadline)),
    meter(done,items.length,proof?["办结","Complete"]:all?["材料齐全","Ready to file"]:["办理进度","Progress"])),ticks,
    paperControl(item,state,i),
    row(link,space(),state.filed?back:null,submit),
    hint(!all?["全部核对后可以生成模拟回执。","Check all items to create a sample receipt."]:localOnly()));
}
function residence(item,state,i){
  const {facts}=item.data;
  const desk=div("residence-form",row(glyph("home"),strong(i===1?["公共区域 · 报修单","Common space · Repair"]:["向阳苑 · 住宿服务","Sun Court · Housing"]),space(),chip(item.label)),fieldList(facts,"service-fields"));
  if(i===1){
    const steps=[["已受理","Received"],["已派单","Assigned"],["待检修","Visit due"]];
    const timeline=div("repair-flow",...steps.map((s,j)=>div(j<2?"done":"next",glyph(j<2?"tick":"time"),strong(s))));
    const message=input(["补充说明","Add a note"],state.message||"",true,240);message.rows=2;
    message.placeholder=t("补充故障位置或现象…","Describe the location or the issue…");
    message.addEventListener("input",()=>{state.message=state.searchText=message.value;});
    return stack(desk,timeline,fieldBox(["报修备注 · 本页保存","Repair notes · This page"],message),
      row(reminderButton("home",i,facts[2][1],facts[0][1]),seeReminders()));
  }
  const options=i===0?["09:00–10:00","10:00–11:00","11:00–12:00"]:[["周一上午","Monday morning"],["周一下午","Monday afternoon"],["周二上午","Tuesday morning"]];
  const chosen=state.slot;
  const slots=div("slot-choices");
  options.forEach((option,j)=>{
    const choice=pressed(button(option,()=>{state.slot=j;update();},chosen===j?"tick":"time"),chosen===j);
    choice.disabled=!!state.confirmed;slots.append(choice);
  });
  const slot=[0,1].map(j=>(i===0?["开学前周日","Sun before term"]:["假期第一周","Break week 1"])[j]+" · "+(Array.isArray(options[chosen])?options[chosen][j]:options[chosen]));
  const place=i===0?facts[0][1]:facts[1][1];
  const apply=primary(state.confirmed?["更换时段","Change slot"]:["确认时段","Confirm slot"],()=>{
    state.confirmed=!state.confirmed;delete reminders()["home"+i];
    if(state.confirmed)state.slip={id:"home"+i,app:"home",index:i,name:item.label,rows:[[["时段","Time"],slot],[["地点","Place"],place]]};
    else delete state.slip;
    update(state.confirmed?["已保留入住时段","Time slot saved"]:["请重新选择时段","Select a new slot"]);
  },state.confirmed?"edit":"tick");
  apply.disabled=chosen===undefined;
  return stack(desk,label(["选择入住时段","Select an arrival time"]),slots,
    state.confirmed?receipt(["入住时段确认单","Arrival time confirmation"],[[["时段","Time"],slot],[["地点","Place"],place]]):null,
    row(state.confirmed?reminderButton("home",i,slot,place):hint(localOnly()),space(),apply));
}
const yuan=value=>"¥"+value.toFixed(2);
function finance(item,state,i){
  const {status,items}=item.data;
  const checked=(state.checked ||= items.map(()=>false));
  const total=items.reduce((sum,r)=>sum+r[1],0);
  const sum=items.reduce((sum,r,j)=>sum+(checked[j]?r[1]:0),0);
  const heading=[["实付金额","Amount paid"],["账单金额","Total billed"],["退回金额","Refund amount"]][i];
  const lines=list();
  items.forEach(([name,amount],j)=>{
    const el=toggleLine(name,checked[j],v=>{checked[j]=v;update();},yuan(amount));
    if(checked[j])el.classList.add("done");lines.append(el);
  });
  const all=checked.every(Boolean);
  const tickAll=button(all?["清空勾选","Clear all"]:["全部勾选","Check all"],()=>{checked.fill(!all);update();},all?"reset":"tick");
  function details(){
    const data=sheetRows(2);
    const left=data.reduce((s,r)=>s+r[1],0)-total;
    if(i===0)return stack(sampleTable({head:[["项目","Cost"],["账单","Bill"],["表格实付","Sheet"],["差额","Difference"]],
      rows:items.map(([,amount],j)=>[data[j][0],amount,data[j][2],data[j][2]-amount])}),summaryLine(["预算扣除账单后","Budget less bill"],yuan(left)));
    if(i===1)return stack(sampleTable({head:[["项目","Item"],["数量","Qty"],["单价","Unit price"],["小计","Subtotal"]],
      rows:items.map(([name,amount])=>[name,24,yuan(amount/24),yuan(amount)])}),summaryLine(["每份手册","Per copy"],yuan(total/24)));
    return stack(fieldList(items.map(([name,value])=>[name,yuan(value)])),summaryLine(["计入布展支出","Exhibition expenses"],yuan(0)),
      hint(["押金原路退回，单独核对。","Deposits are reconciled separately from expenses."]));
  }
  const inspect=button([["对照预算表","Check budget"],["查看单价","Unit prices"],["核对退款","Refund details"]][i],()=>{
    const sync=i===0&&billMismatches().length?[billButton()]:[];
    popup(item.title,details(),[button(["返回","Back"],closePop),[action("table",2),action("chat",2),action("columns",2)][i],...sync],"compare-pop");
  },"table");
  return stack(div("cash-ledger",row(div("amount-due",note(heading),strong(yuan(total))),space(),chip(status)),row(label(["逐项核对","Line items"]),space(),tickAll),lines,
    summaryLine(["已核对","Checked"],yuan(sum)),summaryLine(["待核对","Remaining"],yuan(total-sum))),
    row(inspect,space(),all?chip(["核对完成","Reconciled"]):note(t("还有 "+checked.filter(v=>!v).length+" 项",checked.filter(v=>!v).length+" remaining"))));
}
function careers(item,state,i){
  const {time,place,bring,status}=item.data;
  const activeLabel=state.cancelled?(i===0?["已取消","Canceled"]:["已退出候补","Left waitlist"]):status;
  const ticket=div("career-ticket",div("ticket-main",row(chip(activeLabel),space(),glyph("case")),
    strong(item.label),row(glyph("calendar"),span(time)),row(glyph("pin"),span(place))),
    div("career-stub",span(["活动凭条","DEMO PASS"]),div("ticket-bars"),note(["仅供演示","Simulation"])));
  const manage=button(state.cancelled?(i===0?["重新预约","Book again"]:["加入候补","Join waitlist"]):
    (i===0?["取消预约","Cancel booking"]:["退出候补","Leave waitlist"]),()=>{
      if(state.cancelled){state.cancelled=false;update(["已恢复模拟记录","Demo record restored"]);return;}
      ask(["更新预约","Update booking"],i===0?["取消这条模拟预约及其提醒？","Cancel this booking and its reminder?"]:["退出本次模拟候补？","Leave this waitlist?"],["确认","Confirm"],()=>{
        state.cancelled=true;delete reminders()["case"+i];update();
      });
    },state.cancelled?"add":"reset");
  const requirements=[
    [["已选两件代表作","Selected two projects"],["合并为一份 PDF","Combined into one PDF"]],
    [["一页版简历","One-page résumé"],["项目演示稿","Project slides"]],
    [["准备自用耳机（可选）","Bring headphones (optional)"]]
  ][i];
  const prep=(state.prep ||= []);
  return stack(ticket,row(i!==2?manage:null,space(),!state.cancelled&&i!==1?reminderButton("case",i,time,place):null,
    i!==1?seeReminders():null),i===1&&!state.cancelled?hint(["候补尚未转正，确认后再加入日历。","Waitlist only. Add the interview once confirmed."]):null,
    panel(row(label(["准备清单","Preparation"]),space(),note(bring)),...requirements.map((text,j)=>toggleLine(text,prep[j],v=>{prep[j]=v;}))));
}

// Read the canonical materials and write back through the same task plan.
const operations = {
  schedule:{note:["slot"],calendar:["event"],message:["mail"]},
  claim:{table:["fares","hotel"],wallet:["total"]},
  lab:{folder:["epoch"],note:["accuracy","trend"]},
  blind:{folder:["edition"],note:["remove"],cloud:["share"]}
};
function taskWorkspace(item){
  const {taskKey:key,app}=item;
  const attempt=runs.get(key);
  const task=cases[key];
  const data=materialsFor(key);
  const index=data.findIndex(x=>x.app===app);
  const sheet=item.paint();
  const steps=task.steps.filter(step=>operations[key][app]?.includes(step.key));
  function go(other){
    if(route.task)selectEntry(other);
    else jump(other,key);
  }
  const links=div("task-links");
  const next=data[(index+1)%data.length],prev=data[(index-1+data.length)%data.length];
  links.append(button(prev.label,()=>go(prev.app),"left","previous-file"),space(),note((index+1)+" / "+data.length),space(),button(next.label,()=>go(next.app),next.app,"next-file"));
  function change(step,value){
    attempt.plan[step.key]=value;attempt.checked=false;
    if(current===key){builtFor="";renderScene();queueNav();}
    update(["已同步到本次推演","Task updated"]);
  }
  function choices(step){
    const currentValue=attempt.plan[step.key];
    const field=div("task-control",row(strong(step.title),note(step.hint)));
    field.dataset.write=step.key;
    if(step.type==="amount"){
      const amount=input(["申请金额","Claim amount"],currentValue,false,12);
      amount.inputMode="numeric";amount.placeholder="0";
      const error=para("","studio-error");
      const apply=primary(["填入申请","Apply"],()=>{
        const value=amount.value.trim().normalize("NFKC");
        if(!validAmount(value)){amount.setAttribute("aria-invalid","true");amount.focus();
          error.textContent=t("请输入 0 至 9999 之间的整数。","Enter an integer from 0 to 9999.");return;}
        change(step,String(+value));
      },"tick");
      amount.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing)apply.click();});
      field.append(div("claim-input",strong("¥"),amount,apply),error);
    }else{
      const group=div("task-choices");
      for(const [value,name] of step.options){
        const multi=step.type==="multi", selected=multi?currentValue.includes(value):value===currentValue;
        const text=step.key==="mail"&&value==="send"?["模拟发送","Simulate send"]:name;
        const b=pressed(button(text,()=>{
          if(multi)change(step,selected?currentValue.filter(v=>v!==value):[...currentValue,value]);
          else change(step,selected?null:value);
        },selected?"tick":""),selected);
        b.dataset.choice=value;group.append(b);
      }
      field.append(group);
    }
    return field;
  }
  const editor=steps.length?div("task-editor",...steps.map(choices)):null;
  const view=div("task-surface task-"+app,sheet);
  if(app==="pin")return stack(mapView(sheet,"rehearsal",work("pin","schedule"),button(["实验课表","Timetable"],()=>go("cap"),"cap")),links);
  if(app==="table"&&key==="lab"){
    const show=work("table","lab");
    const chart=div("run-comparison");
    for(const {epoch,training,validation} of checkpoints){
      const bars=stack();
      for(const [name,value] of [[["训练","Train"],training],[["验证","Valid."],validation]]){
        const line=n("i");line.style.width=value+"%";
        bars.append(div("metric-bar",note(name),div("meter-rail",line),strong(value+"%")));
      }
      chart.append(div("bar-pair",strong(epochName(epoch)),bars));
    }
    return stack(segment([["table",["数据","Data"],"table"],["chart",["对比","Chart"],"chart"]],show.tab||"table",v=>{show.tab=v;update();}),
      show.tab==="chart"?chart:view,links);
  }
  if(app==="pdf"){
    const zoom=work("pdf","claim");
    if(zoom.large)view.classList.add("large");
    return stack(row(chip(["原始凭证","Original receipts"]),space(),pressed(button(["放大","Enlarge"],()=>{zoom.large=!zoom.large;update();},"search"),zoom.large)),view,links);
  }
  return stack(view,editor,links);
}

// The atlas suggests an interaction. Shareable fragments identify an app only.
const invitations={
  folder:["选中项目文件，把副本发到聊天草稿。","Select a project file and attach it to a chat draft."],
  note:["试着改一段展览导语，再调整字号。","Edit the exhibit text and change the font size."],
  table:["改一下可用数，看看成果幻灯片里的图表。","Change a clip count and check the results slide."],
  slides:["换个演示主题，写下备注，再放映一遍。","Try a theme, add notes and present the slides."],
  pdf:["翻到第二页，核对展板尺寸，写一条批注。","Check the poster size on page two and leave a note."],
  cloud:["比较手册的不同版本，试着恢复旧版。","Compare guide revisions and restore an earlier version."],
  message:["将场地预约回执带入社团展览备案。","Use the booking confirmation to file the exhibit."],
  chat:["引用一条消息，再去云盘确认手册版本。","Quote a message and check the guide revision in Drive."],
  calendar:["查看周四的冲突，按建议空档调整日程。","Move a Thursday event into a suggested free slot."],
  pin:["按步行时间，给布展日程加个出发提醒。","Plan a walk to the hall and set a departure reminder."],
  columns:["选择借用设备和领取时段，生成模拟回执。","Choose equipment and a pickup slot for a sample slip."],
  app:["勾选本次需要的学籍字段，预览核验信息。","Choose which student record fields to preview."],
  bell:["把校园展览的开放时间加入日历。","Add an exhibition reminder to the calendar."],
  notice:["核对调课通知，再到课表里找新的上课时间。","Check the updated class time in the timetable."],
  book:["选两门课，对比一下学分和上课时间。","Shortlist two courses and compare credits and times."],
  cap:["在学分进度中试算本学期还差几分。","Estimate remaining credits under Progress."],
  atom:["从研究报告打开原始统计，记下核对意见。","Open the source counts and leave an archive note."],
  journal:["筛选期刊等级，核对出版社与 CCF 目录页码。","Filter journals and compare publishers and CCF pages."],
  bulb:["放大结构示意图，回看各阶段的办理进度。","Enlarge a sketch and review its timeline."],
  tray:["查收场地确认邮件，再补齐活动申请材料。","Check the venue email and complete the filing."],
  home:["选好入住时段，给自己加一条日历提醒。","Choose a move-in slot and add a reminder."],
  health:["从学生事务领取在读证明，再补交材料。","Use an enrollment slip from Student Affairs to file missing documents."],
  wallet:["逐笔核对布展支出，再与预算表对账。","Check each expense against the budget sheet."],
  case:["查看活动地点，把已预约的活动加入日历。","Find the venue and add your booking to the calendar."]
};
function sharedApp(){
  return allApps.find(key=>location.hash==="#app-"+key);
}
function replaceAppHash(hash){
  if(location.hash===hash)return;
  try { history.replaceState(history.state,"",hash); } catch { /* Fragment updates are optional. */ }
}
function openSharedApp(){
  const key=sharedApp();
  if(!key)return;
  if(appWindow.open&&route.app===key)return;
  const set=appSets.findIndex(items=>items.some(item=>item.dataset.app===key));
  if(set===-1)return;
  group=set;
  picked[set]=appSets[set].findIndex(item=>item.dataset.app===key);
  renderAtlas();
  get("#atlas").scrollIntoView({block:"start",behavior:"instant"});
  if(pop.open)closePop();
  if(appWindow.open)visit({app:key,id:0});
  else openStudio({app:key,id:0},openApp);
  queueNav();
}
window.addEventListener("hashchange",openSharedApp);
queueMicrotask(openSharedApp);

// The index, in-app launcher and search use the same record identifiers.
const centerTrigger=get("#directory-open");
centerTrigger.prepend(glyph("search"));
centerTrigger.addEventListener("click",()=>showLauncher("apps",true));
get("#quick-find").addEventListener("click",()=>showLauncher("apps",true));
const recentlyOpened=[];
function pruneRecent(app){
  for(let i=recentlyOpened.length-1;i>=0;i--){
    if(recentlyOpened[i].startsWith(app+":"))recentlyOpened.splice(i,1);
  }
}
function remember(item){
  const key=starId(item),pos=recentlyOpened.indexOf(key);
  if(pos===0)return;
  if(pos>0)recentlyOpened.splice(pos,1);
  recentlyOpened.unshift(key);
  if(recentlyOpened.length>16)recentlyOpened.pop();
}
function openLocation(app,id=0,returnTo=centerTrigger){
  closePop();
  if(appWindow.open){
    if(route.app===app&&route.id===id){
      if(appWindow.classList.contains("search-open"))showSearch(false);
      paint(false);
    }else jump(app,id);
  }else{
    const idx=appSets.findIndex(group=>group.some(el=>el.dataset.app===app));
    if(idx===-1)return;
    group=idx;
    picked[idx]=appSets[idx].findIndex(el=>el.dataset.app===app);
    renderAtlas();
    openStudio({app,id},returnTo);
  }
}
function recordsEverywhere(){
  const all=allApps.flatMap(app=>records({app}));
  return new Map(all.map(record=>[starId(record),record]));
}
const searchKey=value=>String(value??"").normalize("NFKC").toLowerCase().replace(/\s+/g," ").trim();
function indexText(obj){
  if(obj==null||typeof obj==="boolean")return "";
  if(typeof obj==="object")return Object.values(obj).map(indexText).join(" ");
  return String(obj);
}
function visibleText(obj){
  if(obj==null||typeof obj==="boolean")return "";
  if(Array.isArray(obj)&&obj.length===2&&obj.every(value=>typeof value==="string")&&/[\u4e00-\u9fff]/.test(obj[0])&&!/[\u4e00-\u9fff]/.test(obj[1]))return L(obj);
  if(typeof obj==="object")return Object.values(obj).map(visibleText).filter(Boolean).join(" · ");
  return String(obj);
}
function searchRecord(item){
  const {app,taskKey,originalIndex:i}=item;
  const title=displayTitle(item), tag=liveTag(item);
  const prefix=taskKey?caseName(taskKey):L(item.label);
  const description=appName(app)+" · "+prefix;
  const state=taskKey?{}:work(app,i);
  let info=item.data;
  if(!taskKey&&app==="pin"){
    const {distance,mins,door}=item.data;
    info=[t("步行 "+distance+" 米",distance+" m walk"),t(mins+" 分钟",mins+" minutes"),door];
  }
  if(!taskKey)switch(app){
    case "calendar":
      if(state.events)info=state.events.map(event=>[event.slot,event.name,event.place,
        event.buffer===undefined?null:clockLabel(routeTimes(event).leave)+t(" 出发"," departure")]);
      break;
    case "folder":
      info=item.data.files.map(([,name,size],j)=>[state.names?.[j]||name,size]);break;
    case "table":info=[item.data.head,sheetRows(i)];break;
    case "note":info=state[language]||item.data;break;
    case "cloud":info=[item.data,...(state.restores||[])];break;
    case "message":info=[item.data,mailReceipts[i].name];break;
    case "cap":
      if(i===0){
        const week=state.week||8;
        info=[t(week===8?"第八周":"第九周","Week "+week),...[2,0,1].map(course=>meeting(course,week)).map(({name,when,place})=>[name,when,place])];
      }
      break;
  }
  const extra=["note","calendar","folder"].includes(app)?"":state.searchText;
  const body=taskKey?item.paint().textContent:visibleText(info);
  const content=[body,extra].filter(Boolean).join(" · ");
  const head=searchKey([title,description,tag].join(" "));
  return {item,title,description,tag,head,content,
    text:searchKey([head,content,indexText(item.title),indexText(item.label),indexText(info),app].join(" "))};
}
function excerpt(value,words){
  const s=String(value??""),base=searchKey(s);
  const matches=words.map(w=>base.indexOf(w)).filter(i=>i>=0);
  let start=matches.length?Math.max(0,Math.min(...matches)-24):0;
  if(start>0){
    const segment=s.indexOf(" · ",start);
    if(segment>=0&&segment+3<Math.min(...matches))start=segment+3;
    if(/[\uDC00-\uDFFF]/.test(s[start]))start++;
  }
  const end=Math.min(s.length,start+110);
  return (start?"…":"")+s.slice(start,end)+(end<s.length?"…":"");
}
function highlight(el,text,words){
  const raw=String(text),base=raw.toLowerCase();
  if(!words.length){el.textContent=raw;return el;}
  let start=0;
  while(start<raw.length){
    let pos=-1,size=0;
    for(const w of words){
      const found=base.indexOf(w,start);
      if(found!==-1&&(pos===-1||found<pos)){pos=found;size=w.length;}
    }
    if(pos<0||!size){el.append(raw.slice(start));break;}
    el.append(raw.slice(start,pos),n("mark","",raw.slice(pos,pos+size)));
    start=pos+size;
  }
  return el;
}
function directoryRow(entry,words=[],extra=null){
  const {item,title,description,tag,content}=entry;
  const id=item.taskKey||item.originalIndex;
  const line=div("directory-row");
  const open=button(null,()=>{
    if(item.app==="calendar"&&!item.taskKey)work("calendar","prefs").view="day";
    if(item.app==="folder"&&!item.taskKey&&words.length){
      const state=work("folder",id);
      const pos=item.data.files.findIndex(([,name,size],j)=>{
        const value=searchKey(indexText(state.names?.[j]||name)+" "+size);
        return words.some(word=>value.includes(word));
      });
      if(pos!==-1)state.selected=pos;
    }
    if(item.app==="atom"&&!item.taskKey&&words.some(word=>searchKey(work("atom",id).notes).includes(word)))work("atom",id).view="notes";
    openLocation(item.app,id);
  },"","directory-record");
  open.dataset.tone=theme[item.app];open.dataset.recordId=starId(item);
  const text=div("directory-record-copy",highlight(strong(""),title,words),
    highlight(note(""),description+" · "+tag,words));
  if(words.length&&words.some(term=>searchKey(content).includes(term)))text.append(highlight(span("","match-excerpt"),excerpt(content,words),words));
  open.append(div("switch-emblem",glyph(item.app)),text);
  if(item.taskKey)open.append(chip(["推演","Task"]));
  if(!extra)open.append(glyph("right"));
  line.append(open);
  if(extra)line.append(extra);
  return line;
}
function appGrid(matches){
  const groupsRoot=div("switch-results");
  appSets.forEach((apps,index)=>{
    const name=clusters[index].getAttribute("aria-label");
    const keys=apps.map(el=>el.dataset.app).filter(k=>matches.every(w=>searchKey(appName(k)+" "+name+" "+k).includes(w)));
    if(!keys.length)return;
    const grid=div("switch-grid");
    for(const key of keys){
      const pick=button(null,()=>openLocation(key,lastOpened.get(key)??0),"","switch-item");
      pick.dataset.openApp=key;
      pick.dataset.tone=theme[key];
      pick.append(div("switch-emblem",glyph(key)),span(appName(key)));
      grid.append(pick);
    }
    groupsRoot.append(n("h3","studio-label",name),grid);
  });
  return groupsRoot;
}
function showLauncher(mode,focusSearch=false){
  const tabs=[["apps",["应用","Apps"],"apps"],["recent",["最近","Recent"],"time"],["saved",["收藏","Starred"],"star"],["papers",["材料夹","Files"],"folder"]];
  let selected=typeof mode==="string"?mode:"apps";
  const filter=input(["搜索应用、资料或推演","Search apps, records and tasks"],"",false,90);
  filter.id="campus-search";filter.type="search";
  filter.placeholder=t("搜索应用、资料或推演，例如「南门」","Search apps or records, e.g. “south entrance”");
  const announce=span("","directory-status");
  announce.setAttribute("role","status");
  const nav=div("directory-nav"),result=div("directory-results");
  const catalog=recordsEverywhere();
  let index;
  function switchTo(key){
    selected=key;filter.value="";show();
  }
  for(const [key,name,icon] of tabs){
    const el=button(name,()=>switchTo(key),icon);
    el.dataset.section=key;
    nav.append(el);
  }
  const examples=div("search-examples",note(["试试","Try"]));
  for(const text of [["南门","South entrance"],["彩排","Rehearsal"],["报销","Claim"]]){
    examples.append(button(text,()=>{filter.value=L(text);show();if(!mobile.matches)filter.focus();},"","search-example"));
  }
  const header=div("directory-header",div("directory-search",glyph("search"),filter),nav);
  function show(){
    const words=searchKey(filter.value).split(" ").filter(Boolean);
    result.replaceChildren();
    result.scrollTop=0;
    content.scrollTop=0;
    for(const el of nav.children)pressed(el,!words.length&&el.dataset.section===selected);
    if(words.length){
      index ||= [...catalog.values()].map(searchRecord);
      const matches=index.filter(entry=>words.every(word=>entry.text.includes(word)));
      const weight=entry=>words.reduce((n,w)=>n+(searchKey(entry.title).includes(w)?3:entry.head.includes(w)?2:0),0);
      matches.sort((a,b)=>weight(b)-weight(a));
      const apps=appGrid(words),buttons=[...apps.querySelectorAll("[data-open-app]")],count=buttons.length;
      const covered=new Set([...buttons.map(el=>el.dataset.openApp),...matches.map(entry=>entry.item.app)]).size;
      announce.textContent=t(covered+" 个应用 · "+matches.length+" 条资料",
        covered+(covered===1?" app · ":" apps · ")+matches.length+(matches.length===1?" record":" records"));
      result.append(div("directory-heading",announce,button(["清空搜索","Clear"],()=>{switchTo(selected);filter.focus();},"close","minor")));
      if(count)result.append(apps);
      if(matches.length)result.append(div("directory-list",...matches.map(entry=>directoryRow(entry,words))));
      if(!count&&!matches.length)result.append(div("studio-empty",glyph("search"),strong(["没有符合条件的内容","No matches"]),examples));
    }else if(selected==="apps"){
      result.append(appGrid([]),examples);
    }else if(selected==="papers"){
      result.append(paperShelf());
    }else{
      const recent=selected==="recent";
      const ids=(recent?recentlyOpened:[...starred]).filter(k=>catalog.has(k));
      if(!ids.length){
        result.append(div("studio-empty",glyph(recent?"time":"star"),strong(recent?["还没打开过资料","No recent records"]:["还没有收藏","No stars yet"]),
          hint(recent?["这里会保留最近打开的 16 条资料，刷新后清空。","Your last 16 records appear here until you reload."]:["点资料标题旁的星标，即可在这里查看。","Use the star beside a record’s title to save it here."]),
          button(["浏览应用","Browse apps"],()=>switchTo("apps"),"apps")));
        return;
      }
      const legend=recent?t("最近打开","Recently opened"):t("我的收藏","Starred records");
      const pieces=ids.map(id=>{
        const remove=tool(recent?"close":"star",recent?["移除历史","Remove from recent"]:["取消收藏","Unstar"],()=>{
          if(recent)recentlyOpened.splice(recentlyOpened.indexOf(id),1);
          else{
            starred.delete(id);
            if(appWindow.open){
              favoriteOnly=false;renderList();
              if(id===starId(active)){
                const b=recordDeck.querySelector(".record-star");pressed(b,false);nameControl(b,["收藏","Star"]);
              }
            }
          }
          const top=result.scrollTop;show();result.scrollTop=top;
          nav.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
        },"minor");
        if(!recent)pressed(remove,true);
        return directoryRow(searchRecord(catalog.get(id)),[],remove);
      });
      result.append(div("directory-heading",strong(legend+" · "+ids.length),recent?button(["清空记录","Clear recent"],()=>{recentlyOpened.length=0;show();},"reset","minor"):null),div("directory-list",...pieces));
    }
  }
  filter.addEventListener("input",show);
  const body=div("directory",header,result);
  popup(["应用中心","App center"],body,[],"switch-grid-pop");
  show();
  if(focusSearch||!mobile.matches)filter.focus();
  popKeys=e=>{
    if(e.isComposing)return;
    const targets=[...result.querySelectorAll(".switch-item,.directory-record,.paper-item,.search-example")];
    if(e.key==="Enter"&&e.target===filter){e.preventDefault();targets.find(el=>!el.classList.contains("search-example"))?.click();return;}
    if(e.key==="Escape"&&filter.value){e.preventDefault();switchTo(selected);filter.focus();return;}
    if(!["ArrowUp","ArrowDown"].includes(e.key))return;
    const i=targets.indexOf(e.target);
    if(i===-1&&e.target!==filter)return;
    e.preventDefault();
    const next=i+(e.key==="ArrowUp"?-1:1);
    if(next<0)filter.focus();else targets[next]?.focus();
  };
}
document.addEventListener("keydown",event=>{
  if(event.defaultPrevented||event.isComposing||event.repeat||!(event.ctrlKey||event.metaKey)||event.key.toLowerCase()!=="k")return;
  if(pop.open){
    const box=pop.querySelector("#campus-search");
    if(box){event.preventDefault();box.focus();box.select();}
    return;
  }
  if(!appWindow.open){
    if(document.querySelector("dialog[open]"))return;
    const b=get("#atlas").getBoundingClientRect();
    if(b.top>innerHeight*.5||b.bottom<innerHeight*.5)return;
  }
  event.preventDefault();showLauncher("apps",true);
});

// A snapshot is made when a file is attached. Nothing is read from the visitor's device.
function projectFile(folder,index){
  const [icon,originalName,size]=source("folder",folder).data.files[index];
  const name=work("folder",folder).names?.[index]||originalName;
  const file={icon,name,size,folder,index};
  if(icon==="note"){
    const doc=source("note",0).data;
    const copy=work("note",0)[language];
    file.text=copy?{...copy}:{heading:doc.heading,body:doc.body,callout:doc.callout};
  }else if(icon==="table"||icon==="picture"){
    file.head=source("table",0).data.head;
    file.rows=sheetRows(0);
  }else if(icon==="slides"){
    file.deck=[0,1,2].map(slideData);file.rows=sheetRows(0);
  }else if(icon==="pdf")file.pages=appExamples.pdf.entries.map(entry=>entry.data);
  return file;
}
function previewCopy(file){
  const {name,icon,size}=file;
  if(icon==="audio")return audioPopup(name,file.folder===1?file.index:3);
  const area=stack(row(chip(["附件副本","Attachment copy"]),space(),note(size)));
  if(file.text){
    const {heading,body,callout}=file.text;
    area.append(div("copy-document",n("h3","",heading),para(body),para(callout)));
  }
  if(icon==="picture")area.append(listeningPoints(file.rows));
  else if(file.head)area.append(sampleTable(file,true));
  if(file.pages){
    file.pages.forEach(entry=>area.append(div("copy-section",strong(entry.heading),para(entry.body),hint(entry.callout))));
  }
  if(file.deck){
    let i=0;
    const slide=div("show-canvas"),bar=segment([[0,"01"],[1,"02"],[2,"03"]],0,show);
    function show(index){
      i=index;
      const page=sampleSlide(file.deck[i],i,file.rows);
      page.querySelector("h4").setAttribute("aria-level","3");
      slide.replaceChildren(page);
      [...bar.children].forEach((b,j)=>pressed(b,j===i));
    }
    show(0);area.append(bar,slide);
  }
  area.append(hint(["显示添加附件时的内容。修改工作文件不会改动这份副本。","This copy keeps the contents from when the attachment was added."]));
  popup(name,area,[button(["关闭","Close"],closePop)],"compare-pop");
}
function attachedCopy(file,remove){
  const open=button(null,()=>previewCopy(file),"","copy-open");
  open.append(div("file-emblem",glyph(file.icon)),div("inspect-title",strong(file.name),note(file.size)),glyph("eye"));
  return div("attached-copy",open,remove?tool("close",["移除附件","Remove attachment"],remove):null);
}
function filePicker(onPick){
  const area=div("attach-files");
  const tabs=segment([0,1,2].map(i=>[i,source("folder",i).label]),0,show);
  function show(i){
    [...tabs.children].forEach((b,j)=>pressed(b,j===i));
    area.replaceChildren();
    source("folder",i).data.files.forEach((_,j)=>{
      const file=projectFile(i,j);
      const pick=button(null,()=>{closePop();onPick(file);},"","pick-project-file");
      pick.dataset.fileKind=file.icon;
      pick.append(div("file-emblem",glyph(file.icon)),div("inspect-title",strong(file.name),note(file.size)),glyph("add"));
      area.append(pick);
    });
  }
  show(0);
  popup(["选择附件","Choose attachment"],stack(tabs,area,hint(["每条消息可附一个项目文件。文件和消息仅在本页模拟。","Attach one project file. Files and messages stay on this page."])),
    [button(["取消","Cancel"],closePop)],"picker-pop");
}
function attachControl(state,changed){
  const slot=div("draft-copy");
  function changeFile(file){
    state.draftFile=file;render();changed();
  }
  const add=button(["添加附件","Attach"],()=>filePicker(changeFile),"clip","attach-control");
  function render(){
    const file=state.draftFile;
    slot.hidden=!file;
    slot.replaceChildren();
    if(file)slot.append(attachedCopy(file,()=>changeFile(null)));
    add.replaceChildren(glyph("clip"),span(file?["更换附件","Replace"]:["添加附件","Attach"]));
  }
  render();
  return {add,slot,render};
}
function shareProjectFile(folder,index){
  const file=projectFile(folder,index);
  const options=div("share-choices");
  const tab=segment([["chat",["聊天","Chat"],"chat"],["message",["邮件","Email"],"message"]],"chat",show);
  function show(app){
    [...tab.children].forEach((b,j)=>pressed(b,j===(app==="chat"?0:1)));
    options.replaceChildren();
    appExamples[app].entries.forEach((item,i)=>{
      const state=work(app,i),existing=state.draftFile;
      const select=button(null,()=>{
        function insert(){
          state.draftFile=file;
          jump(app,i);
          const draft=recordDeck.querySelector("textarea");
          if(draft){draft.focus({preventScroll:true});draft.scrollIntoView({block:"nearest"});}
          say(["已添加到草稿，等待确认","Attached to draft"]);
        }
        if(existing)ask(["更换草稿附件","Replace draft attachment"],t("替换「"+L(existing.name)+"」？原草稿文字会保留。","Replace “"+L(existing.name)+"”? The draft text will stay."),["替换","Replace"],insert);
        else insert();
      },"","share-recipient");
      const name=app==="message"?item.data.from:item.label;
      select.append(span(L(name).slice(0,1),"role-emblem"),div("inspect-title",strong(name),note(item.title)));
      if(existing)select.append(glyph("clip"));
      select.append(glyph("right"));options.append(select);
    });
  }
  show("chat");
  popup(["添加到草稿","Attach to draft"],stack(row(glyph(file.icon),strong(file.name)),tab,options,
    hint(["选择会话或邮件，文件将放入回复框。你可以预览后再模拟发送。","Choose a thread, preview the file in the draft, then post it locally."])),[],"picker-pop");
}
// Filing cabinet. Service receipts are derived from the corresponding in-memory booking.
const mailReceipts=[
  {id:"venue",name:["场地预约回执","Venue confirmation"],rows:[
    [["场地","Venue"],["回声展厅 · 南门","Echo Hall · South entrance"]],[["布展","Setup"],["周五 14:00–16:00","Fri 14:00–16:00"]],[["开放","Entry"],["周六 09:30–16:00","Sat 09:30–16:00"]],[["状态","Status"],["场地服务台已确认","Confirmed by venue desk"]]]},
  {id:"equipment",name:["器材借用回执","Equipment reservation"],rows:[
    [["物品","Item"],["备用耳机 × 1","Spare headphones × 1"]],[["领取","Pickup"],["周五 09:00–10:00 · 东窗","Fri 09:00–10:00 · East desk"]],[["归还","Return"],["周一 12:00 前 · 西窗","Mon before 12:00 · West desk"]]]},
  {id:"shifts",name:["讲解排班表","Guide shifts"],rows:[
    [["早班","Early"],"09:15–13:00"],[["午班","Late"],"12:45–16:15"],[["交接","Handoff"],["12:45–13:00 · 服务台","12:45–13:00 · Help desk"]]]}
].map((item,i)=>({...item,app:"message",index:i}));
function applicationSlip(app,index){
  const {label,data}=source(app,index);
  const proof=app==="tray"&&index===1;
  const rows=proof?source("app",0).data.facts.slice():[[["批次或期限","Batch or deadline"],data.deadline],
    ...data.items.map(([name])=>[name,["已核对","Checked"]])];
  return {id:app+index,app,index,name:label,rows};
}
function availablePapers(){
  const list=[];
  for(const app of ["tray","health","columns","home"]){
    for(let i=0;i<3;i++){
      const state=work(app,i);
      if(state.slip)list.push(state.slip);
      else if(state.filed||(app==="health"&&i===1))list.push(applicationSlip(app,i));
    }
  }
  return [...list,...mailReceipts];
}
function applyPaper(file,app,i){
  const receiving=work(app,i);
  if(!receiving.filed){
    const data=source(app,i).data;
    const checked=(receiving.checked ||= data.items.map(item=>item[1]));
    checked[2]=true;receiving.imported=file;
  }
  openLocation(app,i);
  say(receiving.filed?["已完成办理","Already filed"]:["已带入材料，请核对","Attached for review"]);
}
function openPaper(file,backToShelf=false,actionsAllowed=true){
  const buttons=[];
  if(backToShelf)buttons.push(button(["材料夹","Files"],()=>showLauncher("papers"),"left"));
  const target=file.id==="venue"?["tray",0,["用于展览备案","Use for exhibit"]]:
    file.id==="tray1"?["health",2,["用于材料补交","Use for filing"]]:null;
  if(actionsAllowed){
    if(backToShelf)buttons.push(button(["查看来源","Source"],()=>openLocation(file.app,file.index),file.app));
    if(target&&!work(target[0],target[1]).filed)buttons.push(primary(target[2],()=>applyPaper(file,target[0],target[1]),"clip"));
  }
  if(!buttons.length)buttons.push(primary(["关闭","Close"],closePop));
  const cap=["合成示例，仅供本页操作，无证明效力。","Synthetic example for this page only. Not valid as proof."];
  popup(file.name,receipt(file.name,file.rows,cap),buttons,"paper-detail");
}
function paperShelf(){
  const box=stack(hint(["邮件回执和在本页办好的材料集中放在这里。刷新后恢复初始示例。","Find email confirmations and completed forms here. Reload to restore the examples."]));
  const all=availablePapers();
  for(const fromMail of [false,true]){
    const records=all.filter(f=>(f.app==="message")===fromMail);
    if(!records.length)continue;
    const files=div("directory-list");
    for(const file of records){
      const open=button(null,()=>openPaper(file,true),"","paper-item");
      open.dataset.paper=file.id;
      open.dataset.tone=theme[file.app];
      open.append(div("switch-emblem",glyph(file.app)),div("inspect-title",strong(file.name),note(appName(file.app)+" · "+L(source(file.app,file.index).title))),glyph("right"));
      files.append(open);
    }
    box.append(div("paper-group",n("h3","studio-label",fromMail?["邮件资料","From mail"]:["办事回执","Service receipts"]),files));
  }
  return box;
}
function paperControl(item,state,i){
  const fromMail=item.app==="tray"&&i===0;
  if(!fromMail&&!(item.app==="health"&&i===2))return null;
  if(state.imported){
    return div("proof-linked",glyph("clip"),strong(state.imported.name),space(),button(["查看","View"],()=>openPaper(state.imported,false,false),"eye","proof-preview"),
      state.filed?null:tool("close",["移除材料","Detach"],()=>{state.checked[2]=false;delete state.imported;update();}));
  }
  if(state.filed)return null;
  const file=fromMail?mailReceipts[0]:availablePapers().find(v=>v.id==="tray1");
  const text=fromMail?["从确认邮件带入回执","Use email confirmation"]:["带入在读证明","Use enrollment proof"];
  return file?button(text,()=>openPaper(file),"clip","bring-proof"):action("tray",1,["先办理在读证明","Get enrollment proof"]);
}

// Local clock times for these three synthetic days. No device calendar access.
const minutesOf=time=>Number(time.slice(0,2))*60+Number(time.slice(-2));
const clockLabel=minutes=>pad(Math.floor(minutes/60))+":"+pad(minutes%60);
const timePair=event=>event.slot.split("–").map(minutesOf);
const intervalsTouch=([a,b],[x,y])=>a<y&&x<b;
function timeBlocks(events){
  const points=new Map();
  for(const event of events){
    const [a,b]=timePair(event);
    points.set(a,(points.get(a)||0)+1);points.set(b,(points.get(b)||0)-1);
  }
  let count=0,last=0,minutes=0;
  const parts=[];
  for(const [time,change] of [...points].sort((a,b)=>a[0]-b[0])){
    if(count>0){
      minutes+=time-last;
      parts.push({start:last,end:time,count});
    }
    count+=change;
    last=time;
  }
  return {parts,minutes};
}
function agendaBar(events,clashes,i,edit){
  const {parts,minutes}=timeBlocks(events);
  const overlap=clashes.filter(Boolean).length;
  const resolve=button(["调整冲突","Reschedule"],()=>{
    const index=events.findIndex((entry,k)=>events.slice(0,k).some(first=>intervalsTouch(timePair(entry),timePair(first))));
    if(index>=0)edit(index);
  },"time","resolve-clash");
  const summary=div("availability");
  const caption=row(strong(source("calendar",i).label),note(t(events.length+" 项 · 忙碌 "+minutes+" 分钟",events.length+" events · "+minutes+" min busy")),space(),
    overlap?chip(t(overlap+" 项冲突",overlap+" overlapping"),"warn"):chip(["无冲突","No overlap"]),overlap?resolve:null);
  summary.append(caption);
  if(!parts.length)return summary;
  const start=Math.max(0,Math.floor((parts[0].start-15)/30)*30);
  const end=Math.min(1440,Math.ceil((parts[parts.length-1].end+15)/30)*30);
  const step=[15,30,60,120,180,240,360].find(n=>(end-start)/n<=5);
  const rail=div("time-rail"),ticks=div("time-ticks");
  const percent=duration=>100*duration/(end-start)+"%";
  for(const span of parts){
    const mark=n("i",span.count>1?"overbooked":"");
    mark.style.left=percent(span.start-start);mark.style.width=percent(span.end-span.start);
    rail.append(mark);
  }
  for(let time=start;time<=end;time+=step){
    if(time!==start&&time!==end&&end-time<step*.65)break;
    const tick=span(clockLabel(time));tick.style.left=percent(time-start);
    if(time===end)tick.className="at-end";
    ticks.append(tick);
  }
  if(!ticks.querySelector(".at-end"))ticks.append(span(clockLabel(end),"at-end"));
  const scale=div("time-scale",rail,ticks);
  scale.setAttribute("aria-hidden","true");
  summary.append(scale);
  return summary;
}
// Choose the earliest later opening on the selected day. If none, offer the last earlier gap.
function nearbySlot(blocked,start,duration){
  const {parts}=timeBlocks(blocked);
  const low=Math.min(8*60,start),high=Math.max(20*60,start+duration);
  let cursor=low,earlier;
  const gaps=[];
  for(const {start:a,end:b} of parts){
    if(b<=low||a>=high)continue;
    if(a>cursor)gaps.push([cursor,a]);
    cursor=Math.max(cursor,b);
  }
  if(high>cursor)gaps.push([cursor,high]);
  for(const [a,b] of gaps){
    if(b-a<duration)continue;
    if(a>=start)return [a,a+duration];
    if(b<=start)earlier=[b-duration,b];
  }
  return earlier;
}
function editAgendaItem(i,index,slot){
  const events=eventsFor(i),orig=events[index];
  const [from,to]=(orig?.slot||slot||"12:00–12:30").split("–");
  const title=input(["日程名称","Event"],orig?L(orig.name):"",false,60);
  const place=input(["地点","Location"],orig?L(orig.place):"",false,50);
  const a=input(["开始","Start"],from), b=input(["结束","End"],to);
  a.type=b.type="time";
  const error=para("","studio-error");
  error.setAttribute("role","status");
  const day=select(["日期","Day"],[0,1,2].map(d=>[d,source("calendar",d).label]),i,check);
  const alternative=div("slot-alternative"),duration=note("");
  function check(){
    const valid=a.value&&b.value&&b.value>a.value;
    error.textContent="";duration.textContent="";alternative.replaceChildren();
    if(!valid){error.textContent=t("结束时间必须晚于开始时间。","End time must be after start.");return false;}
    const interval=[minutesOf(a.value),minutesOf(b.value)],length=interval[1]-interval[0];
    duration.textContent=t(length+" 分钟",length+" min");
    const other=eventsFor(+day.value).filter(event=>event!==orig);
    const clash=other.find(event=>intervalsTouch(timePair(event),interval));
    if(clash){
      error.textContent=t("与「"+L(clash.name)+"」"+clash.slot+" 重叠，仍可保存。","Overlaps “"+L(clash.name)+"” "+clash.slot+". You can still save.");
      const next=nearbySlot(other,interval[0],length);
      if(next){
        const value=next.map(clockLabel);
        const use=button(t("改到 ","Move to ")+value.join("–"),()=>{[a.value,b.value]=value;check();a.focus();},"time","suggest-time");
        alternative.append(use,hint(["保留原时长，保存后生效。","Same duration. Save to apply."]));
      }else alternative.append(hint(["当日 08:00–20:00 没有足够空档，可改选日期。","No space between 08:00 and 20:00. Try another day."]));
    }
    return true;
  }
  function finish(message,destination=i){
    for(const day of new Set([i,destination])){
      const entries=eventsFor(day);
      entries.sort((a,b)=>a.slot.localeCompare(b.slot));
      work("calendar",day).searchText=entries.map(x=>[L(x.name),x.slot,L(x.place)].join(" ")).join(" ");
    }
    closePop();
    if(destination!==i){visit({app:"calendar",id:destination});say(message);}
    else update(message);
  }
  a.oninput=b.oninput=check;check();
  const buttons=[];
  if(orig)buttons.push(button(["删除日程","Delete event"],()=>ask(["删除日程","Delete event"],L(orig.name)+" · "+orig.slot,["删除","Delete"],()=>{
    events.splice(index,1);finish(["日程已删除","Event deleted"]);
  }),"trash","danger"));
  buttons.push(primary(["保存日程","Save event"],()=>{
    if(!check())return;
    if(!title.value.trim()){error.textContent=t("请填写日程名称。","Enter an event name.");title.focus();return;}
    const event={slot:a.value+"–"+b.value,name:title.value.trim(),place:place.value.trim()||"—"};
    let canceled=false;
    if(orig){
      if(title.value===L(orig.name))event.name=orig.name;
      if(place.value===L(orig.place))event.place=orig.place;
      if(orig.buffer!==undefined){
        if(destinationId(event.place)===destinationId(orig.place)&&routeTimes(event,orig.buffer).leave>=0)event.buffer=orig.buffer;
        else canceled=true;
      }
      events.splice(index,1);
    }
    eventsFor(+day.value).push(event);
    finish(canceled?["日程已更新，原路线提醒已移除","Event updated. The old trip reminder was removed."]:["日历已更新","Calendar updated"],+day.value);
  },"tick"));
  popup(orig?["编辑日程","Edit event"]:["新建日程","New event"],
    stack(fieldBox(["日程名称","Event"],title),row(day,space(),duration),
      div("time-pair",fieldBox(["开始","Start"],a),fieldBox(["结束","End"],b)),
      error,alternative,fieldBox(["地点","Location"],place)),buttons,"agenda-edit");
  if(!orig)title.focus();
}

// Walks belong to their event. Moving an event therefore moves its reminder.
function destinationId(place){
  const value=searchKey(L(place));
  return [0,1,2].find(k=>{
    const names=source("calendar",1).data.events[2-k][2];
    return names.some(name=>searchKey(name)===value);
  });
}
function routeEvents(routeId){
  return [0,1,2].flatMap(day=>eventsFor(day).map(event=>({event,day}))).filter(({event})=>{
    const id=destinationId(event.place);
    return id!==undefined&&(routeId===undefined?event.buffer!==undefined:id===routeId);
  });
}
function routeTimes(event,buffer=event.buffer){
  const id=destinationId(event.place);
  const {mins}=source("pin",id).data;
  const [start]=timePair(event);
  const leave=start-mins-buffer;
  return {id,leave,arrive:start-buffer,start,mins};
}
function routePlanner(routeId,requested){
  const matches=routeEvents(routeId),data=source("pin",routeId);
  if(!matches.length){
    popup(["出发提醒","Departure reminder"],stack(strong(data.title),
      hint(["这三天没有在此处开始的日程。请在日历中添加这个地点。","No event starts here in these three days. Add one in Calendar."]),
      summaryLine(["地点","Location"],source("calendar",1).data.events[2-routeId][2],"pin")),
      [action("calendar",1)]);
    return;
  }
  let index=Math.max(0,matches.findIndex(m=>m.event===requested));
  const titles=matches.map(({event,day},j)=>[j,L(source("calendar",day).label)+" · "+event.slot.slice(0,5)+" "+L(event.name)]);
  const pick=select(["选择日程","Choose event"],titles,index,value=>{index=+value;draw(true);});
  const early=select(["提前到达","Arrive early"],[0,5,10,15,30].map(n=>[n,n?t(n+" 分钟",n+" min"):t("准时到达","Just in time")]),0,()=>draw(false));
  const times=div("trip-times"),warn=para("","studio-error");
  warn.setAttribute("role","status");
  times.setAttribute("aria-live","polite");
  const save=primary(["添加到日历","Add to calendar"],()=>apply(false),"bell");
  const clear=button(["移除提醒","Remove reminder"],()=>apply(true),"trash","danger");
  function apply(remove){
    const {event,day}=matches[index];
    if(remove)delete event.buffer;else event.buffer=+early.value;
    work("calendar","prefs").view="day";
    openLocation("calendar",day);
    const card=recordDeck.querySelectorAll(".agenda-item")[eventsFor(day).indexOf(event)];
    card?.scrollIntoView({block:"nearest"});
    say(remove?["出发提醒已移除","Reminder removed"]:["出发时间已记入日历","Departure added to Calendar"]);
  }
  function draw(reset){
    const {event,day}=matches[index];
    if(reset)early.value=String(event.buffer??5);
    const {leave,arrive,start}=routeTimes(event,+early.value);
    const conflict=eventsFor(day).find(e=>e!==event&&intervalsTouch([leave,start],timePair(e)));
    clear.hidden=event.buffer===undefined;
    save.lastElementChild.textContent=clear.hidden?t("添加到日历","Add to calendar"):t("更新提醒","Update reminder");
    save.disabled=leave<0;
    times.replaceChildren();
    for(const [value,name] of [[leave,["出发","Leave"]],[arrive,["到达","Arrive"]],[start,["开始","Start"]]]){
      times.append(div("trip-stage",note(name),strong(value>=0?clockLabel(value):"—")));
    }
    warn.textContent=leave<0?t("出发时间早于当天零点，请调整提前量或日程。","Departure is before midnight. Adjust the buffer or event."):
      conflict?t("路程与「"+L(conflict.name)+"」重叠。","This walk overlaps “"+L(conflict.name)+"”."):"";
  }
  draw(true);
  const {distance,mins,door}=data.data;
  popup(["出发提醒","Departure reminder"],stack(
    row(glyph("pin"),strong(data.title)),
    note(t(distance+" 米 · 步行 "+mins+" 分钟 · ",distance+" m · "+mins+" min walk · ")+L(door)),
    fieldBox(["选择日程","Choose event"],pick),fieldBox(["提前到达","Arrive early"],early),times,warn,
    hint(["提醒仅显示在本页日历，改期后会自动重算。","This reminder stays in the demo calendar and follows schedule changes."])),
    [clear,save],"trip-planner");
}
function walkSummary(event,day){
  const {leave,id}=routeTimes(event);
  const line=L(source("calendar",day).label)+" "+clockLabel(leave)+" · "+L(source("pin",id).title);
  const buttonOpen=button(null,()=>routePlanner(id,event),"pin","linked-item");
  buttonOpen.append(div("inspect-title",strong(event.name),note(line)));
  return row(buttonOpen,tool("trash",["移除提醒","Remove reminder"],()=>{delete event.buffer;update(["已移除","Removed"]);}));
}

// Undo steps are shared by spreadsheet edits and payment reconciliation.
// Only changed numeric cells are stored. Source rows are never modified.
function checkpoint(state){
  const undo=(state.undo ||= []);
  if(undo.length>=50)undo.shift();
  undo.push({...state.edits});
  state.redo=[];
}
function sheetHistory(state){
  const undo=tool("undo",["撤销 (Ctrl+Z)","Undo (Ctrl+Z)"],()=>step(false),"undo-sheet");
  const redo=tool("redo",["重做 (Ctrl+Shift+Z)","Redo (Ctrl+Shift+Z)"],()=>step(true),"redo-sheet");
  const restore=button(["还原数值","Restore"],()=>{
    checkpoint(state);delete state.edits;update(["已还原，可撤销","Restored. Undo is available."]);
  },"reset","restore-sheet");
  function refresh(){
    undo.disabled=!state.undo?.length;
    redo.disabled=!state.redo?.length;
    restore.disabled=!Object.keys(state.edits||{}).length;
  }
  function step(forward,ref){
    const back=state[forward?"redo":"undo"];
    if(!back?.length)return;
    const other=forward?"undo":"redo";
    (state[other]||=[]).push({...state.edits});
    state.edits=back.pop();
    update(forward?["已重做","Redone"]:["已撤销","Undone"]);
    if(ref)recordDeck.querySelector('[data-cell="'+ref+'"]')?.focus({preventScroll:true});
  }
  function keyboard(e){
    if(!(e.ctrlKey||e.metaKey)||e.altKey||e.isComposing)return;
    const key=e.key.toLowerCase();
    if(key==="z"||key==="y"){
      e.preventDefault();step(key==="y"||e.shiftKey,e.target.dataset.cell);
    }
  }
  refresh();
  return {refresh,keyboard,tools:div("sheet-tools",undo,redo,restore)};
}
function cellValue(text){
  const normal=String(text).normalize("NFKC").trim();
  return /^\d{1,5}$/.test(normal)?Number(normal):null;
}
function putNumber(i,state,r,c,value){
  const key=r+""+c;
  if(source("table",i).data.rows[r][c]===value){if(state.edits)delete state.edits[key];}
  else (state.edits||={})[key]=value;
}
function bindSheetCell(input,ref,r,c,context){
  const {i,state,history,error,numbers,values,inspect,calculate}=context;
  let editing=false;
  function change(row,col,value){
    if(value===numbers[row][col])return false;
    if(!editing){checkpoint(state);editing=true;}
    numbers[row][col]=value;
    putNumber(i,state,row,col,value);
    return true;
  }
  input.addEventListener("focus",()=>{editing=false;inspect(ref,input.value);input.select();});
  input.addEventListener("input",()=>{
    const value=cellValue(input.value);
    inspect(ref,input.value);
    input.setAttribute("aria-invalid",String(value===null));
    if(value!==null){change(r,c,value);calculate();}
    else error.textContent=t("请输入 0–99999 的整数，暂时保留上一个数值。","Use a whole number from 0 to 99999. Previous value retained.");
  });
  input.addEventListener("blur",()=>{
    input.value=String(numbers[r][c]);
    input.removeAttribute("aria-invalid");
    inspect(ref,input.value);
    calculate();
  });
  input.addEventListener("paste",e=>{
    if(!e.clipboardData)return;
    e.preventDefault();
    const pasted=e.clipboardData.getData("text/plain").replace(/\r\n?/g,"\n").replace(/\n$/,"");
    const rows=pasted.split("\n").map(row=>row.split("\t").map(cellValue));
    const width=rows[0].length;
    if(r+rows.length>values.length||c+width>3||rows.some(row=>row.length!==width||row.includes(null))){
      error.textContent=t("未粘贴。请选取 B2:C4 内能放下的矩形区域，每格为 0–99999 的整数。","Nothing pasted. Use a rectangle of whole numbers from 0 to 99999 that fits B2:C4.");
      return;
    }
    editing=false;
    for(const [dr,row] of rows.entries())for(const [dc,value] of row.entries()){
      change(r+dr,c+dc,value);
      values[r+dr][c+dc-1].value=String(value);
    }
    editing=false;
    input.removeAttribute("aria-invalid");
    calculate();inspect(ref,input.value);input.select();
    const count=rows.length*width;
    say(t("已粘贴 "+count+" 个单元格","Pasted "+count+" cell"+(count===1?"":"s")));
  });
  input.addEventListener("keydown",e=>{
    if(e.isComposing)return;
    if(["Enter","ArrowDown","ArrowUp"].includes(e.key)){
      e.preventDefault();
      const diff=e.key==="ArrowUp"||e.key==="Enter"&&e.shiftKey?-1:1;
      values[(r+diff+values.length)%values.length][c-1].focus();
    }
  });
}
function billMismatches(){
  const rows=sheetRows(2);
  return source("wallet",0).data.items.map(([,amount],j)=>({
    name:rows[j][0],before:rows[j][2],after:amount,j
  })).filter(item=>item.before!==item.after);
}
function reconcileBill(){
  const differences=billMismatches();
  if(!differences.length)return;
  const rows=differences.map(item=>[item.name,yuan(item.before),yuan(item.after)]);
  const table=sampleTable({head:[["项目","Item"],["表格实付","Sheet"],["账单实付","Bill"]],rows});
  function apply(){
    const state=work("table",2);
    checkpoint(state);
    for(const line of differences)putNumber(2,state,line.j,2,line.after);
    state.view="grid";
    openLocation("table",2);say(["实付列已更新，可撤销","Actual costs updated. Undo is available."]);
  }
  popup(["对齐账单实付","Match the paid amounts"],stack(table,
    hint(["仅把有差异的实付金额改为账单数值。预算列不变，可在表格里撤销。","Only differing actual costs will change. Your budget stays as entered. Undo in the sheet."])),
    [button(["取消","Cancel"],closePop),primary(["按账单更新","Use bill amounts"],apply,"tick")],"compare-pop");
}
function billButton(){
  return button(["按账单更新","Use bill amounts"],reconcileBill,"wallet","sync-bill");
}
function compareCredits(state){
  const categories=source("cap",2).data.rows;
  const courses=source("cap",1).data.rows.slice(0,3);
  const included=(state.preview ||= courses.map(()=>true));
  const choices=list(),result=div("projection");
  function draw(){
    const total=categories.reduce((n,r)=>n+r[1],0);
    let earned=0;
    const rows=categories.map(([name,required,done],i)=>{
      const credits=included[i]?courses[i][1]:0;
      const projected=Math.min(required,done+credits);
      earned+=projected;
      return [name,done,projected-done,required-projected];
    });
    const summary=sampleTable({head:[["类别","Area"],["已获","Earned"],["可抵","Toward goal"],["还需","Needed"]],rows});
    result.replaceChildren(meter(earned,total,["预计达标学分","Projected progress"]),summary);
  }
  courses.forEach(([name,credits],i)=>{
    const caption=L(categories[i][0])+" · "+credits+t(" 学分",credits===1?" credit":" credits");
    choices.append(toggleLine(name,included[i],v=>{included[i]=v;draw();},caption));
  });
  draw();
  popup(["学分试算","Credit planner"],stack(
    hint(["勾选假设能通过的在修课程，预览各类别还缺多少学分。","Choose enrolled courses you expect to pass to see what you would still need."]),
    choices,result,hint(["按各类别的要求封顶，超出部分不能跨类别抵扣。候补课不参与，试算不会改动已获学分。","Credits count up to each category’s target. Waitlisted courses are excluded. Your earned credits stay unchanged."])),
    [action("cap",1,["查看在修","Enrollment"]),primary(["完成","Done"],closePop,"tick")],"compare-pop credit-plan");
}

const views = {
  folder: explorer, note: documentEditor, table: workbook, slides: slideEditor, pdf: pdfReader, cloud: drive,
  message: mailbox, chat: messenger, calendar: agenda, pin: campusMap,
  columns: serviceDesk, app: studentPortal, bell: bulletin, notice: changes, book: courseCatalog, cap: academics,
  atom: outputs, journal: periodicals, bulb: patents, tray: checklist, home: residence, health: checklist,
  wallet: finance, case: careers
};
function paint(keep) {
  stopSound();
  const previous = document.activeElement;
  const focusId = keep && previous?.closest(".record-deck") && previous.tagName === "BUTTON" ?
    (previous.getAttribute("aria-label") || previous.textContent) : "";
  const scroll = keep ? recordDeck.scrollTop : 0;
  get(".studio-toast").hidden = true;
  entries = records(route);
  active = entries.find(item => idOf(item) === route.id) || entries[0];
  route.id = idOf(active);
  remember(active);
  const {app, taskKey, originalIndex:i} = active;
  if (!route.task) {
    lastOpened.set(app, route.id);
    if(location.hash==="#atlas"||sharedApp())replaceAppHash("#app-"+app);
  }
  const fromTask = Boolean(route.task);
  appWindow.dataset.mode = fromTask ? "task" : "app";
  appWindow.dataset.appKey = app;
  appWindow.dataset.tone = theme[app];
  appWindow.dataset.count = entries.length;
  write("#window-title", appName(app));
  write("#window-badge", previewSource(app));
  get(".window-emblem").replaceChildren(glyph(app));
  get(".studio-nav").replaceChildren();
  if (back.length || forward.length) {
    const prev = tool("left", ["后退", "Back"], () => moveHistory(back, forward));
    const next = tool("right", ["前进", "Forward"], () => moveHistory(forward, back));
    prev.disabled = !back.length;
    next.disabled = !forward.length;
    get(".studio-nav").append(prev, next);
  }
  const section = fromTask ? caseName(route.task) : L(appExamples[app].section);
  write("#shelf-title", section);
  search.placeholder = t("搜索当前列表", "Search this list");
  nameControl(search, search.placeholder);
  iconControl(onlySaved, "star", ["只看收藏", "Starred only"]);
  iconControl(get("#switch-app"), "apps", ["应用中心", "App center"]);
  const findAll=get("#quick-find");
  findAll.replaceChildren(glyph("search"),span(["搜索全部","Find anything"]),n("kbd","","Ctrl K"));
  nameControl(findAll,["搜索所有应用和资料","Search all apps and records"]);
  iconControl(get("#find-record"), "search", ["搜索与收藏", "Search and stars"]);
  iconControl(get(".window-close"), "close", ["关闭应用", "Close app"]);
  get("#find-record").setAttribute("aria-expanded",String(appWindow.classList.contains("search-open")));
  const enlarged = appWindow.classList.contains("studio-max");
  iconControl(get("#expand-window"), enlarged ? "shrink" : "expand",
    enlarged ? ["还原窗口大小", "Restore size"] : ["最大化", "Maximize"]);
  get(".studio-baseline").replaceChildren(block("p", "", glyph("lock"), span(localOnly())));
  renderList();

  const record = div("window-record");
  record.id = "studio-record";
  record.dataset.recordApp = app;
  if (taskKey) record.dataset.taskRecord = taskKey;
  record.setAttribute("aria-hidden", "false");
  const calendarView = app==="calendar"&&!taskKey?work("calendar","prefs").view:null;
  const title = calendarView==="range"?t("展览周日程","Exhibition schedule"):
    calendarView==="saved"?t("我的提醒","My reminders"):displayTitle(active);
  const heading = n("h3", "record-title", title);
  heading.id = "studio-title";
  if (app === "journal") heading.lang = "en";
  const tag = taskKey ? caseName(taskKey) + "  /  " + L(active.label) :
    calendarView==="range"?t("第八周 · 三日视图","Week 8 · Three days"):
    calendarView==="saved"?t("来自其他应用","From your apps"):liveTag(active);
  const saved = starred.has(starId(active));
  const save = pressed(tool("star", saved ? ["取消收藏", "Unstar"] : ["收藏", "Star"], () => {
    const id = starId(active);
    if (starred.has(id)) starred.delete(id); else starred.add(id);
    if (favoriteOnly && !starred.has(id)) favoriteOnly = false;
    pressed(save, starred.has(id));
    nameControl(save, starred.has(id) ? ["取消收藏", "Unstar"] : ["收藏", "Star"]);
    renderList(); revealEntry();
    say(starred.has(id) ? ["已收藏", "Starred"] : ["已取消收藏", "Unstarred"]);
  }, "record-star"), saved);
  const help = tool("info", ["使用说明", "About this record"], () =>
    popup(["使用说明", "About this record"], stack(n("h3","studio-label",active.title), para(active.use, "record-purpose"), hint(localOnly())),
      [button(["关闭", "Close"], closePop)]));
  const toolbar = div("record-heading", div("record-names", para(tag, "record-tag"), heading), save, help);
  const view = taskKey ? taskWorkspace(active) : views[app](active, work(app, i), i);
  const sheet = div("record-sheet", view);
  for (const table of sheet.querySelectorAll("table")) {
    if (!table.getAttribute("aria-label") && !table.caption) table.setAttribute("aria-labelledby", heading.id);
  }
  record.append(toolbar, sheet);
  recordDeck.replaceChildren(record);
  recordDeck.scrollTop = scroll;
  if (focusId) {
    const target = [...record.querySelectorAll("button")].find(b => (b.getAttribute("aria-label") || b.textContent) === focusId);
    target?.focus({preventScroll:true});
  }
  if (taskKey) {
    const backTo = button(fromTask ? ["返回推演", "Back to task"] : ["进入推演", "Try task"],
      () => fromTask && current === taskKey ? appWindow.close() : openLinkedCase(taskKey), "arrow", "record-to-case");
    const swap = fromTask ? button(["打开应用", "Open app"], () => jump(app, taskKey), "external", "show-app")
      : button(["本题资料", "Task files"], () => {
        back.push({...route});
        forward.length = 0;
        visit({task:taskKey, id:app});
      }, "folder", "show-app");
    foot.replaceChildren(div("foot-caption", glyph(taskKey === "claim" ? "receipt" : "folder"), strong(caseName(taskKey)),
      span(active.live ? ["操作同步到推演", "Synced to task"] : ["原始资料", "Source"])), space(), swap, backTo);

  } else {
    const link = entries.find(x => x.taskKey === current) || entries.find(x => x.taskKey);
    const quick = link ? button([caseName(link.taskKey) + " · 推演", caseName(link.taskKey) + " · Task"],
      () => { search.value = ""; favoriteOnly = false; selectEntry(link.taskKey); }, "folder", "jump")
      : button(["切换应用", "Switch apps"], showLauncher, "apps", "jump");
    foot.replaceChildren(button(["还原应用", "Reset app"], resetApp, "reset", "reset-app"), space(), quick);
  }
  revealEntry();
}

get(".studio-search").prepend(glyph("search"));
search.addEventListener("input", renderList);
search.addEventListener("keydown", event => {
  if (event.isComposing) return;
  if (event.key === "Enter") recordList.querySelector("button.record-option")?.click();
  if (event.key === "ArrowDown") { event.preventDefault(); recordList.querySelector("button")?.focus(); }
});
onlySaved.addEventListener("click", () => { favoriteOnly = !favoriteOnly; renderList(); });
get("#switch-app").addEventListener("click", showLauncher);
get("#expand-window").addEventListener("click", () => {
  appWindow.classList.toggle("studio-max");
  const full = appWindow.classList.contains("studio-max");
  iconControl(get("#expand-window"), full ? "shrink" : "expand",
    full ? ["还原窗口大小", "Restore size"] : ["最大化", "Maximize"]);
});
get("#find-record").addEventListener("click", () => showSearch(!appWindow.classList.contains("search-open")));
get(".pop-close").addEventListener("click", closePop);
get(".window-close").addEventListener("click", () => appWindow.close());
for (const dialog of [pop, appWindow]) {
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientY < rect.top || event.clientX > rect.right || event.clientY > rect.bottom)
      dialog === pop ? closePop() : appWindow.close();
  });
}
pop.addEventListener("keydown", event => { if (popKeys) popKeys(event); });
pop.addEventListener("close", () => {
  if (pop.open) return;
  popKeys = null;
  content.replaceChildren(); actions.replaceChildren();
  stopSound();
});
appWindow.addEventListener("cancel", event => {
  if (appWindow.classList.contains("search-open") || search.value || favoriteOnly) {
    event.preventDefault();
    showSearch(false);
    get("#find-record").focus();
  }
});
appWindow.addEventListener("cancel",event=>{
  if(mobile.matches && appWindow.classList.contains("search-open")){
    event.preventDefault();showSearch(false);get("#find-record").focus();
  }
});
appWindow.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
    event.preventDefault();showSearch(true);search.select();
  }
  if (event.altKey && ["ArrowLeft","ArrowRight"].includes(event.key)) {
    event.preventDefault();
    if (event.key === "ArrowLeft") moveHistory(back,forward); else moveHistory(forward,back);
  }
});
appWindow.addEventListener("close", () => {
  if (appWindow.open) return;
  if(sharedApp())replaceAppHash("#atlas");
  closePop();
  clearTimeout(toastTimer);
  appWindow.classList.remove("studio-max", "search-open");
  recordList.replaceChildren();
  recordDeck.replaceChildren();
  foot.replaceChildren();
});
openApp.addEventListener("click", () => {
  const app = appSets[group][picked[group]].dataset.app;
  const hasPlan = cases[current].steps.some(step => completed(step, runs.get(current).plan[step.key]));
  const last=lastOpened.get(app);
  const followingTask=hasPlan||typeof last==="string"||location.hash==="#case-"+current;
  const id=followingTask&&matchesInApps(app).some(x=>x.taskKey===current)?current:last??0;
  openStudio({app,id}, openApp);
});
materialButton.addEventListener("click", () => openStudio({task:current, id:materialsFor(current)[0].app}, materialButton));
return {tip:key=>L(invitations[key])};
})();
/* workspace:end */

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
