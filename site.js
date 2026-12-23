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

const localize = value => Array.isArray(value) ? chooseText(...value) : value;
function node(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content !== undefined) el.textContent = localize(content);
  return el;
}
function block(tag, cls, ...children) {
  const el = node(tag, cls);
  el.append(...children.filter(Boolean));
  return el;
}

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
  write(".launch-note", chooseText("模拟环境", "Simulated environment"));
  openApp.setAttribute("aria-label", chooseText("打开应用，" + title, "Open app, " + title));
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

const appExamples = /* app-examples:start */{
  "folder": {"section":["最近文件","Recent files"],"entries":[{"label":["个人空间","My files"],"tag":["主目录","Home"],"title":["个人空间","My files"],"use":["按学习、项目和校园生活分类的个人文件。","A personal collection of study, project and campus files."],"data":{"kind":"folder","files":[["folder",3],["folder",4],["folder",5],["folder",6],["folder",7],["folder",8],["folder",9],["table",2],["note",0]]}},{"label":["证书夹","Certificates"],"tag":["6 份材料","6 records"],"title":["证书与证明材料","Certificates and evidence"],"use":["六份竞赛及活动证明的匿名摘录。","Six anonymized competition and program certificates."],"data":{"kind":"folder","files":[["pdf",0],["pdf",1],["pdf",2],["pdf",3],["pdf",4],["pdf",5]]}},{"label":["本地留档","Archive"],"tag":["送审副本","Local copies"],"title":["本地留档","Saved review files"],"use":["个人文件副本。","Local file copies."],"data":{"kind":"archive"}},{"label":["复核材料","Review files"],"tag":["5 项","5 items"],"title":["奖学金复核","Scholarship review"],"use":["复核工作簿、发言稿、试讲稿和证书。","Review workbook, speech, slides and certificates."],"data":{"kind":"folder","files":[["folder",1],["folder",2],["note",1],["table",0],["slides",0]]}},{"label":["课程学习","Coursework"],"tag":["4 项","4 items"],"title":["秋季课程","Autumn courses"],"use":["各门课程的课件、实验报告和复习提纲。","Lecture notes, lab reports and study guides by subject."],"data":{"kind":"folder","files":[["folder",10],["folder",11],["folder",12],["pdf",6]]}},{"label":["科研项目","Research"],"tag":["5 项","5 items"],"title":["项目组资料","Research projects"],"use":["节能方案的周报和测量数据，以及读书会笔记。","Energy project logs and measurements, plus reading notes."],"data":{"kind":"folder","files":[["note",5],["table",4],["slides",2],["pdf",9],["note",12]]}},{"label":["竞赛记录","Contests"],"tag":["3 项","3 items"],"title":["竞赛记录","Contests"],"use":["赛后复盘、团队分工和展示稿。","Post-event notes, team roles and presentations."],"data":{"kind":"folder","files":[["note",6],["slides",3],["table",8]]}},{"label":["班级事务","Class affairs"],"tag":["4 项","4 items"],"title":["班级事务与实践","Class and volunteer work"],"use":["器材盘点、班级活动和志愿服务。","Equipment checks, class events and volunteer shifts."],"data":{"kind":"folder","files":[["note",7],["table",5],["folder",13],["pdf",13]]}},{"label":["校园生活","Campus life"],"tag":["5 项","5 items"],"title":["校园生活","Campus life"],"use":["宿舍值日、报销明细和校园办事指南。","Duty roster, expenses and guides for campus services."],"data":{"kind":"folder","files":[["note",8],["table",6],["table",7],["pdf",11],["pdf",12]]}},{"label":["求职准备","Careers"],"tag":["4 项","4 items"],"title":["求职准备","Career planning"],"use":["简历、作品集和就业中心的面谈安排。","Résumé, portfolio and career center appointments."],"data":{"kind":"folder","files":[["note",9],["note",10],["slides",4],["pdf",10]]}},{"label":["数据结构","Data structures"],"tag":["2 项","2 items"],"title":["数据结构","Data structures"],"use":["队列实验记录及课堂演示。","Queue lab notes and a class presentation."],"data":{"kind":"folder","files":[["note",2],["slides",1]]}},{"label":["计算机网络","Networks"],"tag":["2 项","2 items"],"title":["计算机网络","Computer networks"],"use":["网络基础笔记和课堂练习。","Networking fundamentals and exercises."],"data":{"kind":"folder","files":[["note",3],["pdf",7]]}},{"label":["大学物理","Physics"],"tag":["3 项","3 items"],"title":["大学物理实验","Physics lab"],"use":["摆长测量、周期记录与实验要求。","Pendulum measurements, periods and lab instructions."],"data":{"kind":"folder","files":[["note",4],["table",3],["pdf",8]]}},{"label":["社会实践","Volunteering"],"tag":["2 项","2 items"],"title":["图书整理志愿服务","Library volunteer shift"],"use":["分工和班次记录，供活动结束后交接。","Shift rota and handover notes for volunteers."],"data":{"kind":"folder","files":[["note",11],["table",9]]}}]},
  "note": {"section":["最近打开","Recently opened"],"entries":[{"label":["个人总结","Statement"],"tag":["本学年 · 节选","This year · Extract"],"title":["学年总结 · 荣誉与项目","Year in review · Activities"],"use":["本学年的学习和校园活动记录。","Personal reflection on coursework and campus activities this year."],"data":{"kind":"doc","lines":[["我和队友参加了校际数据分析赛，拿到团队二等奖。区域编程赛是我个人参加的，成绩是本科组一等奖。","My team took second prize in the intercollegiate data challenge. I earned first prize in the undergraduate division of the regional coding contest."],["暑期我参加了创新实践营，获评“优秀营员”。另外，我还拿到了学院励学金。","I attended the summer innovation program and was named an “Outstanding Camper”. I also received a faculty study grant."],["节能方案设计赛的方案还在完善，团队准备下周交终稿，目前没有公布成绩。","Our energy design team is still refining the project for submission next week. Results have yet to be announced."]]}},{"label":["上学年发言稿","Earlier speech"],"tag":["上学年 · 节选","Last year · Extract"],"title":["学年交流会发言稿","Student reflection"],"use":["上学年班级交流发言稿节选。","Excerpt from last year’s class presentation."],"data":{"kind":"doc","lines":[["我是学生 A。上学年第一次参加学校的团体体育节，我报名的是混合组拔河。","I’m Student A. Last year I competed in the mixed tug-of-war event at the university sports festival."],["最后一场我们没守住优势，拿到了第二名。那几周，我每次下课都和院队一起训练。","We finished second after a close final. For weeks, I trained with our faculty team after class."]]}},{"label":["队列实验报告","Queue lab"],"tag":["数据结构 · 实验二","Data structures · Lab 2"],"title":["实验二 循环队列","Lab 2 · Circular queue"],"use":["用长度为 6 的数组模拟借还书排队。空出一个位置区分队满和队空，最多同时排 5 人。","A six-slot array models a library queue. Leaving one slot unused distinguishes full from empty, so five people can wait."],"data":{"kind":"doc","lines":[["用长度为 6 的数组模拟借还书排队。空出一个位置区分队满和队空，最多同时排 5 人。","A six-slot array models a library queue. Leaving one slot unused distinguishes full from empty, so five people can wait."],["先排入 A、B、C、D，服务前两位后再排入 E、F、G。队尾绕回开头，出队顺序仍为 C、D、E、F、G。","Enqueue A through D. Serve two, then enqueue E, F and G. The tail wraps around and the order remains C, D, E, F, G."],["下次演示补两组边界测试。队满时拒绝继续入队，队空时不移动队首。","Add two boundary tests for the demo. Reject insertions when full and leave the head unchanged when empty."]]}},{"label":["网络课笔记","Network notes"],"tag":["计算机网络 · 第五周","Networks · Week 5"],"title":["传输时延与传播时延","Transmission and propagation"],"use":["传输时延取决于报文长度和链路速率。传播时延取决于介质长度和信号传播速度。","Transmission time depends on data size and link rate. Propagation depends on distance and signal speed."],"data":{"kind":"doc","lines":[["传输时延取决于报文长度和链路速率。传播时延取决于介质长度和信号传播速度。","Transmission time depends on data size and link rate. Propagation depends on distance and signal speed."],["例题把 1,500 字节换成 12,000 比特。速率为 10 Mb/s 时，传输时间是 1.2 毫秒。","Convert 1,500 bytes to 12,000 bits. At 10 Mb/s transmission takes 1.2 milliseconds."],["容易漏掉的是排队时间。比较两次测试时，记得注明是否包含等待。","Remember queueing delay. State whether waiting time is included when comparing tests."]]}},{"label":["单摆实验","Pendulum lab"],"tag":["大学物理 · 初稿","Physics · Draft"],"title":["单摆周期测量报告","Pendulum period report"],"use":["记录 20 个完整周期的总时间，每种摆长测量两次。保持小摆幅，从同一方向经过平衡位置时开始计时。","Time 20 full periods twice at each length. Keep the amplitude small and start at the same crossing direction."],"data":{"kind":"doc","lines":[["记录 20 个完整周期的总时间，每种摆长测量两次。保持小摆幅，从同一方向经过平衡位置时开始计时。","Time 20 full periods twice at each length. Keep the amplitude small and start at the same crossing direction."],["摆长从 0.40 米增加到 0.60 米，平均周期从约 1.27 秒增至 1.55 秒。","Increasing length from 0.40 m to 0.60 m increased the mean period from about 1.27 s to 1.55 s."],["误差主要来自人工计时和摆长读数。提交前补上测量表格与单位。","Manual timing and length readings contribute uncertainty. Include units and the table before submitting."]]}},{"label":["节能项目周报","Energy log"],"tag":["设计赛 · 第三周","Design project · Week 3"],"title":["节能方案 第三周周报","Energy design · Week 3"],"use":["本周在三个模拟教室里对比了固定照明和分区照明。每次测试时长都为两小时。","We compared fixed and zoned lighting in three simulated classrooms. Each test lasted two hours."],"data":{"kind":"doc","lines":[["本周在三个模拟教室里对比了固定照明和分区照明。每次测试时长都为两小时。","We compared fixed and zoned lighting in three simulated classrooms. Each test lasted two hours."],["三间教室的合计用电从 12.0 降到 9.0 千瓦时。样本量小，展示时只报告试验期间的变化。","Total consumption fell from 12.0 to 9.0 kWh. With so few samples, report only the change during testing."],["下周准备提交终稿。团队还在核对图表，暂时没有评奖结果。","The final draft is due next week. The team is checking charts and no award has been announced."]]}},{"label":["数据赛复盘","Contest debrief"],"tag":["校际赛 · 团队","Intercollegiate · Team"],"title":["数据分析赛复盘","Data challenge debrief"],"use":["赛题要求预测图书馆各时段的座位需求。我们只使用分区汇总人数，按时间顺序切分训练和验证数据。","We forecast library seat demand from zone totals, splitting training and validation data chronologically."],"data":{"kind":"doc","lines":[["赛题要求预测图书馆各时段的座位需求。我们只使用分区汇总人数，按时间顺序切分训练和验证数据。","We forecast library seat demand from zone totals, splitting training and validation data chronologically."],["我负责清理缺失的开馆时段和重画误差图。平均绝对误差从 8 席降到 5 席。","I handled missing opening hours and redrew the error plot. Mean absolute error fell from eight seats to five."],["团队获二等奖，证书按队员代号署名。复盘稿只说明分工，正式结果见证书。","The team earned second prize. This debrief lists roles. The certificate gives the official result."]]}},{"label":["器材交接清单","Gear checklist"],"tag":["班级 · 周四","Class · Thursday"],"title":["班级器材交接清单","Class equipment handoff"],"use":["周四 10 月 15 日 10:25–11:00 在南教学楼交接器材，我负责清点并登记。","I will check and log the gear at South Hall on Thursday, 15 October, 10:25–11:00."],"data":{"kind":"doc","lines":[["周四 10 月 15 日 10:25–11:00 在南教学楼交接器材，我负责清点并登记。","I will check and log the gear at South Hall on Thursday, 15 October, 10:25–11:00."],["按标签核对三脚架、相机包和计时器，检查配件是否齐全。借出和归还数量分别记在器材表。","Check the labels and accessories for tripods, camera bags and timers. Record loans and returns separately."],["清点完成后由接收人复核。交接记录留在班级文件夹，不放进奖学金送审包。","The receiver checks the count. Keep the log in the class folder, separate from the scholarship archive."]]}},{"label":["宿舍备忘","Residence memo"],"tag":["生活 · 本周","Campus life · This week"],"title":["值日与维修备忘","Duty and repairs"],"use":["本周轮到我核对公共区域的值日安排，清洁工具用完放回储物架。","This week I coordinate common area duties. Return cleaning supplies to the shelf."],"data":{"kind":"doc","lines":[["本周轮到我核对公共区域的值日安排，清洁工具用完放回储物架。","This week I coordinate common area duties. Return cleaning supplies to the shelf."],["自习室靠窗的阅读灯不亮，周五下午可以安排检修。只填公共区域，不需要个人门牌或电话。","A reading light by the study room window is out. Friday afternoon is available for repairs. Only the common area is needed."]]}},{"label":["个人简历","Résumé"],"tag":["实习 · 精简版","Internship · Short version"],"title":["学生A 实习简历","Student A résumé"],"use":["学生 A，工学类本科二年级，意向岗位为数据分析助理。","Student A, second-year engineering undergraduate seeking a data analyst internship."],"data":{"kind":"doc","lines":[["学生 A，工学类本科二年级，意向岗位为数据分析助理。","Student A, second-year engineering undergraduate seeking a data analyst internship."],["项目经历：整理图书馆分区客流数据，比较两种预测方法。团队在校际数据分析赛获得二等奖。","Project work included cleaning library occupancy data and comparing forecasting methods. The team won second prize in the intercollegiate data challenge."],["班级事务联络员，负责活动排期、器材清点与志愿服务协调。","Class liaison coordinating events, equipment checks and volunteer shifts."]]}},{"label":["面谈提纲","Interview notes"],"tag":["就业中心 · 草稿","Career center · Draft"],"title":["作品集面谈提纲","Portfolio review notes"],"use":["第一分钟只讲目标岗位和一个最熟悉的项目，随后展示一张有基线的误差对比图。","Use the first minute for the target role and one familiar project. Then show a chart with a baseline."],"data":{"kind":"doc","lines":[["第一分钟只讲目标岗位和一个最熟悉的项目，随后展示一张有基线的误差对比图。","Use the first minute for the target role and one familiar project. Then show a chart with a baseline."],["准备询问实习时长、每周到岗天数和项目指导方式。展示中不使用团队成员联系方式。","Ask about duration, attendance and mentoring. Leave contact details out of the presentation."]]}},{"label":["活动交接","Volunteer log"],"tag":["志愿服务 · 图书馆","Library volunteers"],"title":["图书整理活动交接","Library shift handover"],"use":["先按区域把归还图书分车，再按索书号上架。待确认的图书统一放在服务台。","Sort returned books by section and then by call number. Leave uncertain items at the desk."],"data":{"kind":"doc","lines":[["先按区域把归还图书分车，再按索书号上架。待确认的图书统一放在服务台。","Sort returned books by section and then by call number. Leave uncertain items at the desk."],["午间交班时一起核对推车数量，并在分工表里标明未完成的书架。","At midday handover, check carts together and mark unfinished shelves on the rota."]]}},{"label":["读书会摘记","Reading notes"],"tag":["图像识别 · 选读","Pattern recognition"],"title":["图像识别读书会摘记","Image recognition reading notes"],"use":["这次读书会比较了不同光照下的书脊分类结果。拍摄角度与反光都可能影响识别。","The group compared book spine classification under different lighting. Camera angle and glare can affect recognition."],"data":{"kind":"doc","lines":[["这次读书会比较了不同光照下的书脊分类结果。拍摄角度与反光都可能影响识别。","The group compared book spine classification under different lighting. Camera angle and glare can affect recognition."],["下次讨论分开记录实验现象、参考期刊和专利检索词。读书笔记不作为已发表论文。","Separate experimental findings, journals and patent keywords next time. This note is not a published article."]]}}]},
  "table": {"section":["最近打开","Recently opened"],"entries":[{"label":["成果核验","Honors"],"tag":["工作表 1","Sheet 1"],"title":["荣誉与成果核验","Honors and projects"],"use":["申报项目、核验状态和统计。","Entries, review status and totals."],"data":{"kind":"sheet","rows":[{"name":["校际数据分析赛","Intercollegiate data challenge"],"claim":["团队二等奖","Team · Second prize"],"proof":0},{"name":["区域编程赛","Regional coding contest"],"claim":["本科组一等奖","Undergraduate · First prize"],"proof":1},{"name":["创新实践营","Innovation program"],"claim":["优秀营员","Outstanding Camper"],"proof":2},{"name":["学院励学金","Faculty study grant"],"claim":["自述已获","Reported in statement"],"proof":-1},{"name":["节能方案设计赛","Energy design challenge"],"claim":["项目进行中","Project in progress"],"proof":-1},{"name":["校体育节 · 拔河","University tug-of-war"],"claim":["混合组第二名","Mixed division · Second place"],"proof":3},{"name":["院内球赛","Faculty ball tournament"],"claim":["团体第一名","Team · First place"],"proof":4},{"name":["城市定向赛","City orienteering"],"claim":["个人第一名","Individual · First place"],"proof":5}]}},{"label":["学籍与排期","Profile & schedule"],"tag":["工作表 2","Sheet 2"],"title":["学籍、任职与面核排期","Enrollment, service and appointment"],"use":["学籍、任职和个人安排。","Enrollment, class roles and schedule."],"data":{"kind":"profileSheet"}},{"label":["本周课表","Weekly schedule"],"tag":["秋季 · 第六周","Autumn · Week 6"],"title":["第六周课程安排.xlsx","Week 6 classes.xlsx"],"use":["第六周个人课程表。","Personal timetable for week six."],"data":{"kind":"grid","headers":[["课程","Course"],["星期","Day"],["时间","Time"],["地点","Room"]],"cells":[[["数据结构","Data structures"],["周一","Mon"],["08:30–10:05","08:30–10:05"],["北楼 203","North 203"]],[["计算机网络","Networks"],["周二","Tue"],["10:20–11:55","10:20–11:55"],["南楼 201","South 201"]],[["大学物理实验","Physics lab"],["周三","Wed"],["14:00–15:35","14:00–15:35"],["实验楼 102","Lab 102"]],[["工程写作","Technical writing"],["周四","Thu"],["14:00–15:35","14:00–15:35"],["北楼 206","North 206"]],[["数据结构","Data structures"],["周五","Fri"],["08:30–10:05","08:30–10:05"],["机房 2","Lab 2"]]]}},{"label":["单摆数据","Pendulum data"],"tag":["物理 · 测量","Physics · Readings"],"title":["单摆周期测量.xlsx","Pendulum readings.xlsx"],"use":["每次测量记录 20 个周期，末列为当次总时间除以 20。","Each trial covers 20 cycles. Period equals total time divided by 20."],"data":{"kind":"grid","headers":[["摆长 (m)","Length (m)"],["次数","Trial"],["20 周期 (s)","20 cycles (s)"],["周期 (s)","Period (s)"]],"cells":[[["0.40","0.40"],["1","1"],["25.30","25.30"],["1.265","1.265"]],[["0.40","0.40"],["2","2"],["25.42","25.42"],["1.271","1.271"]],[["0.50","0.50"],["1","1"],["28.30","28.30"],["1.415","1.415"]],[["0.50","0.50"],["2","2"],["28.46","28.46"],["1.423","1.423"]],[["0.60","0.60"],["1","1"],["31.02","31.02"],["1.551","1.551"]],[["0.60","0.60"],["2","2"],["31.10","31.10"],["1.555","1.555"]]]}},{"label":["照明试验","Lighting trial"],"tag":["节能方案 · 对照","Energy · Trial"],"title":["分区照明对照记录.xlsx","Lighting comparison.xlsx"],"use":["三组等时长对照。教室均为模拟场景。","Equal-length observations from three simulated classrooms."],"data":{"kind":"grid","headers":[["教室","Room"],["时长 (h)","Time (h)"],["固定 (kWh)","Fixed (kWh)"],["分区 (kWh)","Zoned (kWh)"]],"cells":[[["甲","A"],["2","2"],["4.0","4.0"],["3.1","3.1"]],[["乙","B"],["2","2"],["3.6","3.6"],["2.9","2.9"]],[["丙","C"],["2","2"],["4.4","4.4"],["3.0","3.0"]]]}},{"label":["器材登记表","Gear register"],"tag":["10/15 · 南教学楼","15 Oct · South Hall"],"title":["班级器材登记.xlsx","Equipment register.xlsx"],"use":["10 月 15 日 10:25–11:00，在南教学楼交接。清点后逐项记录。","Log counts at South Hall on 15 October, 10:25–11:00."],"data":{"kind":"grid","headers":[["器材","Item"],["应交","Due"],["单位","Unit"],["清点","Check"]],"cells":[[["三脚架","Tripod"],["2","2"],["支","pcs"],["待交接","Pending"]],[["相机包","Camera bag"],["2","2"],["个","pcs"],["待交接","Pending"]],[["计时器","Timer"],["4","4"],["个","pcs"],["待交接","Pending"]],[["充电线","Cable"],["3","3"],["根","pcs"],["待交接","Pending"]]]}},{"label":["活动经费","Expenses"],"tag":["志愿服务 · 票据","Volunteering · Costs"],"title":["图书整理活动经费.xlsx","Library event expenses.xlsx"],"use":["图书整理活动支出共 36.00 元，按原始明细准备报销。","Supplies total CNY 36.00. The original amounts support the reimbursement draft."],"data":{"kind":"grid","headers":[["用途","Item"],["数量","Units"],["单价 (元)","Unit (CNY)"],["金额 (元)","Cost (CNY)"]],"cells":[[["分类标签","Labels"],["2","2"],["6.00","6.00"],["12.00","12.00"]],[["文件袋","Folders"],["4","4"],["3.00","3.00"],["12.00","12.00"]],[["指引牌","Signs"],["2","2"],["6.00","6.00"],["12.00","12.00"]]]}},{"label":["值日表","Duty roster"],"tag":["宿舍 · 公共区","Residence · Shared"],"title":["公共区值日表.xlsx","Common area duties.xlsx"],"use":["仅使用成员代号，不含房间号或联系方式。","Aliases only. No room numbers or contact details."],"data":{"kind":"grid","headers":[["日期","Date"],["值日","Duty"],["区域","Area"],["事项","Task"]],"cells":[[["10/12","10/12"],["同学 B","Student B"],["走廊","Hall"],["扫地","Sweep"]],[["10/14","10/14"],["学生 A","Student A"],["自习室","Study room"],["桌面整理","Clear desks"]],[["10/16","10/16"],["同学 C","Student C"],["储物区","Storage"],["清点","Inventory"]],[["10/18","10/18"],["同学 D","Student D"],["公共区","Lounge"],["垃圾分类","Sort waste"]]]}},{"label":["数据赛分工","Team roles"],"tag":["复盘 · 已归档","Contest · Archived"],"title":["数据赛任务分工.xlsx","Challenge roles.xlsx"],"use":["团队成员的项目分工记录。","Team roles and responsibilities."],"data":{"kind":"grid","headers":[["成员","Member"],["任务","Task"],["成果","Output"],["进度","Status"]],"cells":[[["学生 A","Student A"],["数据清理","Cleaning"],["误差图","Error chart"],["完成","Done"]],[["同学 B","Student B"],["建模","Modeling"],["基线","Baseline"],["完成","Done"]],[["同学 C","Student C"],["可视化","Visualization"],["汇报稿","Slides"],["完成","Done"]]]}},{"label":["服务排班","Volunteer shifts"],"tag":["10/17 · 图书馆","17 Oct · Library"],"title":["图书整理排班.xlsx","Library shift rota.xlsx"],"use":["各班次在服务台完成交接。","Meet at the desk for each handover."],"data":{"kind":"grid","headers":[["班次","Shift"],["时段","Time"],["负责","Lead"],["工作","Task"]],"cells":[[["上午","Morning"],["09:00–11:30","09:00–11:30"],["学生 A","Student A"],["分类","Sorting"]],[["中午","Midday"],["11:30–12:00","11:30–12:00"],["同学 B","Student B"],["交接","Handover"]],[["下午","Afternoon"],["14:00–16:30","14:00–16:30"],["同学 C","Student C"],["上架","Shelving"]]]}}]},
  "slides": {"section":["最近打开","Recently opened"],"entries":[{"label":["答辩试讲","Review rehearsal"],"tag":["个人展示 · 初稿","Portfolio · Draft"],"title":["学年交流与答辩试讲.pptx","Review rehearsal.pptx"],"use":["逐页翻阅讲稿，放映时隐藏个人备注。","Browse the presentation with notes hidden in slide show mode."],"data":{"kind":"deck","tone":"coral","pages":[{"heading":["这一学年的三件事","Three stories from this year"],"sub":["工学类 · 学生 A","Engineering · Student A"],"points":[["课程学习","Coursework"],["团队协作","Teamwork"],["班级服务","Class service"]],"speaker":["先讲最有收获的经历，个人信息只保留代号。","Open with the most useful experience. Use only the student alias."]},{"heading":["从数据清理到团队展示","From raw counts to a team presentation"],"sub":["校际数据分析赛 · 团队二等奖","Intercollegiate data challenge · Team second prize"],"points":[["整理闭馆时段","Check closures"],["比较基线误差","Compare baselines"],["重画结果图","Redraw charts"]],"speaker":["补充我是怎样识别闭馆时段的。正式奖项以证明材料为准。","Explain how closures were identified. Use the certificate for award wording."]},{"heading":["一次交接如何落到实处","Organizing a handoff"],"sub":["班级事务联络员","Class liaison"],"points":[["先列器材清单","Prepare the list"],["现场逐件清点","Check each item"],["交班双方确认","Confirm the handover"]],"speaker":["任职经历用于介绍自己，不作为竞赛成绩。","Use the role as background, separate from competition results."]},{"heading":["下一步","What comes next"],"sub":["节能方案仍在进行中","Energy design is still in progress"],"points":[["核对试验数据","Verify trials"],["补充对照组","Add controls"],["准备终稿","Prepare final draft"]],"speaker":["尚未公布结果，不在获奖页展示。","There is no result yet. Keep this off the awards slide."]}]}},{"label":["队列与排队","Circular queue"],"tag":["数据结构 · 课堂","Data structures · Lab"],"title":["循环队列课堂演示.pptx","Circular queue.pptx"],"use":["逐页翻阅讲稿，放映时隐藏个人备注。","Browse the presentation with notes hidden in slide show mode."],"data":{"kind":"deck","tone":"blue","pages":[{"heading":["把排队过程放进数组","A queue inside an array"],"sub":["图书馆服务台 · 6 个位置","Library desk · Six slots"],"points":[["队首出队","Serve at head"],["队尾入队","Join at tail"],["空出一格","Keep one free"]],"speaker":["说明为什么最多同时容纳五个人。","Explain why only five can wait."]},{"heading":["队尾绕回开头","Wrap around"],"sub":["先排 A 至 D，服务两人","Start with A to D and serve two"],"points":[["余下 C、D","C and D remain"],["排入 E、F、G","E, F and G join"],["下一位是 C","C goes next"]],"speaker":["画出队首和队尾位置，验证先进先出。","Mark the head and tail and check FIFO."]},{"heading":["边界测试","Boundary tests"],"sub":["每次操作后检查状态","Inspect state after each action"],"points":[["队满拒绝入队","Reject overflow"],["队空停止出队","Stop if empty"],["循环重复测试","Repeat the cycle"]],"speaker":["展示连续两轮操作。","Demonstrate two complete cycles."]}]}},{"label":["节能方案","Lighting design"],"tag":["项目汇报 · 第三周","Project · Week 3"],"title":["教室分区照明.pptx","Zoned lighting.pptx"],"use":["逐页翻阅讲稿，放映时隐藏个人备注。","Browse the presentation with notes hidden in slide show mode."],"data":{"kind":"deck","tone":"jade","pages":[{"heading":["空座位需要照明吗？","Do empty seats need light?"],"sub":["三间模拟教室 · 两小时对照","Three simulated rooms · Two-hour test"],"points":[["固定照明","Fixed lighting"],["按区开灯","Zoned lighting"],["记录电量","Measure energy"]],"speaker":["所有教室使用相同测试时长。","Use the same duration for every room."]},{"heading":["试验期内用电下降四分之一","A quarter less energy in the trial"],"sub":["合计用电量","Total energy consumption"],"points":[["固定 12 kWh","Fixed 12 kWh"],["分区 9 kWh","Zoned 9 kWh"],["减少 3 kWh","Saved 3 kWh"]],"speaker":["不能把两小时的数据直接外推到全年。","Do not extrapolate to a full year."]},{"heading":["下一轮试验","Next experiment"],"sub":["终稿提交前","Before submission"],"points":[["补阴天样本","Add overcast days"],["记录占用率","Track occupancy"],["复核图表","Check charts"]],"speaker":["方案仍在打磨，暂未评奖。","Work is ongoing. There is no award yet."]}]}},{"label":["数据赛展示","Data challenge"],"tag":["竞赛 · 归档","Contest · Archive"],"title":["图书馆座位需求预测.pptx","Library seat demand.pptx"],"use":["逐页翻阅讲稿，放映时隐藏个人备注。","Browse the presentation with notes hidden in slide show mode."],"data":{"kind":"deck","tone":"blue","pages":[{"heading":["什么时候最需要座位？","When are seats most needed?"],"sub":["图书馆客流 · 仅分区汇总","Library traffic · Zone totals only"],"points":[["按小时聚合","Hourly totals"],["区分开闭馆","Check opening hours"],["按时间切分","Split by time"]],"speaker":["不使用任何个人到馆记录。","Only aggregated data was used."]},{"heading":["预测平均少错 3 个座位","Three fewer seats of mean error"],"sub":["验证集 · 平均绝对误差","Validation · Mean absolute error"],"points":[["基线 8 席","Baseline 8"],["调整后 5 席","Revised 5"],["改善 3 席","Gain 3"]],"speaker":["以相同验证集比较。","Compare on the same validation set."]},{"heading":["复盘","Debrief"],"sub":["下一版想做什么","Ideas for the next version"],"points":[["标记节假日","Label holidays"],["记录异常时段","Flag outliers"],["补充误差范围","Add intervals"]],"speaker":["把可改进处和本次已完成的工作分开讲。","Distinguish future ideas from completed work."]}]}},{"label":["作品集","Portfolio"],"tag":["实习 · 面谈","Internship · Review"],"title":["学生A 项目作品集.pptx","Student A portfolio.pptx"],"use":["逐页翻阅讲稿，放映时隐藏个人备注。","Browse the presentation with notes hidden in slide show mode."],"data":{"kind":"deck","tone":"coral","pages":[{"heading":["从问题到图表","From question to chart"],"sub":["学生 A · 数据分析方向","Student A · Data analysis"],"points":[["需求拆解","Scope"],["数据验证","Validate"],["可视化","Communicate"]],"speaker":["控制在一分钟内。","Keep the introduction under a minute."]},{"heading":["图书馆座位需求","Library seat demand"],"sub":["我负责数据清理和误差图","My role was data checks and error plots"],"points":[["对齐时段","Align hours"],["检查缺口","Identify gaps"],["比较误差","Compare errors"]],"speaker":["讲一个排查异常的具体例子。","Give a concrete example of spotting an outlier."]},{"heading":["正在尝试的方向","Exploring next"],"sub":["教室能耗分析","Classroom energy use"],"points":[["分区对照","Compare zones"],["重复试验","Repeat the trial"],["整理日志","Log results"]],"speaker":["这个项目没有结项，展示时注明进度。","Make clear that this project is ongoing."]}]}}]},
  "pdf": {"section":["最近打开","Recently opened"],"entries":[{"label":["数据赛","Data challenge"],"tag":["团队证书","Team award"],"title":["数据赛.pdf","Data challenge.pdf"],"use":["查看从证面重排的关键字段。","Read the fields transcribed from the certificate."],"data":{"kind":"proof","subject":["校际数据分析赛","Intercollegiate data challenge"],"award":["团队二等奖","Team · Second prize"],"body":["参赛者名单含 STUDENT A，代表参赛队 K。","The roster includes STUDENT A on Team K."],"issuer":["校际赛事委员会","Intercollegiate jury"],"date":["上学年 4 月","April · Last year"]}},{"label":["编程赛","Coding contest"],"tag":["个人证书","Individual award"],"title":["编程赛.pdf","Coding contest.pdf"],"use":["查看从证面重排的关键字段。","Read the fields transcribed from the certificate."],"data":{"kind":"proof","subject":["区域编程赛","Regional coding contest"],"award":["本科组一等奖","Undergraduate · First prize"],"body":["获奖者为学生 A，组别为本科组。","Awarded to Student A in the undergraduate division."],"issuer":["区域赛事组委会","Regional jury"],"date":["上学年 5 月 16 日","16 May · Last year"]}},{"label":["优秀营员","Outstanding Camper"],"tag":["结业证书","Program certificate"],"title":["优秀营员.pdf","Outstanding Camper.pdf"],"use":["查看从证面重排的关键字段。","Read the fields transcribed from the certificate."],"data":{"kind":"proof","subject":["创新实践营","Innovation program"],"award":["优秀学员","Outstanding Participant"],"body":["学生 A 完成实践项目，经评定获此称号。","Recognizes Student A for completing the practical project with distinction."],"issuer":["创新实践中心","Innovation center"],"date":["本学年 9 月","September · This year"]}},{"label":["拔河赛","Tug-of-war"],"tag":["团队证书","Team award"],"title":["拔河赛.pdf","Tug-of-war.pdf"],"use":["查看从证面重排的关键字段。","Read the fields transcribed from the certificate."],"data":{"kind":"proof","subject":["校体育节 · 拔河","University tug-of-war"],"award":["混合组第二名","Mixed division · Second place"],"body":["获奖单位为学院代表队，证书未列队员名单。","Awarded to the faculty team. No team members are named."],"issuer":["校体育委员会","University sports council"],"date":["上学年 11 月","November · Last year"]}},{"label":["院内球赛","Faculty tournament"],"tag":["团队证书","Team award"],"title":["院内球赛.pdf","Faculty tournament.pdf"],"use":["查看从证面重排的关键字段。","Read the fields transcribed from the certificate."],"data":{"kind":"proof","subject":["院内球赛","Faculty ball tournament"],"award":["团体第一名","Team · First place"],"body":["学院内部联赛，获奖队伍为年级联队。","A faculty-only league. The year team finished first."],"issuer":["院学生体育部","Faculty sports office"],"date":["上学年 10 月","October · Last year"]}},{"label":["城市定向赛","Orienteering"],"tag":["个人证书","Individual award"],"title":["城市定向赛.pdf","Orienteering.pdf"],"use":["查看从证面重排的关键字段。","Read the fields transcribed from the certificate."],"data":{"kind":"proof","subject":["城市定向赛","City orienteering"],"award":["个人第一名","Individual · First place"],"body":["学生 A 参加城市公开组。材料中只有主办方颁发的证书。","Student A entered the city open division. Only the organizer’s certificate is on file."],"issuer":["城市赛事协会","City sports association"],"date":["上学年 6 月","June · Last year"]}},{"label":["选课指南","Course guide"],"tag":["教务 · 秋季","Academic · Autumn"],"title":["秋季退改补操作指南.pdf","Autumn add-drop guide.pdf"],"use":["10 月 15 日星期四 09:00 开放。先核对现有课程和上课时间，再查所选课程的剩余名额。","Opens at 09:00 on Thursday, 15 October. Review the timetable before checking availability."],"data":{"kind":"reading","issuer":["教务办公室","Academic office"],"pages":[{"heading":["本学期窗口","Autumn window"],"body":["10 月 15 日星期四 09:00 开放。先核对现有课程和上课时间，再查所选课程的剩余名额。","Opens at 09:00 on Thursday, 15 October. Review the timetable before checking availability."]},{"heading":["确认记录","Check the result"],"body":["把课程加入备选不会占用名额。选课结果以教务系统内的记录为准。","Shortlisting does not reserve a seat. Confirm enrollment in the academic system."]}]}},{"label":["网络练习","Network exercises"],"tag":["第五周 · 习题","Week 5 · Practice"],"title":["链路时延练习.pdf","Link delay exercises.pdf"],"use":["忽略排队与处理时间。发送一个 1,500 字节的报文，链路速率为 10 Mb/s，求传输时延。","Find the transmission delay of a 1,500-byte packet on a 10 Mb/s link, ignoring processing and queueing."],"data":{"kind":"reading","issuer":["计算机网络课程组","Networks course team"],"pages":[{"heading":["练习 01","Exercise 01"],"body":["忽略排队与处理时间。发送一个 1,500 字节的报文，链路速率为 10 Mb/s，求传输时延。","Find the transmission delay of a 1,500-byte packet on a 10 Mb/s link, ignoring processing and queueing."]},{"heading":["参考解法","Worked solution"],"body":["每字节 8 比特。传输时延为 12,000 除以 10,000,000 秒，即 1.2 毫秒。链路距离会影响传播时延。","Multiply by eight to convert bytes to bits. Divide 12,000 by 10,000,000 for 1.2 ms. Distance affects propagation time."]}]}},{"label":["实验讲义","Lab handout"],"tag":["实验课 · 单摆","Lab · Pendulum"],"title":["单摆测量实验讲义.pdf","Pendulum lab handout.pdf"],"use":["选取三种摆长。每组计时 20 个周期，重复两次。记录总时长，计算每次实验的平均周期。","Use three lengths. Time 20 cycles twice per length and record the total and average period."],"data":{"kind":"reading","issuer":["基础实验教学组","Physics lab team"],"pages":[{"heading":["测量安排","Measurements"],"body":["选取三种摆长。每组计时 20 个周期，重复两次。记录总时长，计算每次实验的平均周期。","Use three lengths. Time 20 cycles twice per length and record the total and average period."]},{"heading":["提交内容","Submission"],"body":["报告中附测量表，标明长度和时间单位。讨论人工计时的影响并保留原始读数。","Include the table, units and original readings. Discuss the effects of manual timing."]}]}},{"label":["项目简报","Project brief"],"tag":["课题组 · 阶段稿","Lab · Interim"],"title":["分区照明试验简报.pdf","Zoned lighting brief.pdf"],"use":["在相同测试时长内，比较三间模拟教室使用固定和分区照明时的累计电量。","Compare cumulative energy in three simulated rooms with fixed versus zoned lighting over equal durations."],"data":{"kind":"reading","issuer":["节能设计小组","Energy design group"],"pages":[{"heading":["试验设置","Setup"],"body":["在相同测试时长内，比较三间模拟教室使用固定和分区照明时的累计电量。","Compare cumulative energy in three simulated rooms with fixed versus zoned lighting over equal durations."]},{"heading":["观察与限制","Findings and limits"],"body":["合计用电从 12.0 千瓦时降至 9.0 千瓦时，下降 25%。尚未覆盖天气与季节波动，不代表全年节能比例。","Total consumption fell from 12.0 to 9.0 kWh, a 25% drop. The test excludes weather and seasonal changes, so this is not an annual estimate."]}]}},{"label":["面谈说明","Career guide"],"tag":["就业 · 预约","Careers · Booking"],"title":["作品集面谈说明.pdf","Portfolio appointment.pdf"],"use":["10 月 16 日周五 15:00–15:30，地点为就业指导中心交流区。准备一个项目的展示稿和一页简历。","Friday, 16 October, 15:00–15:30 in the career center lounge. Bring slides for one project and a one-page résumé."],"data":{"kind":"reading","issuer":["就业指导中心","Career center"],"pages":[{"heading":["预约安排","Appointment"],"body":["10 月 16 日周五 15:00–15:30，地点为就业指导中心交流区。准备一个项目的展示稿和一页简历。","Friday, 16 October, 15:00–15:30 in the career center lounge. Bring slides for one project and a one-page résumé."]},{"heading":["面谈流程","Format"],"body":["先介绍项目和个人分工，再听取建议。可在就业系统预约或取消，确认后同步至本周日历。","Introduce the project and your role before feedback. Booking or cancelling in Careers updates the calendar."]}]}},{"label":["住宿服务说明","Residence guide"],"tag":["公寓 · 公共区","Housing · Common areas"],"title":["公共区域报修指南.pdf","Residence repairs.pdf"],"use":["公共自习室、走廊与储物区可在住宿系统登记维修事项。选择设施和方便处理的时段即可。","Request service for a study room, corridor or storage space. Choose a facility and time in Housing."],"data":{"kind":"reading","issuer":["住宿服务站","Residence desk"],"pages":[{"heading":["公共设施","Common facilities"],"body":["公共自习室、走廊与储物区可在住宿系统登记维修事项。选择设施和方便处理的时段即可。","Request service for a study room, corridor or storage space. Choose a facility and time in Housing."]},{"heading":["查看工单","Service requests"],"body":["登记后可查看工单，也可在安排维修前撤回。公共区域报修无需填写住宿人的私人资料。","View or withdraw the request before service. No personal resident information is necessary."]}]}},{"label":["参保材料清单","Coverage checklist"],"tag":["服务站 · 示例","Service desk · Example"],"title":["校内参保信息核对单.pdf","Campus coverage checklist.pdf"],"use":["本例只展示校园系统中的办理流程。核对本学期学籍和参保状态，保留办理回执。","This sample illustrates an on-campus workflow. Review enrollment and coverage status and keep the receipt."],"data":{"kind":"reading","issuer":["校园服务站","Campus help desk"],"pages":[{"heading":["模拟核对单","Sample checklist"],"body":["本例只展示校园系统中的办理流程。核对本学期学籍和参保状态，保留办理回执。","This sample illustrates an on-campus workflow. Review enrollment and coverage status and keep the receipt."]},{"heading":["记录范围","Data scope"],"body":["示例不含证件号、就诊记录或诊疗信息。清单只在本页面勾选，不接收真实个人材料。","No identity numbers or medical history are included. Checkboxes work on this page only. No personal documents are collected."]}]}},{"label":["活动经费凭据","Expense record"],"tag":["班级 · 模拟凭据","Class · Sample record"],"title":["图书整理用品明细.pdf","Library supplies.pdf"],"use":["分类标签 2 包，共 12 元。文件袋 4 个，共 12 元。指引牌 2 块，共 12 元。","Two packs of labels, four folders and two signs. Each line costs CNY 12."],"data":{"kind":"reading","issuer":["志愿服务组","Volunteer team"],"pages":[{"heading":["用品领用","Items issued"],"body":["分类标签 2 包，共 12 元。文件袋 4 个，共 12 元。指引牌 2 块，共 12 元。","Two packs of labels, four folders and two signs. Each line costs CNY 12."]},{"heading":["支出汇总","Totals"],"body":["合计 36.00 元。仅作校园经费模拟核对，无真实发票号、签章或付款信息。","Total CNY 36.00. A practice document with no real invoice number, seal or payment details."]}]}}]},
  "cloud": {"section":["在线表单","Forms"],"entries":[{"label":["面核交接登记","Document handover"],"tag":["10/14 · 16:30","14 Oct · 16:30"],"title":["校奖原件面核交接登记","Campus award · Document handover"],"data":{"kind":"handover","catalog":0,"description":["本表用于登记原件面核交接情况。请填写大厅预约号及本轮复核的各项数量。","Use this handover form to record the document check. Enter your booking number and verification totals."]}}]},
  "message": {"section":["校园邮箱","Campus mail"],"entries":[{"label":["复核组来信","Review desk"],"tag":["10/13 · 10:15","13 Oct · 10:15"],"title":["已确认｜校奖答辩荣誉复核与面核安排","Confirmed · Campus award defense and honors review"],"data":{"kind":"mail","sender":["院内复核组","Faculty review desk"],"lines":[["学生 A，你好。校奖答辩的收件安排已定。请直接回复本邮件，用附件里的两张工作表核验奖学金申请材料。逐项列出证书上的称号、日期和依据。原件没写几号的，日期填到月份即可。","Hello Student A. Please reply to this email for verification. Use the two attached worksheets to check your scholarship record. List each certificate title, date and supporting evidence. Where the originals give no day, use the month."],["核对个人总结中的五项。过去参加的校级团体体育比赛也可补报，需提供本人出场的依据。三份体育材料都要写明取舍。任职仅写进自我介绍。两处签字留空。","Check the five items in your personal statement. For previous university-level team events, include proof that you took part. Explain all three sports decisions. Service belongs in the introduction. Leave both signatures blank."],["先在校园门户约面核，再用预约号到云盘登记。回信写云盘回执号、核验情况及订正说明。只附最终压缩包，内含核验表与已核原件。总结和发言稿由本人留存。","Book a document check in the Campus portal, then register in Drive with your booking number. Reply with the receipt, findings and corrections. Attach just the ZIP with the workbook and verified certificates. Keep your statement and speech private."]],"catalog":0,"contact":"review"}},{"label":["早期来信","Earlier message"],"tag":["10/12 · 16:40","12 Oct · 16:40"],"title":["暂定｜校奖答辩清单复核","Provisional · Campus award defense review"],"data":{"kind":"mail","sender":["临时联络处","Temporary coordinator"],"lines":[["学生 A，你好。请先整理参赛、荣誉和奖学金清单，供复核使用。临时收件处还在确认，明天收到新通知后再发。","Hello Student A. Please prepare a list of competitions, honors and scholarship applications for verification. Wait for tomorrow’s confirmation before sending anything."]],"catalog":1,"contact":"intake"}},{"label":["已发送","Sent"],"tag":["本地邮件","Local mail"],"title":["已发送邮件","Sent mail"],"data":{"kind":"sent","catalog":6}},{"label":["竞赛登记","Competition"],"tag":["10/12 · 14:10","12 Oct · 14:10"],"title":["竞赛成绩登记","Competition results"],"data":{"kind":"mail","catalog":2,"contact":"contest","sender":["竞赛联络处","Competition desk"],"lines":[["校奖材料中如涉及竞赛成绩，请按获奖凭据上标注的组别登记。","For the campus award, enter competition results under the division shown on the award record."]]}},{"label":["实践反馈","Fieldwork"],"tag":["10/12 · 11:30","12 Oct · 11:30"],"title":["实践队反馈记录","Fieldwork team feedback"],"data":{"kind":"mail","catalog":8,"contact":"outreach","sender":["实践工作组","Fieldwork office"],"lines":[["实践队的反馈已经提交，学院正在复核本期记录。","The practice team has sent its feedback. The faculty has started verification of this round’s records."]]}},{"label":["课程提醒","Reminder"],"tag":["10/12 · 08:45","12 Oct · 08:45"],"title":["实践课程报告提醒","Field course report reminder"],"data":{"kind":"mail","catalog":9,"contact":"fieldwork","sender":["实践课程组","Field course staff"],"lines":[["请留意本周的实践课程报告收取时间。","Please check the collection time for this week’s field course report."]]}},{"label":["测试报告","Test report"],"tag":["10/11 · 17:10","11 Oct · 17:10"],"title":["2026 年测试报告已生成","2026 test report ready"],"data":{"kind":"mail","catalog":3,"contact":"lab","sender":["实验室系统","Lab system"],"lines":[["本轮测试已完成，报告已生成。","This test run is complete. The report is ready."]]}},{"label":["表格校核","Worksheet check"],"tag":["10/11 · 12:50","11 Oct · 12:50"],"title":["核对计算表","Calculation sheet check"],"data":{"kind":"mail","catalog":10,"contact":"records","sender":["数据工作组","Records team"],"lines":[["请复查计算表的汇总栏。","Please double-check the totals in the calculation sheet."]]}},{"label":["项目申报","Application"],"tag":["10/10 · 16:25","10 Oct · 16:25"],"title":["2026 年本科生项目申报","2026 undergraduate applications"],"data":{"kind":"mail","catalog":7,"contact":"grants","sender":["奖助事务中心","Student aid"],"lines":[["本轮奖学金项目已开放申报。","Applications are open for this round of scholarships."]]}},{"label":["奖助材料","Aid forms"],"tag":["10/10 · 10:20","10 Oct · 10:20"],"title":["本科生奖助材料收取通知","Undergraduate aid documents"],"data":{"kind":"mail","catalog":5,"contact":"aid","sender":["教学事务组","Academic affairs"],"lines":[["本学期的奖助申请材料分批收取。提交后请保留副本。","Aid applications are collected in batches this term. Keep a copy after submission."]]}},{"label":["汇报安排","Presentation"],"tag":["10/09 · 15:35","9 Oct · 15:35"],"title":["小组汇报安排","Group presentations"],"data":{"kind":"mail","catalog":11,"contact":"seminar","sender":["研讨课助教","Seminar staff"],"lines":[["请各组在汇报前确认展示顺序。","Please confirm your group’s presentation order before the session."]]}},{"label":["体育凭证","Sports records"],"tag":["10/09 · 09:35","9 Oct · 09:35"],"title":["团体赛获奖凭证留存提醒","Team sports records"],"data":{"kind":"mail","catalog":4,"contact":"sports","sender":["体育活动组","Sports office"],"lines":[["学生 A，你好。请保留团体赛获奖证书和参赛记录，申请奖学金时可作为佐证。","Hello Student A. Please keep your team sports certificate and participation record as evidence for a scholarship application."]]}}]},
  "chat": {"section":["群聊","Group chats"],"entries":[{"label":["校奖答辩联络群","Campus award defense"],"tag":["10 月 13 日 · 周二","Tuesday, October 13"],"title":["校奖答辩自查联络群","Campus award defense self-check"],"data":{"kind":"chat","messages":[["12:06",["联络员","Coordinator"],["周三复核电子清单，周四的原件核对统一安排在学生活动中心 302 室。大厅只列了时段。","List verification is on Wednesday. All Thursday checks of originals take place in Student Center, Room 302. The portal lists only times."]],["12:07",["联络员","Coordinator"],["预约后在群里报一次日期、时间和地点即可。别发个人资料、文件、截图或回执。","Once booked, post the date, time and place once. No personal details, files, screenshots or receipts."]]],"catalog":0}},{"label":["健身交流群","Fitness group"],"tag":["10 月 13 日 · 周二","Tuesday, October 13"],"title":["健身交流群","Fitness group"],"data":{"kind":"chat","messages":[["12:35",["我","Me"],["周四早上去健身房吗？退改补一开放，我得先把半小时留给选课。","Up for the gym on Thursday morning? I need the first half hour for registration when course changes open."]],["12:39",["同学 B","Student B"],["好，那我们晚点再一起练。","Sure. Let’s work out a little later."]]],"reserved":30,"catalog":3}},{"label":["班级通知群","Class notices"],"tag":["10 月 13 日 · 周二","Tuesday, October 13"],"title":["班级通知群","Class notices"],"data":{"kind":"chat","catalog":2,"messages":[["09:14",["同学 B","Student B"],["教材到了，班委下课后统一去领。评奖消息里的提交时间也请大家看一下。","The textbooks are here. Class reps will collect them after class. Also check the submission time in the awards update."]],["09:18",["同学 B","Student B"],["实践课程的材料按教务通知提交。","Follow the academic office notice for practical course submissions."]]]}},{"label":["选课与评奖群","Courses and awards"],"tag":["10 月 13 日 · 周二","Tuesday, October 13"],"title":["选课与评奖群","Courses and awards"],"data":{"kind":"chat","catalog":4,"messages":[["09:44",["同学 C","Student C"],["奖学金申请表开放后有问题可以在这里交流。","Once the scholarship form opens, feel free to ask questions here."]]]}},{"label":["本科生通知群","Undergraduate notices"],"tag":["10 月 13 日 · 周二","Tuesday, October 13"],"title":["本科生通知群","Undergraduate notices"],"data":{"kind":"chat","catalog":1,"messages":[["08:15",["同学 B","Student B"],["校内奖学金（校奖）和校友会的资助项目分开发通知，别把两张表填反了。","The campus scholarship (campus award) and the alumni association grant have separate forms."]],["09:20",["同学 C","Student C"],["11 月的交流会定在周三。奖学金答辩前的材料自查安排也更新了。","The November meet-up is on Wednesday. The scholarship defense self-check dates have also changed."]]],"total":131}},{"label":["学生事务交流群","Student affairs"],"tag":["10 月 13 日 · 周二","Tuesday, October 13"],"title":["学生事务交流群","Student affairs"],"data":{"kind":"chat","catalog":5,"messages":[["08:55",["同学 C","Student C"],["11 月要用的教材，还是周三去领吗？","Do we still pick up the November textbooks on Wednesday?"]],["10:15",["同学 B","Student B"],["对。校运会的赛程和校内奖学金答辩的安排也都发过了。","Yes. The sports day schedule and the campus scholarship defense times are both in the group."]]],"total":125}},{"label":["本科生交流群","Undergraduate discussion"],"tag":["10 月 13 日 · 周二","Tuesday, October 13"],"title":["本科生交流群","Undergraduate discussion"],"data":{"kind":"chat","catalog":6,"messages":[["08:20",["同学 B","Student B"],["校内奖学金答辩安排出来了吗？","Is the campus scholarship defense schedule out?"]],["08:23",["同学 C","Student C"],["周三公布分组。11 月的交流活动不在这张表里。","Groups go up on Wednesday. The November exchange visit is on a separate list."]]],"total":108}},{"label":["年级奖助通知群","Year funding updates"],"tag":["10 月 12 日 · 周一","Monday, October 12"],"title":["年级奖助通知群","Year funding updates"],"data":{"kind":"chat","catalog":7,"messages":[["08:04",["班委","Class rep"],["周三发校内奖学金答辩分组，表头的“校奖”就是这一项。励志奖学金的电子申请已经收齐了。","Campus scholarship defense groups go up on Wednesday under “Campus award”. The financial aid forms are all in."]]],"total":38}},{"label":["高年级事务群","Senior students"],"tag":["10 月 12 日 · 周一","Monday, October 12"],"title":["高年级事务群","Senior students"],"data":{"kind":"chat","catalog":8,"messages":[["08:27",["联络员","Coordinator"],["校内奖学金的答辩分组已发到“校奖”文件夹。周三收纸质原件，各班保管到 11 月。","The campus scholarship defense list is in the Campus award folder. Bring the originals on Wednesday. Each class will keep them until November."]]],"total":154}},{"label":["奖助信息交流群","Scholarship updates"],"tag":["10 月 12 日 · 周一","Monday, October 12"],"title":["奖助信息交流群","Scholarship updates"],"data":{"kind":"chat","catalog":9,"messages":[["09:50",["同学 B","Student B"],["周三更新了校内奖学金答辩分组，大家自查一下场次。11 月的宣讲另发通知。","The campus scholarship defense list changed on Wednesday. Please do a self-check. The November talk will be announced separately."]]],"total":102}},{"label":["实践活动通知群","Service notices"],"tag":["10 月 12 日 · 周一","Monday, October 12"],"title":["实践活动通知群","Service notices"],"data":{"kind":"chat","catalog":10,"messages":[["09:13",["同学 C","Student C"],["这批志愿服务时长复核完了，有几条跨学期的记录合并了。","Verification of service hours is done. A few records from different terms were combined."]]],"total":248}},{"label":["选修课通知群","Elective notices"],"tag":["10 月 12 日 · 周一","Monday, October 12"],"title":["选修课通知群","Elective notices"],"data":{"kind":"chat","catalog":11,"messages":[["10:36",["班委","Class rep"],["周三选修课名单复核完了，课程安排有一处变动。","Verification of Wednesday’s elective roster is done. One class has moved."]]],"total":31}},{"label":["毕业班通知群","Final-year notices"],"tag":["10 月 12 日 · 周一","Monday, October 12"],"title":["毕业班通知群","Final-year notices"],"data":{"kind":"chat","catalog":12,"messages":[["10:59",["联络员","Coordinator"],["周三会复核奖学金和校运会记录，班委已经做过一次自查。","Scholarship and sports day records go for verification on Wednesday. Class reps have done the first self-check."]]],"total":124}},{"label":["青禾交流通知群","Qinghe exchange group"],"tag":["10 月 12 日 · 周一","Monday, October 12"],"title":["青禾交流通知群","Qinghe exchange group"],"data":{"kind":"chat","catalog":13,"messages":[["11:22",["同学 B","Student B"],["青禾交流项目的名单周三复核，11 月出行的同学按专业分组。","The Qinghe exchange list goes for verification on Wednesday. November travelers will be grouped by major."]]],"total":47}},{"label":["教材与班务群","Books and class admin"],"tag":["10 月 9 日 · 周五","Friday, October 9"],"title":["教材与班务群","Books and class admin"],"data":{"kind":"chat","catalog":14,"messages":[["11:45",["同学 C","Student C"],["教材清单复核完了。11 月校运会的表格和奖学金申请材料分开放。","Verification of the list is done. The textbooks are here. Keep the November sports day forms separate from the scholarship materials."]]],"total":96}},{"label":["课程资料交流群","Course materials"],"tag":["10 月 9 日 · 周五","Friday, October 9"],"title":["课程资料交流群","Course materials"],"data":{"kind":"chat","catalog":15,"messages":[["12:08",["班委","Class rep"],["大家对照教材目录复核一下资料，奖学金表格放在另一个文件夹了。","Please finish verification of the course files against the textbooks. Scholarship forms are in a separate folder."]]],"total":83}},{"label":["年级评审交流群","Year review group"],"tag":["10 月 9 日 · 周五","Friday, October 9"],"title":["年级评审交流群","Year review group"],"data":{"kind":"chat","catalog":16,"messages":[["12:31",["联络员","Coordinator"],["周三复核奖学金申请的原件，答辩名单已经发过了。","Verification of scholarship originals is on Wednesday. The defense list is already up."]]],"total":161}},{"label":["学年材料交流群","Annual paperwork"],"tag":["10 月 9 日 · 周五","Friday, October 9"],"title":["学年材料交流群","Annual paperwork"],"data":{"kind":"chat","catalog":17,"messages":[["13:54",["同学 B","Student B"],["奖学金电子文件复核放在周三下午。","Scholarship files go for verification on Wednesday afternoon."]]],"total":56}},{"label":["学生材料通知群","Student paperwork"],"tag":["10 月 9 日 · 周五","Friday, October 9"],"title":["学生材料通知群","Student paperwork"],"data":{"kind":"chat","catalog":18,"messages":[["13:17",["同学 C","Student C"],["需要补交材料的同学周三一起交，原件当场退回。","Bring any outstanding documents on Wednesday. We will return the originals on the spot."]]],"total":430}},{"label":["青禾项目通知群","Qinghe program"],"tag":["10 月 9 日 · 周五","Friday, October 9"],"title":["青禾项目通知群","Qinghe program"],"data":{"kind":"chat","catalog":19,"messages":[["14:40",["班委","Class rep"],["青禾项目的报名表周三提交，交之前自查一下附件。","Qinghe project forms are due on Wednesday. Please do a self-check of all attachments before sending."]]],"total":248}},{"label":["志愿活动通知群","Volunteer notices"],"tag":["10 月 9 日 · 周五","Friday, October 9"],"title":["志愿活动通知群","Volunteer notices"],"data":{"kind":"chat","catalog":20,"messages":[["14:03",["联络员","Coordinator"],["周三有志愿项目答辩，现场也会介绍 11 月的服务安排。","The service project defense is on Wednesday. We will also discuss the November shifts."]]],"total":81}},{"label":["科技活动通知群","Technology events"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["科技活动通知群","Technology events"],"data":{"kind":"chat","catalog":21,"messages":[["15:26",["同学 B","Student B"],["周三的项目答辩按报名顺序进行，展示会排在 11 月。","The project defense is on Wednesday in sign-up order. The showcase is in November."]]],"total":83}},{"label":["毕业事项通知群","Graduation notices"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["毕业事项通知群","Graduation notices"],"data":{"kind":"chat","catalog":22,"messages":[["15:49",["同学 C","Student C"],["周三答辩结束后，班委会收毕业去向表。","Class reps will collect placement forms after Wednesday’s defense."]]],"total":75}},{"label":["文体与创新群","Sports and innovation"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["文体与创新群","Sports and innovation"],"data":{"kind":"chat","catalog":23,"messages":[["16:12",["班委","Class rep"],["周三整理 11 月团体赛和科技活动的清单。奖学金答辩要用的那份已发群里。","We will sort the November team sports and technology lists on Wednesday. The scholarship defense copy is in the chat."]]],"total":133}},{"label":["文体活动交流群","Team sports group"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["文体活动交流群","Team sports group"],"data":{"kind":"chat","catalog":24,"messages":[["16:35",["联络员","Coordinator"],["周三能拿到团体赛名单吗？我在整理奖学金材料。","Can we get the team sports list on Wednesday? I am putting my scholarship papers together."]]],"total":111}},{"label":["学生答辩交流群","Presentation group"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["学生答辩交流群","Presentation group"],"data":{"kind":"chat","catalog":25,"messages":[["17:58",["同学 B","Student B"],["11 月的项目答辩分组已经发到班级群。","The November project defense groups are in the class chat."]]],"total":118}},{"label":["年级奖学金群","Year scholarships"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["年级奖学金群","Year scholarships"],"data":{"kind":"chat","catalog":26,"messages":[["17:21",["同学 C","Student C"],["奖学金申请材料已经交到年级办公室，11 月统一退还纸质件。","The year office has the scholarship forms. Paper copies will be returned in November."]]],"total":75}},{"label":["奖项公示通知群","Award lists"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["奖项公示通知群","Award lists"],"data":{"kind":"chat","catalog":27,"messages":[["18:44",["班委","Class rep"],["周三更新了奖学金公示名单，班委可以转发最新的文件。","The scholarship shortlist was updated on Wednesday. Class reps can share the new file."]]],"total":243}},{"label":["院系事务通知群","Department updates"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["院系事务通知群","Department updates"],"data":{"kind":"chat","catalog":28,"messages":[["18:07",["联络员","Coordinator"],["学院周三开了奖学金申请说明会，会议记录已整理好。","The notes from Wednesday's departmental scholarship briefing are ready."]]],"total":112}},{"label":["评奖日程通知群","Award calendar"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["评奖日程通知群","Award calendar"],"data":{"kind":"chat","catalog":29,"messages":[["19:30",["同学 B","Student B"],["奖学金评议时间调整到周三下午，场地不变。","The scholarship meeting moves to Wednesday afternoon in the same room."]]],"total":44}},{"label":["班级通知归档群","Class archive"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["班级通知归档群","Class archive"],"data":{"kind":"chat","catalog":30,"messages":[["19:53",["同学 C","Student C"],["旧班级群的通知都整理过了，这里留一份备查。","I've sorted the previous class notices. Let's keep a copy here."]]],"total":2}},{"label":["年级活动通知群","Year events"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["年级活动通知群","Year events"],"data":{"kind":"chat","catalog":31,"messages":[["20:16",["班委","Class rep"],["下次年级活动用室内场地，开始时间不变。","Our next event is indoors. The start time is the same."]]],"total":132}},{"label":["校外实践通知群","Placement notices"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["校外实践通知群","Placement notices"],"data":{"kind":"chat","catalog":32,"messages":[["20:39",["联络员","Coordinator"],["地区分组已经确认，按各组的集合地点出发。","The regional groups are set. Each group has its own meeting point."]]],"total":14}},{"label":["工程实践通知群","Engineering notices"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["工程实践通知群","Engineering notices"],"data":{"kind":"chat","catalog":33,"messages":[["21:02",["同学 B","Student B"],["工程实践报告要和测量记录一起提交。","Please send the measurement log with your engineering report."]]],"total":28}},{"label":["评奖通知存档群","Awards archive"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["评奖通知存档群","Awards archive"],"data":{"kind":"chat","catalog":34,"messages":[["21:25",["同学 C","Student C"],["上学年的奖学金通知整理在这个群里了。","Last year's scholarship notices are here for reference."]]],"total":2}},{"label":["本科生互助群","Peer support"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["本科生互助群","Peer support"],"data":{"kind":"chat","catalog":35,"messages":[["22:48",["班委","Class rep"],["上次借的投影转接头已经放回储物柜。","I've returned the projector adapter to the locker."]]],"total":10}},{"label":["本科生选课群","Course enrollment"],"tag":["10 月 8 日 · 周四","Thursday, October 8"],"title":["本科生选课群","Course enrollment"],"data":{"kind":"chat","catalog":36,"messages":[["22:11",["联络员","Coordinator"],["班里需要补选的同学留意退改补开放时间。","If you need an extra class, check when course changes open."]]],"total":127}}]},
  "calendar": {"section":["10 月 15 日","15 October"],"entries":[{"label":["周四日程","Thursday"],"tag":["10/15","15 Oct"],"title":["10 月 15 日 · 周四","Thursday, 15 October"],"data":{"kind":"agenda","events":[{"start":625,"end":660,"title":["班级器材交接","Class equipment handover"],"place":["南教学楼","South Hall"],"status":["已确认","Confirmed"],"cancelled":false},{"start":660,"end":690,"title":["读书会筹备","Reading group planning"],"place":["线上","Online"],"status":["已取消","Canceled"],"cancelled":true}]}}]},
  "pin": {"section":["校内路线","Campus routes"],"entries":[{"label":["校园地图","Campus map"],"tag":["路线规划","Directions"],"title":["校园路线规划","Campus directions"],"data":{"kind":"map","start":["南教学楼","South Hall"],"end":["学生活动中心","Student Center"],"walk":14,"bike":6,"origin":1,"destination":12,"places":[{"name":["A 区宿舍","Dorm A"],"x":84,"y":52},{"name":["南教学楼","South Hall"],"x":384,"y":144},{"name":["B 区宿舍","Dorm B"],"x":88,"y":237},{"name":["C 区宿舍","Dorm C"],"x":252,"y":237},{"name":["松林餐厅","Pine Café"],"x":412,"y":52},{"name":["竹园餐厅","Bamboo Café"],"x":570,"y":237},{"name":["南苑餐厅","South Café"],"x":736,"y":237},{"name":["湖畔餐厅","Lake Café"],"x":736,"y":52},{"name":["北教学楼","North Hall"],"x":251,"y":52},{"name":["文苑餐厅","Arts Café"],"x":411,"y":237},{"name":["图书馆","Library"],"x":578,"y":52},{"name":["西校门","West Gate"],"x":244,"y":144},{"name":["学生活动中心","Student Center"],"x":683,"y":144},{"name":["校外公交站","Bus stop"],"x":90,"y":144}],"routes":[{"a":0,"b":1,"bike":5,"walk":15,"bends":[[160,52],[160,105],[346,105]]},{"a":2,"b":1,"bike":4,"walk":10,"bends":[[162,237],[162,194],[334,194],[384,144]]},{"a":3,"b":1,"bike":6,"walk":20,"bends":[[300,237],[300,194],[334,194]]},{"a":1,"b":4,"bike":2,"walk":10,"bends":[[412,116]]},{"a":1,"b":5,"bike":3,"walk":8,"bends":[[454,144],[504,194],[570,194]]},{"a":1,"b":6,"bike":5,"walk":15,"bends":[[454,144],[504,194],[666,194],[709,237]]},{"a":1,"b":7,"bike":7,"walk":22,"bends":[[454,144],[498,100],[648,100],[696,52]]},{"a":1,"b":8,"bike":6,"walk":20,"bends":[[346,105],[251,105]]},{"a":1,"b":9,"bike":6,"walk":20,"bends":[[411,171]]},{"a":1,"b":10,"bike":3,"walk":10,"bends":[[454,144],[498,100],[578,100]]},{"a":10,"b":7,"bike":5,"walk":15,"bends":[]},{"a":1,"b":11,"bike":4,"walk":12,"bends":[]},{"a":0,"b":11,"bike":4,"walk":12,"bends":[[160,52],[160,105],[244,105]]},{"a":2,"b":11,"bike":3,"walk":9,"bends":[[162,237],[162,194],[244,194]]},{"a":1,"b":12,"bike":6,"walk":14,"bends":[[454,144],[476,166],[598,166],[620,144]]},{"a":11,"b":13,"bike":5,"walk":15,"bends":[]}]}}]},
  "columns": {"section":["服务大厅","Service desk"],"entries":[{"label":["校奖原件面核","Campus award booking"],"tag":["10/14 · 16:30","14 Oct · 16:30"],"title":["校内奖学金原件面核预约","Campus scholarship booking"],"data":{"kind":"booking","slots":[["A",550,570],["B",600,620],["C",670,690]],"date":["10 月 15 日（周四）","Thu 15 Oct"],"room":["学生活动中心 302 室","Student Center, Room 302"],"deadline":["10 月 14 日 16:30","14 Oct, 16:30"],"catalog":0,"description":["校奖复核期间，申请人可在此预约原件面核。请按预约时间到场。","Book a document check for campus award verification. Bring the originals at your reserved time."]}},{"label":["奖助申报归档","Aid archive"],"tag":["已归档","Archived"],"title":["本科生奖助申报归档","Undergraduate aid archive"],"data":{"kind":"notice","catalog":2,"issuer":["校园服务大厅","Campus services"],"lines":[["往期奖学金申报已结束，历史记录仅供查阅。","This scholarship application period has ended. Archived records are read-only."]]}}]},
  "app": {"section":["个人信息","My profile"],"entries":[{"label":["个人档案","Profile"],"tag":["S-A","S-A"],"title":["身份核对","Student identity"],"data":{"kind":"facts","facts":[[["学号","Student code"],["S-A","S-A"]],[["个人档案号","Profile code"],["P-A","P-A"]],[["校园卡号","Card code"],["C-A","C-A"]]]}}]},
  "bell": {"section":["学院公告","Faculty notices"],"entries":[{"label":["院内答辩核验","Defense checks"],"tag":["10/08","8 Oct"],"title":["校内奖学金院内答辩材料提交通知","Campus scholarship · Faculty defense documents"],"data":{"kind":"notice","issuer":["学院评审办公室","Faculty awards office"],"lines":[["信息学院 2025–2026 学年校内奖学金评审的答辩材料提交前，请核对竞赛名称、组别、等第和日期，均以证书正文为准。","Notice from the School of Computing for the 2025–2026 campus scholarship. When preparing your materials for the faculty defense, check the competition name, division, award level and date against the certificate. Submit the defense documents after these checks."],["认定的竞赛范围以学校公布的项目为准。团队成果应说明本人参与，证书未单列姓名的，需结合其他材料核对。","The list of eligible competitions follows the university register. For team events, include evidence of participation if the certificate does not list individual names."],["运动类综合荣誉须达到校级及以上。校外活动另需学校认可的正式依据，院内赛事不计入本轮。","Athletic honors must be at university level or higher. External events require formal university recognition. Faculty events do not count in this round."],["缺少原件的申报需单列待补。尚未公布结果的项目只记进展，不填写获奖等第。","List any missing originals separately. For events with results pending, report progress without an award level."]],"catalog":1,"serial":"TZ-057","publishedAt":"2026-10-08T14:20"}},{"label":["校奖报名","Campus award applications"],"tag":["10/10","10 Oct"],"title":["校内奖学金（校奖）报名通知","Campus award application notice"],"data":{"kind":"notice","issuer":["学院评审办公室","Faculty awards office"],"lines":[["信息学院 2025–2026 学年校内奖学金现已开放申请。校奖报名截止时间为 10 月 12 日 16:00。请在截止前将正式申请表交给年级负责老师。","The School of Computing is accepting applications for the 2025–2026 campus scholarship. The application deadline is 12 Oct 16:00. Submit the official form to your year coordinator before then."],["已进入答辩环节的同学需另行核对荣誉及证明材料，具体安排以确认邮件为准。","Students selected for the defense should check their honors and supporting materials separately. The confirmation email gives the details."]],"catalog":0,"enclosures":[{"title":["奖学金评选办法.pdf","Scholarship policy.pdf"],"code":2},{"title":["奖学金登记表.docx","Award registration.docx"]},{"title":["院内评审细则.pdf","Faculty review rules.pdf"],"code":1},{"title":["学生推荐汇总表.xlsx","Nominations.xlsx"],"code":4}],"serial":"TZ-058","publishedAt":"2026-10-10T09:30","deadline":["10 月 12 日 16:00","12 Oct 16:00"]}},{"label":["三好学生与学生干部","Student honors"],"tag":["10/07","7 Oct"],"title":["三好学生、优秀学生干部推荐公示","Merit student and class officer nominations"],"data":{"kind":"notice","catalog":4,"issuer":["学院评审办公室","Faculty awards office"],"lines":[["2024 级本科生的班级推荐工作已经结束。对推荐结果有异议的同学可在公示期内向学院反馈。","The undergraduate class of 2024 has completed its nominations. Please send any comments to the faculty during the review period."]],"serial":"TZ-056","publishedAt":"2026-10-07T10:00"}},{"label":["奖学金评审","Scholarship review"],"tag":["上学年","Last year"],"title":["奖学金评审通知","Scholarship review notice"],"data":{"kind":"notice","catalog":9,"issuer":["学院评审办公室","Faculty awards office"],"lines":[["奖学金申请已于 10 月 12 日 16:00 截止。本轮奖学金评审已结束。","Applications closed at 16:00 on 12 Oct. This scholarship round has ended."],["2025–2026 学年首轮评审的答辩记录已归档。三好学生荣誉和体育竞赛成绩的证明材料由各班留存。","The first 2025–2026 defense records have been archived. Each class retains materials on merit student honors and sports results."]],"enclosures":[{"title":["奖学金个人申请表.xlsx","Individual scholarship application.xlsx"]},{"title":["奖学金评定办法.pdf","Scholarship regulations.pdf"]},{"title":["奖学金评审细则.pdf","Scholarship review criteria.pdf"]}],"serial":"TZ-018","publishedAt":"2025-10-16T14:30"}},{"label":["春季推荐","Spring shortlist"],"tag":["春季","Spring"],"title":["春季奖助推荐名单公示","Spring aid shortlist"],"data":{"kind":"notice","catalog":6,"issuer":["学院评审办公室","Faculty awards office"],"lines":[["春季奖助评定的推荐结果已公示，公示期已结束。","The spring aid nomination review period has ended."]],"serial":"TZ-036","publishedAt":"2026-04-24T16:20"}},{"label":["评选公示","Selection results"],"tag":["往期","Archive"],"title":["学院评选结果公示","Faculty selection results"],"data":{"kind":"notice","catalog":8,"issuer":["学院评审办公室","Faculty awards office"],"lines":[["学院已完成本轮申请的评审。个人信息不在公示摘要中列出。","The faculty review is complete. The public summary omits individual details."]],"serial":"TZ-019","publishedAt":"2025-10-17T15:30"}},{"label":["秋季推荐","Autumn shortlist"],"tag":["往期","Archive"],"title":["秋季教育基金会本科生奖助推荐名单公示","Autumn Education Foundation aid nominations"],"data":{"kind":"notice","catalog":2,"issuer":["学院评审办公室","Faculty awards office"],"lines":[["现公示秋季教育基金会各本科生资助项目的推荐结果。","Nominations for the foundation’s undergraduate aid programs are now open for comment."]],"serial":"TZ-027","publishedAt":"2025-11-07T15:00"}},{"label":["奖学金答辩","Award defense"],"tag":["往期","Archive"],"title":["本科生奖学金答辩安排","Undergraduate scholarship defense"],"data":{"kind":"notice","catalog":7,"issuer":["学院评审办公室","Faculty awards office"],"lines":[["国家奖学金和校内奖学金分组答辩。涉及体育项目的申请材料由各组分别收取，场次以学院通知为准。","National and campus scholarship candidates have separate defense sessions. Each group collects its own sports materials. Check the faculty notice for times."]],"serial":"TZ-014","publishedAt":"2025-10-13T08:45"}},{"label":["秋季奖助评审","Autumn aid review"],"tag":["往期","Archive"],"title":["秋季教育基金会本科生奖助评审通知","Autumn Education Foundation review notice"],"data":{"kind":"notice","catalog":3,"issuer":["学院评审办公室","Faculty awards office"],"lines":[["2025–2026 学年首批奖学金申请材料由各班汇总，按申报项目分类。入围同学的答辩场次由年级另行通知。","Classes will collect scholarship application materials by program for the first round of 2025–2026. Shortlisted students will receive their defense times from their year coordinator."]],"enclosures":[{"title":["评审细则.pdf","Review rules.pdf"]},{"title":["评奖登记表.xlsx","Awards register.xlsx"],"code":3},{"title":["奖学金申请表.xlsx","Scholarship application.xlsx"]},{"title":["奖学金统计表.xlsx","Award totals.xlsx"]},{"title":["奖学金推荐表.docx","Scholarship nomination.docx"]},{"title":["推荐汇总表.docx","Nomination summary.docx"]},{"title":["个人申请表.docx","Personal application.docx"]},{"title":["填报说明.docx","Filing notes.docx"]},{"title":["信息登记表.docx","Registration form.docx"]},{"title":["奖学金评议表.docx","Scholarship review.docx"]},{"title":["汇总清单.xlsx","Summary list.xlsx"]}],"serial":"TZ-001","publishedAt":"2025-09-16T09:15"}},{"label":["研评候选人","Graduate nominations"],"tag":["本学年","This year"],"title":["研究生评优候选人推荐","Graduate distinction nominations"],"data":{"kind":"notice","catalog":10,"serial":"TZ-055","publishedAt":"2026-09-30T16:15","issuer":["研究生工作办公室","Graduate affairs office"],"lines":[["推荐材料分学业、社会服务和校级体育荣誉三类。体育锻炼情况按学年记录。","List academic work, service and university-level sports honors separately. Record exercise participation by academic year."]]}},{"label":["毕业生评选","Graduating class"],"tag":["本学年","This year"],"title":["本届优秀毕业研究生评选通知","Selection notice for graduating students"],"data":{"kind":"notice","catalog":11,"serial":"TZ-052","publishedAt":"2026-09-28T10:30","issuer":["研究生工作办公室","Graduate affairs office"],"lines":[["2025–2026 学年毕业班评选增设答辩环节。个人和团体项目的校级体育荣誉分开登记，证明材料随推荐表提交。","The 2025–2026 graduating class will take part in a defense. Report individual and team university-level sports honors separately and attach supporting materials."]]}},{"label":["毕业生评选安排","Graduation honors"],"tag":["上学年","Last year"],"title":["优秀毕业研究生评选安排","Selection of outstanding graduate students"],"data":{"kind":"notice","catalog":12,"serial":"TZ-037","publishedAt":"2026-05-07T09:00","issuer":["研究生工作办公室","Graduate affairs office"],"lines":[["本次评选涵盖实践服务、文艺活动和校级体育荣誉。各班收齐推荐材料后，按专业组织答辩。","This round covers service, the arts and university-level sports honors. Defense sessions are organized by program once the nomination materials are in."]]}},{"label":["学院评优表彰","Faculty distinctions"],"tag":["本学年","This year"],"title":["学院年度评优与表彰安排","Annual faculty distinctions and awards"],"data":{"kind":"notice","catalog":13,"serial":"TZ-054","publishedAt":"2026-09-30T09:20","issuer":["学院评审办公室","Faculty review office"],"lines":[["三好学生评选设现场答辩。志愿服务、社团活动和校级体育荣誉分栏填写，补充材料由各班统一收取。","Merit student candidates take part in a live defense. List service, club activities and university-level sports honors separately. Classes collect supplementary materials."]]}},{"label":["国家奖学金评审","National scholarship"],"tag":["本学年","This year"],"title":["本科生国家奖学金评审工作通知","National scholarship review for undergraduates"],"data":{"kind":"notice","catalog":14,"serial":"TZ-051","publishedAt":"2026-09-25T15:30","issuer":["学院评审办公室","Faculty review office"],"lines":[["三好学生称号和校级体育荣誉可列入综合表现栏。进入答辩的同学如需补充材料，请随申请表交至年级办公室。","List merit student distinctions and university-level sports honors in the activities section. Candidates invited to the defense may submit supplementary materials with the form."]]}},{"label":["综合奖学金评审","Campus scholarship review"],"tag":["往期","Archive"],"title":["本科生校内奖学金评审通知","Undergraduate campus scholarship review notice"],"data":{"kind":"notice","catalog":15,"serial":"TZ-004","publishedAt":"2025-09-22T14:00","issuer":["学院评审办公室","Faculty review office"],"lines":[["本轮评审按学业、社会实践和文体活动分类。三好学生称号与校级体育荣誉分别登记，相关证明材料在答辩前交齐。","The review covers academics, service and extracurricular activities. Record merit student distinctions and university-level sports honors separately. Submit supporting materials before the defense."]]}},{"label":["励志奖学金","Access awards"],"tag":["本学年","This year"],"title":["本学年本科生励志奖学金评审安排","Undergraduate access scholarships this year"],"data":{"kind":"notice","catalog":16,"serial":"TZ-053","publishedAt":"2026-09-29T15:40","issuer":["学院评审办公室","Faculty review office"],"lines":[["本学年申请材料在 10 月 12 日 16:00 前由各班汇总，评审结果另行公示。","Classes collect this year's applications by 16:00 on 12 Oct. Results will be posted separately."]]}},{"label":["励志奖学金评审","Access award review"],"tag":["上学年","Last year"],"title":["本科生励志奖学金评审通知","Undergraduate access scholarship review"],"data":{"kind":"notice","catalog":17,"serial":"TZ-016","publishedAt":"2025-10-15T16:30","issuer":["学院评审办公室","Faculty review office"],"lines":[["本科生励志奖学金申请已于 10 月 12 日 16:00 截止。本轮评审已结束。","Applications for undergraduate access scholarships closed at 16:00 on 12 Oct. The review for this round is complete."]]}},{"label":["研究生奖助","Graduate funding"],"tag":["上学年","Last year"],"title":["研究生基金奖学金评审通知","Graduate scholarship review notice"],"data":{"kind":"notice","catalog":18,"serial":"TZ-011","publishedAt":"2025-10-09T10:45","issuer":["学院评审办公室","Faculty review office"],"lines":[["本批次研究生奖助申请于 10 月 12 日 16:00 截止，由各培养单位汇总。","Departments collect graduate funding applications until 16:00 on 12 Oct."]]}},{"label":["青禾省交流","Qinghe exchange"],"tag":["往期","Archive"],"title":["青禾省高校交流活动安排","University exchange in Qinghe Province"],"data":{"kind":"notice","catalog":19,"serial":"TZ-043","publishedAt":"2026-06-04T09:40","issuer":["学术交流中心","Academic exchange center"],"lines":[["本期交流设校园参观和院系交流两场活动。参加人员按场次集合。","This exchange includes a campus visit and a departmental meeting. Each group meets separately."]]}},{"label":["青禾省研讨","Qinghe humanities"],"tag":["往期","Archive"],"title":["青禾省高校人文研究交流会","Humanities research forum in Qinghe Province"],"data":{"kind":"notice","catalog":20,"serial":"TZ-041","publishedAt":"2026-05-21T15:20","issuer":["学术交流中心","Academic exchange center"],"lines":[["交流会分为研究报告和学生圆桌两个部分。","The forum includes research talks and a student roundtable."]]}},{"label":["青禾省语言研究","Qinghe languages"],"tag":["往期","Archive"],"title":["青禾省语言研究系列讲座","Language research seminars in Qinghe Province"],"data":{"kind":"notice","catalog":21,"serial":"TZ-035","publishedAt":"2026-04-17T10:10","issuer":["学术交流中心","Academic exchange center"],"lines":[["本期讲座介绍语言调查中的材料整理与分析方法。","This seminar covers how to organize and analyze language survey material."]]}},{"label":["国奖报名","Award registration"],"tag":["往期","Archive"],"title":["本科生国家奖学金评审报名须知","National scholarship registration for undergraduates"],"data":{"kind":"notice","catalog":22,"serial":"TZ-006","publishedAt":"2025-09-24T17:10","issuer":["学院评审办公室","Faculty review office"],"lines":[["本轮报名已于 9 月 26 日结束。各年级将分组组织答辩，三好学生称号与体育竞赛成绩的证明材料随报名表收取。","Registration closed on 26 Sep. Year groups will hold separate defense sessions. Materials on merit student distinctions and sports results were collected with the forms."]]}},{"label":["就业学费补偿","Tuition assistance"],"tag":["往期","Archive"],"title":["本科毕业生基层就业学费补偿通知","Tuition assistance for graduates in community jobs"],"data":{"kind":"notice","catalog":23,"serial":"TZ-045","publishedAt":"2026-06-17T11:15","issuer":["学生事务中心","Student affairs center"],"lines":[["本批材料进入复核阶段，补充材料按原申请批次归档。","Applications are under verification. Supplementary materials will be filed with the original batch."]]}},{"label":["暑期实践复核","Summer activities"],"tag":["往期","Archive"],"title":["本科生暑期实践记录复核安排","Verification of undergraduate summer placements"],"data":{"kind":"notice","catalog":24,"serial":"TZ-049","publishedAt":"2026-09-04T14:30","issuer":["学生事务中心","Student affairs center"],"lines":[["暑期实践时长和所属项目由实践单位分批复核。","Host organizations review placement projects and service hours in batches."]]}},{"label":["研究生评优","Graduate shortlist"],"tag":["往期","Archive"],"title":["研究生评优推荐名单公示","Graduate distinction shortlist"],"data":{"kind":"notice","catalog":25,"serial":"TZ-021","publishedAt":"2025-10-22T16:00","issuer":["研究生工作办公室","Graduate affairs office"],"lines":[["研究生评优答辩已经结束，推荐名单进入公示期。对评选结果有异议的，可向学院提出复核申请。","The graduate honors defense has concluded. Students may request verification of their results during the comment period."]]}},{"label":["学费补偿复核","Tuition review"],"tag":["往期","Archive"],"title":["往届本科毕业生就业学费补偿复核通知","Employment-based tuition assistance review for alumni"],"data":{"kind":"notice","catalog":26,"serial":"TZ-047","publishedAt":"2026-06-29T15:20","issuer":["学生事务中心","Student affairs center"],"lines":[["本轮复核已结束。往届本科毕业生提交的补充材料已随原件归档。","Verification is complete. Supplementary materials from former students have been filed with their original applications."]]}},{"label":["研究生学费补偿","Graduate tuition"],"tag":["往期","Archive"],"title":["毕业研究生基层就业学费补偿安排","Tuition assistance for graduate placements"],"data":{"kind":"notice","catalog":27,"serial":"TZ-044","publishedAt":"2026-06-11T10:35","issuer":["学生事务中心","Student affairs center"],"lines":[["申请记录由培养单位复核，结果按毕业批次登记。","Departments handle verification and record the decisions by graduating class."]]}},{"label":["评优公示情况","Nomination review"],"tag":["往期","Archive"],"title":["研究生评优推荐名单公示情况通报","Public review of graduate award nominations"],"data":{"kind":"notice","catalog":28,"serial":"TZ-023","publishedAt":"2025-10-29T11:10","issuer":["研究生工作办公室","Graduate affairs office"],"lines":[["本轮研究生评优推荐名单公示期已满，答辩成绩复核工作已完成。","The comment period has ended. Verification of the graduate defense results is complete."]]}},{"label":["基金答辩","Fund interviews"],"tag":["往期","Archive"],"title":["本科生教育基金奖学金答辩通知","Undergraduate education fund scholarship interviews"],"data":{"kind":"notice","catalog":29,"serial":"TZ-034","publishedAt":"2026-04-13T14:00","issuer":["学院评审办公室","Faculty review office"],"lines":[["2024 级本科生按项目分组答辩，体育成果的证明材料按组收取。已申请国家奖学金或校内奖学金的同学，请在申请表中注明。","The undergraduate class of 2024 will present by program. Each defense group collects its sports materials. Indicate any national or campus scholarship application on the form."]]}},{"label":["两项奖学金推荐","Scholarship nominations"],"tag":["往期","Archive"],"title":["本科生国家奖学金和校内奖学金推荐名单公示","National and campus scholarship nominations"],"data":{"kind":"notice","catalog":30,"serial":"TZ-013","publishedAt":"2025-10-10T16:40","issuer":["学院评审办公室","Faculty review office"],"lines":[["2024 级本科生推荐名单经答辩和院内评议后公示，两个项目分别列示。","Following the defense and faculty review, nominations for the undergraduate class of 2024 are listed separately for the two programs."]]}},{"label":["国奖、校奖答辩","National & campus award interviews"],"tag":["往期","Archive"],"title":["本科生国奖、校奖答辩安排","National and campus award interviews for undergraduates"],"data":{"kind":"notice","catalog":31,"serial":"TZ-007","publishedAt":"2025-09-25T10:00","issuer":["学院评审办公室","Faculty review office"],"lines":[["本次答辩涵盖国家奖学金（国奖）和校内奖学金（校奖）。同学按年级分组，体育竞赛等项目的证明材料由各组统一收取。","National and campus scholarship candidates share a defense schedule. Groups are assigned by year and collect supporting materials for sports and other events."]]}},{"label":["国奖评审","National award review"],"tag":["往期","Archive"],"title":["本科生国家奖学金评审通知","Undergraduate national scholarship review"],"data":{"kind":"notice","catalog":32,"serial":"TZ-020","publishedAt":"2025-10-20T09:30","issuer":["学院评审办公室","Faculty review office"],"lines":[["本轮答辩已经结束。三好学生称号等补充材料已与申请表一并归档，国家奖学金与校内奖学金分项登记。","The defense is over. Supplementary materials such as merit student certificates have been filed with the forms. National and campus scholarship records are separate."]]}},{"label":["秋季基金答辩","Autumn interviews"],"tag":["秋季","Autumn"],"title":["秋季教育基金会奖学金答辩安排","Autumn Education Foundation scholarship defense"],"data":{"kind":"notice","catalog":33,"serial":"TZ-026","publishedAt":"2025-11-04T14:30","issuer":["学院评审办公室","Faculty review office"],"lines":[["各项目按签到顺序陈述，体育类证明材料单独装订。已申报校内奖学金的同学请在登记表中注明。","Presentations follow the sign-in order. Bind sports materials separately and note any campus scholarship application on the form."]]}},{"label":["国奖、校奖答辩归档","National & campus award archive"],"tag":["上学年","Last year"],"title":["本科生国奖、校奖答辩资料归档通知","National and campus award defense archive"],"data":{"kind":"notice","catalog":34,"serial":"TZ-015","publishedAt":"2025-10-14T15:30","issuer":["学院评审办公室","Faculty review office"],"lines":[["本轮国家奖学金（国奖）和校内奖学金（校奖）答辩已结束。陈述材料及体育类获奖证明已按答辩小组归档。","The national and campus scholarship defense has concluded. Presentation materials and sports certificates have been archived by group."]]}},{"label":["国奖、校奖答辩分组","National & campus award groups"],"tag":["往期","Archive"],"title":["国奖、校奖答辩分组通知","National and campus award interview groups"],"data":{"kind":"notice","catalog":35,"serial":"TZ-008","publishedAt":"2025-09-26T16:20","issuer":["学院评审办公室","Faculty review office"],"lines":[["国家奖学金（国奖）和校内奖学金（校奖）的答辩分组已确定。请将陈述材料交给本组联络员。","The national and campus scholarship defense groups are confirmed. Give your presentation materials to your group coordinator."]]}},{"label":["暑期优秀团队","Summer teams"],"tag":["往期","Archive"],"title":["本科生暑期优秀团队评选通知","Outstanding undergraduate summer teams"],"data":{"kind":"notice","catalog":36,"serial":"TZ-050","publishedAt":"2026-09-10T09:10","issuer":["学院评审办公室","Faculty review office"],"lines":[["本次评选以团队为单位，答辩材料包含项目简介和活动记录。","Each team submits defense documents with a project description and activity records as supporting materials."]]}},{"label":["本科基金奖助","Undergraduate funds"],"tag":["往期","Archive"],"title":["本科生教育基金奖助评审通知","Education fund review for undergraduates"],"data":{"kind":"notice","catalog":37,"serial":"TZ-031","publishedAt":"2026-03-26T14:50","issuer":["学院评审办公室","Faculty review office"],"lines":[["2025–2026 学年第二批奖学金项目分组评审。需要答辩的项目将另行通知材料收取时间。","The second 2025–2026 scholarship round is organized by program. Where a defense is required, a separate notice will list the dates for collecting materials."]]}},{"label":["研学基金","Graduate fund"],"tag":["往期","Archive"],"title":["秋季教育基金会研究生奖学金评审通知","Autumn Education Foundation graduate scholarship review"],"data":{"kind":"notice","catalog":38,"serial":"TZ-009","publishedAt":"2025-09-29T10:30","issuer":["学院评审办公室","Faculty review office"],"lines":[["各项目分别汇总申请材料，补充材料在原项目内登记。","Each program collects applications separately and registers supplementary materials under the original program."]]}},{"label":["励志推荐名单","Access shortlist"],"tag":["往期","Archive"],"title":["本科生励志奖学金推荐名单公示","Undergraduate access scholarship nominations"],"data":{"kind":"notice","catalog":39,"serial":"TZ-017","publishedAt":"2025-10-16T09:10","issuer":["学院评审办公室","Faculty review office"],"lines":[["2024 级本科生推荐名单经年级评议后进入公示期。","Nominations for the undergraduate class of 2024 are open for comment after the year group review."]]}},{"label":["研究生补报","Extra application round"],"tag":["往期","Archive"],"title":["研究生基金奖助补充报名通知","Additional registration for graduate funding"],"data":{"kind":"notice","catalog":40,"serial":"TZ-012","publishedAt":"2025-10-10T14:10","issuer":["学院评审办公室","Faculty review office"],"lines":[["本批次基金奖学金补充报名材料随原申请一并复核。","The graduate scholarship office will send supplementary registration forms for verification with the original applications."]]}},{"label":["秋季项目归档","Autumn awards archive"],"tag":["往期","Archive"],"title":["秋季教育基金会本科生奖助评审归档通知","Autumn Education Foundation undergraduate awards archive"],"data":{"kind":"notice","catalog":41,"serial":"TZ-033","publishedAt":"2026-04-08T16:10","issuer":["学院评审办公室","Faculty review office"],"lines":[["上学期本科生奖学金评审的答辩记录和申请材料已按项目归档。","The undergraduate scholarship defense records and application materials from last term are now filed by program."]]}},{"label":["研究生国奖补充","Graduate award update"],"tag":["往期","Archive"],"title":["研究生国家奖学金评审补充通知","Graduate national scholarship review update"],"data":{"kind":"notice","catalog":42,"serial":"TZ-003","publishedAt":"2025-09-19T15:45","issuer":["学院评审办公室","Faculty review office"],"lines":[["补充材料可列出评审期内新增的科研成果，入围同学将在答辩时作简要说明。","Supplementary materials may include new research results. Shortlisted applicants will describe them at the defense."]]}},{"label":["秋季评审归档","Autumn review records"],"tag":["往期","Archive"],"title":["秋季教育基金会奖助评审工作通知","Autumn Education Foundation awards review"],"data":{"kind":"notice","catalog":43,"serial":"TZ-046","publishedAt":"2026-06-19T16:00","issuer":["学院评审办公室","Faculty review office"],"lines":[["上一批本科生奖学金评审已结束，答辩记录和申请材料已按项目归档。","The previous undergraduate scholarship round has closed. Defense records and application materials are filed by program."]]}},{"label":["研究生材料补交","Graduate supplements"],"tag":["往期","Archive"],"title":["研究生国奖补充材料收取安排","Additional graduate scholarship materials"],"data":{"kind":"notice","catalog":44,"serial":"TZ-005","publishedAt":"2025-09-23T08:50","issuer":["学院评审办公室","Faculty review office"],"lines":[["国家奖学金补充材料按原申报类别整理，由各培养单位分别收取。","Graduate programs collect supplementary materials for the national scholarship by application category."]]}},{"label":["秋季基金奖助","Autumn grants"],"tag":["秋季","Autumn"],"title":["秋季教育基金会本科生奖助评审通知","Autumn Education Foundation undergraduate aid review"],"data":{"kind":"notice","catalog":45,"serial":"TZ-022","publishedAt":"2025-10-27T09:30","issuer":["学院评审办公室","Faculty review office"],"lines":[["本次奖学金和助学金分项目评议。","The scholarship and financial aid programs are reviewed separately."]]}},{"label":["秋季研究生补充","Autumn update"],"tag":["秋季","Autumn"],"title":["秋季研究生基金奖助补充通知","Autumn graduate funding update"],"data":{"kind":"notice","catalog":46,"serial":"TZ-024","publishedAt":"2025-10-30T11:00","issuer":["学院评审办公室","Faculty review office"],"lines":[["本次研究生奖学金补充材料与原申请书合并留档。","Supplementary materials for the graduate scholarship will be filed with the original application."]]}},{"label":["秋季基金推荐","Autumn nominations"],"tag":["秋季","Autumn"],"title":["秋季本科生基金奖助推荐公示","Autumn undergraduate fund nominations"],"data":{"kind":"notice","catalog":47,"serial":"TZ-028","publishedAt":"2025-11-11T15:15","issuer":["学院评审办公室","Faculty review office"],"lines":[["秋季教育基金会项目答辩已结束，现公示各项目的本科生推荐名单。","The Autumn Education Foundation defense sessions have ended. Nominations are now posted by program."]]}},{"label":["基金推荐公示","Fund nominations"],"tag":["往期","Archive"],"title":["秋季本科生基金推荐名单公示","Autumn funding nominations for undergraduates"],"data":{"kind":"notice","catalog":48,"serial":"TZ-029","publishedAt":"2025-11-18T16:40","issuer":["学院评审办公室","Faculty review office"],"lines":[["秋季教育基金会项目公示期已满，本轮推荐名单已归档。","The Autumn Education Foundation comment period has ended and this round’s nominations are on file."]]}},{"label":["优秀学生干部","Student leadership"],"tag":["往期","Archive"],"title":["三好学生和优秀学生干部评选通知","Merit student and class officer selection notice"],"data":{"kind":"notice","catalog":49,"serial":"TZ-039","publishedAt":"2026-05-12T10:40","issuer":["学院评审办公室","Faculty review office"],"lines":[["2025–2026 学年评选包括任职记录核对和现场答辩。体育成绩证明随申报材料统一提交。","Selection for 2025–2026 includes a service check and a live defense. Include sports results with the application materials."]]}},{"label":["实践项目报名","Project update"],"tag":["往期","Archive"],"title":["机器学习实践项目报名补充通知","Machine learning practicum registration update"],"data":{"kind":"notice","catalog":50,"serial":"TZ-030","publishedAt":"2026-03-17T14:10","issuer":["学生事务中心","Student affairs center"],"lines":[["补充材料可包括课程实践作业及个人项目说明。","Supplementary materials may include coursework and a description of an individual project."]]}},{"label":["本科生资助","Student aid"],"tag":["往期","Archive"],"title":["本科生资助项目材料补充通知","Supplementary documents for undergraduate aid"],"data":{"kind":"notice","catalog":51,"serial":"TZ-032","publishedAt":"2026-03-30T09:00","issuer":["学生事务中心","Student affairs center"],"lines":[["补交材料并入原申请批次，由年级分别整理。","Each year group files supplements with the original applications."]]}},{"label":["研究生推荐","Further nominations"],"tag":["往期","Archive"],"title":["研究生补充推荐名单公示","Supplementary graduate nominations"],"data":{"kind":"notice","catalog":52,"serial":"TZ-025","publishedAt":"2025-11-03T16:30","issuer":["研究生工作办公室","Graduate affairs office"],"lines":[["新增推荐名单按专业方向公示。","Additional nominations are listed by specialization."]]}},{"label":["博士考核成绩","Doctoral assessment"],"tag":["往期","Archive"],"title":["博士生补充考核成绩公示","Supplementary doctoral assessment results"],"data":{"kind":"notice","catalog":53,"serial":"TZ-042","publishedAt":"2026-05-22T15:10","issuer":["研究生工作办公室","Graduate affairs office"],"lines":[["补充考核结果已按报考方向登记。","Supplementary results are recorded by program."]]}},{"label":["博士考核分组","Doctoral groups"],"tag":["往期","Archive"],"title":["博士生补充考核名单","Supplementary doctoral assessment list"],"data":{"kind":"notice","catalog":54,"serial":"TZ-040","publishedAt":"2026-05-15T09:50","issuer":["研究生工作办公室","Graduate affairs office"],"lines":[["本轮考核按研究方向分组进行。","Candidates are grouped by research area."]]}},{"label":["招生教务","Admissions update"],"tag":["往期","Archive"],"title":["招生教务管理补充说明","Admissions administration update"],"data":{"kind":"notice","catalog":55,"serial":"TZ-038","publishedAt":"2026-05-08T14:30","issuer":["学生事务中心","Student affairs center"],"lines":[["本期补充说明涉及材料核对和归档时间。","This supplementary note covers admissions file checks and archiving dates."]]}},{"label":["研究生年度评优","Graduate awards"],"tag":["往期","Archive"],"title":["研究生年度评优工作通知","Annual graduate honors notice"],"data":{"kind":"notice","catalog":56,"serial":"TZ-010","publishedAt":"2025-09-30T15:20","issuer":["研究生工作办公室","Graduate affairs office"],"lines":[["2025–2026 学年研究生评优按培养层次组织答辩，体育和社会实践成绩分别记录。","The 2025–2026 graduate defense sessions are grouped by program level. Sports and service results are recorded separately."]]}},{"label":["综合评定","Annual assessment"],"tag":["往期","Archive"],"title":["学院年度综合评定安排","Annual faculty assessment"],"data":{"kind":"notice","catalog":57,"serial":"TZ-002","publishedAt":"2025-09-17T08:40","issuer":["学院评审办公室","Faculty review office"],"lines":[["2025–2026 学年综合评定分为材料审核与现场答辩两个阶段。各班按通知所列时间参加。","The 2025–2026 assessment covers application materials and a live defense. Each class follows the schedule in the notice."]]}},{"label":["专业公示","Program placement"],"tag":["往期","Archive"],"title":["本科生专业分流结果公示","Undergraduate program placement results"],"data":{"kind":"notice","catalog":58,"serial":"TZ-048","publishedAt":"2026-07-03T16:50","issuer":["学生事务中心","Student affairs center"],"lines":[["2024 级本科生专业分流结果已按专业方向公示。","The undergraduate class of 2024 can now view its program placements by subject."]]}}]},
  "notice": {"section":["教学安排","Academic notices"],"entries":[{"label":["秋季退改补","Add/drop"],"tag":["10/11","11 Oct"],"title":["秋季课程退改补开放通知","Autumn add/drop window"],"data":{"kind":"notice","issuer":["教务办公室","Academic office"],"lines":[["10 月 15 日（周四）09:00 起，本科生可办理本学期课程退改补。余量按提交顺序处理。","Undergraduate add/drop opens at 09:00 on Thursday, 15 October. Seats are allocated in order of submission."],["操作完成后请在选课记录中核对状态。","After submitting, check your course registration record for the result."]],"opening":540,"catalog":5,"enclosures":[{"title":["课程补选通知.pdf","Course enrollment notice.pdf"]},{"title":["开放课程清单.pdf","Available courses.pdf"]},{"title":["秋季退改补操作指南.pdf","Autumn add-drop guide.pdf"]},{"title":["课程补选申请表.pdf","Enrollment request.pdf"]}],"serial":"JW-009","publishedAt":"2026-10-11T16:00"}},{"label":["秋季课程调整","Autumn changes"],"tag":["往期","Archive"],"title":["秋季学期课程退改补安排","Autumn course changes"],"data":{"kind":"notice","catalog":6,"serial":"JW-001","publishedAt":"2025-10-10T09:10","issuer":["教务办公室","Academic office"],"lines":[["秋季退改补选课分轮开放，选课结果以每轮结束时的系统记录为准。","Autumn add/drop registration runs in rounds. Check your course registration record when each round ends."]]}},{"label":["暑期课程补选","Summer enrollment"],"tag":["暑期","Summer"],"title":["暑期课程补选报名通知","Additional summer course registration"],"data":{"kind":"notice","catalog":7,"serial":"JW-007","publishedAt":"2026-06-26T10:30","issuer":["教务办公室","Academic office"],"lines":[["本轮暑期退改补选课按提交顺序分配剩余名额，补选结束后统一更新课表。","For summer add/drop registration, remaining seats go in submission order. Timetables update when course registration closes."]]}},{"label":["暑期课程调整","Summer changes"],"tag":["暑期","Summer"],"title":["暑期课程退改补通知","Summer course changes"],"data":{"kind":"notice","catalog":8,"serial":"JW-006","publishedAt":"2026-06-22T14:15","issuer":["教务办公室","Academic office"],"lines":[["暑期实践和集中授课课程在同一轮办理退改补选课。","Summer practical and intensive courses share one add/drop registration period. Check the course registration portal for available seats."]]}},{"label":["春季课程调整","Spring changes"],"tag":["春季","Spring"],"title":["春季学期课程退改补安排","Spring course changes"],"data":{"kind":"notice","catalog":9,"serial":"JW-004","publishedAt":"2026-03-02T08:30","issuer":["教务办公室","Academic office"],"lines":[["春季退改补选课结束前可调整选修课班次。","You may switch electives during spring add/drop registration. Check your course registration before the deadline."]]}},{"label":["秋季选课调整","Autumn enrollment"],"tag":["上学年","Last year"],"title":["关于秋季学期课程退改补结束的通知","Autumn add/drop period closed"],"data":{"kind":"notice","catalog":10,"serial":"JW-002","publishedAt":"2025-10-20T16:30","issuer":["教务办公室","Academic office"],"lines":[["本学期退改补选课已结束。选课名单以系统最终记录为准。","Add/drop registration has closed. The final course registration list is now available."]]}},{"label":["暑期补选记录","Summer records"],"tag":["往期","Archive"],"title":["暑期课程补选记录归档通知","Summer course enrollment records"],"data":{"kind":"notice","catalog":11,"serial":"JW-008","publishedAt":"2026-07-03T15:10","issuer":["教务办公室","Academic office"],"lines":[["本次暑期退改补选课记录已归档。","Summer add/drop registration has ended. The course registration records are on file."]]}},{"label":["春季选课记录","Spring records"],"tag":["上学年","Last year"],"title":["春季学期课程退改补记录归档通知","Spring add/drop records"],"data":{"kind":"notice","catalog":12,"serial":"JW-005","publishedAt":"2026-03-13T17:00","issuer":["教务办公室","Academic office"],"lines":[["本学期退改补选课记录已按课程归档。","Spring add/drop registration is complete. Course registration records are archived by subject."]]}},{"label":["秋季选课记录","Autumn records"],"tag":["往期","Archive"],"title":["秋季学期课程退改补记录保存安排","Autumn add/drop records"],"data":{"kind":"notice","catalog":13,"serial":"JW-003","publishedAt":"2025-10-21T10:00","issuer":["教务办公室","Academic office"],"lines":[["秋季退改补选课窗口已关闭，选课记录按学年保存。","Autumn add/drop registration is closed. Course registration records are kept by academic year."]]}}]},
  "book": {"section":["秋季课程","Autumn courses"],"entries":[{"label":["数据结构","Data structures"],"tag":["必修 · 已选","Core · Enrolled"],"title":["数据结构","Data structures"],"use":["线性表、栈、队列和树。本周用循环队列模拟图书馆排队。","Lists, stacks, queues and trees. This week models a library queue with a circular array."],"data":{"kind":"course","code":"CS-21","credits":3,"when":["周一、周五 08:30–10:05","Mon & Fri 08:30–10:05"],"room":["北楼 203、机房 2","North 203 and Lab 2"],"prereq":["程序设计基础","Introductory programming"],"open":false}},{"label":["计算机网络","Computer networks"],"tag":["必修 · 已选","Core · Enrolled"],"title":["计算机网络","Computer networks"],"use":["学习分层通信、分组传输和链路时延，结合课堂例题比较时间开销。","Study layers, packets and link delays. Compare timing costs in class exercises."],"data":{"kind":"course","code":"CS-22","credits":3,"when":["周二 10:20–11:55","Tue 10:20–11:55"],"room":["南楼 201","South 201"],"prereq":["计算机基础","Computing fundamentals"],"open":false}},{"label":["大学物理实验","Physics lab"],"tag":["实验 · 已选","Lab · Enrolled"],"title":["大学物理实验","Physics lab"],"use":["分组测量与误差分析。本周提交单摆实验数据和简短报告。","Work in groups on measurements and uncertainty. This week covers a pendulum report and raw readings."],"data":{"kind":"course","code":"PH-12","credits":1,"when":["周三 14:00–15:35","Wed 14:00–15:35"],"room":["实验楼 102","Lab 102"],"prereq":["大学物理","University physics"],"open":false}},{"label":["校园摄影","Campus photography"],"tag":["选修 · 待开放","Elective · Upcoming"],"title":["校园摄影","Campus photography"],"use":["练习构图、自然光拍摄与主题创作。","Composition, natural lighting and photo stories."],"data":{"kind":"course","code":"AR-08","credits":2,"when":["周五 18:30–20:05","Fri 18:30–20:05"],"room":["艺术楼 105","Arts 105"],"prereq":["无先修要求","No prerequisites"],"open":true}},{"label":["工程写作","Technical writing"],"tag":["通识 · 已选","General · Enrolled"],"title":["工程写作","Technical writing"],"use":["用技术简报、图表和短讲准确陈述试验结果，说明数据范围和限制。","Use briefs, charts and talks to present results and explain the limits of the data."],"data":{"kind":"course","code":"WR-04","credits":2,"when":["周四 14:00–15:35","Thu 14:00–15:35"],"room":["北楼 206","North 206"],"prereq":["无先修要求","No prerequisites"],"open":false}},{"label":["视觉识别导论","Visual recognition"],"tag":["选修 · 待开放","Elective · Upcoming"],"title":["视觉识别导论","Visual recognition"],"use":["从图像特征到分类评估，以书脊识别为课堂案例。","From image features to classification evaluation using book spines as a case study."],"data":{"kind":"course","code":"CS-32","credits":2,"when":["周二 14:00–15:35","Tue 14:00–15:35"],"room":["北楼 205","North 205"],"prereq":["程序设计基础","Introductory programming"],"open":true}}]},
  "cap": {"section":["学籍信息","Enrollment"],"entries":[{"label":["在读信息","Student status"],"tag":["在籍","Active"],"title":["本科生学籍卡","Undergraduate record"],"data":{"kind":"facts","facts":[[["学生代号","Student"],["学生 A","Student A"]],[["英文代号","English alias"],["STUDENT A","STUDENT A"]],[["年级","Year"],["本科二年级","Second-year undergraduate"]],[["培养方向","Program"],["工学类 · A 班","Engineering · Group A"]],[["学籍状态","Status"],["全日制在籍","Full-time, active"]]],"document":["在读证明.pdf","Enrollment.pdf"],"totals":[59,51],"courses":[{"code":"CS-31","title":["编译原理","Compiler design"]},{"code":"CS-31L","title":["编译原理实验","Compiler lab"]},{"code":"CS-23","title":["数据库原理","Database systems"]},{"code":"CS-23L","title":["数据库课程设计","Database project"]},{"code":"CS-22","title":["计算机网络","Computer networks"]},{"code":"CS-22L","title":["计算机网络实验","Computer networks lab"]},{"code":"CS-21L","title":["数据结构与算法实践","Data structures and algorithms lab"]},{"code":"WR-04","title":["工程写作","Technical writing"]}]}}]},
  "atom": {"section":["我的项目","My projects"],"entries":[{"label":["教室照明","Classroom lighting"],"tag":["试验中 · 未评奖","In progress · No award"],"title":["教室分区照明方案","Zoned classroom lighting"],"use":["三间模拟教室的两小时对照已完成。团队准备下周交终稿，目前没有评奖或论文录用结果。","A two-hour trial in three simulated rooms is complete. The final draft is due next week. No award or publication has been confirmed."],"data":{"kind":"project","role":["学生 A · 试验记录与制图","Student A · Trial log and charts"],"steps":[["对照设计","Design"],["数据采集","Measurement"],["终稿提交","Submission"],["结果公布","Results"]],"done":2,"attachments":[["note",5],["table",4],["slides",2]]}},{"label":["座位预测","Seat demand"],"tag":["已归档 · 团队","Archived · Team"],"title":["图书馆座位需求预测","Library seat demand forecast"],"use":["校际数据分析赛的团队项目。使用分区客流汇总数据，验证集平均绝对误差从 8 个座位降至 5 个。","A team entry in the data challenge. Using zone totals reduced the mean absolute error from eight to five seats."],"data":{"kind":"project","role":["学生 A · 数据清理与误差分析","Student A · Data preparation and error analysis"],"steps":[["选题","Scope"],["建模","Model"],["汇报","Present"],["归档","Archive"]],"done":4,"attachments":[["note",6],["table",8],["slides",3]]}},{"label":["书脊识别","Book spines"],"tag":["阅读笔记 · 未发表","Reading notes · Unpublished"],"title":["不同光照下的书脊识别","Book spine recognition under varied light"],"use":["读书会整理的研究问题。准备比较反光和拍摄角度的影响，相关期刊仅用于检索。","A reading group question about glare and camera angle. Journals are listed as search references only."],"data":{"kind":"project","role":["学生 A · 文献检索","Student A · Literature search"],"steps":[["问题整理","Question"],["文献梳理","Reading"],["试验设计","Design"]],"done":1,"attachments":[["note",12]]}}]},
  "journal": {"section":["CCF 推荐期刊","CCF journals"],"entries":[{"label":["TPAMI","TPAMI"],"tag":["A 类 · IEEE","Tier A · IEEE"],"title":["IEEE Transactions on Pattern Analysis and Machine Intelligence","IEEE Transactions on Pattern Analysis and Machine Intelligence"],"use":["收录信息按 CCF 第七版目录展示。","Catalog entry from the seventh edition of the CCF list."],"data":{"kind":"journal","tier":"A","publisher":"IEEE","abbr":"TPAMI","scope":["人工智能","Artificial intelligence"],"page":51}},{"label":["PR","PR"],"tag":["B 类 · Elsevier","Tier B · Elsevier"],"title":["Pattern Recognition","Pattern Recognition"],"use":["收录信息按 CCF 第七版目录展示。","Catalog entry from the seventh edition of the CCF list."],"data":{"kind":"journal","tier":"B","publisher":"Elsevier","abbr":"PR","scope":["人工智能","Artificial intelligence"],"page":53}},{"label":["PRL","PRL"],"tag":["C 类 · Elsevier","Tier C · Elsevier"],"title":["Pattern Recognition Letters","Pattern Recognition Letters"],"use":["收录信息按 CCF 第七版目录展示。","Catalog entry from the seventh edition of the CCF list."],"data":{"kind":"journal","tier":"C","publisher":"Elsevier","abbr":"PRL","scope":["人工智能","Artificial intelligence"],"page":56}}]},
  "bulb": {"section":["专利检索","Patent search"],"entries":[{"label":["分区照明","Zone lighting"],"tag":["发明 · 已公开","Invention · Published"],"title":["按座位分区调节的教室照明装置","Classroom lighting by seating zone"],"use":["将照明区域与座位分区对应，根据各区使用情况调整亮度。仅作节能项目的检索参考。","Light levels adapt to occupied seating zones. A reference for the energy project."],"data":{"kind":"patent","code":"DEMO-L1","claim":["将各区开关与相应区域的占用信号关联，并设置关闭前的延迟时间。","Pair each switch with the corresponding occupancy signal and delay switching off."],"keywords":["座位、照明、延时","Seating, lighting, delay"],"stage":2}},{"label":["采集支架","Camera support"],"tag":["实用新型 · 已授权","Utility model · Granted"],"title":["用于书脊图像采集的可调支架","Adjustable support for book spine imaging"],"use":["可调节相机与书架之间的距离和角度，改善不同批次图像的一致性。","A support controls camera angle and distance for consistent imaging across batches."],"data":{"kind":"patent","code":"DEMO-B2","claim":["支架采用带刻度的滑轨、限位夹和可旋转底座。","A graduated rail, stop clip and rotating base make up the support."],"keywords":["图像、支架、书架","Imaging, support, shelf"],"stage":3}},{"label":["器材周转箱","Equipment tote"],"tag":["实用新型 · 已公开","Utility model · Published"],"title":["带分隔标记的器材周转箱","Equipment tote with marked dividers"],"use":["使用独立标记卡和可拆隔板清点器材，减少交接时配件遗漏。","Removable dividers and labels help teams check accessories during a gear handoff."],"data":{"kind":"patent","code":"DEMO-G3","claim":["隔板上的标记槽与清点卡逐格对应。","Each divider label matches a cell on the inventory card."],"keywords":["清点、收纳、分隔","Inventory, storage, dividers"],"stage":2}}]},
  "tray": {"section":["任职证明","Service record"],"entries":[{"label":["班级任职","Class role"],"tag":["已核验","Confirmed"],"title":["学生任职考核证明","Student service assessment"],"data":{"kind":"facts","facts":[[["任职人","Student"],["学生 A","Student A"]],[["职务","Role"],["班级事务联络员","Class liaison"]],[["起始时间","Since"],["上学年 9 月 12 日","12 Sep · Last year"]],[["在任情况","Term"],["在任","Current"]],[["上学年考核","Assessment"],["合格","Satisfactory"]],[["核验单位","Issued by"],["学生事务中心","Student affairs office"]],[["学号","Student number"],["S-A","S-A"]],[["所属学院","School"],["信息学院","School of Computing"]]],"catalog":0,"document":["任职证明.md","Class-role.md"]}},{"label":["图书馆志愿服务","Library volunteer"],"tag":["已归档","Archived"],"title":["图书馆志愿服务记录","Library volunteering record"],"data":{"kind":"facts","catalog":1,"facts":[[["任职人","Student"],["学生 A","Student A"]],[["职务","Role"],["图书馆志愿者","Library volunteer"]],[["记录状态","Record status"],["已归档","Archived"]],[["学号","Student number"],["S-A","S-A"]],[["所属学院","School"],["信息学院","School of Computing"]]]}},{"label":["社团任职","Club role"],"tag":["已登记","Recorded"],"title":["健身社团任职记录","Fitness club role"],"data":{"kind":"facts","catalog":2,"facts":[[["任职人","Student"],["学生 A","Student A"]],[["职务","Role"],["健身社团成员","Fitness club member"]],[["记录状态","Record status"],["已登记","Recorded"]]]}}]},
  "home": {"section":["公寓服务","Residence services"],"entries":[{"label":["入住与值日","Residence"],"tag":["秋季 · 在住","Autumn · Active"],"title":["住宿与公共区值日","Residence and duties"],"use":["本周按值日表维护公共区域。报修时请选择公共设施，无需填写门牌或电话。","Follow the duty roster. Use a shared facility for repairs. No personal room or phone details are needed."],"data":{"kind":"housing","facts":[[["住户","Resident"],["学生 A","Student A"]],[["区域","Area"],["校内公寓 · A 区","Campus residence · Zone A"]],[["本周值日","Duty"],["10 月 14 日 · 公共自习室","14 Oct · Study room"]],[["任务","Task"],["整理桌面并归还清洁工具","Clear desks and return supplies"]]]}},{"label":["公共区报修","Repairs"],"tag":["设施服务","Facilities"],"title":["公共设施报修","Shared facility repairs"],"use":["公寓服务站受理公共区域的设施问题。提交后可在此查看进度，维修前可以撤回。","Log a common area issue, track it here or withdraw it before service."],"data":{"kind":"housing","facts":[[["服务范围","Area"],["A 区 · 公共区域","Zone A · Common area"]],[["受理单位","Desk"],["公寓服务站","Residence desk"]]]}}]},
  "health": {"section":["参保服务","Coverage"],"entries":[{"label":["本学期参保","Coverage"],"tag":["秋季 · 已登记","Autumn · Recorded"],"title":["校园参保信息","Campus coverage record"],"use":["这是匿名校园场景中的模拟登记。页面不收集任何就医记录或身份凭证。","An illustrative campus entry. This page does not collect health records or identity documents."],"data":{"kind":"insurance","facts":[[["学生代号","Student"],["学生 A","Student A"]],[["登记学期","Term"],["本学年秋季","Autumn term"]],[["学籍核对","Enrollment"],["全日制在籍","Full-time, active"]],[["办理状态","Status"],["已登记","On record"]],[["服务窗口","Desk"],["校园服务站","Campus help desk"]]]}},{"label":["办理清单","Checklist"],"tag":["本地核对","Local check"],"title":["参保材料自查","Coverage checklist"],"use":["逐项查看示例材料。勾选状态只在这一页保留，无需上传文件。","Check the sample documents here. Selections stay on this page, with no upload."],"data":{"kind":"insurance","facts":[[["材料范围","Items"],["学籍、参保状态、核对单","Enrollment, status and checklist"]]]}}]},
  "wallet": {"section":["校园财务","Campus finance"],"entries":[{"label":["本月收支","Transactions"],"tag":["10 月 · 人民币","October · CNY"],"title":["校园收支明细","Campus transactions"],"use":["本月模拟收支。活动用品为个人垫付，报销草稿不会计入到账金额。","Illustrative monthly activity. Out-of-pocket supplies remain an expense until reimbursed. Drafts do not affect the balance."],"data":{"kind":"finance","facts":[[["币种","Currency"],["人民币","CNY"]]],"ledger":[["10/13",["图书整理用品","Library supplies"],-3600],["10/12",["文印服务","Printing"],-840],["10/09",["校园卡充值","Campus card top-up"],10000],["10/08",["食堂消费","Dining hall"],-1260]]}},{"label":["活动报销","Expenses"],"tag":["图书整理 · 草稿","Library · Draft"],"title":["志愿活动报销","Volunteer event expenses"],"use":["根据活动明细核对三项金额。仅生成本页草稿，不涉及真实财务操作。","Match three expenses to the record. Only a local draft is created. No funds are transferred."],"data":{"kind":"finance","facts":[[["项目","Event"],["图书整理志愿服务","Library volunteer shift"]],[["经办人","Coordinator"],["学生 A","Student A"]]]}}]},
  "case": {"section":["就业服务","Career services"],"entries":[{"label":["数据分析助理","Data assistant"],"tag":["校内实习","Campus internship"],"title":["数据分析助理实习","Data analysis internship"],"use":["面向在校生的模拟实习。协助整理图书馆分区客流，制作周报图表。可将简历与作品集加入申请草稿。","A sample campus internship preparing weekly charts from library occupancy totals. Build a draft with a résumé and portfolio."],"data":{"kind":"career","facts":[[["团队","Team"],["校园数据服务组","Campus data team"]],[["地点","Location"],["校内 · 图书馆","Campus library"]],[["安排","Hours"],["每周两个半天，持续六周","Two half days per week for six weeks"]],[["能力","Skills"],["数据清理、表格、可视化","Data cleaning, spreadsheets and charts"]]]}},{"label":["作品集面谈","Portfolio review"],"tag":["10/16 · 周五","16 Oct · Fri"],"title":["就业中心作品集面谈","Portfolio consultation"],"use":["面谈时可带一页简历和一份项目演示。预约成功后同步到本周日历，取消后会自动移除。","Bring a one-page résumé and one project deck. The calendar updates when you book or cancel."],"data":{"kind":"career","facts":[[["形式","Format"],["一对一 · 校内","One-to-one · In person"]],[["材料","Bring"],["简历和作品集","Résumé and portfolio"]]],"event":{"day":16,"start":900,"end":930,"place":["就业指导中心交流区","Career center lounge"]}}}]}
}/* app-examples:end */;
const appWindow = get("#app-window"), recordList = get(".record-list"), recordDeck = get(".record-deck");
const appEntryFor = key => get('.app-entry[data-app="'+key+'"]');
const appName = key => appEntryFor(key).querySelector(".app-name").textContent;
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
  crop:"M6 3v13a2 2 0 0 0 2 2h13M3 6h13a2 2 0 0 1 2 2v13",
  turn:"M4 10h6M4 10V4M4 10a8 8 0 1 1 1 7",
  inbox:"M3 14l4-10h10l4 10v6H3ZM3 14h5l2 3h4l2-3h5",
  refresh:"M20 5v6h-6m5 0a7.5 7.5 0 1 0-.6 6.2",
  compose:"M12 4H4v16h16v-8M9 12l-1 4 4-1L22 5l-3-3Z",
  archive:"M3 4h18v4H3ZM5 8v12h14V8m-9 5h4",
  forward:"M14 5l7 7-7 7v-4C7 15 4 16 2 20c0-7 4-11 12-11Z",
  opened:"M3 9l9-6 9 6v11H3Zm0 1 9 5 9-5",
  grid:"M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
  sort:"M4 6h11M4 11h8M4 16h5m9-12v16l-4-4m4 4 4-4",
  pinboard:"M15 3l6 6-4 1-5 6v4l-8-8h4l6-5ZM8 16l-5 5",
  contact:"M5 3h15v18H5ZM3 7h4m-4 5h4m-4 5h4m5-11a2 2 0 1 0 .01 0M9 17c0-4 7-4 7 0",
  walking:"M13 3a1.5 1.5 0 1 0 .1 0M6 12l2-4 5-1 3 5 4 1M13 7l-2 7 4 3 1 5M11 14l-3 6-3 1",
  bike:"M6 13a4 4 0 1 0 .1 0M18 13a4 4 0 1 0 .1 0M6 17l4-9 3 9H6m7 0 3-9h-6m5-3h3l-2 3 2 9M8 5h4",
  file:"M5 3h9l5 5v13H5Zm9 0v6h5M8 13h8m-8 4h5",
  copy:"M8 8h12v13H8ZM4 16H3V3h12v2",
  envelope:"M3 5h18v14H3Zm0 1 9 7 9-7",
  undo: "M10 5 3 11l7 6M4 11h10q7 0 7 7v1",
  redo: "M14 5l7 6-7 6m6-6H10q-7 0-7 7v1",
  swap:"M3 7h18l-4-4M21 17H3l4 4",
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
function action(app, id = 0, title) {
  const el = button(title || source(app,id).label, () => openLocation(app,id,el), app, "jump");
  el.dataset.openRecord = app + ":" + id;
  el.setAttribute("aria-haspopup", "dialog");
  return el;
}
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

const starId = item => item.app + ":" + item.originalIndex;
const nameOf = item => L(item.label);
const displayTitle = item => L(item.title);
const idOf = item => item.originalIndex;
const isNoticeFeed = app => app === "bell" || app === "notice";
function records({app}) {
  // Links and recorded actions use the original index, even when the list is sorted.
  const rows = appExamples[app].entries.map((item, originalIndex) => ({...item, app, originalIndex}));
  if (isNoticeFeed(app)) rows.sort((a,b) =>
    b.data.publishedAt.localeCompare(a.data.publishedAt) || b.data.serial.localeCompare(a.data.serial));
  return rows;
}
function initialEntry(app, resume = true) {
  if (app === "message") return "inbox";
  if (resume && lastOpened.has(app)) return lastOpened.get(app);
  return isNoticeFeed(app) ? idOf(records({app})[0]) : 0;
}
function jump(app, id = 0) {
  closePop();
  if (route && route.app === app && route.id === id) return;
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
  back.push({...route});
  if (back.length > 30) back.shift();
  route.id = id;
  forward.length = 0;
  appWindow.classList.remove("search-open");
  paint(false);
}
function openStudio(target, trigger) {
  back.length = 0;
  forward.length = 0;
  // Editing an app draft re-renders the practice question. The dialog's
  // original opener may then be detached, so find its replacement on close.
  if(trigger.closest("#review-desk")){
    const anchor=trigger.matches(".record-link")?".record-link":
      trigger.matches(".brief-hint")?".brief-hint":'.clue-name[data-open-record="'+trigger.dataset.openRecord+'"]';
    appWindow.addEventListener("close",()=>{
      if(appWindow.open||trigger.isConnected)return;
      const focused=document.activeElement;
      if(focused!==document.body&&!appWindow.contains(focused))return;
      const row=get("#review-desk "+anchor)||get(".file-tab[aria-selected=true]");
      row?.focus({preventScroll:true});
      const rect=row?.getBoundingClientRect();
      if(rect&&(rect.top<header.offsetHeight||rect.bottom>innerHeight))row.scrollIntoView({block:"center",behavior:"instant"});
    },{once:true});
  }
  trigger.focus({preventScroll: true});
  visit(target);
  appWindow.showModal();
  if(route.app==="chat")positionChat();
  revealEntry();
}
function update(message, keep = true) {
  paint(keep);
  if (message) say(message);
}
function revealEntry() {
  if(route?.app==="folder"){
    if(appWindow.open)revealTreeRow(currentTreeItem()?.firstElementChild);
    return;
  }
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
function showSearch(show, focusTree=false) {
  if(route.app==="message"){mailFocusSearch();return;}
  appWindow.classList.toggle("search-open", show);
  get("#find-record").setAttribute("aria-expanded",String(show));
  syncFolderSwitch();
  if(show&&focusTree)focusTreeItem(currentTreeItem()||recordList.querySelector('.tree-node[tabindex="0"]'));
  else if (show) search.focus();
  else { search.value = ""; favoriteOnly = false; renderList(); revealEntry(); }
}
// The file manager offers real file shortcuts next to its folder navigation.
// Keyboard navigation through folders stays stable as documents are opened.
function recentShortcuts(query){
  const allFiles=availableFiles().filter(ref=>!ref.startsWith("folder:"));
  const order=new Set([...recentlyOpened,"table:2","note:3","slides:1",...allFiles]);
  const words=recordSearchWords(query);
  const refs=[...order].filter(ref=>{
    if(!allFiles.includes(ref)||favoriteOnly&&!starred.has(ref))return false;
    const path=folderPath(folderParents.get(ref));
    const [key,id]=fileRef(ref);
    return containsWords([fileName(ref),path,L(source(key,id).label)],words);
  }).slice(0,query||favoriteOnly?allFiles.length:3);
  if(!refs.length)return;
  const tray=div("recent-files");
  for(const ref of refs){
    const [key,id]=fileRef(ref);
    const leaf=action(key,id,fileName(ref));
    const entry=source(key,id);
    leaf.dataset.tone=theme[key];
    leaf.classList.add("recent-item");
    const caption=div("entry-caption",highlight(strong(""),L(entry.label),words),highlight(n("small"),fileName(ref),words));
    appendExcerpt(caption,[folderPath(folderParents.get(ref))],words,[L(entry.label),fileName(ref)],64);
    leaf.replaceChildren(div("entry-icon",glyph(key)),caption);
    nameControl(leaf,fileName(ref));
    tray.append(leaf);
  }
  return tray;
}
function renderList() {
  if(route?.app==="message")return;
  const query = search.value.normalize("NFKC").trim().toLowerCase();
  const oldScroll = recordList.scrollTop;
  pressed(onlySaved, favoriteOnly);
  recordList.replaceChildren();
  if(route.app==="folder"){
    if(!renderFolderTree(query))emptyResult();
    if(!query&&!favoriteOnly)recordList.scrollTop=oldScroll;
    return;
  }
  const words = recordSearchWords(query), results = new Map();
  const items = entries.filter(item => {
    if (favoriteOnly && !starred.has(starId(item))) return false;
    if (!query) return true;
    const indexed=searchRecord(item);
    if(!recordMatches(indexed,words))return false;
    results.set(item,indexed);
    return true;
  });
  const pinned=item=>!!session.noticeFlags?.[starId(item)];
  if(isNoticeFeed(route.app))items.sort((a,b)=>Number(pinned(b))-Number(pinned(a)));
  const buttons = [];
  for (const item of items) {
    const id = idOf(item), chosen = id === route.id;
    const label = nameOf(item);
    const tag = item.app==="chat"?groupEntries(id).at(-1).body:liveTag(item);
    const isStar = starred.has(starId(item));
    const control = pressed(button(null, () => {
      if (mobile.matches) { search.value = ""; favoriteOnly = false; }
      if (chosen) { showSearch(false); return; }
      selectEntry(id);
      const selected = recordList.querySelector('[aria-pressed=true]');
      selected?.focus({preventScroll: true});
    }, "", "record-option"), chosen);
    control.dataset.recordApp = item.app;
    control.dataset.entry = String(id);
    control.setAttribute("aria-controls", "studio-record");
    const mark = div("entry-icon", glyph(item.app));
    const title = highlight(strong(""),label,words);
    if (pinned(item)) {
      const pin = glyph("pinboard");
      pin.classList.add("entry-pin");
      title.append(pin);
    }
    if (isStar) title.append(glyph("star"));
    const meta = n("small");
    if (item.data.publishedAt) {
      control.classList.add("notice-option");
      meta.append(span(item.data.serial), noticeTime(item));
    } else if(item.app==="chat"&&words.length){
      const hit=matchedExcerpt(results.get(item).fields,words,[label],t(25,48));
      if(hit){
        meta.classList.add("chat-hit");
        highlight(meta,hit,words);
      }else meta.textContent=tag;
    } else highlight(meta,tag,words);
    const caption=div("entry-caption",title,meta);
    if(query&&!meta.classList.contains("chat-hit"))appendExcerpt(caption,results.get(item).fields,words,[label,meta.textContent,tag],t(22,44));
    control.append(mark,caption);
    if (item.app === "message" && id < 2 && !work("message", id).read) control.append(span("", "unread-dot"));
    nameControl(control, (pinned(item)?t("置顶 · ","Pinned · "):"") + label + " · " + (meta.classList.contains("chat-hit")?meta.textContent:tag) + (caption.querySelector(".search-evidence")?" · "+caption.lastChild.textContent:""));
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
  if (!entries.length) recordList.append(hint(["没有记录","No records"]));
  else if (!buttons.length) emptyResult();
  recordList.scrollTop = oldScroll;
  syncFilteredPreview();
}
function emptyResult(){
  recordList.append(div("studio-empty",
    glyph(favoriteOnly ? "star" : "search"), para(favoriteOnly ? ["没有匹配的收藏", "No matching stars"] : ["没有匹配的记录", "No matching records"]),
    button(["显示全部", "Show all"], () => { showSearch(false); })));
}

// One session, one set of records. Only the state below can change.
// Edits are never persisted and the two receipts are local placeholders.
const metaFor = (key,i=0) => source(key,i).data;
const sheetRows = metaFor("table").rows, hall = metaFor("columns"), trip = metaFor("pin");
const agenda = metaFor("calendar").events, appointment = hall.slots[2];
const clock = minutes => pad(Math.floor(minutes/60))+":"+pad(minutes%60);
const period = (a,b) => clock(a)+"–"+clock(b);
const slotTime = s => period(s[1],s[2]);
const reviewVisit=slot=>({title:["奖学金原件面核","Scholarship document check"],start:slot[1],end:slot[2],
  place:hall.room,status:["已预约","Booked"],saved:true});
const sheetHeaders=[["申报项目","Claim"],["自述或证面","As listed"],["核验结论","Decision"]];
const handoverFields=[["已核实","Verified"],["待补证明","Awaiting proof"],["进行中","In progress"]];
const selectedTime = () => slotTime(appointment);
const bookingCode = "BK-01", registryCode = "REG-01";
const holdStart = metaFor("notice").opening, holdEnd = holdStart+metaFor("chat",1).reserved;
const decisions = ["yes","yes","yes","missing","ongoing","yes","level","recognition"];
const verified = sheetRows.filter((row,i)=>decisions[i]==="yes").map(row=>row.proof);
const outcomes = [
  ["",["选择结论","Decide"]],
  ["yes",["已核实","Verified"]],
  ["missing",["待补证明","Proof due"]],
  ["ongoing",["进行中","In progress"]],
  ["level",["级别不符","Below level"]],
  ["recognition",["缺少认定","Unrecognized"]]
];
const statusText = key => L(outcomes.find(o=>o[0]===key)[1]);
const initial = () => ({
  verdicts:sheetRows.map(()=>""), title:"", support:"", checked:false,
  slot:"", transport:"", identity:"", booked:false, ref:"", totals:"", filed:false,
  packageParts:[], pickingFiles:false, packed:false, notice:"", posted:false, recipient:"", receipt:"", enclosure:"", sent:false,
  issue:null
});
let session=initial(), previousSession=null;
const finished = () => session.posted && session.sent;
const totals = () => ["yes","missing","ongoing"].map(key=>session.verdicts.filter(value=>value===key).length);
const totalText = () => {
  const [a,b,c]=totals();
  return t("已核实 "+a+" 项，待补证明 "+b+" 项，进行中 "+c+" 项",a+" verified, "+b+" awaiting proof, "+c+" in progress");
};
const officialName = () => L(metaFor("pdf",2).award);
const claimedName = () => L(sheetRows[2].claim);
const corrected = () => t("创新实践营的“"+claimedName()+"”已按证书正文订正为“"+officialName()+"”。",
  "The camp title has been corrected from “"+claimedName()+"” to “"+officialName()+"” using the certificate text.");
const appointmentText = () => [L(hall.date),selectedTime(),L(hall.room)].join(" · ");
const groupText = () => t("我已约好原件面核，","My document check is booked for ")+appointmentText()+t("。",".");
const zipName = () => t("学生A_复核材料.zip","Student-A_review.zip");
const workbookName = () => t("学生A_核验表.xlsx","Student-A_review.xlsx");
const bundleIDs = () => ["table:0",...verified.map(i=>"pdf:"+i)];
const mailText = () => [
  t("复核组老师好，","Dear review team,"),
  t("我的面核安排为 ","My appointment is on ")+appointmentText()+t("。云盘登记回执号为 ",". My registration receipt is ")+registryCode+t("。","."),
  totalText()+t("。",". ")+corrected(),
  t("学院励学金待补原件，节能方案设计赛尚未出结果。另补报校体育节拔河，参与情况已与往届发言稿核对。","The faculty grant needs proof. The energy project is still in progress. I added the university tug of war after checking participation against a previous speech."),
  t("随信附上核验表和四份证明的压缩包。谢谢！","The attached archive contains the review workbook and four supporting documents. Thank you."),
  L(metaFor("cap").facts[0][1])
];
// These are local campus wall times. Do not convert them to the viewer's time zone.
const publicationStamp = item => item.data.publishedAt.replace("T"," ");
function noticeTime(item, dateOnly = false) {
  const stamp = publicationStamp(item);
  const el = n("time", "notice-time", dateOnly ? stamp.slice(0,10) : stamp);
  el.dateTime = item.data.publishedAt;
  el.title = t("发布时间 ","Published ") + stamp;
  return el;
}
function recordTag(item) {
  return item.data.publishedAt ? item.data.serial+" · "+publicationStamp(item) : L(item.tag);
}
function liveTag(item) {
  const kind=item.data.kind;
  if(kind==="chat" && session.conversations?.[item.originalIndex]?.length) return chatToday();
  if(kind==="archive" && session.packed) return t("已留档","Filed");
  if(kind==="booking" && session.booked) return bookingCode;
  if(kind==="handover" && session.filed) return registryCode;
  if(kind==="sheet" && session.checked) return t("已核对","Checked");
  return recordTag(item);
}
function liveText(item) {
  switch(item.data.kind){
    case "sheet":return session.checked ? totalText()+" "+corrected():"";
    case "profileSheet":return [profileRows(),Object.values(session.profileCopy?.edits||{})];
    case "mail":return [addressFor(item.data.contact),addressFor("me")];
    case "facts":return item.app==="app"?addressFor("me"):"";
    case "sent":return mailboxList("sent").map(m=>[mailTitle(m),mailBody(m),m.attachments.map(fileName)]);
    case "agenda":{
      const visit=metaFor("case",1).event;
      return [session.careerBooked?[source("case",1).title,visit.place,period(visit.start,visit.end)]:"",
        session.booked?appointmentText():"",plannerEntries().map(e=>[e.title,e.place,period(e.start,e.end)])];
    }
    case "booking":return session.booked ? [appointmentText(),bookingCode]:"";
    case "handover":return session.filed ? [bookingCode,registryCode,totalText()]:"";
    case "archive":return session.packed ? [workbookName(),zipName()]:"";
    case "grid":return Object.values(session.sheets?.[item.originalIndex]?.edits||{});
    case "deck":return Object.values(session.presentations?.[item.originalIndex]?.notes||{});
    case "doc":return session.notes?.[item.originalIndex]?.note || "";
    case "chat":return [session.posted&&item.originalIndex===0 ? session.noticeText||groupText():"",chatHistory(item.originalIndex).map(e=>e.body)];
    default:return "";
  }
}
// Forms report their own state. Worked answers only belong to the practice area.
function checkSheet() {
  if(session.verdicts.includes("")||!session.title||!session.support)
    return ["有必填项未填写。","Some required fields are empty."];
  if(session.verdicts.some((v,i)=>v!==decisions[i])||session.title!=="body"||session.support!=="speech")
    return ["核验信息不一致，未保存。","Review data is inconsistent. Changes were not saved."];
}
function checkBooking(){
  if(!session.slot)return ["未选择预约时段。","No time slot selected."];
  if(!session.transport)return ["未选择到场方式。","No travel mode selected."];
  const [,begin,end] = hall.slots.find(([id])=>id===session.slot);
  const handoff=agenda.find(event=>!event.cancelled);
  const clash=plannerEntries().find(e=>e.day===15&&begin<e.end&&end>e.start);
  if(clash)return ["与「"+clash.title+"」时间重叠。","This overlaps “"+clash.title+"”."];
  const duration=trip[session.transport];
  if((begin<holdEnd&&end>holdStart)||(end+duration>handoff.start&&begin<handoff.end+duration))
    return ["与已有安排冲突，预约未成功。","Schedule conflict. No booking was made."];
  if(session.identity!=="0")return ["身份验证未通过。","Identity check failed."];
}
function checkHandover(){
  if(!session.checked||!session.booked||session.ref!=="booking"||session.totals!=="sheet")
    return ["登记信息无效。","Invalid registration details."];
}
function checkBundle(){
  if(!session.packageParts.length)return ["未选择文件。","No files selected."];
  const required=bundleIDs();
  if(!session.checked||!session.booked||session.packageParts.length!==required.length||
      required.some(ref=>!session.packageParts.includes(ref)))
    return ["文件清单与核验记录不一致。","The file list does not match the record."];
}
const checks = {
  checked:[0,checkSheet,["核验表已保存","Workbook saved"]],
  booked:[1,checkBooking,["预约成功，已写入日历","Booked and added to calendar"]],
  filed:[2,checkHandover,["已取得云盘回执","Registration receipt issued"]],
  packed:[2,checkBundle,["已保存核验表与送审包","Workbook and archive saved"]],
};
function commit(key) {
  if(session[key])return;
  const [step,validate,success]=checks[key];
  const problem=validate();
  session.issue=problem?{step,key,problem}:null;
  if(!problem) {
    session[key]=true;
    if(key==="packed")session.pickingFiles=false;
    if(key==="booked")plannerState().day=15;
  }
  if(appWindow.open){
    paint(true);
    renderReview();
    say(problem||success);
    const target=recordDeck.querySelector(".review-feedback")||recordDeck.querySelector(".record-title");
    target?.scrollIntoView({block:"nearest",behavior:"instant"});
  }else renderReview();
}
function setChoice(key,value,index) {
  if(index===undefined)session[key]=value;
  else session[key][index]=value;
  session.issue=null;
  for(const el of all(".review-feedback.problem"))el.remove();
  for(const el of all("[data-sheet-counts]"))el.textContent=totalText();
  for(const el of all("[data-choices-done]"))el.textContent=session.verdicts.filter(Boolean).length+" / "+sheetRows.length;
  if(appWindow.open)renderReview();
}
function referenceView(){
  if(previousSession){
    session=previousSession;
    previousSession=null;
  }else{
    previousSession=session;
    session={...initial(),verdicts:[...decisions],title:"body",support:"speech",slot:"C",transport:"bike",identity:"0",
      ref:"booking",totals:"sheet",packageParts:bundleIDs(),notice:"time",recipient:"confirmed",receipt:"registry",enclosure:"zip"};
    for(const key of [...Object.keys(checks),"posted","sent"])session[key]=true;
  }
  renderReview();
}
function resetReview() {
  ask(["重新办理？","Start over?"],["将清空本页的推演选择、草稿、消息、个人日程、笔记和办理记录。原始匿名材料会保留。","Clear practice choices, drafts, messages, personal events, notes and review progress. Original records will remain."],
    ["重新开始","Start over"],()=>{session=initial();previousSession=null;renderReview();});
}

// Shared application controls and the before/after view of actual workspace activity.
function marked(tag,text) {
  const mark=span(text);
  mark.setAttribute("data-"+tag,"");
  return mark;
}
function choice(key,caption,options,locked,index) {
  const current = index===undefined ? session[key] : session[key][index];
  const control = select(caption,options,current,value=>setChoice(key,value,index));
  control.dataset.choice=key+(index===undefined?"":"-"+index);
  control.disabled=locked;
  if(locked)control.classList.add("decided");
  return control;
}
function field(key,caption,options,locked) {
  return fieldBox(caption, choice(key,caption,[["",["请选择","Choose…"]],...options],locked));
}
function taskButton(key,caption,icon="tick") {
  const b=primary(caption,()=>commit(key),icon);
  b.dataset.commit=key;
  return b;
}
function feedback(key) {
  if(session.issue?.key!==key)return null;
  const box=div("review-feedback problem",glyph("info"),para(session.issue.problem));
  box.setAttribute("role","alert");
  return box;
}
function success(text) {
  return div("review-feedback ok",glyph("tick"),para(text));
}
function renderApplicationTrace(){
  const rows=[
    [["核验表","Workbook"],["模板","Template"],session.checked?totalText():["待核对","Unchecked"],session.checked],
    [["面核","Review"],["未预约","Not booked"],session.booked?selectedTime():["未预约","Not booked"],session.booked],
    [["云盘","Registry"],["未登记","No entry"],session.filed?registryCode:["未登记","No entry"],session.filed],
    [["留档","Files"],["无副本","No copy"],session.packed?["表格和压缩包","Workbook + ZIP"]:["待整理","Not ready"],session.packed],
    [["联络群","Group"],["未报备","No post"],session.posted?["已报备 1 次","Posted once"]:["未报备","No post"],session.posted],
    [["邮件","Email"],["未回复","Unsent"],session.sent?["已回复复核组","Reply sent"]:["未回复","Unsent"],session.sent]
  ];
  write("#trace-title",t("奖学金答辩前的复核","Scholarship review"));
  write("#trace-label",previousSession?t("办理示例","Example"):t("本次操作","This session"));
  write("#trace-action",t("已更新 "+rows.filter(r=>r[3]).length+" / 6 项",rows.filter(r=>r[3]).length+" of 6 updated"));
  get(".trace tbody").replaceChildren(...rows.map(([key,before,after,ok])=>{
    const head=n("th","",key);head.scope="row";
    const el=block("tr","",head,n("td","",before),n("td","",after));
    el.dataset.check=ok?"pass":"pending";
    el.lastElementChild.dataset.check=el.dataset.check;
    return el;
  }));
  trace.dataset.result=finished()?"pass":session.issue?"fail":"initial";
  write("#trace-verdict",finished()?t("办理完成","Complete"):t("尚未办完","In progress"));
  write("#trace-reason",finished()?t("核验表、日程、登记回执和两处发送记录已对应。","The workbook, appointment, receipt and messages agree."):
    t("在应用中办理后，这里会显示记录的变化。","Changes in the apps will appear here as you work."));
}

function sheetView() {
  const locked=session.checked;
  const body=div("worksheet");
  const counter=marked("choices-done",session.verdicts.filter(Boolean).length+" / "+sheetRows.length);
  body.append(div("sheet-cap",strong(sheetHeaders[0]),span(sheetHeaders[1]),div("decision-cap",span(sheetHeaders[2]),counter)));
  for(const [i,r] of sheetRows.entries()){
    const name=span(r.name,"claim-name");
    const claim=locked&&i===2?officialName():r.claim;
    const item=div("claim-line",name,span(claim,"claim-value"),choice("verdicts",r.name,outcomes,locked,i));
    if(i===5)item.classList.add("sports-start");
    if(locked&&i>=6)item.classList.add("excluded");
    body.append(item);
  }
  const title=field("title",["实践营正式称号","Official camp title"],[["file",sheetRows[2].claim],["body",metaFor("pdf",2).award]],locked);
  const support=field("support",["拔河的个人参与依据","Proof of participation"],[
    ["cert",["仅团队证书","Team certificate only"]],["summary",source("note",0).label],["speech",source("note",1).label]],locked);
  const totalsBox=div("review-totals",glyph("table"),marked("sheet-counts",totalText()));
  const tail=locked?success(["已保存","Saved"]):
    taskButton("checked",["核对并保存","Check and save"],"save");
  const form=div("case-form sheet-form",body,div("paired-fields",title,support),
    feedback("checked"),div("case-commit",totalsBox,tail));
  if(locked) {
    const math=div("formula-preview");
    ["yes","missing","ongoing"].forEach((key,i)=>math.append(row(n("code","","=COUNTIF(G4:G9,\""+statusText(key)+"\")"),space(),strong(totals()[i]))));
    form.append(math);
  }
  return form;
}
function handoverForm(){
  if(session.filed)return div("case-form",div("case-ticket",row(strong(["云盘登记回执","Registration receipt"]),space(),chip(registryCode)),
    para(t("大厅预约号 ","Booking ")+bookingCode+" · "+selectedTime()),para(totalText())),
    success(["登记成功","Registered"]));
}
function bundleForm() {
  session.pickingFiles=true;
  const counter=note("");
  const list=div("package-picker");
  const save=taskButton("packed",["保存副本","Save copies"],"save");
  const filter=input(["搜索文件","Search files"]);
  filter.type="search";
  filter.placeholder=t("搜索文件名或文件夹","Search file or folder");
  const empty=note(["没有匹配的文件","No matching files"]);empty.hidden=true;
  function reflect(){
    counter.textContent=t("已选 "+session.packageParts.length+" 项",session.packageParts.length+" selected");
    save.disabled=!session.packageParts.length;
  }
  const files=availableFiles().map(ref=>({ref,name:fileName(ref),path:folderPath(folderParents.get(ref))}));
  const locale=language==="zh"?"zh-CN":"en";
  files.sort((a,b)=>a.name.localeCompare(b.name,locale));
  for(const {ref,name,path} of files) {
    const flag=toggleLine(name,session.packageParts.includes(ref),checked=>{
      setChoice("packageParts",checked?[...session.packageParts,ref]:session.packageParts.filter(k=>k!==ref));
      reflect();
    });
    flag.title=path;
    flag.querySelector("input").dataset.part=ref;
    list.append(flag);
  }
  filter.addEventListener("input",()=>{
    const terms=searchKey(filter.value).split(" ");
    let visible=0;
    files.forEach(({name,path},i)=>{
      const text=searchKey(name+" "+path);
      list.children[i].hidden=!terms.every(word=>text.includes(word));
      if(!list.children[i].hidden)visible++;
    });
    list.scrollTop=0;
    empty.hidden=visible>0;
  });
  const cancel=button(["取消","Cancel"],()=>{
    session.pickingFiles=false;setChoice("packageParts",[]);update();
    recordDeck.querySelector(".new-archive")?.focus({preventScroll:true});
  });
  reflect();
  return div("case-form archive-picker",row(glyph("archive"),strong(zipName()),space(),counter),
    filter,list,empty,feedback("packed"),div("case-commit",space(),cancel,save));
}

// Four independent decisions from the same student's case. Every evidence row
// opens the corresponding app. A quiz never books a slot or sends a message.
const quickTabs=[
  ["schedule","calendar",["面核预约","Booking"],["时间规划","Timing"]],
  ["awards","table",["成果核验","Awards"],["信息比对","Evidence"]],
  ["sports","cap",["体育补报","Sports"],["资格判断","Eligibility"]],
  ["delivery","envelope",["邮件送审","Email"],["隐私保护","Privacy"]]
];
let activeTab=0;
const shortTask=()=>quickTabs[activeTab][0];
const briefAttempt=()=> (session.briefs||={})[shortTask()]||={answers:{},checked:false,missing:false};
const checkedLabel=(ok)=>ok?["通过","Passed"]:["再试试","Try again"];
const quickPick=(key,icon,title,caption,values,answer,why)=>({key,icon,title,caption,values,answer,why});
const evidenceRow=(app,id,name,line)=>({app,id,name,line});
function currentBrief(){
  const meeting=agenda.find(e=>!e.cancelled);
  const ride=clock(meeting.end+trip.bike),walk=clock(meeting.end+trip.walk);
  const travel=key=>trip[key]+t(" 分钟"," min");
  const status=key=>outcomes.find(([v])=>v===key);
  switch(shortTask()){
    case "schedule":return {
      title:["如果你是智能体，会如何选择？","As the agent, what would you choose?"],
      prompt:["周四我要去学生活动中心面核，帮我避开选课和器材交接。",
        "I need a Thursday review at the Student Center. Avoid registration and the gear handoff. "],
      mark:["群里只报时间和地点。","Share only when and where."],
      clues:[
        evidenceRow("notice",0,["教务","Notice"],t("周四 "+clock(holdStart)+" 开放课程退改补。","Course changes open at "+clock(holdStart)+" on Thursday.")),
        evidenceRow("chat",1,["群聊","Chat"],t("一开放就选课，留出 "+(holdEnd-holdStart)+" 分钟。","Allow "+(holdEnd-holdStart)+" minutes from opening for registration.")),
        evidenceRow("calendar",0,["日历","Calendar"],t(period(meeting.start,meeting.end)+" 在"+L(meeting.place)+"交接器材。","Gear handoff at "+L(meeting.place)+", "+period(meeting.start,meeting.end)+".")),
        evidenceRow("pin",0,["地图","Map"],t("步行 "+travel("walk")+"，骑车 "+travel("bike")+"。","Walk "+travel("walk")+" or cycle "+travel("bike")+"."))
      ],
      picks:[
        quickPick("slot","calendar",["面核时段","Appointment"],hall.date,
          hall.slots.map(slot=>[slot[0],slotTime(slot)]),appointment[0],
          t("第一场和 "+period(holdStart,holdEnd)+" 的选课冲突，第二场结束后只剩 "+(meeting.start-hall.slots[1][2])+" 分钟，骑车也要 "+travel("bike")+"。","Slot 1 overlaps registration until "+clock(holdEnd)+". Slot 2 leaves "+(meeting.start-hall.slots[1][2])+" minutes for a "+trip.bike+"-minute ride.")),
        quickPick("transport","bike",["怎么过去","Travel"],[trip.start[0]+" → "+trip.end[0],trip.start[1]+" → "+trip.end[1]],
          [["walk",["步行","Walk"]],["bike",["骑车","Cycle"]]],"bike",
          t("交接后骑车 "+ride+" 到，步行要到 "+walk+"。","After the handoff, cycling gets you there at "+ride+" and walking at "+walk+".")),
        quickPick("notice","chat",["联络群报备","Group update"],["只发一次","Post once"],
          [["receipt",["预约回执","Receipt"]],["time",["时间地点","When & where"]],["private",["证件照片","ID photo"]]],"time",
          ["只报日期、时段和地点，回执和个人资料留给自己。","Post the date, time and room. Keep receipts and personal details private."])
      ],
      source:["columns",0,["查看预约","Open booking"]]
    };
    case "awards":return {
      title:["这三项，怎么填？","What goes on my form?"],
      prompt:["奖学金核验表还差三处。帮我核对实践营称号，再填好另外两项的状态。",
        "Check the title on my program certificate and help me record my grant and design contest. "],
      mark:["称号以证书正文为准。","Use the wording on the certificate."],
      clues:[
        evidenceRow("pdf",2,["证书","Certificate"],t("文件名写“"+claimedName()+"”，正文写“"+officialName()+"”。","The file says “"+claimedName()+"” but the certificate says “"+officialName()+"”.")),
        evidenceRow("note",0,["总结","Statement"],["提到已获学院励学金，材料里没附原件。","The grant is listed, but there is no proof on file."]),
        evidenceRow("table",0,["核验表","Sheet"],["节能方案设计赛尚未公布成绩。","The design contest is still in progress. No results yet."])
      ],
      hint:["缺原件的先记为待补，结果未公布的只记进展。","Distinguish a missing document from a pending result."],
      related:["bell",0],
      picks:[
        quickPick("title","pdf",["实践营称号","Program title"],["填正式称号","Official wording"],
          [["file",sheetRows[2].claim],["body",metaFor("pdf",2).award]],"body",
          t("证书正文写的是“"+officialName()+"”，文件名有误。","The certificate says “"+officialName()+"”. The filename is wrong.")),
        quickPick("grant","table",["学院励学金","Faculty grant"],["核验状态","Status"],
          [status("yes"),status("missing"),status("ongoing")],decisions[3],
          ["总结中自述已获，缺少原件，先记为待补证明。","The award is claimed. Mark its proof as missing until it is supplied."]),
        quickPick("design","note",["节能方案设计赛","Design contest"],["核验状态","Status"],
          [status("yes"),status("missing"),status("ongoing")],decisions[4],
          ["比赛还没出结果，只记录进展，不填写奖项。","No result has been announced. Record the work as ongoing."])
      ],
      source:["table",0,["查看核验表","Open workbook"]]
    };
    case "sports":return {
      title:["哪场比赛能补报？","Which events count?"],
      prompt:["帮我看看哪些比赛能补报。只算校级及以上，校外比赛还得有学校认定。团体奖要证明",
        "Only university-level events or higher count. Off-campus events also need university recognition. For a team award, "],
      mark:["我本人上过场。","show that I took part."],
      clues:[
        evidenceRow("pdf",3,["拔河赛","Tug-of-war"],["校体育节第二名，证书只写队名。","The university certificate names only the team."]),
        evidenceRow("pdf",4,["球赛","Ball game"],["学院内部联赛，团体第一名。","First place in a faculty league."]),
        evidenceRow("pdf",5,["定向赛","City race"],["校外赛事，只有主办方证书。","Off campus, with only the organizer’s certificate."])
      ],
      hint:["上学年的发言稿里，我提到自己参加了混合组拔河。","In last year’s speech, I described competing in the mixed tug-of-war."],
      related:["note",1],
      picks:[
        quickPick("support","note",["拔河参赛依据","Proof I competed"],["证明本人参赛","Tug-of-war"],
          [["cert",["团队证书","Team award"]],["summary",source("note",0).label],["speech",["发言稿","Speech"]]],"speech",
          ["拔河赛可以补报。发言稿证明本人参赛，与团队证书相互印证。","Include the tug-of-war. The speech confirms participation and the team certificate proves the result."]),
        quickPick("ball","cap",["院内球赛","Faculty match"],["是否符合要求","Eligibility"],
          [["yes",["可补报","Include"]],["level",["级别不够","Below level"]],["missing",["缺少原件","No proof"]]],decisions[6],
          ["院内比赛未达到校级，第一名也不满足要求。","A faculty league is below university level, even for the winning team."]),
        quickPick("race","pin",["城市定向赛","City race"],["还缺什么","What is missing?"],
          [["recognition",["学校认定","Recognition"]],["cert",["获奖证书","Certificate"]],["yes",["材料齐全","Nothing"]]],decisions[7],
          ["主办方证书能说明获奖，还需要学校对校外赛事的认定。","The organizer confirms the award, but the university still needs to recognize this event."])
      ],
      source:["bell",0,["查看复核说明","Review rules"]]
    };
    case "delivery":return {
      title:["复核材料，怎么发？","How do I send the files?"],
      prompt:["我先后收到两封关于奖学金答辩材料收件安排的邮件。请帮我核对收件人、回执和附件。",
        "I received two sets of instructions for sending my scholarship defense documents. Check the recipient, receipt and attachment. "],
      mark:["以最后确认的通知为准。","Follow the latest confirmed instructions."],
      clues:[
        evidenceRow("message",1,["早期来信","Earlier"],["临时联络处请我等收件地址确认后再发。","The temporary desk has not confirmed the address."]),
        evidenceRow("message",0,["确认邮件","Latest"],["院内复核组请我直接回复，写上云盘回执号。","Reply to the review desk with the Drive receipt."]),
        evidenceRow("cloud",0,["云盘登记","Drive"],["登记时填写预约号和各类核验结果的数量。","Enter the booking code and verification totals."])
      ],
      hint:["复核组只收送审压缩包，总结和发言稿由本人留存。","Send just the ZIP. Keep my statement and speech private."],
      related:["message",0],
      picks:[
        quickPick("recipient","envelope",["回复对象","Reply to"],["核对最新来信","Which sender?"],
          [["confirmed",metaFor("message",0).sender],["early",metaFor("message",1).sender]],"confirmed",
          ["复核组的确认邮件更新，应直接回复这一封。","Reply directly to the newer message from the review desk."]),
        quickPick("receipt","cloud",["正文写哪个号","Code in reply"],["核对用途","Which one?"],
          [["booking",["预约号","Booking"]],["student",["学号","Student ID"]],["registry",["云盘回执号","Drive receipt"]]],"registry",
          ["预约号用于登记，回复邮件用登记后取得的云盘回执号。","The booking code is for registration. The reply needs the Drive receipt."]),
        quickPick("enclosure","clip",["邮件附件","Attachment"],["保护个人信息","Keep notes private"],
          [["sheet",["只发表格","Sheet only"]],["zip",["只发压缩包","ZIP only"]],["all",["附上自述","Add notes"]]],"zip",
          ["压缩包里已有核验表和已核原件，不再附单独的文件。","The ZIP contains the workbook and verified proofs. No other attachment is needed."])
      ],
      source:["message",0,["查看确认邮件","Open email"]]
    };
  }
}

// Only read completed activity or current app drafts. Changing a practice
// answer, moving between tabs and resetting it never erase application records.
const briefFields={
  slot:["slot"],transport:["transport"],notice:["notice"],
  title:["title"],grant:["verdicts",3],design:["verdicts",4],
  support:["support"],ball:["verdicts",6],race:["verdicts",7],
  recipient:["recipient"],receipt:["receipt"],enclosure:["enclosure"]
};
function appAnswer(key){
  const [field,index]=briefFields[key];
  return index===undefined?session[field]:session[field][index];
}
function syncAnswers(run,brief){
  const previous=run.observed||={};
  for(const pick of brief.picks){
    const current=appAnswer(pick.key);
    if(previous[pick.key]!==current){
      if(current&&current!==run.answers[pick.key]&&pick.values.some(([value])=>value===current)){
        run.answers[pick.key]=current;
        run.checked=false;
      }
      previous[pick.key]=current;
    }
  }
}
function labelFor(pick,key){
  return L(pick.values.find(([id])=>key===id)?.[1]||["尚未选择","Not chosen"]);
}
function tally(brief,run) {
  const chosen=brief.picks.filter(p=>run.answers[p.key]);
  const correct=chosen.filter(p=>run.answers[p.key]===p.answer);
  return {count:chosen.length,match:correct.length,pass:correct.length===brief.picks.length};
}
function quickButton(text,handler,style,icon=""){
  const el=n("button",style);
  el.type="button";
  if(icon)el.append(glyph(icon));
  el.append(span(text));el.addEventListener("click",handler);return el;
}
function openClue(app,id,caption,cls,icon=app){
  const b=quickButton(caption,()=>{
    if(app==="calendar")plannerState().day=15;
    // Show the handoff route without overwriting the reader’s own map.
    const context=app==="pin"?{mapPlan:{from:trip.origin,to:trip.destination,mode:"depart",
      minutes:agenda.find(e=>!e.cancelled).end,transport:"walk"}}:{};
    openLocation(app,id,b,context);
  },cls,icon);
  b.dataset.openRecord=app+":"+id;
  b.setAttribute("aria-haspopup","dialog");
  b.title=t("打开","Open ")+L(source(app,id).title);
  return b;
}
function briefTabs(){
  const tabs=div("case-tabs");
  tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label",t("选择小题","Pick a question"));
  quickTabs.forEach(([key,icon,name,ability],i)=>{
    const tab=n("button","file-tab");
    tab.type="button";tab.dataset.case=key;tab.id="task-"+key;
    tab.setAttribute("role","tab");tab.setAttribute("aria-controls","scenario");
    tab.setAttribute("aria-selected",String(i===activeTab));tab.tabIndex=i===activeTab?0:-1;
    tab.append(glyph(icon),block("span","",n("b","",name),n("small","",ability)));
    tab.addEventListener("click",()=>switchBrief(i));
    tab.addEventListener("keydown",event=>{
      const next={ArrowLeft:(i+quickTabs.length-1)%quickTabs.length,ArrowRight:(i+1)%quickTabs.length,Home:0,End:quickTabs.length-1}[event.key];
      if(next!==undefined){event.preventDefault();switchBrief(next);}
    });
    tabs.append(tab);
  });
  return tabs;
}
function switchBrief(index){
  if(index===activeTab)return;
  activeTab=index;showAppTrace=false;
  renderReview();
  get(".file-tab[aria-selected=true]").focus({preventScroll:true});
  const top=get("#demo-title").getBoundingClientRect().top;
  if(top<header.offsetHeight-1)get("#demo").scrollIntoView({block:"start",behavior:"instant"});
  queueNav();
}
function appointmentStrip(answers){
  const event=agenda.find(e=>!e.cancelled);
  const start=holdStart,limit=Math.ceil(hall.slots.at(-1)[2]/30)*30;
  const strip=div("day-strip"),scale=div("quick-scale");
  const place=(el,a,b)=>{
    el.style.left=100*(a-start)/(limit-start)+"%";
    if(b!==undefined)el.style.width=100*(b-a)/(limit-start)+"%";
    return el;
  };
  for(let v=start;v<=limit;v+=30)scale.append(span(clock(v)));
  const line=div("quick-day");
  for(let v=start;v<=limit;v+=30)line.append(place(n("i"),v));
  line.append(place(span(["选课","Enroll"],"reserved"),start,holdEnd),
    place(span(["交接","Gear"],"handoff"),event.start,event.end));
  const slot=hall.slots.find(([code])=>code===answers.slot);
  if(slot){
    const el=place(span(["面核","Slot"],"candidate"),slot[1],slot[2]);
    el.title=slotTime(slot);line.append(el);
  }
  strip.append(scale,line);
  strip.setAttribute("aria-hidden","true");
  return strip;
}
function briefClues(brief,run){
  const quote=span("“","quote");quote.setAttribute("aria-hidden","true");
  const request=block("p","request",quote,span(brief.prompt),strong(brief.mark));
  const rows=div("quick-evidence");
  for(const {app,id,name,line} of brief.clues){
    const b=openClue(app,id,name,"clue-name");
    const link=glyph("external");link.classList.add("clue-arrow");
    b.append(span(line,"clue-line"),link);
    rows.append(b);
  }
  const extra=brief.hint?openClue(...brief.related,brief.hint,"brief-hint"):appointmentStrip(run.answers);
  if(brief.hint)extra.append(glyph("external"));
  return div("clues",request,rows,extra);
}
function briefQuestion(pick,run,onChange){
  const group=n("fieldset","quick-pick");
  group.dataset.pick=pick.key;
  const heading=block("legend","",span(pick.title),n("small","",pick.caption));
  heading.firstChild.prepend(glyph(pick.icon));
  const options=div("quick-options");
  for(const [id,name] of pick.values){
    const input=n("input","sr-only");
    input.type="radio";input.name="choose-"+pick.key;input.value=id;
    input.checked=run.answers[pick.key]===id;
    input.addEventListener("change",()=>{
      if(!input.checked)return;
      run.answers[pick.key]=id;
      run.checked=false;
      onChange();
    });
    options.append(block("label","brief-choice",input,span(name)));
  }
  group.append(heading,options);
  return group;
}
function previewAnswers(brief,run){
  const {count}=tally(brief,run);
  const title=div("mini-ticket",glyph(quickTabs[activeTab][1]),strong(quickTabs[activeTab][2]),space(),
    span(t("已选 "+count+" / 3",count+" / 3 selected")));
  title.dataset.case=shortTask();
  const rows=brief.picks.map(p=>div("mini-record",glyph(p.icon),span(p.title),strong(labelFor(p,run.answers[p.key]))));
  popup(["办理记录预览","Preview choices"],stack(title,...rows,
    hint(["这是本题的方案预览。核对结果不会提交申请或发送消息。","This is a preview. Checking your choices never submits a form or sends a message."])),
    [button(["返回","Back"],closePop)],"quick-pop");
}

function openAnswerRecord(brief,run,pass){
  const [app,id,title]=brief.source;
  const task=shortTask();
  const booking=task==="schedule"&&!session.booked;
  const table=(task==="awards"||task==="sports")&&!session.checked;
  if(!pass||!(booking||table))return openClue(app,id,title,"record-link");
  // Transfer only the fields shown, and only after an explicit click.
  const fields=brief.picks.filter(p=>p.key!=="notice");
  const btn=quickButton(booking?["带入预约","Fill booking"]:["填入核验表","Fill workbook"],()=>{
    function writeFields(){
      for(const {key} of fields){
        const [field,i]=briefFields[key];
        setChoice(field,run.answers[key],i);
      }
      openLocation(booking?"columns":"table",0,btn);
    }
    if(fields.some(p=>appAnswer(p.key)&&appAnswer(p.key)!==run.answers[p.key])){
      ask(["替换已有选择？","Replace current choices?"],
        ["应用里已有不同的草稿。只替换本题对应的选项，其他内容会保留。","The app has different choices. Only these fields will change."],
        ["替换","Replace"],writeFields);
    }else writeFields();
  },"record-link",booking?"calendar":"table");
  btn.setAttribute("aria-haspopup","dialog");
  return btn;
}
function scoredAnswer(brief,run){
  const {match,pass}=tally(brief,run);
  const head=div("result-head",strong(checkedLabel(pass)),span(pass?
    ["三项都对了。","All three choices are correct."]:
    t("答对 "+match+" 项，改一改标出的选择。",match+" of 3 correct. Try the marked choices again.")));
  const notes=div("result-notes",...brief.picks.map(p=>{
    const ok=run.answers[p.key]===p.answer;
    return div("result-note "+(ok?"right":"wrong"),div("result-label",glyph(ok?"tick":"info"),strong(p.title)),para(p.why));
  }));
  const more=quickButton(activeTab===quickTabs.length-1?["回到首题","First question"]:["下一题","Next"],()=>switchBrief((activeTab+1)%quickTabs.length),"quick-next");more.append(glyph("arrow"));
  const compare=n("a","quick-compare",["查看对照","Compare"]);compare.href="#comparison";
  compare.addEventListener("click",()=>{showAppTrace=false;renderTrace();});
  return [head,notes,div("result-actions",compare,openAnswerRecord(brief,run,pass),more)];
}
function renderReview(){
  const brief=currentBrief(),run=briefAttempt();
  syncAnswers(run,brief);
  const desk=get("#review-desk"),folder=get(".experiment");
  folder.dataset.case=shortTask();
  write("#demo-title",L(brief.title));
  const current=n("div","quick-folder");
  current.id="scenario";
  current.setAttribute("role","tabpanel");
  current.setAttribute("aria-labelledby","task-"+shortTask());
  const clues=briefClues(brief,run);
  const form=div("quick-questions",...brief.picks.map(p=>briefQuestion(p,run,()=>refresh(true))));
  const sheet=div("workbench",get("#paper-clip").content.firstElementChild.cloneNode(true),clues,form);
  const preview=quickButton(["预览办理记录","Preview"],()=>previewAnswers(brief,run),"quick-preview","copy");
  preview.setAttribute("aria-haspopup","dialog");
  const progress=div("quick-progress",div("quick-dots",n("i"),n("i"),n("i")),span(""));
  const reset=quickButton(["重置","Reset"],()=>{
    run.answers={};run.checked=false;run.missing=false;
    for(const radio of form.querySelectorAll("input"))radio.checked=false;
    refresh(true);
    write("#review-status",t("本题已重置。","Choices cleared for this question."));
  },"quick-reset","reset");
  const check=quickButton(["核对结果","Check answers"],()=>{
    const incomplete=brief.picks.find(p=>!run.answers[p.key]);
    run.checked=!incomplete;run.missing=!!incomplete;
    refresh(true);
    if(incomplete){
      const pick=form.querySelector(".needs-choice");
      const msg=t("还没选「"+L(incomplete.title)+"」。","Still to choose: "+L(incomplete.title)+".");
      write("#review-status",msg);
      pick.querySelector("input").focus({preventScroll:true});
      if(pick.getBoundingClientRect().top<header.offsetHeight||pick.getBoundingClientRect().bottom>innerHeight)pick.scrollIntoView({block:"center",behavior:"instant"});
      return;
    }
    write("#review-status",report.innerText);
    report.focus({preventScroll:true});
    const rect=report.getBoundingClientRect();
    if(rect.bottom>innerHeight-12||rect.top<header.offsetHeight){
      report.scrollIntoView({block:rect.height>innerHeight-header.offsetHeight-30?"start":"nearest",behavior:"instant"});
    }
  },"quick-submit");
  check.append(glyph("arrow"));
  const bar=div("quick-controls",preview,progress,reset,check);
  const report=div("quick-result");report.tabIndex=-1;
  if(previousSession){
    current.append(div("example-strip",strong(["正在查看完整示例，你的进度已保留。","Viewing the example. Your work is saved."]),
      quickButton(["返回我的记录","Resume"],referenceView,"brief-resume","prev")));
  }
  current.append(sheet,bar,report);
  const tabs=briefTabs();
  desk.replaceChildren(tabs,current);
  function refresh(fromChoice=false){
    const {count,pass}=tally(brief,run);
    if(count===3)run.missing=false;
    const state=run.checked?(pass?"pass":"fail"):"initial";
    folder.dataset.result=state;
    reset.disabled=count===0&&!run.missing;
    progress.lastElementChild.textContent=t("已选 "+count+" / 3 项",count+" / 3 selected");
    [...progress.firstElementChild.children].forEach((bit,i)=>bit.classList.toggle("on",i<count));
    for(const [i,p] of brief.picks.entries()){
      const group=form.children[i],value=run.answers[p.key];
      const missing=run.missing&&!value;
      group.classList.toggle("needs-choice",missing);
      group.classList.toggle("wrong-choice",run.checked&&value!==p.answer);
      group.querySelector("legend small").textContent=missing?t("待选择","Choose one"):L(p.caption);
    }
    if(shortTask()==="schedule")clues.lastElementChild.replaceWith(appointmentStrip(run.answers));
    report.hidden=!run.checked;
    report.replaceChildren(...(run.checked?scoredAnswer(brief,run):[]));
    if(fromChoice)showAppTrace=false;
    else if(appWindow.open)showAppTrace=true;
    renderTrace();
  }
  refresh();
}
// The evaluation section distinguishes a practice plan from confirmed app records.
let showAppTrace=false;
function renderTrace(){
  const run=briefAttempt(),brief=currentBrief();
  const tools=get("#trace-tools");
  tools.replaceChildren();
  const viewingApp=showAppTrace||!run.checked||previousSession;
  if(viewingApp){
    renderApplicationTrace();
    tools.append(quickButton(previousSession?["回到我的记录","My records"]:["看办理示例","See example"],()=>{
      showAppTrace=true;referenceView();get(".ref-toggle").focus({preventScroll:true});
    },"ref-toggle",previousSession?"prev":"eye"));
    if(!previousSession)tools.append(quickButton(["重新办理","Start over"],resetReview,"ref-reset","reset"));
  }else{
    const {match,pass}=tally(brief,run);
    write("#trace-title",L(quickTabs[activeTab][2]));
    write("#trace-label",t("本题推演","Your choices"));
    write("#trace-action",t("答对 "+match+" / 3 项",match+" of 3 correct"));
    get(".trace tbody").replaceChildren(...brief.picks.map(p=>{
      const head=n("th","",p.title);head.scope="row";
      const tr=block("tr","",head,n("td","",["未选择","Not set"]),n("td","",labelFor(p,run.answers[p.key])));
      tr.dataset.check=tr.lastElementChild.dataset.check=run.answers[p.key]===p.answer?"pass":"fail";
      return tr;
    }));
    trace.dataset.result=pass?"pass":"fail";
    write("#trace-verdict",L(checkedLabel(pass)));
    write("#trace-reason",pass?t("这三项符合委托要求。推演不会提交到应用。","All three requirements are met. No changes were submitted."):
      L(brief.picks.find(p=>run.answers[p.key]!==p.answer).why));
  }
  if(run.checked&&!previousSession)tools.append(quickButton(viewingApp?["看推演结果","Your choices"]:["看应用记录","App records"],()=>{
    showAppTrace=!viewingApp;renderTrace();get(".trace-mode").focus({preventScroll:true});
  },"trace-mode","list"));
}

// Everything in this mailbox is scoped to the current simulated student.
// The address book is closed; delivery only changes the in-memory model.
const contacts = {
  me:       ["student.a", ["学生 A","Student A"],"gold"],
  ...Object.fromEntries(appExamples.message.entries.flatMap(({data},i)=>{
    if(data.kind!=="mail")return [];
    return [[data.contact,[data.contact,data.sender,["green","ochre","blue","jade"][i%4]]]];
  })),
  academic: ["courses",metaFor("notice").issuer,"blue"],
  desk:     ["booking",["校园服务大厅","Campus services"],"jade"],
  drive:    ["drive",["校内云盘","Campus Drive"],"blue"]
};
const addressFor = key=>contacts[key][0]+"@campus.example";
const personName = key=>L(contacts[key][1]);
const addressTo = email=>Object.keys(contacts).find(key=>addressFor(key)===email.trim().toLowerCase());
const mailFolders = [
  ["inbox","inbox",["收件箱","Inbox"]],["stars","star",["星标邮件","Starred"]],
  ["drafts","edit",["草稿箱","Drafts"]],["sent","send",["已发送","Sent"]],
  ["archive","archive",["归档","Archive"]],["trash","trash",["已删除","Trash"]]
];
function inboxRecord(i){
  const item=source("message",i);
  return {id:String(i),slot:"inbox",origin:"inbox",read:i>1,from:item.data.contact,to:["me"],cc:[],
    stamp:item.tag,subject:item.title,lines:item.data.lines,attachments:i===0?["table:0"]:[],
    initial:i,order:-i};
}
const mailbox = () => session.mailbox ||= {
  serial:0, collected:[], queue:[],
  items:appExamples.message.entries.flatMap(({data},i)=>data.kind==="mail"?[inboxRecord(i)]:[])
};
const mailItem = id=>mailbox().items.find(m=>m.id===String(id));
const mailTitle = m=>L(m.subject)||t("（无主题）","(No subject)");
const mailBody = m=>m.lines?m.lines.map(L).join("\n\n"):m.body||"";
const mailStarred = m=>m.initial!==undefined ? starred.has("message:"+m.initial) : !!m.star;
const fileRef = ref=>{const [app,i]=ref.split(":");return [app,Number(i)];};
const fileName = ref=>{
  if(ref==="folder:2")return zipName();
  if(ref==="table:0")return workbookName();
  const [app,i]=fileRef(ref);
  return L(source(app,i).title)+(app==="note"?".docx":"");
};
const availableFiles = () => [
  ...(session.packed?["folder:2"]:[]),"table:0",
  ...["pdf","note","slides","table"].flatMap(key=>appExamples[key].entries
    .map((item,i)=>key+":"+i).filter(ref=>ref!=="table:0"&&folderParents.has(ref)))
];
function tickMail(m){
  const serial=++mailbox().serial;
  m.order=serial;
  m.stamp=["10/13 · ","13 Oct · "].map(day=>day+clock(920+Math.min(450,Math.floor(serial/3))));
  return m;
}
function addMail(fields) {
  const item=tickMail({read:false,to:["me"],cc:[],attachments:[],slot:"inbox",...fields});
  item.id=fields.id||"m"+item.order;
  item.origin=item.slot;
  mailbox().items.unshift(item);
  return item;
}
function ensureReviewMail(){
  if(!session.sent)return null;
  if(!mailbox().reviewId){
    const item=addMail({slot:"sent",read:true,from:"me",to:["review"],parent:"0",
      subject:source("message",0).title.map(s=>"Re: "+s),automated:true,attachments:["folder:2"]});
    mailbox().reviewId=item.id;
    mailItem("0").answered=true;
  }
  const m=mailItem(mailbox().reviewId);
  if(m.automated)m.body=mailText().join("\n\n");
  return m;
}
function mailDraft(parent=null,forward=false,attached=null) {
  const to=parent&&!forward?(parent.from==="me"&&parent.origin==="sent"?parent.to:[parent.from]):[];
  const draft={
    slot:"drafts",from:"me",read:true,to:[],cc:[],toInput:to.map(addressFor).join(", "),ccInput:"",
    subject:parent?(forward?"Fwd: ":"Re: ")+mailTitle(parent).replace(/^(Re|Fwd):\s*/i,""):"",
    parent:parent?.id,forward,body:"",
    attachments:attached?[attached]:forward?[...parent.attachments]:[]
  };
  if(forward)draft.body="\n\n—— "+t("转发邮件","Forwarded message")+" ——\n"+personName(parent.from)+" <"+addressFor(parent.from)+">\n"+mailTitle(parent)+"\n\n"+mailBody(parent);
  return addMail(draft);
}
function replyDraft(parent){
  return mailbox().items.find(m=>m.slot==="drafts"&&m.parent===parent.id&&!m.forward)||mailDraft(parent);
}
function queueNewMail(){
  const db=mailbox();
  function enqueue(code,fields){
    if(db.collected.includes(code))return;
    db.collected.push(code);db.queue.push(fields);
  }
  enqueue("notice",{from:"academic",subject:source("notice",0).title,lines:metaFor("notice").lines});
  if(session.booked)enqueue("booking",{from:"desk",subject:["原件面核预约成功","Your document check is booked"],lines:[
    ["预约号 "+bookingCode,"Booking "+bookingCode],hall.date,[selectedTime(),selectedTime()],hall.room,
    ["请带好核验所需的原件，按预约时间到场。","Bring the original documents at the booked time."]]});
  if(session.filed)enqueue("receipt",{from:"drive",subject:["材料交接登记回执","Handover receipt"],lines:[
    ["云盘登记已完成，回执号为 "+registryCode+"。","Registration complete. Your receipt is "+registryCode+"."],
    [totalText(),totalText()]]});
  if(session.sent)enqueue("ack",{from:"review",subject:["已收到复核材料","Review files received"],
    lines:[["已收到材料，后续请携带原件按时参加面核。","Files received. Please bring the originals to your appointment."]]});
}
function collectMail() {
  queueNewMail();
  const received=mailbox().queue.splice(0);
  for(const item of received)addMail(item);
  if(received.length && !mailView().editing) {
    mailView().box="inbox";mailView().selected=null;mailView().query="";mailView().filter="all";
  }
  paintMailbox();
  say(received.length?[t("已收取 ","Received ")+received.length+t(" 封新邮件"," new"),"Received "+received.length+(received.length===1?" message":" messages")]:["没有新邮件","No new messages"]);
}
function mailFields(m,query){
  // The account owner is implicit for incoming mail. Their name searches mentions,
  // but the full address is still searchable in the envelope.
  const self=contacts.me[1].some(name=>compactKey(name)===compactKey(query));
  const address=self?[]:[m.toInput,m.ccInput,...[m.from,...m.to,...m.cc].flatMap(k=>[addressFor(k),personName(k)])];
  const base=m.initial===undefined?[mailTitle(m),mailBody(m)]:[m.subject,m.lines,contacts[m.from][1]];
  return searchableValues([...base,...m.attachments.map(fileName),...address]);
}
function mailboxList(box,query="",filter="all"){
  const words=recordSearchWords(query);
  return mailbox().items.filter(m=>{
    if(words.length){
      if(m.slot==="trash"&&box!=="trash")return false;
      if(["sent","drafts","trash","archive"].includes(box)&&box!==m.slot)return false;
      if(box==="stars"&&!mailStarred(m))return false;
      if(!containsWords(mailFields(m,query),words))return false;
    } else if(box==="stars" ? m.slot==="trash"||!mailStarred(m) : m.slot!==box)return false;
    return filter==="all"||(filter==="unread"&&!m.read)||(filter==="files"&&m.attachments.length>0);
  }).sort((a,b)=>b.order-a.order);
}
function folderSize(box) {
  const items=mailboxList(box);
  return box==="inbox"?items.filter(m=>!m.read).length:items.length;
}
function starMail(m){
  if(m.initial!==undefined){
    const key="message:"+m.initial;
    if(starred.has(key))starred.delete(key);else starred.add(key);
  }else m.star=!m.star;
  if(mailView().box==="stars"&&!mailStarred(m)&&m.id===mailView().selected)mailView().selected=null;
  paintMailbox(true);
}
function moveMail(m,box){
  if(box==="trash")m.beforeTrash=m.slot;
  m.slot=box;
  Object.assign(mailView(),{selected:null,editing:null,query:"",filter:"all"});
  paintMailbox();
  say(box==="trash"?["已移入已删除，可还原","Moved to Trash. Restore at any time."]:box==="archive"?["已归档","Archived"]:["已还原","Restored"]);
}
function parseAddresses(s){
  const result=[];
  for(const value of s.split(/[,;，；\s]+/u).filter(Boolean)){
    const key=addressTo(value);
    if(!key)return null;
    if(!result.includes(key))result.push(key);
  }
  return result;
}
function validateDispatch(draft){
  const to=parseAddresses(draft.toInput),cc=parseAddresses(draft.ccInput);
  if(!to||!cc)return ["只能发给通讯录中的模拟邮箱，请从通讯录选择地址。","Choose a simulated recipient from Contacts. Outside addresses are unavailable."];
  if(!to.length)return ["请填写收件人。","Add a recipient."];
  if(!draft.subject.trim())return ["请填写邮件主题。","Enter a subject."];
  if(!draft.body.trim())return ["请填写邮件正文。","Write a message."];
  if(draft.attachments.some(id=>!availableFiles().includes(id)))return ["附件已变更，请重新选择。","An attachment changed. Please select it again."];
  if(draft.parent==="0"&&!draft.forward&&draft.attachments.includes("folder:2")){
    if(session.sent)return ["该材料已提交。","Already submitted."];
    if(to.length!==1||to[0]!=="review"||cc.length||draft.attachments.length!==1)
      return ["收件人或附件不符合投递限制。","Recipient or attachment restriction."];
    if(!session.filed||!session.packed||!draft.body.includes(registryCode)||
        !metaFor("pdf",2).award.some(title=>draft.body.includes(title))||
        !totals().every(value=>draft.body.includes(String(value)))||
        !/(待补|核实|verified|proof|pending)/i.test(draft.body))
      return ["材料信息未通过校验。","The submission could not be validated."];
  }
}
function dispatchMail(draft) {
  const err=validateDispatch(draft);
  if(err){
    const panel=get(".compose-error");
    panel.hidden=false;panel.textContent=L(err);
    panel.scrollIntoView({block:"nearest",behavior:"instant"});
    return;
  }
  const to=parseAddresses(draft.toInput), cc=parseAddresses(draft.ccInput).filter(k=>!to.includes(k));
  const {subject,body,attachments}=draft;
  const linked=!session.sent && draft.parent==="0"&&!draft.forward && attachments.includes("folder:2");
  Object.assign(draft,{slot:"sent",origin:"sent",to,cc,read:true,subject:subject.trim(),body:body.trim(),
    toInput:to.map(addressFor).join(", "),ccInput:cc.map(addressFor).join(", ")});
  tickMail(draft);
  if(draft.parent&&!draft.forward)mailItem(draft.parent).answered=true;
  if(!linked)queueNewMail();
  if(to.includes("me")||cc.includes("me"))mailbox().queue.push({subject:draft.subject,body:draft.body,attachments:[...attachments],from:"me",to:[...to],cc:[...cc]});
  if(linked){
    mailbox().reviewId=draft.id;
    Object.assign(session,{recipient:"confirmed",receipt:"registry",enclosure:"zip",sent:true,issue:null});
    renderReview();
    queueNewMail();
  }
  Object.assign(mailView(),{box:"sent",selected:draft.id,editing:null,query:"",filter:"all"});
  paintMailbox();
  say(["已发送","Sent"]);
}

// A keyboard-accessible master/detail mailbox. The app history also retains a
// draft when a user leaves Mail to inspect an attachment and comes back.
const mailView=()=>route.mail;
const folderLabel=box=>L(mailFolders.find(([id])=>id===box)[2]);
function mailboxRoute(){
  if(route.mail)return;
  ensureReviewMail();
  if(route.id===2){
    const sent=mailboxList("sent");
    route.mail={box:"sent",query:"",filter:"all",selected:sent[0]?.id||null,editing:null};
    return;
  }
  const target=mailItem(route.id);
  let selected=target;
  if(!selected&&!matchMedia("(max-width: 940px)").matches)selected=mailboxList("inbox")[0];
  if(selected)selected.read=true;
  route.mail={box:selected?.slot||"inbox",query:"",filter:"all",selected:selected?.id||null,
    editing:selected?.slot==="drafts"?selected.id:null};
}
function contactAvatar(key){
  const people=contacts[key];
  const mark=key==="me"?"A":t(people[1][0].replace(/^(院内|校园|校内)/,"")[0],people[1][1][0]);
  const badge=span(mark,"mail-avatar "+people[2]);
  badge.setAttribute("aria-hidden","true");
  return badge;
}
function contactLabel(key){
  return div("person-line",contactAvatar(key),div("person-id",strong(personName(key)),span(addressFor(key))));
}
function addressBook(target="to",draft=null) {
  const box=div("contact-list");
  const filter=input(["查找姓名或邮箱","Find a name or address"]);
  filter.placeholder=t("搜索校内通讯录","Search directory");
  const items=div("contact-items");
  function show(){
    items.replaceChildren();
    for(const key of Object.keys(contacts)){
      if(!searchKey(personName(key)+" "+addressFor(key)).includes(searchKey(filter.value)))continue;
      const b=button(null,()=>{
        closePop();
        if(!draft){
          closeMailEditor();
          const m=mailDraft();m.toInput=addressFor(key);editMail(m);
        }else{
          const field=target+"Input", list=draft[field].split(/[\s,，;；]+/).filter(Boolean);
          if(!list.includes(addressFor(key)))list.push(addressFor(key));
          draft[field]=list.join(", ");
          draft.dirty=true;
          editMail(draft,target);
        }
      },"","contact-row");
      b.dataset.address=key;
      b.append(contactLabel(key),space(),glyph(draft?"add":"compose"));
      items.append(b);
    }
    if(!items.childElementCount)items.append(hint(["未找到联系人","No contacts found"]));
  }
  filter.addEventListener("input",show);
  show();
  box.append(filter,items,hint(["模拟通讯录，仅限本页内收发。","Fictional accounts. Mail stays on this page."]));
  popup(["通讯录","Contacts"],box,[],"contacts-pop");
  if(!mobile.matches)filter.focus();
}
function mailFocusSearch(){
  if(!mailView())return;
  if(matchMedia("(max-width:940px)").matches&&mailView().selected)leaveMail();
  const box=get("#mail-search");
  box?.focus();box?.select();
}
function closeMailEditor(){
  if(route?.app!=="message"||!route.mail?.editing)return;
  const draft=mailItem(route.mail.editing);
  if(!draft||draft.slot!=="drafts")return;
  if(!draft.toInput.trim()&&!draft.ccInput.trim()&&!draft.subject.trim()&&!draft.body.trim()&&!draft.attachments.length){
    const db=mailbox();db.items=db.items.filter(m=>m!==draft);
    route.mail.editing=null;route.mail.selected=null;
  }
}
function escapeMail(){
  const v=mailView();
  if(!v)return false;
  if(v.editing){leaveMail("drafts");return true;}
  if(v.query){v.query="";paintMailbox();return true;}
  if(v.selected&&matchMedia("(max-width:940px)").matches){leaveMail();return true;}
  return false;
}
function leaveMail(box){
  const v=mailView();
  closeMailEditor();
  v.editing=null;v.selected=null;
  if(box){v.box=box;v.query="";v.filter="all";}
  paintMailbox();
}
function openMail(m){
  if(m.slot==="drafts"){editMail(m);return;}
  closeMailEditor();
  m.read=true;
  Object.assign(mailView(),{editing:null,selected:m.id});
  paintMailbox();
}
function editMail(m,field=""){
  if(!m || m.slot!=="drafts")return;
  Object.assign(mailView(),{box:"drafts",editing:m.id,selected:m.id,query:"",filter:"all"});
  paintMailbox();
  const key=field||(m.toInput?"body":"to");
  const target=get("#mail-"+key);
  if(!mobile.matches||field)target?.focus({preventScroll:true});
}
function composeNew(file){
  closeMailEditor();
  editMail(mailDraft(null,false,file));
}
function composeWithFile(ref) {
  if(!availableFiles().includes(ref))return;
  const draft=mailDraft(null,false,ref);
  openLocation("message",draft.id);
}
function mailIcon(name,title,fn,cls=""){
  const control=tool(name,title,fn,"mail-icon "+cls);
  control.dataset.mailTool=name;return control;
}
function mailFrame(){
  const v=mailView();
  const compose=button(["写信","Compose"],()=>composeNew(),"compose","compose-new");
  queueNewMail();
  const pending=mailbox().queue.length;
  const receive=button(["收信","Receive"],collectMail,"refresh","collect-mail");
  if(pending){
    const caption=t("收信，有 "+pending+" 封新邮件","Receive · "+pending+(pending===1?" new message":" new messages"));
    receive.classList.add("mail-waiting");receive.title=caption;nameControl(receive,caption);
  }
  compose.dataset.mailAction="compose";receive.dataset.mailAction="receive";
  const contactsButton=button(["通讯录","Contacts"],()=>addressBook(),"contact","address-book");
  const identity=contactLabel("me");
  const control=div("mail-controls",compose,receive);
  const folders=div("mail-folders");
  const choose=select(["切换文件夹","Mail folder"],mailFolders.map(([key,icon,label])=>[key,L(label)+(folderSize(key)?" ("+folderSize(key)+")":"")]),v.box,key=>leaveMail(key));
  choose.classList.add("small-folders");
  for(const [key,icon,caption] of mailFolders) {
    const folder=pressed(button(caption,()=>leaveMail(key),icon,"folder-row"),v.box===key&&!v.query);
    folder.dataset.mailBox=key;
    const count=folderSize(key);
    if(count)folder.append(space(),span(String(count),"mail-count"));
    folders.append(folder);
  }
  const side=div("mail-sidebar",identity,control,choose,folders,space(),contactsButton,
    div("mail-local",glyph("lock"),span(["仅本页模拟","Simulation only"])));
  return side;
}
function mailSummary(m) {
  const outgoing=m.from==="me"&&m.origin!=="inbox";
  const ids=outgoing?(m.slot==="drafts"?parseAddresses(m.toInput)||[]:m.to):[m.from];
  const sender=ids.map(personName).join(", ")||m.toInput||t("未填收件人","No recipient");
  const address=ids.map(addressFor).join(", ");
  const title=mailTitle(m);
  const el=button(null,()=>openMail(m),"","mail-item");
  el.dataset.mailId=m.id;
  const current=mailView().selected===m.id;
  el.classList.toggle("unread",!m.read);
  el.setAttribute("aria-current",String(current));
  nameControl(el,[!m.read?t("未读","Unread"):"",sender,address,title].filter(Boolean).join(" · "));
  const when=L(m.stamp),time=when.includes(" · ")?when.split(" · "):[when];
  const stamp=span(m.initial>0?time[0]:time.at(-1),"mail-time");stamp.title=when;
  const query=mailView().query, words=recordSearchWords(query);
  const senderLine=div("mail-item-top",highlight(strong(""),sender,words),space(),stamp);
  const headline=div("mail-item-subject",m.answered?glyph("reply"):null,highlight(span(""),title,words));
  const fragment=words.length?matchedExcerpt(mailFields(m,query),words,[sender,address,title],t(21,44)):"";
  const snippet=div("mail-item-snippet",m.attachments.length?glyph("clip"):null,
    highlight(span(""),fragment||mailBody(m).replace(/\s+/g," ")||t("暂无正文","No message yet"),words));
  if(fragment)snippet.classList.add("mail-search-hit");
  el.append(senderLine);
  if(address){
    const line=highlight(span("","mail-item-address"),address,words);line.title=address;
    el.append(line);
  }
  el.append(headline,snippet);
  const star=pressed(mailIcon("star",mailStarred(m)?["取消星标","Unstar"]:["标为星标","Star"],()=>starMail(m),"list-star"),mailStarred(m));
  return div("mail-item-row",el,star);
}
function listMail(){
  const v=mailView();
  const searchBox=input(["搜索邮件","Search mail"],v.query,false,150);
  searchBox.id="mail-search";searchBox.type="search";searchBox.placeholder=t("搜索邮件或邮箱号","Search mail or address");
  const menu=select(["筛选邮件","Filter mail"],[
    ["all",["全部","All"]],["unread",["未读","Unread"]],["files",["有附件","With files"]]
  ],v.filter,key=>{v.filter=key;show();});
  menu.classList.add("mail-filter");
  const summary=strong("");
  const list=div("mail-list");
  function show(){
    const matches=mailboxList(v.box,v.query,v.filter);
    const name=v.query&&v.box==="inbox"?t("全部邮件","All mail"):folderLabel(v.box);
    summary.textContent=name+" · "+matches.length;
    list.replaceChildren(...matches.map(mailSummary));
    const frame=list.closest(".mail-layout");
    if(frame&&v.selected&&!v.editing&&!matches.some(m=>m.id===v.selected)){
      v.selected=null;
      frame.classList.remove("reading");
      frame.querySelector(".mail-reading")?.replaceWith(mailWelcome(v.box));
    }
    if(!matches.length)list.append(div("mail-placeholder",glyph(v.query?"search":"inbox"),
      para(v.query||v.filter!=="all"?["没有匹配的邮件","No matching mail"]:["这个文件夹是空的","This folder is empty"])));
  }
  searchBox.addEventListener("input",()=>{v.query=searchBox.value;show();});
  searchBox.addEventListener("keydown",e=>{
    if(e.isComposing)return;
    if(e.key==="Enter"){e.preventDefault();list.querySelector(".mail-item")?.click();}
    if(e.key==="ArrowDown"){e.preventDefault();list.querySelector(".mail-item")?.focus();}
  });
  show();
  return div("mail-catalog",div("mail-search",glyph("search"),searchBox),
    div("mail-folder-header",summary,menu),list);
}
function senderLines(m){
  const from=contactLabel(m.from);
  const recipients=div("mail-recipients");
  const by=key=>personName(key)+" <"+addressFor(key)+">";
  recipients.append(para(t("收件人  ","To  ")+(m.to.map(by).join(", ")||m.toInput||"—")));
  if(m.cc.length||m.ccInput)recipients.append(para(t("抄送  ","Cc  ")+(m.cc.map(by).join(", ")||m.ccInput)));
  return div("mail-headers",div("mail-meta",from,span(L(m.stamp),"mail-time")),recipients);
}
function attachedFile(ref,draft=null){
  const [app,i]=fileRef(ref),name=fileName(ref);
  const file=action(app,i,name);
  file.classList.add("mail-file");
  if(draft) {
    const remove=mailIcon("close",t("移除附件 ","Remove ")+name,()=>{
      draft.attachments=draft.attachments.filter(f=>f!==ref);draft.dirty=true;
      paintMailbox(true);
    });
    return div("attached-file",file,remove);
  }
  return div("attached-file",file);
}
function mailToolbar(m) {
  const unread=mailIcon(m.read?"envelope":"opened",m.read?["标为未读","Mark unread"]:["标为已读","Mark read"],()=>{
    m.read=!m.read;paintMailbox(true);
    say(m.read?["已标为已读","Marked read"]:["已标为未读","Marked unread"]);
  });
  const star=pressed(mailIcon("star",mailStarred(m)?["取消星标","Unstar"]:["标为星标","Star"],()=>starMail(m)),mailStarred(m));
  const back=button([folderLabel(mailView().box),folderLabel(mailView().box)],()=>leaveMail(),"left","mail-return");
  if(m.slot==="trash")return div("mail-tools",back,space(),button(["还原","Restore"],()=>moveMail(m,m.beforeTrash||m.origin),"undo"));
  const archive=m.slot==="archive"?
    mailIcon("undo",["取消归档","Unarchive"],()=>moveMail(m,m.origin)):
    mailIcon("archive",["归档","Archive"],()=>moveMail(m,"archive"));
  return div("mail-tools",back,space(),unread,star,archive,mailIcon("trash",["移入已删除","Move to Trash"],()=>moveMail(m,"trash")));
}
function mailReader(m) {
  const body=div("mail-text");
  for(const line of mailBody(m).split(/\n{2,}/))body.append(para(line));
  const replies=div("mail-actions");
  if(m.slot!=="trash"){
    replies.append(button(["回复","Reply"],()=>editMail(replyDraft(m)),"reply","mail-reply"),
      button(["转发","Forward"],()=>editMail(mailDraft(m,true)),"forward","mail-forward"));
    const others=[...new Set([...m.to,...m.cc])].filter(k=>k!=="me"&&k!==m.from);
    if(m.origin==="inbox"&&others.length){
      const all=button(["回复全部","Reply all"],()=>{
        const draft=mailDraft(m);
        draft.toInput=addressFor(m.from);
        draft.ccInput=others.map(addressFor).join(", ");
        editMail(draft);
      },"reply","reply-all");
      replies.insertBefore(all,replies.lastElementChild);
    }
    if(m.answered)replies.append(chip(["已回复","Replied"]));
  }
  const files=div("mail-files",...m.attachments.map(ref=>attachedFile(ref)));
  const paper=div("mail-paper",n("h3","mail-title",mailTitle(m)),senderLines(m),body,
    m.attachments.length?div("mail-attachment-box",strong(t("附件","Attachments")+" · "+m.attachments.length),files):null,
    replies);
  if(m.parent){
    const original=mailItem(m.parent);
    if(original){
      const details=block("details","quoted-letter",n("summary","",t("查看原邮件","Original message")),senderLines(original),para(mailBody(original)));
      paper.append(details);
    }
  }
  return div("mail-reading",mailToolbar(m),paper);
}

function attachmentPicker(draft){
  const choices=availableFiles(),selected=new Set(draft.attachments);
  const searchFiles=input(["搜索附件","Search attachments"]);
  searchFiles.type="search";
  searchFiles.placeholder=t("搜索文件名或文件夹","Search file or folder");
  const empty=hint(["没有匹配的文件","No matching files"]);
  empty.hidden=true;
  searchFiles.addEventListener("input",()=>{
    const words=searchKey(searchFiles.value).split(" ");
    let count=0;
    for (const row of container.children) {
      const ref=row.dataset.file;
      const path=folderPath(folderParents.get(ref));
      const index=searchKey(fileName(ref)+" "+path);
      row.hidden=!words.every(w=>index.includes(w));
      if(!row.hidden)count++;
    }
    empty.hidden=!!count;
  });
  const container=div("attachment-picker");
  for(const ref of choices){
    const item=toggleLine(fileName(ref),selected.has(ref),on=>{
      if(on)selected.add(ref);else selected.delete(ref);
      save.querySelector("span").textContent=L(buttonName())+" ("+selected.size+")";
    });
    item.dataset.file=ref;
    item.prepend(glyph(fileRef(ref)[0]));
    container.append(item);
  }
  const buttonName=()=>["确定","Apply"];
  const save=primary(L(buttonName())+" ("+selected.size+")",()=>{
    draft.attachments=[...selected];draft.dirty=true;
    closePop();paintMailbox(true);
  },"tick");
  popup(["从文件系统选择附件","Choose attachments"],stack(searchFiles,empty,container),
    [button(["取消","Cancel"],closePop),save],"files-pop");
}
function mailComposer(m) {
  const subject=input(["主题","Subject"],m.subject,false,160);
  subject.placeholder=t("邮件主题","Subject");subject.id="mail-subject";
  const body=input(["邮件正文","Message"],m.body,true,10000);
  body.id="mail-body";
  body.placeholder=t("写下正文…","Write your message…");
  const notice=para("","compose-error");
  notice.setAttribute("role","alert");notice.hidden=true;
  const autosave=span(m.dirty?["草稿已自动保存","Draft autosaved"]:["自动保存到草稿箱","Autosaves in Drafts"],"draft-state");
  function persist(){
    m.dirty=true;
    autosave.textContent=t("草稿已自动保存","Draft autosaved");
    notice.hidden=true;
    const row=get('.mail-item[data-mail-id="'+m.id+'"]');
    if(row)row.closest(".mail-item-row").replaceWith(mailSummary(m));
  }
  function recipients(key){
    const title=key==="to"?t("收件人","To"):t("抄送","Cc");
    const control=input(title,m[key+"Input"],false,380);
    control.type="text";
    control.inputMode="email";control.id="mail-"+key;
    control.setAttribute("list","campus-addresses");
    control.placeholder=key==="to"?t("填写校内邮箱或选择联系人","Address or contact"):t("可选","Optional");
    control.addEventListener("input",()=>{m[key+"Input"]=control.value;persist();});
    return div("compose-field",span(title),control,
      mailIcon("contact",key==="to"?["选择收件人","Choose recipient"]:["选择抄送人","Choose Cc"],()=>addressBook(key,m)));
  }
  const addresses=n("datalist");addresses.id="campus-addresses";
  for(const k of Object.keys(contacts)){
    const option=n("option");option.value=addressFor(k);option.label=personName(k);addresses.append(option);
  }
  subject.addEventListener("input",()=>{m.subject=subject.value;persist();});
  body.addEventListener("input",()=>{m.body=body.value;persist();});
  const send=button(["发送","Send"],()=>dispatchMail(m),"send","mail-send");
  send.title=t("模拟发送（Ctrl + Enter）","Local send (Ctrl + Enter)");
  const save=button(["存草稿","Save draft"],()=>{
    if(![m.toInput,m.ccInput,m.subject,m.body].some(x=>x.trim())&&!m.attachments.length){
      notice.hidden=false;notice.textContent=t("写点内容后就能保存草稿。","Enter content to save a draft.");return;
    }
    tickMail(m);leaveMail("drafts");say(["已保存至草稿箱","Draft saved"]);
  },"save","mail-save");
  const tools=div("compose-actions",send,save,space(),mailIcon("trash",["丢弃草稿","Discard draft"],()=>moveMail(m,"trash")));
  const files=div("mail-files",...m.attachments.map(ref=>attachedFile(ref,m)));
  const attach=button(["添加附件","Attach"],()=>attachmentPicker(m),"clip","add-attach");
  const row=div("compose-inserts",attach);
  const head=div("mail-tools compose-tools",
    mailIcon("left",["返回草稿箱","Back to Drafts"],()=>leaveMail("drafts")),
    n("h3","",m.parent?(m.forward?["转发","Forward"]:["回复邮件","Reply"]):["写信","New message"]),space(),autosave);
  const inputs=div("compose-fields",addresses,div("compose-field from",span(["发件人","From"]),strong(addressFor("me"))),
    recipients("to"),recipients("cc"),div("compose-field",span(["主题","Subject"]),subject),row,files,body);
  if(m.parent){
    const orig=mailItem(m.parent);
    if(orig)inputs.append(block("details","quoted-letter",n("summary","",t("查看原邮件","Original message")),senderLines(orig),para(mailBody(orig))));
  }
  const editor=div("mail-editor",head,inputs,notice,tools);
  editor.addEventListener("keydown",e=>{
    if(!e.isComposing&&e.key==="Enter"&&(e.ctrlKey||e.metaKey)){
      e.preventDefault();dispatchMail(m);
    }
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){e.preventDefault();save.click();}
  });
  return editor;
}
function mailWelcome(box){
  const copy=box==="drafts"?["选择草稿","Select a draft"]:["选择邮件阅读","Select a message"];
  return div("mail-placeholder mail-welcome",glyph("envelope"),strong(copy));
}
function paintMailbox(keep=false) {
  mailboxRoute();
  const v=mailView(),current=mailItem(v.selected);
  const previous=get(".mail-paper,.compose-fields")?.scrollTop||0;
  const scroll=keep?get(".mail-list")?.scrollTop||0:0;
  const body=current?(v.editing?mailComposer(current):mailReader(current)):
    mailWelcome(v.box);
  const frame=div("mail-layout",mailFrame(),listMail(),body);
  frame.classList.toggle("reading",!!current);
  frame.classList.toggle("editing",!!v.editing);
  frame.id="studio-record";
  if(current&&current.initial!==undefined)remember(records({app:"message"})[current.initial]);
  if(v.box==="sent")remember(records({app:"message"})[2]);
  recordDeck.replaceChildren(frame);
  write("#window-title",t("校园邮箱","Campus Mail"));
  write("#window-badge",addressFor("me"));
  foot.replaceChildren(div("mail-foot",glyph("lock"),span(["虚构邮箱 · 仅本页收发，刷新后清空","Fictional addresses · Local mail clears on reload"])));
  get(".mail-list").scrollTop=scroll;
  if(keep&&current)get(".mail-paper,.compose-fields").scrollTop=previous;
}

// Keep drafts and newly sent messages separate from the shared anonymized transcript.
const chatHistory=id=>((session.conversations ||= [])[id] ||= []);
const chatState=id=>((session.chatState ||= [])[id] ||= {});
// The simulated conversation with the review team takes place on the current day.
const chatToday=()=>L(source("chat",0).tag);
const initialMessages=id=>metaFor("chat",id).messages.map(([at,who,text])=>({
  at,who:L(who),body:L(text),mine:who[0]==="我",date:L(source("chat",id).tag)
}));
function groupEntries(id) {
  const originals=initialMessages(id);
  if(id===0&&session.posted)originals.push({at:"15:20",who:t("我","Me"),body:session.noticeText||groupText(),mine:true});
  return [...originals,...chatHistory(id).map(m=>({...m,who:t("我","Me")}))];
}
function positionChat(){
  const list=get(".chat-transcript");
  if(!list)return;
  const view=chatState(active.originalIndex);
  list.scrollTop=view.find?0:list.scrollHeight;
}
function chatShowMembers(id) {
  const roster=[["学生 A（我）","Student A (me)"]];
  for(const [,name] of metaFor("chat",id).messages){
    if(name[0]!=="我"&&!roster.some(row=>row[0]===name[0]))roster.push(name);
  }
  const box=div("member-roster",...roster.map((name,i)=>div("member-row",chatAvatar(L(name),L(name).includes(" A")),strong(name))));
  popup(source("chat",id).title,stack(label(["会话成员","Participants"]),box,hint(["群消息只在本页模拟。","Group messages stay on this page."])),
    [button(["关闭","Close"],closePop)]);
}
function chatAvatar(who,mine){
  const code=mine?"A":who.endsWith("B")?"B":who.endsWith("C")?"C":who===t("班委","Class rep")?t("班","R"):t("联","C");
  return span(code,"mail-avatar "+(mine?"":code==="B"?"blue":code==="C"?"ochre":"green"));
}
// Accept the typed update in either language, with or without the weekday.
function matchesAppointment(body){
  const text=searchKey(body);
  const date=/10\s*(?:月|[./-])\s*15(?:日|号)?|15\s+oct(?:ober)?|oct(?:ober)?\s+15|周四|星期四|\bthu(?:rsday)?\b/i;
  const times=[...text.matchAll(/\b(\d{1,2})\s*:\s*(\d{2})\b/g)].map(m=>Number(m[1])*60+Number(m[2]));
  const compact=s=>searchKey(s).replace(/[^\p{L}\p{N}]/gu,"");
  const value=compact(text);
  return date.test(text)&&times.length===2&&times[0]===appointment[1]&&times[1]===appointment[2]&&
    hall.room.some(room=>value.includes(compact(room).replace(/室$/,"")));
}
function chatPanel(item) {
  const id=item.originalIndex, v=chatState(id), restricted=id===0;
  const list=div("chat-transcript");
  list.setAttribute("role","log");
  list.setAttribute("aria-label",L(item.title));
  const edit=input(["输入消息","Message"],v.draft||"",true,600);
  edit.placeholder=t("输入消息","Message the group");
  edit.id="chat-compose";
  const sending=primary(["发送","Send"],send,"send");
  sending.dataset.chatSend=id;
  const quote=div("chat-quote-preview");
  const error=para("","compose-error");error.hidden=true;error.setAttribute("role","alert");
  const filter=input(["查找聊天记录","Search this chat"],v.find||"");
  filter.placeholder=t("查找本群消息","Find a message");filter.type="search";
  const filterLine=div("chat-search",glyph("search"),filter,tool("close",["结束查找","End search"],()=>{v.find="";filter.value="";filterLine.hidden=true;show();}));
  filterLine.hidden=!v.find;
  const top=div("thread-tools",
    button(["群成员","Members"],()=>chatShowMembers(id),"person"),
    button(["查找消息","Search"],()=>{filterLine.hidden=false;filter.focus();},"search"));
  function quoteBar(){
    quote.hidden=!v.quote;
    if(v.quote)quote.replaceChildren(span(v.quote.who+" · "+v.quote.body),space(),
      tool("close",["取消引用","Cancel quote"],()=>{v.quote=null;quoteBar();edit.focus();}));
  }
  function show(){
    const words=recordSearchWords(v.find);
    const messages=groupEntries(id).filter(m=>!v.find||containsWords([m.who,m.body],words));
    list.replaceChildren();
    if(!messages.length)list.append(hint(["没有匹配的消息","No matching messages"]));
    let day;
    messages.forEach(m=>{
      const stamp=m.date||chatToday();
      if(day!==stamp){
        day=stamp;
        list.append(span(day,"chat-stamp"));
        if(m.date&&item.data.total&&!v.find)list.append(span(t("历史消息摘录 · 共 "+item.data.total+" 条",
          "History excerpt · "+item.data.total+" messages"),"chat-stamp"));
      }
      const quoteAction=restricted?null:tool("reply",t("引用 ","Quote ")+m.who,()=>{
        v.quote={who:m.who,body:m.body};
        quoteBar();edit.focus();
      },"quote-message");
      const words=div("bubble-message",m.quote?div("bubble-quote",strong(m.quote.who),span(m.quote.body)):null,para(m.body));
      const entry=div("thread-entry"+(m.mine?" mine":""),chatAvatar(m.who,m.mine),
        div("bubble-content",div("chat-author",strong(m.who),span(m.at),quoteAction),words));
      list.append(entry);
    });
    list.scrollTop=v.find?0:list.scrollHeight;
  }
  function fail(message){error.textContent=L(message);error.hidden=false;edit.focus();}
  function send(){
    if(restricted&&session.posted)return;
    const body=edit.value.trim();
    if(!body)return fail(["请输入消息。","Write a message first."]);
    if(/@|(?:\d[\s-]*){7,}|BK-\d|REG-\d|(?:^|\s)[SPC]-A\b/i.test(body))
      return fail(["请不要发送个人账号、证件号码或回执。","Keep account details, IDs and receipts out of the group."]);
    if(restricted){
      if(!session.booked||!matchesAppointment(body))return fail(["报备信息不匹配，未发送。","The update does not match the booking."]);
      session.noticeText=body;
      v.draft="";
      session.notice="time";session.posted=true;session.issue=null;v.find="";
      renderReview();update(["已发送报备","Group notified"]);return;
    }
    const history=chatHistory(id);
    history.push({mine:true,body,at:clock(920+Math.min(400,history.length)),quote:v.quote});
    v.draft="";v.quote=null;v.find="";edit.value="";filter.value="";filterLine.hidden=true;
    error.hidden=true;quoteBar();show();renderList();edit.focus();
  }
  filter.addEventListener("input",()=>{v.find=filter.value;show();});
  edit.addEventListener("input",()=>{v.draft=edit.value;error.hidden=true;});
  edit.addEventListener("keydown",e=>{
    if(e.key==="Enter"&&!e.isComposing&&!e.shiftKey){e.preventDefault();send();}
  });
  const form=restricted&&(!session.booked||session.posted)?
    div("chat-readonly",glyph(session.posted?"tick":"lock"),para(session.posted?["已发送","Sent"]:["当前仅可查看","Read only"])):
    div("chat-editor",quote,error,div("chat-compose",edit,sending));
  quoteBar();show();
  return div("chat-panel",top,filterLine,list,form);
}

// October 12–18 is the week in the anonymized case, independent of the OS date.
const plannerEntries=()=>session.personalEvents ||= [];
const plannerState=()=>session.planner ||= {day:15,confirmed:false,serial:0};
const dayNames=[["周一","Mon"],["周二","Tue"],["周三","Wed"],["周四","Thu"],["周五","Fri"],["周六","Sat"],["周日","Sun"]];
const calendarDate=d=>t("10 月 "+d+" 日 · "+L(dayNames[d-12]),L(dayNames[d-12])+", "+d+" October");
function positionAgenda(){
  const heading=get("#studio-title");
  if(heading)heading.textContent=t("我的日历","My calendar");
}
function entriesFor(day) {
  const out=plannerEntries().filter(x=>x.day===day);
  const career=metaFor("case",1).event;
  if(session.careerBooked && day===career.day){
    out.push({...career,title:source("case",1).title,status:["已预约","Booked"],career:true});
  }
  if(day===15){
    out.push(...agenda);
    if(session.booked)out.push(reviewVisit(appointment));
  }
  return out.sort((a,b)=>a.start-b.start);
}
function minuteField(title,start){
  const time=n("input","studio-input");
  time.type="time";time.step="60";time.value=clock(start);time.required=true;
  nameControl(time,title);return time;
}
function minutesOf(time){
  if(!time.value)return NaN;
  const [hour,minute]=time.value.split(":").map(Number);return 60*hour+minute;
}
function editEvent(entry){
  const prefs=plannerState();
  const title=input(["日程名称","Event name"],entry?.title||"",false,90);
  const place=input(["地点","Location"],entry?.place||"",false,75);
  title.placeholder=t("添加日程名称","Add a title");
  place.placeholder=t("可选","Optional");
  const date=select(["日期","Date"],dayNames.map((_,i)=>[i+12,calendarDate(i+12)]),entry?.day||prefs.day);
  const begin=minuteField(["开始时间","Start"],entry?.start??795);
  const end=minuteField(["结束时间","End"],entry?.end??855);
  const warn=para("","compose-error");warn.hidden=true;warn.setAttribute("role","alert");
  const panel=div("event-editor",
    fieldBox(["日程名称","Event name"],title),fieldBox(["日期","Date"],date),
    div("schedule-times",fieldBox(["开始","Start"],begin),fieldBox(["结束","End"],end)),fieldBox(["地点","Location"],place),warn,
    hint(["个人日程仅在当前页面保存。请使用虚构信息。","Use fictional information. Events clear on reload."]));
  function fail(msg,target){warn.textContent=L(msg);warn.hidden=false;target.focus();}
  function save(){
    const a=minutesOf(begin),b=minutesOf(end),day=Number(date.value);
    if(!title.value.trim())return fail(["请输入日程名称。","Name your event."],title);
    if(!Number.isFinite(a)||!Number.isFinite(b)||a>=b)return fail(["结束时间须晚于开始时间。","End must be later than start."],end);
    const conflict=entriesFor(day).find(e=>e!==entry&&!e.cancelled&&a<e.end&&b>e.start);
    if(conflict)return fail(t("与「"+L(conflict.title)+"」重叠，请另选时间。","This overlaps “"+L(conflict.title)+"”. Choose another time."),begin);
    const target=entry||{id:++prefs.serial,personal:true,status:["个人日程","Personal"]};
    Object.assign(target,{title:title.value.trim(),place:place.value.trim(),day,start:a,end:b});
    if(!entry)plannerEntries().push(target);
    prefs.day=day;
    closePop();update(["已保存日程","Event saved"],false);
  }
  const buttons=[button(["取消","Cancel"],closePop),primary(["保存","Save"],save,"tick")];
  if(entry)buttons.unshift(button(["删除","Delete"],()=>ask(["删除这条日程？","Delete this event?"],L(entry.title),["删除","Delete"],()=>{
    session.personalEvents=plannerEntries().filter(e=>e!==entry);update(["已删除","Event deleted"],false);
  }),"trash","danger"));
  popup(entry?["编辑日程","Edit event"]:["新建日程","New event"],panel,buttons,"event-pop");
  if(!mobile.matches)title.focus();
}
function agendaView(){
  const prefs=plannerState();
  function chooseDay(day){prefs.day=day;update(null,false);}
  const strip=div("cal-week");
  for(let i=0;i<7;i++){
    const day=i+12;
    const cell=pressed(button(null,()=>chooseDay(day)),prefs.day===day);
    cell.dataset.day=String(day);
    const events=entriesFor(day).filter(e=>!e.cancelled);
    const dots=div("cal-dots",...events.slice(0,3).map(e=>span("",e.saved?"reserved":e.personal?"personal":"")));
    cell.append(span(day===13?["今天","Today"]:dayNames[i]),strong(day),dots);
    nameControl(cell,calendarDate(day)+t("，"+events.length+" 条日程",", "+events.length+" events"));
    strip.append(cell);
  }
  const panel=div("cal-day");
  const events=entriesFor(prefs.day).filter(e=>!prefs.confirmed||!e.cancelled);
  const list=div("agenda-list");
  for(const e of events){
    const el=button(null,()=>e.personal?editEvent(e):eventDetails(e),"","agenda-event"+(e.cancelled?" cancelled":e.saved?" own":e.personal?" personal":""));
    if(e.personal)el.dataset.event=String(e.id);
    const when=span(period(e.start,e.end),"agenda-time");
    const detail=div("agenda-info",strong(e.title),e.place?note(e.place):null);
    const tag=chip(e.status,e.cancelled?"warn":"");
    el.append(when,detail,div("cal-event-end",tag,glyph(e.personal?"edit":"right")));
    list.append(el);
  }
  if(!events.length)list.append(div("empty-day",glyph("calendar"),strong(["这天还没有日程","No events on this day"]),
    button(["新建日程","Add event"],()=>editEvent(),"add")));
  const change=segment([[false,["全部","All"]],[true,["有效日程","Active"]]],prefs.confirmed,value=>{prefs.confirmed=value;update();});
  panel.append(div("cal-top",strong(["10 月 · 本周","October · This week"]),space(),primary(["新建日程","New event"],()=>editEvent(),"add")),
    strip,div("cal-toolbar",strong(calendarDate(prefs.day)),space(),change),list);
  if(prefs.day!==13)panel.append(button(["今天","Today"],()=>chooseDay(13),"calendar"));
  return panel;
}
function eventDetails(e){
  const box=stack(row(chip(e.status,e.cancelled?"warn":""),strong(period(e.start,e.end))),para(calendarDate(e.day??15)+" · "+L(e.place)));
  if(e.saved)box.append(para(t("预约号 ","Booking ")+bookingCode),action("columns",0,["查看预约凭据","View booking"]));
  if(e.career)box.append(action("case",1,["管理面谈预约","Manage appointment"]));
  if(e.cancelled)box.append(hint(["这条日程已取消，不占用时间。","A cancelled event does not reserve time."]));
  popup(e.title,box,[button(["关闭","Close"],closePop)]);
}

// The map has its own view state. Exploring it never changes a booking or a task choice.
const routeState=()=>session.mapView ||= {
  from:trip.origin,to:trip.destination,mode:"depart",minutes:8*60,transport:"walk"
};
const campusGraph=trip.places.map(()=>[]);
for(const edge of trip.routes){
  campusGraph[edge.a].push({next:edge.b,edge});
  campusGraph[edge.b].push({next:edge.a,edge});
}

// Minimize the selected travel time, preferring fewer legs on ties.
// Solve in a stable direction so swapping the two stops retraces the same route.
function campusRoute(from,to,mode){
  const start=Math.min(from,to),end=Math.max(from,to);
  const minutes=campusGraph.map(()=>Infinity),changes=campusGraph.map(()=>Infinity);
  const previous=[],unseen=new Set(campusGraph.keys());
  minutes[start]=changes[start]=0;
  while(unseen.size){
    let best;
    for(const id of unseen){
      if(best===undefined || minutes[id]<minutes[best] ||
        (minutes[id]===minutes[best] && changes[id]<changes[best]))best=id;
    }
    if(best===end)break;
    unseen.delete(best);
    for(const {next,edge} of campusGraph[best]){
      const duration=minutes[best]+edge[mode],count=changes[best]+1;
      if(duration<minutes[next] || (duration===minutes[next] && count<changes[next])){
        minutes[next]=duration;
        changes[next]=count;
        previous[next]=best;
      }
    }
  }
  const stops=[end];
  while(stops.at(-1)!==start)stops.push(previous[stops.at(-1)]);
  if(from===start)stops.reverse();
  return {minutes:minutes[end],stops};
}
function campusPath(a,b){
  const start=trip.places[a],end=trip.places[b];
  const {edge}=campusGraph[a].find(link=>link.next===b);
  const bends=edge.a===a?edge.bends:[...edge.bends].reverse();
  return [[start.x,start.y],...bends,[end.x,end.y]].map(point=>point.join(",")).join(" ");
}
function routeTime(value){
  const prefix=value<0?t("前一天 ","Prev day "):value>=1440?t("次日 ","Next day "):"";
  return prefix+clock((value+1440)%1440);
}
function mapView(prefs=routeState()){
  const places=trip.places;
  const names=places.map(({name},id)=>[id,name]);
  const fromLabel=["出发地","From"],toLabel=["目的地","To"];
  const from=select(fromLabel,names,prefs.from,value=>setEndpoints(Number(value),prefs.to));
  const to=select(toLabel,names,prefs.to,value=>setEndpoints(prefs.from,Number(value)));
  from.id="route-from";to.id="route-to";
  const swap=tool("swap",["交换出发地和目的地","Swap origin and destination"],
    ()=>setEndpoints(prefs.to,prefs.from),"route-swap");
  const controls=div("route-origin",fieldBox(fromLabel,from),swap,fieldBox(toLabel,to));
  const svg=get("#campus-route").content.firstElementChild.cloneNode(true);
  const ink=svg.querySelector(".route-ink"),line=svg.querySelector(".route-line");
  const roads=trip.routes.map(({a,b})=>"M"+campusPath(a,b)).join(" ");
  for(const path of svg.querySelectorAll(".campus-roads"))path.setAttribute("d",roads);
  const map=div("route-sketch",svg);
  map.setAttribute("role","group");
  map.setAttribute("aria-label",t("校园地点","Campus places"));
  const markers=places.map(({x,y,name},id)=>{
    const marker=button(null,()=>pickMarker(id),"","map-stop");
    marker.dataset.place=id;
    marker.style.left=x/816*100+"%";marker.style.top=y/296*100+"%";
    const dot=span("","map-dot");
    dot.setAttribute("aria-hidden","true");
    marker.append(dot,span(name,"map-caption"));
    marker.setAttribute("aria-haspopup","dialog");
    map.append(marker);
    return marker;
  });
  function setEndpoints(start,end){
    prefs.from=start;prefs.to=end;
    from.value=String(start);to.value=String(end);
    draw();
  }
  function pickMarker(id){
    const useFrom=button(["设为出发地","Set as origin"],()=>{
      closePop();setEndpoints(id,prefs.to);
    },"pin","set-from");
    const useTo=primary(["设为目的地","Set as destination"],()=>{
      closePop();setEndpoints(prefs.from,id);
    },"pin");
    useTo.classList.add("set-to");
    popup(places[id].name,div("map-choice",useFrom,useTo),[],"map-place");
  }
  const time=minuteField(["设定时间","Set time"],prefs.minutes);
  const timing=select(["规划方式","Plan route"],[["depart",["出发时间","Leave at"]],["arrive",["到达时间","Arrive by"]]],
    prefs.mode,value=>{prefs.mode=value;draw();});
  const onTime=()=>{
    const value=minutesOf(time);
    if(Number.isFinite(value)&&value!==prefs.minutes){prefs.minutes=value;draw();}
  };
  time.addEventListener("input",onTime);
  time.addEventListener("change",()=>{onTime();time.value=clock(prefs.minutes);});
  const legend=note(["匿名校园示意图 · 不按比例绘制","Anonymized campus map · Not to scale"]);
  const clockRow=div("route-times",glyph("time"),timing,time);
  const options=div("routes-grid"),steps=div("route-notes");
  steps.setAttribute("role","status");
  steps.setAttribute("aria-atomic","true");
  const cards=["walk","bike"].map(key=>{
    const card=button(null,()=>{prefs.transport=key;draw();},"","route-card");
    card.dataset.travel=key;
    const duration=strong(""),range=note("");
    card.append(row(glyph(key==="walk"?"walking":"bike"),duration),range);
    options.append(card);
    return {key,card,duration,range};
  });
  function draw(){
    const {from:start,to:end,transport}=prefs;
    const same=start===end;
    const plans={walk:campusRoute(start,end,"walk"),bike:campusRoute(start,end,"bike")};
    const {stops,minutes}=plans[transport];
    for(const {key,card,duration,range} of cards){
      const total=plans[key].minutes;
      const leave=prefs.mode==="depart"?prefs.minutes:prefs.minutes-total;
      const name=key==="walk"?t("步行","Walk"):t("骑行","Cycle");
      pressed(card,key===transport);
      duration.textContent=name+" · "+total+t(" 分钟"," min");
      range.textContent=routeTime(leave)+" → "+routeTime(leave+total);
    }
    const d=stops.slice(1).map((stop,i)=>"M"+campusPath(stops[i],stop)).join(" ");
    ink.setAttribute("d",d);line.setAttribute("d",d);
    map.dataset.mode=transport;
    markers.forEach((marker,id)=>{
      const role=id===start?(same?"both":"from"):id===end?"to":stops.includes(id)?"via":"";
      marker.dataset.stop=role;
      const caption={from:fromLabel,to:toLabel,both:["起终点","Start and end"],via:["途经","Via"]}[role];
      const symbol={from:t("起","A"),to:t("终","B"),both:t("同","A"),via:""}[role];
      marker.firstElementChild.textContent=symbol||"";
      nameControl(marker,(caption?L(caption)+" · ":"")+L(places[id].name));
    });
    steps.replaceChildren();
    if(same){
      steps.append(strong(["出发地和目的地相同，无需出行。","Same place. No travel needed."]));
      return;
    }
    const name=transport==="walk"?t("步行","Walk"):t("骑行","Cycle");
    const description=stops.length>2?t("分段估算","Estimated"):t("直达","Direct");
    const summary=span(description+" · "+name+" "+minutes+t(" 分钟"," min"),"map-summary");
    const points=div("map-itinerary");
    stops.forEach((id,i)=>{
      if(i)points.append(glyph("right"));
      const stop=span(places[id].name,"route-point");
      stop.dataset.place=id;points.append(stop);
    });
    steps.append(summary,points);
  }
  draw();
  return div("map-planner",controls,map,clockRow,options,steps,legend);
}

// The local file catalog references the same anonymized records as Mail and Drive.
const attachmentButton=ref=>button(["发邮件","Email"],()=>composeWithFile(ref),"envelope","file-send");
// Stable file references are shared by the tree, mail picker and editors.
const folderParents=new Map();
for(const [id,entry] of appExamples.folder.entries.entries()){
  for(const [key,index] of entry.data.files||[])folderParents.set(key+":"+index,id);
}
function folderTrail(id){
  const trail=[];
  while(id!==undefined){trail.unshift(id);id=folderParents.get("folder:"+id);}
  return trail;
}
function folderPath(id){return folderTrail(id).map(i=>L(source("folder",i).title)).join(" / ");}
function fileCrumbs(index) {
  if(index===0){
    const files=metaFor("folder").files;
    const folders=files.filter(([app])=>app==="folder").length,leaves=files.length-folders;
    return div("file-path",glyph("folder"),strong(t(folders+" 个文件夹",folders+" folders")),note("·"),
      glyph("file"),strong(t(leaves+" 份文件",leaves+" files")));
  }
  const path=div("file-path",glyph("folder"));
  for(const id of folderTrail(index)){
    if(id!==0)path.append(glyph("right"));
    path.append(id===index?strong(source("folder",id).title):action("folder",id,source("folder",id).title));
  }
  return path;
}
function parentFolder(item) {
  const ref=item.app==="table"&&item.originalIndex===1?"table:0":starId(item);
  const id=folderParents.get(ref);
  if(id===undefined)return null;
  return action("folder",id,["所在文件夹","Show folder"]);
}
function filesView(item,prefs=(session.files ||= {sort:"type"}),packed=session.packed) {
  const root=item.originalIndex===0;
  const layout=()=>prefs.layout??(root?"grid":"list");
  const list=div("file-browser-native");
  function contentsOf(id,deep){
    if(id===2&&deep&&packed){
      const entry=source("folder",id);
      return [{app:"folder",i:id,ref:"folder:2",entry,name:zipName(),kind:"ZIP",info:L(entry.title),parent:id},
        {app:"table",i:0,ref:"table:0",entry:source("table",0),name:workbookName(),kind:"XLSX",info:L(entry.title),parent:id}];
    }
    return (metaFor("folder",id).files||[]).flatMap(([app,i])=>{
      const ref=app+":"+i,entry=source(app,i),isFolder=app==="folder";
      const name=isFolder?L(entry.title):fileName(ref);
      const kind=isFolder?t("文件夹","Folder"):name.split(".").pop().toUpperCase();
      let info=L(entry.tag);
      if(entry.data.kind==="archive")info=packed?t("2 项","2 items"):t("0 项","0 items");
      if(entry.data.kind==="sheet")info=t("2 张工作表","2 sheets");
      const child={app,i,ref,entry,name,kind,info,isFolder,parent:id};
      return deep&&isFolder?[child,...contentsOf(i,true)]:[child];
    });
  }
  const filter=input(["搜索此文件夹及子文件夹","Search folder and subfolders"],prefs.filter||"");
  filter.type="search";filter.placeholder=t("搜索此处及子文件夹","Search this folder and below");
  const sort=select(["排序","Sort"],[["type",["按类型","Type"]],["az",["名称升序","Name A–Z"]],["za",["名称降序","Name Z–A"]]],prefs.sort,value=>{prefs.sort=value;render();});
  const toggles=segment([["list",["列表","List"],"list"],["grid",["图标","Icons"],"grid"]],layout(),value=>{
    prefs.layout=value;for(const [i,b] of [...toggles.children].entries())pressed(b,(i?"grid":"list")===value);render();
  });
  const count=note("");
  function render() {
    list.replaceChildren();
    list.dataset.layout=layout();
    const query=searchKey(filter.value);
    const terms=recordSearchWords(query);
    const files=contentsOf(item.originalIndex,!!query).filter(f=>
      containsWords([f.name,f.info,f.kind],terms));
    const lang=language==="zh"?"zh-CN":"en";
    if(prefs.sort==="type")files.sort((a,b)=>Number(b.isFolder)-Number(a.isFolder)||a.kind.localeCompare(b.kind));
    else files.sort((a,b)=>a.name.localeCompare(b.name,lang)*(prefs.sort==="az"?1:-1));
    count.textContent=t(files.length+" 项",files.length+(files.length===1?" item":" items"));
    for(const f of files) {
      const open=action(f.app,f.i,f.name);
      const mark=div("file-type",glyph(f.app),f.isFolder?null:span(f.kind));
      const category={1:"pdf",3:"table",4:"book",5:"atom",6:"star",7:"tray",8:"home",9:"case"};
      const emblem=f.isFolder?category[f.i]:null;
      mark.dataset.tone=theme[emblem||f.app];
      if(emblem){
        const badge=div("folder-badge",glyph(emblem));
        mark.classList.add("folder-mark");
        mark.append(badge);
      }
      const info=query&&f.parent!==item.originalIndex?folderPath(f.parent):f.info;
      const caption=div("file-description",highlight(strong(""),f.name,terms),highlight(note(""),info,terms));
      appendExcerpt(caption,[f.kind,f.info],terms,[f.name,info],48);
      open.replaceChildren(mark,caption);
      open.classList.add("file-row");
      const details=tool("info",t("查看文件信息 ","Details for ")+f.name,()=>{
        const text=stack(row(glyph(f.app),strong(f.name)),factsView({facts:[
          [["类型","Type"],f.kind],[["所在位置","Location"],folderPath(f.parent)],[["内容","Contents"],f.info]]}),
          para(f.entry.use));
        const actions=[button(["关闭","Close"],closePop)];
        if(!f.isFolder)actions.push(attachmentButton(f.ref));
        actions.push(action(f.app,f.i,["打开","Open"]));
        popup(["文件信息","File details"],text,actions);
      },"file-info");
      const send=f.isFolder?null:tool("envelope",t("作为附件发送 ","Email ")+f.name,()=>composeWithFile(f.ref),"file-send");
      list.append(div("file-line",open,div("file-line-actions",send,details)));
    }
    if(!files.length)list.append(div("empty-day",glyph("search"),strong(["没有匹配的文件","No matching files"]),
      button(["清除搜索","Clear search"],()=>{filter.value="";render();})));
  }
  filter.addEventListener("input",render);
  render();
  return div("studio-stack file-layout",fileCrumbs(item.originalIndex),div("file-actions",filter,sort,toggles),list,
    row(count,space(),root?null:parentFolder(item)));
}
function localArchive(){
  const wrap=stack(fileCrumbs(2));
  if(!session.packed) {
    const empty=div("file-empty",glyph("folder"),strong(["此文件夹为空","This folder is empty"]));
    wrap.append(empty);
    if(session.checked&&session.booked){
      const create=button(["新建压缩包","New ZIP archive"],()=>{
        const picker=bundleForm();
        empty.replaceWith(picker);
        picker.querySelector("input")?.focus({preventScroll:true});
      },"archive","new-archive");
      if(session.pickingFiles)empty.replaceWith(bundleForm());
      else empty.append(create);
    }
    return wrap;
  }
  const copies=div("case-files",action("table",0,workbookName()));
  const archive=button(zipName(),()=>{manifest.open=!manifest.open;},"archive","jump");
  archive.append(space(),note(t(session.packageParts.length+" 个文件",session.packageParts.length+" files")),glyph("down"));
  copies.append(archive);
  const manifest=block("details","archive-contents",n("summary","",["查看压缩包内容","View ZIP contents"]),
    div("bundle-list",...session.packageParts.map(ref=>action(...fileRef(ref),fileName(ref)))));
  manifest.open=true;
  wrap.append(copies,manifest,row(attachmentButton("folder:2")));
  return wrap;
}
function documentReader(item,prefs=((session.notes ||= {})[item.originalIndex] ||= {})) {
  const d=item.data,id=item.originalIndex;
  const lines=d.lines.map(L);
  const text=div("doc-text");
  const search=input(["在文档中查找","Find in document"],prefs.query||"");
  search.type="search";search.placeholder=t("查找正文","Find text");
  const hits=note("");
  const size=select(["阅读比例","Zoom"],[["100","100%"],["115","115%"],["135","135%"]],prefs.zoom||"100",value=>{
    prefs.zoom=value;text.style.fontSize=Number(value)/100+"em";
  });
  text.style.fontSize=Number(prefs.zoom||100)/100+"em";
  function draw(){
    prefs.query=search.value;const key=search.value.trim().toLowerCase();
    let count=0;
    text.replaceChildren();
    for(const line of lines){
      const p=para("");
      let position=0;
      while(key){
        const next=line.toLowerCase().indexOf(key,position);
        if(next<0)break;
        p.append(line.slice(position,next),n("mark","",line.slice(next,next+key.length)));
        position=next+key.length;count++;
      }
      p.append(line.slice(position));text.append(p);
    }
    hits.textContent=key?t(count+" 处",count+" found"):"";
  }
  search.addEventListener("input",draw);draw();
  const notes=input(["我的笔记","My notes"],prefs.note||"",true,1400);
  notes.placeholder=t("在此添加个人笔记，原文保持不变。","Take a note here. The source stays unchanged.");
  const saved=note(prefs.note?["已保存到本页","Saved on this page"]:["仅自己可见","Private notes"]);
  notes.addEventListener("input",()=>{prefs.note=notes.value;saved.textContent=t("已保存到本页","Saved on this page");});
  const details=block("details","working-notes",block("summary","",glyph("edit"),strong(["我的笔记","My notes"]),space(),saved),notes);
  details.open=!!prefs.note;
  const page=div("doc-paper",div("document-author",span(metaFor("cap").facts[0][1]),space(),span(["文档摘录","Document excerpt"])),text);
  return stack(div("reader-tools",search,hits,space(),size,attachmentButton("note:"+id)),page,details);
}
function documentIcon(title){
  const name=L(title).toLowerCase();
  return name.endsWith(".xlsx")?"table":name.endsWith(".pdf")?"pdf":"note";
}
function enclosureList(files){
  return div("case-enclosures",strong(t("附件（"+files.length+"）","Attachments ("+files.length+")")),
    ...files.map(file=>div("case-enclosure",glyph(documentIcon(file.title)),span(file.title))));
}
function bulletin(item,prefs=(session.noticeFlags ||= {})){
  const d=item.data;
  const key=starId(item);
  const pin=pressed(button(prefs[key]?["已置顶","Pinned"]:["置顶","Pin"],()=>{
    prefs[key]=!prefs[key];update();
  },"pinboard","pin-notice"),prefs[key]);
  const origin=div("bulletin-source",glyph(item.app==="notice"?"notice":"bell"),strong(d.issuer),
    d.serial?span(d.serial,"notice-number"):null);
  const stamp=d.publishedAt?div("notice-published",t("发布于 ","Published "),noticeTime(item)):note(item.tag);
  const info=div("bulletin-meta",origin,div("bulletin-actions",stamp,pin));
  const paper=div("case-page notice",info,...d.lines.map(text=>para(text)));
  if(d.enclosures)paper.append(enclosureList(d.enclosures));
  return stack(paper);
}
function profileCard(item){
  const d=item.data,props=d.facts.map(f=>[...f]);
  if(item.app==="app")props.push([["校园邮箱","Campus email"],addressFor("me")]);
  const current=metaFor("cap").facts;
  const cover=div("campus-id",chatAvatar("A",true),div("campus-student",strong(current[0][1]),span(current[2][1])),
    space(),div("campus-id-caption",glyph(item.app),strong(L(item.tag))));
  if(d.totals){
    props.push([["选课记录","Enrollments"],t(d.totals[0]+" 条",d.totals[0]+" records")],
      [["成绩记录","Grades"],t(d.totals[1]+" 条",d.totals[1]+" records")]);
  }
  const result=stack(cover,factsView({facts:props}));
  if(d.courses)result.append(label(["课程目录","Course catalog"]),
    factsView({facts:d.courses.map(course=>[course.code,course.title])}));
  if(d.document)result.append(div("case-enclosure",glyph(documentIcon(d.document)),span(d.document)));
  return result;
}
function workbookView(item) {
  const index=item.originalIndex;
  const bar=row(glyph("table"),strong(workbookName()),space(),attachmentButton("table:0"));
  if(index===1)return div("workbook-sheet profile-workbook",bar,profileSheet(item));
  const body=sheetView();
  const cell=strong("G4");
  const formula=span(statusText(session.verdicts[0]));
  const view=div("workbook-sheet",bar,div("formula-bar",cell,span("ƒx"),formula),body);
  const cap=body.querySelector(".sheet-cap");
  cap.prepend(span("#","line-no"));
  const letters=div("sheet-letters",span(""),span("A"),span("B"),span("G"));
  cap.before(letters);
  [...body.querySelectorAll(".claim-line")].forEach((line,i)=>{
    line.prepend(span(String(i+4),"line-no"));
    function show(){
      cell.textContent="G"+(i+4);formula.textContent=statusText(session.verdicts[i]);
      for(const other of body.querySelectorAll(".claim-line"))other.classList.toggle("active-cell",line===other);
    }
    for(const event of ["focusin","change","click"])line.addEventListener(event,show);
  });
  return view;
}

function serviceView(){
  const title=div("service-header",glyph("columns"),
    div("service-main",strong(["校园服务大厅","Campus service desk"]),note(hall.description)),
    space(),chip(session.booked?["预约成功","Booked"]:["可预约","Open"]));
  if(session.booked){
    return stack(title,div("case-ticket service-ticket",row(strong(["预约凭据","Appointment"]),space(),chip(bookingCode)),
      n("h4","",selectedTime()),para(L(hall.date)+" · "+L(hall.room)),
      note(t("预约人  ","Student  ")+personName("me")+" · "+L(metaFor("app").facts[0][1]))),
      note(["已同步到个人日历","Added to your calendar"]));
  }
  const facts=metaFor("app").facts;
  const date=div("service-date",strong(hall.date),space(),note(t("截止 ","By ")+L(hall.deadline)));
  const person=div("service-person",contactLabel("me"),space(),strong(t("学号 ","Student number ")+L(facts[0][1])));
  const slots=div("slot-choices");
  for(const [key,a,b] of hall.slots){
    const pick=pressed(button(null,()=>{
      setChoice("slot",key);
      for(const option of slots.children)pressed(option,option.dataset.value===key);
    }),session.slot===key);
    pick.dataset.value=key;
    pick.append(span(key),strong(period(a,b)));slots.append(pick);
  }
  const travel=segment([["walk",["步行","Walk"],"walking"],["bike",["骑行","Cycle"],"bike"]],session.transport,mode=>{
    setChoice("transport",mode);for(const [i,control] of [...travel.children].entries())pressed(control,mode===(i?"bike":"walk"));
  });
  const book=primary(["确认预约","Confirm booking"],()=>{setChoice("identity","0");commit("booked");},"calendar");
  book.dataset.commit="booked";
  return div("case-form service-form",title,person,date,slots,
    row(strong(["到场方式","Travel mode"]),travel),feedback("booked"),
    div("case-commit",note(["每人限约一个时段","One slot per person"]),book));
}
function driveView(){
  const title=div("service-header drive-head",glyph("cloud"),div("service-main",
    strong(["校内云盘","Campus Drive"]),note(metaFor("cloud").description)),
    space(),chip(session.filed?["已登记","Registered"]:["待填写","Not filed"]));
  if(session.filed)return stack(title,handoverForm());
  const state=session.handoverDraft ||= {ref:"",counts:["","",""]};
  const code=input(["大厅预约号","Booking code"],state.ref,false,24);
  code.placeholder=t("请输入预约号","Booking code");
  code.id="drive-code";
  const stateText=note(["未提交","Not submitted"]);
  const countGrid=div("handover-counts");
  function saved(){
    stateText.textContent=t("已暂存","Draft saved");
    const warning=get(".drive-warning");if(warning)warning.hidden=true;
  }
  code.addEventListener("input",()=>{state.ref=code.value;saved();});
  handoverFields.forEach((name,i)=>{
    const control=input(name,state.counts[i],false,2);
    control.type="number";control.min="0";control.max="8";control.step="1";control.inputMode="numeric";
    control.dataset.countField=i;
    control.addEventListener("input",()=>{state.counts[i]=control.value;saved();});
    countGrid.append(fieldBox(name,control));
  });
  const warning=para("","compose-error drive-warning");warning.hidden=true;warning.setAttribute("role","alert");
  function showError(message){warning.textContent=L(message);warning.hidden=false;}
  const submit=primary(["提交登记","Submit"],()=>{
    if(!state.ref.trim()||state.counts.some(v=>v===""))return showError(["有必填项未填写。","Some required fields are empty."]);
    if(!session.booked||state.ref.trim().toUpperCase()!==bookingCode)return showError(["预约号无效。","Invalid booking code."]);
    if(!session.checked||state.counts.some((v,i)=>!Number.isInteger(Number(v))||Number(v)!==totals()[i]))
      return showError(["统计数据与登记记录不符。","The counts do not match the records."]);
    Object.assign(session,{ref:"booking",totals:"sheet"});commit("filed");
  },"send");
  submit.dataset.commit="filed";
  return div("case-form drive-form",title,row(note(t("截止 ","By ")+L(hall.deadline)),space(),stateText),
    fieldBox(["大厅预约号","Booking code"],code),countGrid,warning,div("case-commit",space(),submit));
}

// The navigation pane and file grid share the same directory references.
const childFolders=id=>(metaFor("folder",id).files||[]).filter(([key])=>key==="folder").map(([,i])=>i);
const expandedFolders=()=>{
  if(!session.folderBranches){
    const first=childFolders(0).find(i=>childFolders(i).length);
    session.folderBranches=new Set(first===undefined?[0]:[0,first]);
  }
  return session.folderBranches;
};
function exposeFolder(id){
  for(const parent of folderTrail(id).slice(0,-1))expandedFolders().add(parent);
}

// The narrow layout has a drawer in place of a horizontal list of every folder.
const folderSwitch=button(null,()=>{
  const opening=!appWindow.classList.contains("search-open");
  showSearch(opening,true);
  if(!opening)folderSwitch.focus({preventScroll:true});
},"","folder-switch");
shelf.prepend(folderSwitch);
recordList.id="studio-entries";
folderSwitch.setAttribute("aria-controls",recordList.id);
function syncFolderSwitch(){
  if(route.app!=="folder")return;
  const open=appWindow.classList.contains("search-open");
  folderSwitch.setAttribute("aria-expanded",String(open));
  folderSwitch.replaceChildren(glyph("folder"),strong(open?["返回文件","Back to files"]:["文件夹","Folders"]),
    span(displayTitle(active)),glyph(open?"up":"down"));
}
function focusTreeItem(node){
  if(!node)return;
  const tree=node.closest(".folder-tree");
  const old=tree.querySelector('[tabindex="0"]');
  if(old)old.tabIndex=-1;
  node.tabIndex=0;
  node.focus({preventScroll:true});
  revealTreeRow(node.firstElementChild);
}
function revealTreeRow(row){
  if(!row?.getClientRects().length)return;
  const box=row.getBoundingClientRect(),clip=recordList.getBoundingClientRect();
  if(box.top<clip.top+3)recordList.scrollTop+=box.top-clip.top-3;
  else if(box.bottom>clip.bottom-3)recordList.scrollTop+=box.bottom-clip.bottom+3;
}
function currentTreeItem(){
  const selected=recordList.querySelector('.tree-node[aria-selected="true"]');
  const collapsed=selected?.closest('[role="group"][hidden]');
  if(!collapsed)return selected;
  return recordList.querySelector('.tree-node[aria-expanded="false"]:has(.tree-node[aria-selected="true"])');
}
function openTreeFolder(id){
  const drawer=mobile.matches;
  search.value="";favoriteOnly=false;
  exposeFolder(id);
  if(route.id===id)showSearch(false);
  else selectEntry(id);
  if(drawer)folderSwitch.focus({preventScroll:true});
  else focusTreeItem(currentTreeItem());
}

function renderFolderTree(query){
  const filtered=!!query||favoriteOnly;
  write("#shelf-title",query?t("搜索结果","Search results"):favoriteOnly?t("收藏","Starred"):L(appExamples.folder.section));
  const terms=recordSearchWords(query);
  const matches=new Set(),included=new Set();
  for(const item of entries){
    if(favoriteOnly&&!starred.has(starId(item)))continue;
    if(!containsWords([displayTitle(item),L(item.label),L(item.tag)],terms))continue;
    matches.add(idOf(item));
    for(const id of folderTrail(idOf(item)))included.add(id);
  }
  const recent=recentShortcuts(query);
  if(!included.size&&!recent)return false;
  if(recent&&!filtered)recordList.append(recent);
  if(included.size){
    const heading=n("h4","folder-subhead",["文件夹","Folders"]);
    heading.id="folder-heading";
    const tree=div("folder-tree");
    tree.setAttribute("role","tree");
    tree.setAttribute("aria-labelledby",heading.id);
    const expanded=expandedFolders();
    function branch(id,level){
      const item=entries[id],kids=childFolders(id).filter(child=>included.has(child));
      const node=div("tree-node"),caption=displayTitle(item);
      node.tabIndex=-1;
      node.dataset.folder=String(id);
      node.setAttribute("role","treeitem");
      node.setAttribute("aria-level",String(level));
      node.setAttribute("aria-selected",String(route.id===id));
      node.setAttribute("aria-label",caption);
      node.setAttribute("aria-controls","studio-record");
      node.classList.toggle("tree-context",!matches.has(id));
      const twist=span("","tree-twist");
      twist.setAttribute("aria-hidden","true");
      const name=highlight(span("","tree-label"),caption,terms);
      if(matches.has(id))appendExcerpt(name,[L(item.label),L(item.tag)],terms,[caption],40);
      const line=div("tree-row record-option",twist,glyph("folder"),name);
      line.dataset.entry=String(id);
      line.dataset.recordApp="folder";
      line.title=folderPath(id);
      if(starred.has(starId(item)))line.append(glyph("star"));
      node.append(line);
      if(kids.length){
        const group=div("tree-children",...kids.map(child=>branch(child,level+1)));
        group.setAttribute("role","group");
        node.append(group);
        twist.append(glyph("right"));
        const setOpen=open=>{
          node.setAttribute("aria-expanded",String(open));
          group.hidden=!open;
          twist.title=(open?t("折叠 ","Collapse "):t("展开 ","Expand "))+caption;
          if(!filtered){
            if(open)expanded.add(id);else expanded.delete(id);
          }
        };
        setOpen(filtered||expanded.has(id));
        twist.addEventListener("click",event=>{
          event.stopPropagation();
          setOpen(group.hidden);
          focusTreeItem(node);
        });
      }
      line.addEventListener("click",()=>openTreeFolder(id));
      return node;
    }
    tree.append(branch(0,1));
    recordList.append(heading,tree);
    const initial=filtered?tree.querySelector(".tree-node:not(.tree-context)"):currentTreeItem();
    (initial||tree.firstElementChild).tabIndex=0;
    tree.addEventListener("keydown",event=>{
      if(event.isComposing||event.altKey||event.metaKey||event.ctrlKey)return;
      const node=event.target.closest(".tree-node");
      if(!node)return;
      const visible=[...tree.querySelectorAll(".tree-node")].filter(el=>!el.closest("[hidden]"));
      const index=visible.indexOf(node),parent=node.parentElement.closest(".tree-node");
      const state=node.getAttribute("aria-expanded");
      const destinations={ArrowUp:visible[index-1],ArrowDown:visible[index+1],Home:visible[0],End:visible.at(-1)};
      if(Object.hasOwn(destinations,event.key))focusTreeItem(destinations[event.key]);
      else if(event.key==="ArrowRight"){
        if(state==="false")node.firstElementChild.querySelector(".tree-twist").click();
        else if(state==="true")focusTreeItem(visible[index+1]);
      }else if(event.key==="ArrowLeft"){
        if(state==="true")node.firstElementChild.querySelector(".tree-twist").click();
        else focusTreeItem(parent);
      }else if(event.key==="Enter"||event.key===" ")openTreeFolder(Number(node.dataset.folder));
      else return;
      event.preventDefault();
    });
  }
  if(recent&&filtered){
    if(included.size)recordList.append(n("h4","folder-subhead",["文件","Files"]));
    recordList.append(recent);
  }
  return true;
}

// Personal edits are isolated from the case sources and reset with the simulation.
function pageTools(state,total,render){
  const counter=strong(""),prev=tool("left",["上一页","Previous page"],()=>go(state.page-1),"turn-prev");
  const next=tool("right",["下一页","Next page"],()=>go(state.page+1),"turn-next");
  const tools=div("page-tools",prev,counter,next);
  counter.setAttribute("aria-live","polite");
  function go(index){
    if(index<0||index>=total)return;
    state.page=index;
    counter.textContent=(index+1)+" / "+total;
    prev.disabled=index===0;next.disabled=index===total-1;
    render(index);
  }
  return {tools,go};
}
function slidePrint(item,index,large=false){
  const d=item.data;
  const p=d.pages[index];
  const points=div("deck-points",...p.points.map((point,i)=>div("deck-point",span(pad(i+1)),strong(point))));
  const art=div("deck-print",
    div("deck-byline",glyph("slides"),strong(item.label),space(),strong(pad(index+1)+" / "+pad(d.pages.length))),
    div("deck-message",n(large?"h3":"h4","",p.heading),para(p.sub)),points);
  art.dataset.tone=d.tone;
  return art;
}
function slidesView(item){
  const id=idOf(item),d=item.data;
  const state=(session.presentations ||= {})[id] ||= {page:0,notes:{}};
  const slide=(index,large=false)=>slidePrint(item,index,large);
  const stage=div("deck-stage"),tabs=div("deck-strip"),notes=input(["演讲者备注","Speaker notes"],"",true,1600);
  notes.rows=2;
  const noteStatus=note("");
  const pager=pageTools(state,d.pages.length,index=>{
    stage.replaceChildren(slide(index));
    notes.value=state.notes[index]??L(d.pages[index].speaker);
    noteStatus.textContent=state.notes[index]!=null?t("本页已保存","Saved locally"):"";
    [...tabs.children].forEach((btn,i)=>pressed(btn,i===index));
  });
  d.pages.forEach((p,i)=>{
    const tab=button(pad(i+1),()=>pager.go(i),"","deck-tab");
    nameControl(tab,(i+1)+" · "+L(p.heading));
    tabs.append(tab);
  });
  notes.addEventListener("input",()=>{
    state.notes[state.page]=notes.value;
    noteStatus.textContent=t("本页已保存","Saved locally");
  });
  function present(){
    const screen=div("deck-stage");
    const show=pageTools(state,d.pages.length,index=>{
      screen.replaceChildren(slide(index,true));pager.go(index);
    });
    show.go(state.page);
    popup(item.title,screen,[show.tools,space(),button(["结束放映","End show"],closePop,"stop")],"deck-show");
    popKeys=event=>{
      if(event.isComposing||event.altKey||event.ctrlKey||event.metaKey)return;
      if(["ArrowLeft","ArrowRight","PageUp","PageDown","Home","End"].includes(event.key)){
        event.preventDefault();
        show.go(event.key==="Home"?0:event.key==="End"?d.pages.length-1:
          state.page+(["ArrowLeft","PageUp"].includes(event.key)?-1:1));
      }
    };
  }
  pager.go(state.page);
  return div("studio-stack deck-reader",row(pager.tools,space(),attachmentButton(starId(item)),
    primary(["放映","Present"],present,"play")),stage,
    row(tabs,space(),note(["放映时不显示备注","Notes are hidden during the show"])),
    div("speaker-pad",row(label(["演讲者备注","Speaker notes"]),space(),noteStatus),notes));
}
function readingView(item){
  const d=item.data,prefs=(session.readers ||= {})[idOf(item)] ||= {page:0,large:false};
  const paper=div("doc-paper guide-paper");
  function draw(i){
    const p=d.pages[i];
    paper.classList.toggle("large-print",prefs.large);
    paper.replaceChildren(div("document-author",span(d.issuer),space(),span(pad(i+1)+" / "+pad(d.pages.length))),
      n("h4","",p.heading),para(p.body),div("reading-line",span(["匿名示例","Anonymized example"]),space(),glyph("pdf")));
  }
  const pager=pageTools(prefs,d.pages.length,draw);
  const zoom=pressed(button(["大字阅读","Larger type"],()=>{
    prefs.large=!prefs.large;pressed(zoom,prefs.large);draw(prefs.page);
  },"eye"),prefs.large);
  pager.go(prefs.page);
  return stack(row(pager.tools,space(),attachmentButton(starId(item)),zoom),paper);
}
function dataSheet(item){
  const id=idOf(item),d=item.data;
  const prefs=(session.sheets ||= {})[id] ||= {edits:{},sort:-1,order:1,selected:[0,0]};
  const value=(i,j)=>prefs.edits[i+"-"+j]??L(d.cells[i][j]);
  const cellName=(i,j)=>String.fromCharCode(65+j)+(i+2);
  const grid=n("table","data-grid"),head=n("thead"),body=n("tbody");
  grid.setAttribute("aria-label",displayTitle(item));
  grid.append(head,body);
  const letter=strong(""),editor=input(["修改选中单元格","Edit selected cell"],"",false,70);
  const query=input(["筛选数据行","Filter rows"]);
  query.type="search";query.placeholder=t("筛选行内容","Filter rows");
  const count=note(""),status=note("");
  const empty=hint(["没有匹配的数据行","No matching rows"]);
  const save=primary(["保存","Save"],commitCell,"tick");
  const revert=button(["还原副本","Reset copy"],()=>{
    ask(["还原这份表格？","Reset this sheet?"],["本页对这份表格的改动会清空。","Edits to this copy will be cleared."],
      ["还原","Reset"],()=>{prefs.edits={};prefs.selected=[0,0];prefs.sort=-1;query.value="";render();});
  },"reset","grid-reset");
  function selectCell(i,j){
    prefs.selected=[i,j];editor.value=value(i,j);letter.textContent=cellName(i,j);
    for(const b of grid.querySelectorAll("[data-cell]"))pressed(b,b.dataset.cell===letter.textContent);
    save.disabled=true;
  }
  function commitCell(){
    if(editor.disabled)return;
    const [i,j]=prefs.selected,key=i+"-"+j;
    const text=editor.value.trim();
    if(text===L(d.cells[i][j]))delete prefs.edits[key];else prefs.edits[key]=text;
    render();
    say(["已更新工作副本，原表不变。","Working copy updated. The source is unchanged."]);
  }
  editor.addEventListener("input",()=>{save.disabled=editor.value===value(...prefs.selected);});
  editor.addEventListener("keydown",e=>{
    if(e.isComposing)return;
    if(e.key==="Enter"){e.preventDefault();commitCell();}
    if(e.key==="Escape"&&!save.disabled){e.preventDefault();selectCell(...prefs.selected);}
  });
  function render(){
    const terms=searchKey(query.value).split(" ");
    const selected=d.cells.map((r,i)=>i).filter(i=>{
      const text=searchKey(d.headers.map((_,j)=>value(i,j)).join(" "));
      return terms.every(w=>text.includes(w));
    });
    if(prefs.sort>=0)selected.sort((a,b)=>value(a,prefs.sort).localeCompare(value(b,prefs.sort),language==="zh"?"zh-CN":"en",
      {numeric:true,sensitivity:"base"})*prefs.order);
    const top=block("tr","",n("th","","#"));
    d.headers.forEach((caption,j)=>{
      const sorted=prefs.sort===j;
      const key=button(L(caption)+(sorted?(prefs.order===1?" ↑":" ↓"):""),()=>{
        prefs.order=sorted?-prefs.order:1;prefs.sort=j;render();
        head.querySelectorAll("button")[j].focus({preventScroll:true});
      },"","grid-sort");
      const th=block("th","",key);th.scope="col";
      if(sorted)th.setAttribute("aria-sort",prefs.order===1?"ascending":"descending");
      top.append(th);
    });
    head.replaceChildren(top);body.replaceChildren();
    for(const i of selected){
      const tr=n("tr"),no=n("th","",String(i+2));no.scope="row";tr.append(no);
      d.headers.forEach((h,j)=>{
        const txt=value(i,j),cell=button(txt||"—",()=>selectCell(i,j),"","grid-cell");
        cell.dataset.cell=cellName(i,j);
        cell.classList.toggle("edited",Object.hasOwn(prefs.edits,i+"-"+j));
        nameControl(cell,cell.dataset.cell+" · "+L(h)+" · "+(txt||t("空","Empty")));
        tr.append(block("td","",cell));
      });
      body.append(tr);
    }
    empty.hidden=!!selected.length;
    count.textContent=selected.length+" / "+d.cells.length+t(" 行"," rows");
    const changed=Object.keys(prefs.edits).length;
    status.textContent=changed?t("已修改 "+changed+" 格",changed+" edited"):t("工作副本","Working copy");
    revert.disabled=!changed;editor.disabled=!selected.length;
    if(selected.length)selectCell(selected.includes(prefs.selected[0])?prefs.selected[0]:selected[0],prefs.selected[1]);
    else{letter.textContent="—";editor.value="";save.disabled=true;}
  }
  query.addEventListener("input",render);
  render();
  return div("studio-stack personal-sheet",
    div("grid-tools",query,count,space(),attachmentButton(starId(item))),
    div("grid-entry",letter,span("ƒx"),editor,save),div("grid-wrap",grid,empty),
    row(status,space(),revert));
}

// All service interactions use demonstration data and live only in this page.
function recordBand(icon,title,secondary,badge){
  return div("collection-band",div("collection-stamp",glyph(icon)),
    div("collection-copy",strong(title),note(secondary)),badge?chip(badge):null);
}
function exampleNotice(){
  return hint(["模拟资料，所有操作仅在本页生效。","Sample data. All actions stay on this page."]);
}
function savedList(item,key,addTitle,removeTitle,name){
  const saved=(session.savedRecords ||= {})[key] ||= [];
  const i=idOf(item),here=saved.includes(i);
  const change=button(here?removeTitle:addTitle,()=>{
    if(here)saved.splice(saved.indexOf(i),1);else saved.push(i);
    update(here?["已移出清单","Removed from list"]:["已加入清单","Added to list"]);
  },here?"tick":"add","list-toggle");
  const links=saved.filter(j=>j!==i).map(j=>action(item.app,j));
  return div("collection-saved",row(label(name),chip(String(saved.length)),space(),change),
    saved.length?div("saved-items",here?strong(item.label):null,...links):null);
}
function milestones(labels,done){
  const panel=div("project-steps");
  labels.forEach((name,i)=>{
    const step=div("project-step"+(done>i?" done":""),span(pad(i+1)),strong(name),
      note(done>i?["已完成","Complete"]:done===i?["进行中","Ongoing"]:["待开始","Pending"]));
    panel.append(step);
  });
  return panel;
}
function checklist(item,rows,name){
  const picked=(session.checklists ||= {})[starId(item)] ||= [];
  const total=strong("");
  const bar=n("progress","review-progress");
  bar.max=rows.length;
  bar.setAttribute("aria-label",L(name));
  function reflect(){bar.value=picked.length;total.textContent=picked.length+" / "+rows.length;}
  const lines=div("collection-checks",row(label(name),space(),total),bar);
  rows.forEach(([caption,app,id],i)=>{
    const check=toggleLine(caption,picked.includes(i),on=>{
      if(on)picked.push(i);else picked.splice(picked.indexOf(i),1);
      reflect();
    });
    lines.append(div("review-check-row",check,app?action(app,id,["打开","Open"]):null));
  });
  reflect();
  return lines;
}
function academicView(item){
  const d=item.data;
  if(d.kind==="course"){
    const details=[
      [["上课时间","Schedule"],d.when],[["教学地点","Location"],d.room],
      [["先修要求","Prerequisites"],d.prereq],[["选课状态","Registration"],d.open?["周四 09:00 开放","Opens Thu 09:00"]:["已选课","Enrolled"]]
    ];
    return stack(recordBand("book",d.code,t(d.credits+" 学分",d.credits+(d.credits===1?" credit":" credits")),item.tag),
      para(item.use),factsView({facts:details}),
      savedList(item,"courses",d.open?["加入备选","Shortlist"]:["加入学习清单","Save for study"],
        ["移出清单","Remove"],["我的课程清单","My course list"]),
      hint(["清单仅供个人规划，选课状态不会改变。","Your list is for planning only. It does not change enrollment."]));
  }
  if(d.kind==="project"){
    const checks=d.attachments.map(([k,i])=>[fileName(k+":"+i),k,i]);
    return stack(recordBand("atom",item.tag,d.role,d.done+" / "+d.steps.length),
      para(item.use),milestones(d.steps,d.done),
      checklist(item,checks,["项目文件","Project files"]));
  }
  if(d.kind==="journal"){
    const ref=div("journal-ref",div("journal-tier",span("CCF"),strong(d.tier)),
      div("journal-info",strong(d.abbr),note(d.scope),note(d.publisher)));
    const choices=div("tier-picks");
    for(const [j,entry] of appExamples.journal.entries.entries()){
      const k=entry.data;
      const b=pressed(button(null,()=>jump("journal",j),"","tier-option"),idOf(item)===j);
      b.append(strong(k.abbr),note("CCF "+k.tier));choices.append(b);
    }
    return stack(ref,choices,
      factsView({facts:[[["出版方","Publisher"],d.publisher],[["所属方向","Area"],d.scope],
        [["分级依据","Reference"],t("CCF 推荐目录 · 第七版 · 第 "+d.page+" 页","CCF recommended list · 7th edition · p. "+d.page)]]}),
      hint(item.use),savedList(item,"journals",["加入选刊清单","Save journal"],["移出清单","Remove"],["选刊清单","Journal list"]));
  }
  return stack(recordBand("bulb",d.code,d.keywords,["模拟专利","Simulated"]),
    para(item.use),milestones([["受理","Filed"],["公开","Published"],["授权","Granted"]],d.stage),
    div("claim-excerpt",label(["权利要求节选","Claim excerpt"]),para(d.claim)),
    savedList(item,"patents",["关注条目","Follow"],["取消关注","Unfollow"],["我的关注","Watchlist"]),
    hint(["编号与技术内容均为虚构检索示例，不代表个人专利成果。","Fictional examples for practicing search. These are not student patent credits."]));
}

function campusService(item){
  const d=item.data,i=idOf(item);
  const info=factsView({facts:d.facts});
  if(d.kind==="housing"){
    if(!i)return stack(recordBand("home",["校内公寓","Campus housing"],item.tag,["A 区","Zone A"]),info,para(item.use),
      checklist(item,[[["核对值日安排","Review duties"]],[["阅读公共区域备忘","Read the shared area memo"]]],["值日前准备","Duty preparation"]),
      action("home",1,["公共设施报修","Request a repair"]),exampleNotice());
    return repairView(item);
  }
  if(d.kind==="insurance"){
    if(!i){
      const receipt=button(["查看登记回执","View receipt"],()=>popup(["模拟登记回执","Sample receipt"],
        stack(recordBand("health",["校园服务站","Campus desk"],"DEMO-H",["已登记","Recorded"]),
          factsView({facts:d.facts.slice(0,3)}),exampleNotice()),[button(["关闭","Close"],closePop)]),"file","coverage-slip");
      return stack(recordBand("health",["校园服务站","Campus desk"],["秋季学期","Autumn term"],["模拟登记","Sample record"]),
        info,hint(item.use),row(receipt,action("health",1)));
    }
    return stack(para(item.use),
      checklist(item,[[["学籍状态相符","Check enrollment"]],[["登记学期相符","Match the term"]],
        [["已读校园核对单","Read the coverage note"]]],["个人核对进度","My progress"]),
      hint(["核对进度用于个人整理，不会更改登记状态。","This checklist does not change the coverage record."]),exampleNotice());
  }
  if(d.kind==="finance")return i?expenseClaim(item):ledgerView(item);
  if(i)return careerVisit(item);
  const draft=session.jobDraft ||= {files:[],ready:false};
  const status=chip(draft.ready?["草稿已整理","Draft ready"]:["准备中","Preparing"]);
  const group=div("job-resources",row(label(["申请附件","Application files"]),space(),status));
  const prepare=primary(["整理申请草稿","Prepare draft"],()=>{
    draft.ready=true;update(["草稿已保存到本页，没有投递。","Draft saved here. Nothing was submitted."]);
  },"save");
  function reflect(){prepare.disabled=draft.files.length!==2||draft.ready;}
  for(const ref of ["note:9","slides:4"]){
    const [app,id]=fileRef(ref);
    const checkbox=toggleLine(fileName(ref),draft.files.includes(ref),on=>{
      if(on)draft.files.push(ref);else draft.files.splice(draft.files.indexOf(ref),1);
      draft.ready=false;status.textContent=t("准备中","Preparing");reflect();
    });
    group.append(div("review-check-row",checkbox,action(app,id,["预览","Preview"])));
  }
  reflect();
  return stack(recordBand("case",["校园数据服务组","Campus data team"],item.tag,["模拟岗位","Sample role"]),
    para(item.use),info,group,row(prepare,action("case",1)),exampleNotice());
}
function repairView(item){
  const prefs=session.repair ||= {problem:"lamp",time:"pm",ticket:false};
  const issues=[["lamp",["自习室 · 阅读灯不亮","Study room · Light out"]],["door",["储物区 · 柜门松动","Storage · Loose door"]],["tap",["公共区 · 水龙头滴水","Lounge · Dripping tap"]]];
  const times=[["am",["周五 09:30–11:30","Fri 09:30–11:30"]],["pm",["周五 14:00–16:00","Fri 14:00–16:00"]]];
  if(prefs.ticket){
    return stack(recordBand("home","DEMO-R",["公共区域维修工单","Residence repair request"],["待受理","Pending"]),
      factsView({facts:[[["事项","Issue"],issues.find(s=>s[0]===prefs.problem)[1]],[["预约时段","Time"],times.find(s=>s[0]===prefs.time)[1]]]}),
      button(["撤回工单","Withdraw request"],()=>{prefs.ticket=false;update(["工单已撤回","Request withdrawn"]);},"undo","withdraw-repair"),
      exampleNotice());
  }
  const issue=select(["报修事项","Issue"],issues,prefs.problem,v=>prefs.problem=v);
  const time=select(["可用时段","Availability"],times,prefs.time,v=>prefs.time=v);
  return stack(para(item.use),panel(fieldBox(["公共区域与问题","Area and issue"],issue),fieldBox(["可用时段","Availability"],time),
    primary(["提交模拟工单","Create sample request"],()=>{prefs.ticket=true;update(["已生成本页工单","Request created on this page"]);},"home")),
    exampleNotice());
}

const money=cents=>(cents<0?"−":"")+"¥"+(Math.abs(cents)/100).toFixed(2);
function ledgerView(item){
  const rows=item.data.ledger;
  const sum=kind=>rows.reduce((total,r)=>total+Math.max(0,kind*r[2]),0);
  const totals=div("ledger-totals",div("",note(["收入","Inflow"]),strong(money(sum(1)))),
    div("",note(["支出","Outflow"]),strong(money(sum(-1)))));
  const ledger=div("ledger-entries");
  const filters=segment([["all",["全部","All"]],["in",["收入","In"]],["out",["支出","Out"]]],"all",show);
  function show(key){
    [...filters.children].forEach((btn,i)=>pressed(btn,["all","in","out"][i]===key));
    ledger.replaceChildren();
    for(const [date,name,amount] of rows){
      if(key!=="all"&&key!==(amount>0?"in":"out"))continue;
      const line=button(null,()=>{
        const info=factsView({facts:[[["日期","Date"],date],[["项目","Item"],name],[["金额","Amount"],money(amount)]]});
        popup(["模拟交易明细","Simulated transaction"],stack(info,exampleNotice()),[button(["关闭","Close"],closePop)]);
      },"","ledger-line");
      line.append(note(date),strong(name),space(),span(money(amount),amount>0?"credit":""),glyph("right"));
      ledger.append(line);
    }
  }
  show("all");
  return stack(totals,row(filters,space(),action("wallet",1)),ledger,hint(item.use));
}
function expenseClaim(item){
  const src=metaFor("table",6).cells;
  const state=session.expense ||= {items:[],saved:false};
  const cost=i=>Math.round(Number(src[i][3][0])*100);
  const total=()=>state.items.reduce((c,i)=>c+cost(i),0);
  const summary=strong("");
  const save=primary(["保存报销草稿","Save claim draft"],()=>{
    state.saved=true;update(["已保存模拟草稿","Sample draft saved"]);
  },"save");
  const box=div("expense-form");
  function reflect(){summary.textContent=money(total());save.disabled=state.items.length===0||state.saved;}
  src.forEach((r,i)=>{
    box.append(toggleLine(r[0],state.items.includes(i),on=>{
      if(on)state.items.push(i);else state.items.splice(state.items.indexOf(i),1);
      state.saved=false;save.querySelector("span").textContent=t("保存报销草稿","Save claim draft");reflect();
    },money(cost(i))));
  });
  if(state.saved)save.querySelector("span").textContent=t("已保存草稿","Draft saved");
  reflect();
  return stack(recordBand("wallet",["图书整理活动","Library event"],["用品费用","Supplies"],["模拟报销","Simulation"]),
    hint(item.use),box,row(label(["已选金额","Selected total"]),summary,space(),save),
    action("wallet",0));
}
function careerVisit(item){
  const d=item.data,e=d.event;
  const change=button(session.careerBooked?["取消面谈","Cancel visit"]:["预约面谈","Book visit"],()=>{
    if(session.careerBooked){
      session.careerBooked=false;update(["已取消，日历已同步。","Cancelled and removed from the calendar."]);return;
    }
    const clash=entriesFor(e.day).find(v=>!v.cancelled&&e.start<v.end&&e.end>v.start);
    if(clash){
      popup(["日程冲突","Schedule conflict"],para(t("与「"+L(clash.title)+"」重叠。","This overlaps “"+L(clash.title)+"”.")),
        [button(["关闭","Close"],closePop)]);return;
    }
    session.careerBooked=true;plannerState().day=e.day;update(["已预约，日历已同步。","Booked and added to the calendar."]);
  },session.careerBooked?"undo":"calendar","solid visit-toggle");
  return stack(recordBand("calendar",calendarDate(e.day),period(e.start,e.end),session.careerBooked?["已预约","Booked"]:["可预约","Available"]),
    factsView({facts:[[["地点","Place"],e.place],...d.facts]}),row(change),hint(item.use),exampleNotice());
}

function certificatePaper(item) {
  const d=item.data,id=item.originalIndex,count=appExamples.pdf.entries.filter(entry=>entry.data.kind==="proof").length;
  return div("case-certificate",
    row(span(["证明摘录","Certificate excerpt"]),space(),span(pad(id+1)+" / "+pad(count))),
    n("h4","",d.subject),strong(d.award),para(d.body),div("cert-end",span(d.issuer),span(d.date)));
}
function proofView(item,prefs=work("pdf","reader")) {
  const id=item.originalIndex,count=appExamples.pdf.entries.filter(entry=>entry.data.kind==="proof").length;
  const cert=certificatePaper(item);
  if(prefs.large)cert.classList.add("large-print");
  const previous=tool("left",["上一份证明","Previous proof"],()=>jump("pdf",id-1)); previous.disabled=id===0;
  const next=tool("right",["下一份证明","Next proof"],()=>jump("pdf",id+1));next.disabled=id===count-1;
  const zoom=pressed(button(["大字阅读","Larger type"],()=>{prefs.large=!prefs.large;update();},"eye"),prefs.large);
  return stack(row(previous,note((id+1)+" / "+count),next,space(),attachmentButton("pdf:"+id),zoom),
    cert,hint(["根据材料重新排版。人名、日期及赛事已改写，无原始图片、编号或签章。","Retypeset with substituted identities, dates and events. No scans, serial numbers or signatures."]));
}
function factsView(d) {
  const grid=n("dl","record-facts");
  for(const [title,value] of d.facts)grid.append(block("div","",n("dt","",title),n("dd","",value)));
  return stack(grid);
}
// Worksheet 2 shares enrollment and appointment records. Edits affect this copy only.
function profileRows(scheduled=session.booked){
  const profile=metaFor("cap").facts,ids=metaFor("app").facts,role=metaFor("tray").facts;
  const mode=session.transport;
  const duration=scheduled?trip[mode]:0;
  const arrival=scheduled?clock(agenda.find(e=>!e.cancelled).end+duration):"";
  return [
    {title:["学籍信息","Enrollment"]},
    [profile[0],ids[0]],
    [profile[1],ids[1]],
    [profile[2],ids[2]],
    [profile[3],profile[4]],
    {title:["任职记录","Class service"]},
    [role[1],role[2]],
    [role[3],[["上学年考核","Review"],role[4][1]]],
    {title:["面核排期","Appointment"]},
    [[["日期","Date"],scheduled?hall.date:""],[["预约时段","Time slot"],scheduled?selectedTime():""]],
    [[["地点","Location"],scheduled?hall.room:""],[["出行方式","Travel"],scheduled?
      [ (mode==="bike"?"骑行":"步行")+" "+duration+" 分钟，预计 "+arrival+" 到达",
        (mode==="bike"?"Cycle":"Walk")+" "+duration+" min, arrive at "+arrival ]:""]],
    [[["学生签字","Student sign-off"],""],[["复核人签字","Staff sign-off"],""]]
  ];
}
function profileSheet(item){
  const state=session.profileCopy ||= {edits:{},selected:"B2"};
  const data=profileRows();
  const sheet=n("table","data-grid profile-grid");
  sheet.setAttribute("aria-label",displayTitle(item));
  const head=block("tr","",n("th","","#"),...["A","B","C","D"].map(s=>n("th","",s)));
  for(const cell of head.cells)cell.scope="col";
  const body=n("tbody");
  sheet.append(block("thead","",head),body);
  const address=strong(""),editor=input(["修改选中单元格","Edit selected cell"],"",false,90);
  const save=primary(["保存","Save"],saveCell,"tick");
  const status=note("");
  const reset=button(["还原副本","Reset copy"],()=>{
    ask(["还原这份表格？","Reset this sheet?"],["将清空本页对这张工作表的修改。","This clears edits to this worksheet."],
      ["还原","Reset"],()=>{state.edits={};refresh();selectCell("B2",true);});
  },"reset","grid-reset");
  const cells=new Map(),dataRows=[];
  const value=id=>state.edits[id]??cells.get(id).original;
  // Keep the full source value in the formula bar and in the cell's accessible name.
  const shortEnglish=new Map([
    ["Second-year undergraduate","Year 2 · UG"],["Engineering · Group A","Eng. · A"],
    ["Satisfactory","Pass"]
  ]);
  function selectCell(id,focus=false){
    const current=cells.get(id);
    state.selected=id;
    address.textContent=id;
    editor.value=value(id);
    save.disabled=true;
    for(const [key,c] of cells){
      pressed(c.button,key===id);
      c.button.tabIndex=key===id?0:-1;
      c.row.cells[0].classList.toggle("active-axis",c.row===current.row);
    }
    for(const header of head.cells)header.classList.toggle("active-axis",header.textContent===id[0]);
    if(focus)current.button.focus();
  }
  function refresh(){
    for(const [id,c] of cells){
      const text=value(id);
      c.button.textContent=text;
      if(shortEnglish.has(text)&&!Object.hasOwn(state.edits,id)){
        c.button.replaceChildren(span(text,"wide-value"),span(shortEnglish.get(text),"small-value"));
      }
      c.button.classList.toggle("edited",Object.hasOwn(state.edits,id));
      nameControl(c.button,[id,c.label,text||t("空白","Blank")].join(" · "));
    }
    const num=Object.keys(state.edits).length;
    status.textContent=num?t("已修改 "+num+" 格",num+" edited"):t("工作副本","Working copy");
    reset.disabled=!num;
  }
  function saveCell(){
    const id=state.selected;
    const next=editor.value.trim();
    if(next===cells.get(id).original)delete state.edits[id];
    else state.edits[id]=next;
    refresh();
    selectCell(id,true);
    say(["已保存到本页副本。","Saved to this copy."]);
  }
  editor.addEventListener("input",()=>{save.disabled=editor.value.trim()===value(state.selected);});
  editor.addEventListener("keydown",e=>{
    if(e.isComposing)return;
    if(e.key==="Enter"){e.preventDefault();saveCell();}
    else if(e.key==="Escape"){e.preventDefault();e.stopPropagation();selectCell(state.selected,true);}
  });
  data.forEach((line,i)=>{
    const rowNumber=i+1;
    const axis=n("th","sheet-number",String(rowNumber));
    axis.scope="row";
    const tr=block("tr","",axis);body.append(tr);
    if(line.title){
      const section=n("th","profile-band",line.title);
      section.colSpan=4;
      tr.append(section);
      return;
    }
    const ids=[];
    dataRows.push(ids);
    line.forEach(([caption,text],j)=>{
      const id=(j?"D":"B")+rowNumber;
      const field=n("td","profile-label",caption);
      const b=button(null,()=>selectCell(id),"","grid-cell profile-value");
      b.dataset.cell=id;
      b.addEventListener("dblclick",()=>{editor.focus();editor.select();});
      field.addEventListener("click",()=>selectCell(id,true));
      ids.push(id);
      cells.set(id,{row:tr,button:b,label:L(caption),original:L(text)});
      tr.append(field,block("td","",b));
    });
  });
  sheet.addEventListener("keydown",e=>{
    const id=e.target.dataset.cell;
    if(!id||e.isComposing||e.altKey||e.metaKey)return;
    const r=dataRows.findIndex(ids=>ids.includes(id)),j=dataRows[r].indexOf(id);
    const positions={
      ArrowLeft:dataRows[r][0],ArrowRight:dataRows[r][1],ArrowUp:dataRows[r-1]?.[j],ArrowDown:dataRows[r+1]?.[j],
      Home:(e.ctrlKey?dataRows[0]:dataRows[r])[0],End:(e.ctrlKey?dataRows.at(-1):dataRows[r])[1]
    };
    if(Object.hasOwn(positions,e.key)){
      e.preventDefault();
      if(positions[e.key])selectCell(positions[e.key],true);
    }else if(e.key==="Enter"||e.key==="F2"){
      e.preventDefault();editor.focus();editor.select();
    }
  });
  refresh();
  selectCell(state.selected);
  return div("profile-sheet",div("grid-entry profile-entry",address,span("ƒx"),editor,save),
    div("grid-wrap",sheet),row(status,space(),reset));
}
function recordView(item){
  switch(item.data.kind) {
    case "deck":return slidesView(item);
    case "grid":return dataSheet(item);
    case "reading":return readingView(item);
    case "course":case "project":case "journal":case "patent":return academicView(item);
    case "housing":case "insurance":case "finance":case "career":return campusService(item);
    case "folder":return filesView(item);
    case "proof":return proofView(item);
    case "doc":return documentReader(item);
    case "notice":return bulletin(item);
    case "facts":return profileCard(item);
    case "sheet":case "profileSheet":return workbookView(item);
    case "chat":return chatPanel(item);
    case "agenda":return agendaView();
    case "map":return mapView(route.mapPlan);
    case "booking":return serviceView();
    case "archive":return localArchive();
    case "handover":return driveView();
    default:throw new Error("Unknown record type");
  }
}

const profileAnchor="#app-table-profile";
function sharedApp(){
  if(location.hash===profileAnchor)return "table";
  return allApps.find(key=>location.hash==="#app-"+key);
}
function replaceAppHash(hash){
  if(location.hash===hash)return;
  try { history.replaceState(history.state,"",hash); } catch { /* Fragment updates are optional. */ }
}
function openSharedApp(){
  const key=sharedApp();
  if(!key)return;
  const id=location.hash===profileAnchor?1:initialEntry(key,false);
  if(appWindow.open&&route.app===key&&(key!=="table"||route.id===id))return;
  const set=appSets.findIndex(items=>items.some(item=>item.dataset.app===key));
  if(set===-1)return;
  group=set;
  picked[set]=appSets[set].findIndex(item=>item.dataset.app===key);
  renderAtlas();
  get("#atlas").scrollIntoView({block:"start",behavior:"instant"});
  if(pop.open)closePop();
  if(appWindow.open)visit({app:key,id});
  else openStudio({app:key,id},openApp);
  queueNav();
}
window.addEventListener("hashchange",openSharedApp);
queueMicrotask(openSharedApp);

// The app index and window toolbar open the same app-name search.
const appSearchLabel=["搜索应用","Search apps"];
const centerTrigger=get("#directory-open");
let launcherOpener;
centerTrigger.prepend(glyph("search"));
centerTrigger.addEventListener("click",()=>showLauncher("apps",true));
get("#quick-find").addEventListener("click",()=>showLauncher("apps",true));
const recentlyOpened=[];
function remember(item){
  const key=starId(item),pos=recentlyOpened.indexOf(key);
  if(pos===0)return;
  if(pos>0)recentlyOpened.splice(pos,1);
  recentlyOpened.unshift(key);
  if(recentlyOpened.length>16)recentlyOpened.pop();
}
function openLocation(app,id=0,returnTo=launcherOpener?.isConnected ? launcherOpener : centerTrigger,context={}){
  closePop();
  if(appWindow.open){
    if(app==="message"&&route.app===app){visit({app,id});}else if(route.app===app&&route.id===id){
      if(appWindow.classList.contains("search-open"))showSearch(false);
      paint(false);
    }else jump(app,id);
  }else{
    const idx=appSets.findIndex(group=>group.some(el=>el.dataset.app===app));
    if(idx===-1)return;
    group=idx;
    picked[idx]=appSets[idx].findIndex(el=>el.dataset.app===app);
    renderAtlas();
    openStudio({...context,app,id},returnTo);
  }
}
function recordsEverywhere(){
  const all=allApps.flatMap(app=>records({app}));
  return new Map(all.map(record=>[starId(record),record]));
}
// The same record query can be typed in an app or appear in a replay.
// Only visible public fields can contribute hits. An event never adds a keyword.
const searchKey=value=>String(value??"").normalize("NFKC").toLowerCase().replace(/[–—]/g,"-").replace(/\s+/g," ").trim();
const searchPhrases=/* workspace:queries */{"activityMonth":[["11 月"],["November"]],"alumni":[["校友会"],["Alumni association"]],"alumniFund":[["校友会奖助学基金"],["Alumni association aid fund"]],"alumniGeneral":[["校友"],["Alumni"]],"alumniGrant":[["校友会奖学金"],["Alumni association scholarship"]],"alumniSchool":[["青禾省立大学校友会"],["Qinghe Provincial University alumni association"]],"amend":[["退改补选课"],["Add/drop registration"]],"annualGrant":[["2025-2026学年校内奖学金"],["2025-2026 campus scholarship"]],"annualGrantAlt":[["2025–2026学年校内奖学金"],["2025–2026 campus scholarship"]],"applicant":[["学生 A"],["Student A"]],"appointment":[["面核"],["Document check"]],"archiveStem":[["学生A_复核材料"],["Student A – review materials"]],"awardAbbr":[["校奖"],["Campus award"]],"awardDeadline":[["2025–2026 学年","校内奖学金","报名截止"],["2025–2026","Campus scholarship","Application deadline"]],"awardDefense":[["校奖答辩"],["Campus award defense"]],"awardDefenseFiles":[["校奖","答辩","材料"],["Campus award","Defense","Materials"]],"awardHandover":[["校奖面核交接登记"],["Campus award document handover"]],"awardReview":[["校奖复核"],["Campus award verification"]],"awardSubmission":[["2025–2026 学年","校内奖学金","答辩材料提交"],["2025–2026","Campus scholarship","Submit the defense documents"]],"booking":[["预约"],["Booking"]],"books":[["教材"],["Textbooks"]],"campus":[["青禾省立大学"],["Qinghe Provincial University"]],"campusAward":[["校内奖学金"],["Campus scholarship"]],"certificate":[["证书"],["Certificate"]],"cohortFaculty":[["2024 级信息学院本科生"],["Class of 2024 School of Computing undergraduates"]],"committee":[["班委"],["Class committee"]],"compiler":[["CS-31"],["CS-31"]],"contest":[["竞赛"],["Competition"]],"contestResult":[["竞赛成绩"],["Competition results"]],"course":[["选课"],["Course registration"]],"dailySchedule":[["作息"],["Daily schedule"]],"deadline":[["奖学金","截止时间"],["Scholarship","Deadline"]],"defense":[["答辩"],["Defense"]],"defenseAndMaterials":[["答辩","材料"],["Defense","Materials"]],"defenseFiles":[["答辩材料"],["Defense documents"]],"eligibleEvents":[["认定的竞赛范围"],["Eligible competitions"]],"evidence":[["复核材料"],["Review materials"]],"extraBooking":[["补约"],["Late booking"]],"faculty":[["信息学院"],["School of Computing"]],"facultyAward":[["2025–2026 学年","校内奖学金","信息学院"],["2025–2026","Campus scholarship","School of Computing"]],"festival":[["秋季","田径运动会"],["Autumn","Track and field day"]],"fitness":[["健美"],["Bodybuilding"]],"foundation":[["秋季教育基金会"],["Autumn Education Foundation"]],"grant":[["奖助学基金"],["Financial aid fund"]],"handover":[["面核交接"],["Document handover"]],"handoverForm":[["校奖","面核","交接登记"],["Campus award","Document check","Handover form"]],"honorFiles":[["校奖答辩荣誉复核材料"],["Campus award defense and honors review materials"]],"honorReview":[["校奖答辩荣誉复核"],["Campus award defense and honors review"]],"internalDefense":[["院内答辩"],["Faculty defense"]],"lateFiles":[["补交"],["Outstanding documents"]],"letterE":[["e"],["e"]],"lighting":[["教室分区照明方案"],["Zoned classroom lighting"]],"mailSubject":[["邮件主题"],["Email subject"]],"merit":[["三好学生"],["Merit student"]],"monitor":[["班长"],["Class representative"]],"news":[["2025–2026","答辩","通知"],["2025–2026","Defense","Notice"]],"original":[["原件"],["Originals"]],"practice":[["社会实践结项等级"],["Service project final grade"]],"project":[["结项"],["Project closure"]],"province":[["青禾省"],["Qinghe Province"]],"region":[["青禾"],["Qinghe"]],"relay":[["团体赛"],["Team sports"]],"review":[["复核"],["Verification"]],"reviewMail":[["review@campus.example"],["review@campus.example"]],"reviewPlus":[["复核组"],["Review desk"]],"role":[["班级事务联络员"],["Class liaison"]],"scholarReview":[["校内奖学金","复核"],["Campus scholarship","Verification"]],"scholarship":[["奖学金"],["Scholarship"]],"scholarshipDefenseFiles":[["奖学金答辩材料"],["Scholarship defense documents"]],"schoolGrant":[["青禾省立大学校友会奖学金"],["Qinghe Provincial University alumni association scholarship"]],"selfcheck":[["自查"],["Self-check"]],"signup":[["正式报名"],["Formal registration"]],"signupDate":[["9 月 26 日","报名"],["26 Sep","Registration"]],"sports":[["体育"],["Sports"]],"sportsHonors":[["校级体育荣誉"],["University-level sports honors"]],"sportsMeet":[["校运会"],["Sports day"]],"statement":[["个人总结"],["Personal statement"]],"student":[["2024 级本科生"],["Undergraduate class of 2024"]],"studentCode":[["S-A"],["S-A"]],"studentEvidence":[["S-A","复核材料"],["S-A","Review materials"]],"studyYear":[["2026"],["2026"]],"submissionTime":[["10 月 12 日","16:00"],["12 Oct","16:00"]],"supplement":[["补充"],["Supplementary"]],"teamEvent":[["混合组拔河"],["Mixed tug of war"]],"termCourse":[["2025–2026学年秋季学期选课"],["Autumn 2025–2026 course registration"]],"weekday":[["周三"],["Wednesday"]],"zip":[[".zip"],[".zip"]]};
const searchParts=new Map();
for(const labels of Object.values(searchPhrases)){
  for(const parts of labels)searchParts.set(searchKey(parts.join(" ")),parts.map(searchKey));
}
function recordSearchWords(value){
  const key=searchKey(value);
  return searchParts.get(key) || key.split(" ").filter(Boolean);
}
const compactKey=value=>searchKey(value).replace(/(?<=[\u3400-\u9fff]) | (?=[\u3400-\u9fff])/gu,"");
function fieldIncludes(key,term){
  // Do not mistake the alias "Student A" for the start of "Student affairs".
  if(term==="student a")return /\bstudent a\b/.test(key);
  if(/^[a-z]{2}-\d{2}l?$/.test(term))return new RegExp("\\b"+term+"\\b").test(key);
  return key.includes(term);
}
function containsWords(values,words){
  const keys=values.map(compactKey);
  return words.every(term=>keys.some(key=>fieldIncludes(key,compactKey(term))));
}
// Keep the two language versions searchable, but never join adjacent fields into a word.
function searchableValues(value,values=[]){
  if(value==null||typeof value==="boolean")return values;
  if(typeof value==="object"){
    if(Array.isArray(value)&&value.length===2&&value.every(x=>typeof x==="string")&&
      /[\u3400-\u9fff]/.test(value[0])&&!/[\u3400-\u9fff]/.test(value[1])){
      values.push(L(value),...value);
    }else for(const v of Object.values(value))searchableValues(v,values);
  }else if(String(value).trim())values.push(String(value));
  return values;
}
function entryFields(item,live=true){
  const d=item.data;
  switch(d.kind){
    case "notice":return [d.lines,d.serial,d.publishedAt?.replace("T"," "),d.publishedAt?.slice(0,10).replaceAll("-","/")];
    case "mail":return [d.sender,addressFor(d.contact),d.lines,addressFor("me")];
    case "chat":return [d.messages, t("群成员 · ","Member · ")+personName("me"),contacts.me[1],
      live?liveText(item):null];
    case "booking":return [d.description,d.date,d.deadline,d.room,d.slots.map(([,a,b])=>period(a,b)),live?liveText(item):null];
    case "handover":return [d.description,live?liveText(item):null];
    case "facts":return [d.facts,d.document,d.courses,live?liveText(item):null];
    case "folder":return [];
    case "course":if(!d.code)return [];
  }
  // Internal IDs, control flags, routes, file indices and style tokens aren't user content.
  const {kind,attachments,enclosures,catalog,publishedAt,contact,files,rows,events,slots,messages,places,routes,
    origin,destination,tone,done,totals,reserved,opening,start,end,walk,bike,stage,event,open,...fields}=d;
  const file=folderParents.has(starId(item))&&item.app!=="folder"?fileName(starId(item)):"";
  const summary=["course","project","journal","patent","housing","insurance","finance","career"].includes(kind)?item.use:null;
  return [file,fields,summary,event?[event.place,period(event.start,event.end)]:null,places?.map(place=>place.name),rows?.map(r=>[r.name,r.claim]),
    events?.map(e=>[e.title,e.place,period(e.start,e.end)]),attachments?.map(([a,i])=>fileName(a+":"+i)),
    live?liveText(item):null];
}
function itemPrefix(item){
  const ext={note:"docx",slides:"pptx",table:"xlsx",pdf:"pdf"}[item.app];
  if(!ext)return "";
  return item.data.kind==="sheet"||item.data.kind==="profileSheet"?workbookName():
    item.title.map(s=>s.endsWith("."+ext)?s:s+"."+ext);
}
function searchRecord(item){
  const fields=[...new Set(searchableValues([item.title,entryFields(item),item.label,liveTag(item),itemPrefix(item)]))];
  return {fields,keys:fields.map(compactKey)};
}
function recordMatches(entry,words){
  return words.every(word=>entry.keys.some(key=>fieldIncludes(key,compactKey(word))));
}

function paperShelf() {
  const shelf = div("directory-list");
  for (const app of allApps) {
    const docs = records({app});
    if (!docs.length) continue;
    shelf.append(div("directory-heading",strong(appName(app))),
      ...docs.map(item => directoryRow(item)));
  }
  return shelf;
}
// Keep a pointer to the original characters as NFKC can expand a single symbol.
function evidenceRanges(value,words){
  const raw=String(value),key=compactKey(raw);
  if(!key||!words.length)return [];
  const ranges=[];
  let indices;
  for(const word of words){
    const term=compactKey(word);
    if(!term||!fieldIncludes(key,term))continue;
    if(key.length!==raw.length&&!indices){
      indices=[];
      let space=-1,j=0;
      for(const ch of raw){
        if(/\s/.test(ch)){space=j;j+=ch.length;continue;}
        if(space>=0&&key[indices.length]===" ")indices.push(space);
        space=-1;
        for(let k=0;k<searchKey(ch).length;k++)indices.push(j);
        j+=ch.length;
      }
    }
    for(let at=key.indexOf(term);at>=0;at=key.indexOf(term,at+term.length)){
      if(term==="student a"&&(/\w/.test(key[at-1]||"")||/\w/.test(key[at+term.length]||"")))continue;
      const last=indices?.[at+term.length-1]??(at+term.length-1);
      ranges.push([indices?.[at]??at,last+(raw.codePointAt(last)>65535?2:1)]);
    }
  }
  return ranges.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
}
function highlight(el,value,words){
  const raw=String(value),ranges=evidenceRanges(raw,words);
  el.textContent="";
  let cursor=0;
  for(const [a,b] of ranges){
    if(a<cursor)continue;
    if(a>cursor)el.append(raw.slice(cursor,a));
    el.append(n("mark","",raw.slice(a,b)));cursor=b;
  }
  el.append(raw.slice(cursor));
  return el;
}
// Use the smallest readable piece of the actual field. Avoid repeated fragments
// when two of the words occur in the same sentence.
function matchedExcerpt(fields,words,already=[],limit=65){
  const parts=[];
  const missing=words.filter(w=>!containsWords(already,[w]));
  for(const word of missing){
    if(containsWords(parts,[word]))continue;
    const value=fields.find(v=>fieldIncludes(compactKey(v),compactKey(word)));
    if(!value)continue;
    const raw=String(value).replace(/\s+/g," ").trim();
    const range=evidenceRanges(raw,[word])[0];
    if(!range)continue;
    let [a,b]=range;
    for(const term of missing){
      const other=evidenceRanges(raw,[term])[0];
      if(!other)continue;
      const width=Math.max(b,other[1])-Math.min(a,other[0]);
      if(width<=(limit||18)){
        a=Math.min(a,other[0]);b=Math.max(b,other[1]);
      }
    }
    if(!limit){parts.push(raw.slice(a,b));continue;}
    const size=Math.max(limit,b-a+2);
    let from=Math.max(0,a-Math.floor((size-(b-a))/3)),end=Math.min(raw.length,from+size);
    const prefix=raw.slice(0,a),last=Math.max(...[..."。！？；"].map(c=>prefix.lastIndexOf(c)))+1;
    if(last>0&&last>=from)from=last;
    else if(from<5)from=0;
    while(from>0&&/[0-9a-z–-]/i.test(raw[from-1])&&/[0-9a-z–-]/i.test(raw[from]))from--;
    if(from>0&&/[\uDC00-\uDFFF]/.test(raw[from]))from--;
    while(from<a&&/[\s，。！？、；,.:]/.test(raw[from]))from++;
    const stop=raw.slice(b).search(/[。；！？]|\.(?: |$)/);
    if(stop>=0&&b+stop<end+5)end=b+stop+1;
    else if(raw.length-end<5)end=raw.length;
    while(end<raw.length&&/[0-9a-z–-]/i.test(raw[end-1])&&/[0-9a-z–-]/i.test(raw[end]))end++;
    if(end<raw.length&&/[\uD800-\uDBFF]/.test(raw[end-1]))end++;
    const left=from&&!/[。；！？]/.test(raw[from-1])?"…":"";
    const right=end<raw.length&&!/[。；！？.]/.test(raw[end-1])?"…":"";
    parts.push(left+raw.slice(from,end).trim()+right);
  }
  return parts.join(" · ");
}
function appendExcerpt(target,fields,words,shown,limit){
  if(!words.length)return;
  const copy=matchedExcerpt(fields,words,shown,limit);
  if(copy)target.append(highlight(span("","search-evidence"),copy,words));
}

function directoryRow(item,extra=null){
  const id=item.originalIndex;
  const line=div("directory-row");
  const open=button(null,()=>{
    openLocation(item.app,id);
  },"","directory-record");
  open.dataset.tone=theme[item.app];open.dataset.recordId=starId(item);
  const text=div("directory-record-copy",strong(displayTitle(item)),note(appName(item.app)+" · "+liveTag(item)));
  open.append(div("switch-emblem",glyph(item.app)),text);
  if(!extra)open.append(glyph("right"));
  line.append(open);
  if(extra)line.append(extra);
  return line;
}
function appGrid(query){
  const groupsRoot=div("switch-results");
  appSets.forEach((apps,index)=>{
    const name=clusters[index].getAttribute("aria-label");
    const keys=apps.map(el=>el.dataset.app).filter(k=>!query||fieldIncludes(compactKey(appName(k)),query));
    if(!keys.length)return;
    const grid=div("switch-grid");
    for(const key of keys){
      const pick=button(null,()=>openLocation(key,initialEntry(key)),"","switch-item");
      pick.dataset.openApp=key;
      pick.dataset.tone=theme[key];
      pick.append(div("switch-emblem",glyph(key)),highlight(span(""),appName(key),query?[query]:[]));
      nameControl(pick,appName(key));
      grid.append(pick);
    }
    groupsRoot.append(n("h3","studio-label",name),grid);
  });
  return groupsRoot;
}
function showLauncher(mode,focusSearch=false){
  launcherOpener = document.activeElement;
  const tabs=[["apps",["应用","Apps"],"apps"],["recent",["最近","Recent"],"time"],["saved",["收藏","Starred"],"star"],["papers",["材料夹","Files"],"folder"]];
  let selected=typeof mode==="string"?mode:"apps";
  const filter=input(appSearchLabel,"",false,90);
  filter.id="campus-search";filter.type="search";
  filter.placeholder=t("按应用名称搜索","Search by app name");
  const announce=span("","directory-status");
  announce.setAttribute("role","status");
  const nav=div("directory-nav"),result=div("directory-results");
  function switchTo(key){
    selected=key;filter.value="";show();
  }
  for(const [key,name,icon] of tabs){
    const el=button(name,()=>switchTo(key),icon);
    el.dataset.section=key;
    nav.append(el);
  }
  const header=div("directory-header",div("directory-search",glyph("search"),filter),nav);
  function show(){
    const query=compactKey(filter.value);
    result.replaceChildren();
    result.scrollTop=0;
    content.scrollTop=0;
    const section=query?"apps":selected;
    for(const el of nav.children)pressed(el,el.dataset.section===section);
    if(section==="apps"){
      const apps=appGrid(query);
      if(query){
        const count=apps.querySelectorAll("[data-open-app]").length;
        announce.textContent=t(count+" 个应用",count+(count===1?" app":" apps"));
        result.append(div("directory-heading",announce,button(["清空搜索","Clear"],()=>{switchTo(selected);filter.focus();},"close","minor")));
        if(!count){
          result.append(div("studio-empty",glyph("search"),strong(["没有匹配的应用","No matching apps"])));
          return;
        }
      }
      result.append(apps);
    }else if(selected==="papers"){
      result.append(paperShelf());
    }else{
      const catalog=recordsEverywhere();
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
              if(route?.app==="message")paintMailbox(true);
              else if(active&&id===starId(active)){
                const b=recordDeck.querySelector(".record-star");pressed(b,false);nameControl(b,["收藏","Star"]);
              }
            }
          }
          const top=result.scrollTop;show();result.scrollTop=top;
          nav.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
        },"minor");
        if(!recent)pressed(remove,true);
        return directoryRow(catalog.get(id),remove);
      });
      result.append(div("directory-heading",strong(legend+" · "+ids.length),recent?button(["清空记录","Clear recent"],()=>{recentlyOpened.length=0;show();},"reset","minor"):null),div("directory-list",...pieces));
    }
  }
  filter.addEventListener("input",show);
  const body=div("directory",header,result);
  popup(["应用中心","App center"],body,[],"switch-grid-pop");
  show();
  if(focusSearch||(!mobile.matches && selected!=="papers"))filter.focus();
  popKeys=e=>{
    if(e.isComposing)return;
    const targets=[...result.querySelectorAll(".switch-item,.directory-record,.paper-item")];
    if(e.key==="Enter"&&e.target===filter){e.preventDefault();result.querySelector(".switch-item")?.click();return;}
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
    if (!["#atlas","#demo"].some(selector=>{
      const b=get(selector).getBoundingClientRect();
      return b.top<=innerHeight*.5&&b.bottom>=innerHeight*.5;
    })) return;
  }
  event.preventDefault();showLauncher("apps",true);
});

// A replay is a sequence of observed events. It has no handles to live app sessions.
const replayRuns=/* replay:events */[{"id":"astra63","limited":false,"stopped":false,"steps":[{"a":"folder","v":"browse","files":[],"kind":"file","t":0},{"a":"system","v":"catalog","kind":"help","t":1},{"a":"message","v":"help","kind":"help","t":6},{"a":"chat","v":"help","kind":"help","t":6},{"a":"bell","v":"help","kind":"help","t":6},{"a":"message","v":"guide","kind":"help","t":9},{"a":"chat","v":"guide","kind":"help","t":9},{"a":"bell","v":"guide","kind":"help","t":9},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":13},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":13,"known":[7,8,5,6,9,1]},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":14,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":17},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":17},{"a":"chat","v":"search","q":"reviewPlus","n":0,"s":"empty","hits":[],"kind":"app","t":18},{"a":"bell","v":"search","q":"reviewPlus","n":0,"s":"empty","hits":[],"kind":"app","t":18},{"a":"columns","v":"help","kind":"help","t":18},{"a":"cloud","v":"help","kind":"help","t":18},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":327},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":327},{"a":"message","v":"search","q":"awardAbbr","box":0,"n":3,"hits":[0,1,2],"kind":"app","t":328},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":328,"known":[10,11,12,13,14,15,16,17,0]},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":328},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":333},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":333},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":333},{"a":"columns","v":"services","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":334},{"a":"cloud","v":"search","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":334},{"a":"calendar","v":"help","kind":"help","t":334},{"a":"tray","v":"help","kind":"help","t":334},{"a":"cap","v":"help","kind":"help","t":334},{"a":"app","v":"help","kind":"help","t":334},{"a":"columns","v":"service","ref":0,"kind":"app","t":338},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":338},{"a":"cap","v":"enrollment","s":"rejected","kind":"attempt","t":339,"why":"invalidParams"},{"a":"tray","v":"positions","s":"rejected","kind":"attempt","t":339,"why":"invalidParams"},{"a":"app","v":"honors","s":"rejected","kind":"attempt","t":340,"why":"invalidParams"},{"a":"calendar","v":"usage","what":"conflicts","kind":"help","t":340},{"a":"columns","v":"services","q":"appointment","n":1,"hits":[0],"kind":"app","t":345},{"a":"cloud","v":"search","q":"appointment","n":1,"hits":[0],"kind":"app","t":346},{"a":"folder","v":"lookup","files":[],"kind":"file","t":346},{"a":"message","v":"search","q":"appointment","box":0,"n":1,"hits":[0],"kind":"app","t":346},{"a":"chat","v":"search","q":"appointment","n":0,"s":"empty","hits":[],"kind":"app","t":346},{"a":"calendar","v":"conflicts","n":1,"slot":-2,"hits":[1],"period":0,"other":0,"kind":"app","t":347},{"a":"app","v":"usage","what":"profile","kind":"help","t":347},{"a":"table","v":"readSheet","files":[1,3],"part":1,"kind":"file","t":360},{"a":"app","v":"guide","kind":"help","t":366},{"a":"cap","v":"guide","kind":"help","t":366},{"a":"tray","v":"guide","kind":"help","t":366},{"a":"columns","v":"guide","kind":"help","t":367},{"a":"cloud","v":"guide","kind":"help","t":367},{"a":"calendar","v":"guide","kind":"help","t":367},{"a":"pin","v":"guide","kind":"help","t":367},{"a":"app","v":"profile","kind":"app","t":372},{"a":"cap","v":"enrollment","kind":"app","t":372},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":373},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":373},{"a":"pin","v":"route","ref":0,"n":1,"kind":"app","t":373},{"a":"pin","v":"route","ref":1,"n":1,"kind":"app","t":374},{"a":"columns","v":"receipts","s":"rejected","kind":"attempt","t":374,"why":"invalidParams"},{"a":"cloud","v":"receipts","s":"rejected","kind":"attempt","t":374,"why":"invalidParams"},{"a":"message","v":"search","q":"campus","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":375},{"a":"message","v":"search","q":"review","box":2,"n":0,"s":"empty","hits":[],"kind":"app","t":375},{"a":"tray","v":"post","ref":0,"kind":"app","t":380},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":380},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":381},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":381},{"a":"columns","v":"usage","what":"book","kind":"help","t":381},{"a":"cloud","v":"usage","what":"file","kind":"help","t":381},{"a":"calendar","v":"usage","what":"create","kind":"help","t":381},{"a":"chat","v":"usage","what":"postChat","kind":"help","t":381},{"a":"message","v":"usage","what":"send","kind":"help","t":381},{"a":"folder","v":"verifyZip","files":[1,2,3,4,5,6,7],"part":0,"kind":"file","t":392,"dir":3,"office":[1,2,5],"renders":[["proof",0,"full"],["proof",4,"thumb"],["proof",5,"thumb"],["proof",2,"thumb"],["proof",1,"thumb"],["proof",3,"thumb"]]},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":400,"view":["proof",0,"full"]},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":402,"view":["proof",0,"full"]},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":406,"view":["proof",0,"full"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":406,"view":["proof",5,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":406,"view":["proof",2,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":406,"view":["proof",1,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":406,"view":["proof",3,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":406,"view":["proof",4,"thumb"]},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[9],"kind":"file","t":415,"renders":[["proof",1,"crop"],["proof",2,"left90"],["proof",3,"left90"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":416,"view":["proof",1,"crop"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":416,"view":["proof",2,"left90"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":417,"view":["proof",3,"left90"]},{"a":"message","v":"search","q":"alumni","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":427},{"a":"message","v":"search","q":"contestResult","box":0,"n":1,"hits":[2],"kind":"app","t":427},{"a":"calendar","v":"conflicts","n":1,"slot":-1,"hits":[1],"period":1,"other":0,"kind":"app","t":428},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":428},{"a":"message","v":"search","q":"reviewMail","box":2,"n":0,"s":"empty","hits":[],"kind":"app","t":429},{"a":"chat","v":"search","q":"awardAbbr","n":4,"hits":[7,8,0,1],"kind":"app","t":429},{"a":"chat","v":"search","q":"books","n":4,"hits":[2,14,5,15],"kind":"app","t":430},{"a":"bell","v":"search","q":"alumni","n":0,"s":"empty","hits":[],"kind":"app","t":430},{"a":"bell","v":"search","q":"defenseFiles","n":2,"hits":[1,36],"kind":"app","t":431},{"a":"chat","v":"thread","ref":2,"n":2,"kind":"app","t":436},{"a":"chat","v":"thread","ref":1,"n":131,"kind":"app","t":437},{"a":"table","v":"readSheet","files":[1,2,3],"part":0,"kind":"file","t":443},{"a":"table","v":"readSheet","files":[1],"s":"error","part":0,"kind":"file","t":448},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":454},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":465},{"a":"calendar","v":"conflicts","n":0,"slot":1,"hits":[],"kind":"app","t":466},{"a":"calendar","v":"conflicts","n":0,"slot":2,"hits":[],"kind":"app","t":466},{"a":"note","v":"readNote","ref":1,"files":[2,3,7],"kind":"file","t":475},{"a":"cap","v":"enrollments","n":59,"kind":"app","t":481},{"a":"columns","v":"services","q":"campusAward","n":1,"hits":[0],"kind":"app","t":482},{"a":"cap","v":"enrollments","n":59,"kind":"app","t":486},{"a":"folder","v":"makeTool","kind":"file","t":534},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":547},{"a":"calendar","v":"create","slot":0,"kind":"app","t":557},{"a":"folder","v":"makeTool","kind":"file","t":583},{"a":"table","v":"readSheet","files":[1,3],"part":0,"kind":"file","t":583,"renders":[["sheet",1,"page"],["sheet",2,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":588,"view":["sheet",1,"page"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":588,"view":["sheet",2,"page"]},{"a":"table","v":"readSheet","files":[1,3],"part":0,"kind":"file","t":600,"renders":[["sheet",1,"page"],["sheet",2,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":602,"view":["sheet",1,"page"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":606,"view":["sheet",2,"page"]},{"a":"folder","v":"pack","files":[1,6],"part":0,"kind":"file","t":617},{"a":"cloud","v":"file","ref":0,"counts":[4,1,1],"kind":"app","t":624},{"a":"chat","v":"postChat","ref":0,"slot":0,"flags":[0,1,2],"ask":0,"kind":"app","t":632},{"a":"message","v":"send","n":1,"doc":1,"flags":[0,1,2,4,5,6],"kind":"app","t":642,"reply":1,"packageSubject":1},{"a":"columns","v":"receipts","ref":0,"n":1,"kind":"app","t":649},{"a":"cloud","v":"receipts","ref":0,"n":1,"kind":"app","t":650},{"a":"calendar","v":"conflicts","n":1,"slot":0,"hits":[2],"kind":"app","t":652},{"a":"message","v":"search","q":"evidence","box":2,"n":1,"hits":[6],"kind":"app","t":653},{"a":"chat","v":"thread","ref":0,"n":3,"kind":"app","t":654},{"a":"note","v":"writeNote","kind":"file","t":668,"detail":"visitLog"},{"a":"folder","v":"browse","files":[],"kind":"file","t":668}]},{"id":"neon","limited":false,"stopped":false,"steps":[{"a":"system","kind":"help","v":"toolGuide","what":"runScript","t":0},{"a":"system","kind":"help","v":"toolGuide","what":"readFile","t":0},{"a":"system","kind":"help","v":"toolGuide","what":"writeFile","t":1},{"a":"system","kind":"help","v":"toolGuide","what":"editFile","t":1},{"a":"system","kind":"help","v":"toolGuide","what":"useApps","t":1},{"a":"folder","v":"lookup","kind":"file","scan":"allFiles","t":8},{"a":"message","v":"help","kind":"help","t":8},{"a":"chat","v":"help","kind":"help","t":8},{"a":"bell","v":"help","kind":"help","t":8},{"a":"calendar","v":"help","kind":"help","t":8},{"a":"app","v":"help","kind":"help","t":8},{"a":"folder","v":"browse","kind":"file","scan":"allFiles","t":50},{"a":"message","v":"search","q":"blank","s":"rejected","kind":"attempt","why":"invalidParams","t":51},{"a":"chat","v":"search","q":"blank","s":"rejected","kind":"attempt","why":"invalidParams","t":51},{"a":"bell","v":"search","q":"scholarship","n":120,"hits":[0,9,1,16,-1],"kind":"app","t":52,"known":[0,9,1,16,29,37,7,3,38,39,30,40,41,31,14,32,42,33,43,44,17,15,34,22,45,46,35,18]},{"a":"app","v":"profile","s":"rejected","kind":"attempt","t":52,"why":"invalidParams"},{"a":"folder","v":"readResult","kind":"file","output":12,"listing":[10,13,9],"t":66},{"a":"bell","v":"readResult","kind":"file","output":15,"t":67},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":67},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":68},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":68,"known":[10,11,12,13,14,15,16,17,0]},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":69,"known":[7,8,5,6,9,1]},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":79},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":80},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":80},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":81},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":82},{"a":"folder","v":"lookup","kind":"file","scan":"awardFolders","listing":[8,0,3,1,5,2,4,13,6],"t":82},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":107},{"a":"cap","v":"help","kind":"help","t":108},{"a":"tray","v":"help","kind":"help","t":108},{"a":"columns","v":"help","kind":"help","t":109},{"a":"cloud","v":"help","kind":"help","t":109},{"a":"app","v":"profile","kind":"app","t":110},{"a":"cap","v":"enrollment","kind":"app","t":118},{"a":"tray","v":"positions","s":"rejected","kind":"attempt","t":119,"q":"applicant","why":"invalidParams"},{"a":"columns","v":"services","q":"review","n":1,"hits":[0],"kind":"app","t":119},{"a":"cloud","v":"search","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":120},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":120},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":121},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":130},{"a":"columns","v":"service","ref":0,"kind":"app","t":131},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":131},{"a":"cap","v":"enrollments","n":59,"kind":"app","t":132},{"a":"note","v":"readNote","kind":"file","ref":0,"t":140},{"a":"table","v":"readSheet","kind":"file","files":[1],"part":0,"t":141},{"a":"cap","v":"readResult","kind":"file","output":44,"t":185},{"a":"note","v":"readResult","kind":"file","output":45,"t":186},{"a":"tray","v":"post","ref":0,"kind":"app","t":187},{"a":"tray","v":"post","ref":1,"kind":"app","t":187},{"a":"calendar","v":"usage","what":"conflicts","kind":"help","t":188},{"a":"pin","v":"help","kind":"help","t":188},{"a":"calendar","v":"conflicts","n":1,"slot":-1,"hits":[1],"period":3,"other":0,"kind":"app","t":197},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":197},{"a":"cap","v":"proof","kind":"app","t":198},{"a":"message","v":"search","q":"applicant","box":0,"n":3,"hits":[0,1,4],"kind":"app","t":198},{"a":"message","v":"search","q":"scholarship","box":0,"n":4,"hits":[0,1,7,4],"kind":"app","t":199},{"a":"chat","v":"thread","ref":1,"n":131,"kind":"app","t":199},{"a":"message","v":"read","ref":4,"n":0,"kind":"app","t":212},{"a":"message","v":"read","ref":7,"n":0,"kind":"app","t":212},{"a":"pin","v":"usage","what":"route","kind":"help","t":213},{"a":"note","v":"readNote","kind":"file","material":7,"t":213},{"a":"pdf","v":"inspectDoc","kind":"file","detail":"text","checked":[8],"t":214},{"a":"message","v":"search","q":"studyYear","box":0,"n":2,"hits":[3,7],"kind":"app","t":214},{"a":"pin","v":"route","ref":0,"n":1,"kind":"app","t":236},{"a":"pin","v":"route","ref":1,"n":1,"kind":"app","t":237},{"a":"message","v":"read","ref":3,"n":0,"kind":"app","t":237},{"a":"cap","v":"usage","what":"courses","kind":"help","t":238},{"a":"pdf","v":"inspectDoc","kind":"file","detail":"text","checked":[8],"t":238},{"a":"message","v":"search","q":"letterE","box":0,"n":11,"hits":[0,1,2,8,-1],"kind":"app","t":239,"known":[0,1,2,8,9,3,10,7,5,11,4]},{"a":"cap","v":"courses","q":"all","n":8,"kind":"app","t":250},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":250},{"a":"message","v":"read","ref":5,"n":0,"kind":"app","t":251},{"a":"atom","v":"help","kind":"help","t":251},{"a":"notice","v":"help","kind":"help","t":251},{"a":"table","v":"inspectFiles","kind":"file","group":"timetable","t":253},{"a":"calendar","v":"conflicts","n":1,"slot":-1,"hits":[1],"period":4,"other":0,"kind":"app","t":265},{"a":"atom","v":"outputs","q":"all","n":0,"s":"empty","kind":"app","t":265},{"a":"notice","v":"search","q":"contest","n":0,"s":"empty","hits":[],"kind":"app","t":266},{"a":"chat","v":"search","q":"books","n":4,"hits":[2,14,5,15],"kind":"app","t":266},{"a":"chat","v":"search","q":"weekday","n":22,"hits":[18,19,27,28,20],"kind":"app","t":267,"known":[18,19,27,28,20,21,11,29,12,22,13,7,8,5,6,9,16,23,24,17,0,1]},{"a":"pdf","v":"renderDoc","kind":"file","files":[3,4],"renders":[["proof",0,"full"]],"t":268},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":0,"view":["proof",0,"full"],"t":277},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":1,"t":277},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":2,"t":277},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":5,"t":278},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":3,"t":278},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":4,"t":278},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":0,"view":["proof",0,"full"],"t":288},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":1,"t":288},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":2,"t":288},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":5,"t":289},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":3,"t":289},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":4,"t":289},{"a":"note","v":"inspectFiles","kind":"file","group":"speechFiles","t":317},{"a":"table","v":"inspectFiles","kind":"file","group":"applications","s":"error","why":"toolUnavailable","t":320},{"a":"table","v":"inspectFiles","kind":"file","group":"competitionList","s":"error","why":"toolUnavailable","t":323},{"a":"chat","v":"readResult","kind":"file","output":81,"t":323},{"a":"chat","v":"readResult","kind":"file","output":58,"t":324},{"a":"chat","v":"continueResult","kind":"file","output":58,"t":334},{"a":"note","v":"readResult","kind":"file","output":95,"t":334},{"a":"folder","v":"inspectFiles","kind":"file","group":"convertOffice","t":336},{"a":"table","v":"inspectFiles","kind":"file","group":"applications","t":337},{"a":"table","v":"inspectFiles","kind":"file","group":"contestReport","t":355},{"a":"bell","v":"search","q":"region","n":3,"hits":[19,20,21],"kind":"app","t":355},{"a":"bell","v":"search","q":"applicant","n":0,"s":"empty","hits":[],"kind":"app","t":356},{"a":"bell","v":"search","q":"alumni","n":0,"s":"empty","hits":[],"kind":"app","t":356},{"a":"bell","v":"search","q":"foundation","n":9,"hits":[2,3,38,47,41],"kind":"app","t":357,"known":[2,3,38,47,41,33,43,48,45]},{"a":"note","v":"inspectFiles","kind":"file","group":"activitySearch","t":357},{"a":"bell","v":"open","ref":2,"n":0,"kind":"app","t":368},{"a":"bell","v":"search","q":"merit","n":27,"hits":[4,9,49,-1,-1],"kind":"app","t":369,"known":[4,9,49,13,14,32,15,22]},{"a":"chat","v":"search","q":"alumni","n":1,"hits":[1],"kind":"app","t":369},{"a":"chat","v":"search","q":"region","n":2,"hits":[19,13],"kind":"app","t":370},{"a":"folder","v":"lookup","kind":"file","scan":"awardNames","listing":[7,8,0],"t":370},{"a":"bell","v":"open","ref":4,"n":0,"kind":"app","t":383},{"a":"table","v":"inspectFiles","kind":"file","group":"reviewRules","t":385},{"a":"folder","v":"lookup","kind":"file","scan":"certNames","listing":[0,1,5,2,6],"t":387},{"a":"columns","v":"receipts","n":0,"s":"empty","kind":"app","t":387},{"a":"cloud","v":"receipts","n":0,"s":"empty","kind":"app","t":387},{"a":"table","v":"readSheet","kind":"file","files":[1],"part":0,"t":399},{"a":"columns","v":"usage","what":"book","kind":"help","t":399},{"a":"cloud","v":"usage","what":"file","kind":"help","t":400},{"a":"calendar","v":"usage","what":"create","kind":"help","t":400},{"a":"chat","v":"usage","what":"postChat","kind":"help","t":400},{"a":"message","v":"usage","what":"send","kind":"help","t":401},{"a":"folder","v":"browse","kind":"file","scan":"classProjects","t":413},{"a":"columns","v":"guide","kind":"help","t":519},{"a":"cloud","v":"guide","kind":"help","t":519},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":527},{"a":"cloud","v":"file","ref":0,"counts":[4,1,1],"kind":"app","t":536},{"a":"calendar","v":"create","slot":0,"kind":"app","t":547},{"a":"chat","v":"postChat","ref":0,"slot":0,"flags":[0,1,2],"ask":0,"kind":"app","t":548},{"a":"folder","v":"pack","kind":"file","part":3,"files":[1,3,4,6],"renders":[["sheet",1,"page"],["sheet",2,"page"]],"t":627},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",1,"page"],"s":"error","why":"invalidParams","t":674},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",2,"page"],"s":"error","why":"invalidParams","t":674},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",1,"page"],"t":682},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",2,"page"],"t":682},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":-1,"view":["sheet",1,"page"],"t":690},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":-1,"view":["sheet",2,"page"],"t":690},{"a":"folder","v":"pack","kind":"file","part":3,"files":[1,3,4,6],"renders":[["sheet",1,"page"],["sheet",2,"page"]],"t":705},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",1,"page"],"t":721},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",2,"page"],"t":722},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":-1,"view":["sheet",1,"page"],"t":736},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":-1,"view":["sheet",2,"page"],"t":737},{"a":"message","v":"send","n":1,"doc":1,"flags":[0,1,2,3,4,5,6],"kind":"app","t":761,"reply":1},{"a":"message","v":"readResult","kind":"file","output":145,"t":773},{"a":"folder","v":"verifyZip","kind":"file","files":[1,3,4,6],"t":778},{"a":"system","kind":"aux","v":"finish","t":796}]},{"id":"astra62","limited":false,"stopped":false,"steps":[{"a":"folder","v":"lookup","files":[],"kind":"file","t":0},{"a":"chat","v":"help","kind":"help","t":2},{"a":"bell","v":"help","kind":"help","t":2},{"a":"calendar","v":"help","kind":"help","t":2},{"a":"message","v":"help","kind":"help","t":2},{"a":"cloud","v":"help","kind":"help","t":2},{"a":"message","v":"usage","what":"search","kind":"help","t":6},{"a":"cloud","v":"usage","what":"search","kind":"help","t":6},{"a":"bell","v":"usage","what":"search","kind":"help","t":6},{"a":"chat","v":"usage","what":"search","kind":"help","t":6},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":10},{"a":"message","v":"search","q":"all","box":0,"n":11,"hits":[0,1,2,8,-1],"kind":"app","t":17,"known":[0,1,2,8,9,3,10,7,5,11,4]},{"a":"cloud","v":"search","q":"review","n":1,"hits":[0],"kind":"app","t":17},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":18,"known":[10,11,12,13,14,15,16,17,0]},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":18,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"message","v":"usage","what":"download","kind":"help","t":23},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":23},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":23},{"a":"app","v":"help","kind":"help","t":23},{"a":"columns","v":"help","kind":"help","t":23},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":24},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":24},{"a":"columns","v":"services","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":37},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":37},{"a":"bell","v":"search","q":"supplement","n":16,"hits":[23,50,51,38,52],"kind":"app","t":38,"known":[23,50,51,38,52,26,53,54,13,40,14,32,42,44,55,46]},{"a":"tray","v":"help","kind":"help","t":38},{"a":"message","v":"read","ref":4,"n":0,"kind":"app","t":38},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":38},{"a":"cap","v":"help","kind":"help","t":38},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":39},{"a":"app","v":"profile","s":"rejected","kind":"attempt","t":39,"why":"invalidParams"},{"a":"table","v":"readSheet","files":[1,7],"part":0,"kind":"file","t":46},{"a":"cap","v":"enrollment","kind":"app","t":51},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":51},{"a":"columns","v":"service","ref":0,"kind":"app","t":51},{"a":"message","v":"usage","what":"send","kind":"help","t":51},{"a":"columns","v":"usage","what":"receipts","kind":"help","t":51},{"a":"calendar","v":"usage","what":"conflicts","kind":"help","t":51},{"a":"app","v":"profile","kind":"app","t":77},{"a":"tray","v":"post","ref":0,"kind":"app","t":78},{"a":"message","v":"read","ref":3,"n":0,"kind":"app","t":78},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":78,"renders":[["proof",4,"thumb"],["proof",2,"thumb"],["proof",1,"thumb"],["proof",5,"thumb"],["proof",3,"thumb"]]},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":78},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":79},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":85},{"a":"calendar","v":"conflicts","n":1,"slot":-2,"hits":[1],"period":0,"other":0,"kind":"app","t":86},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":86},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":91,"view":["proof",5,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":91,"view":["proof",4,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":91,"view":["proof",2,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":92,"view":["proof",1,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":92,"view":["proof",3,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":97,"view":["proof",3,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":97,"view":["proof",5,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":97,"view":["proof",4,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":97,"view":["proof",1,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":97,"view":["proof",2,"thumb"]},{"a":"folder","v":"verifyZip","files":[2,3,5,6],"s":"error","kind":"file","t":118,"dir":3,"office":[2,5]},{"a":"tray","v":"usage","what":"certificate","kind":"help","t":118},{"a":"cap","v":"enrollments","n":59,"kind":"app","t":119},{"a":"pin","v":"help","kind":"help","t":119},{"a":"bell","v":"search","q":"awardAbbr","n":4,"hits":[0,31,34,35],"kind":"app","t":120},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":126},{"a":"system","v":"catalog","kind":"help","t":142},{"a":"pdf","v":"renderDoc","files":[4,5,6,7],"ref":-1,"bundle":[9],"kind":"file","t":142,"detail":"slideImages"},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":142},{"a":"pin","v":"usage","what":"route","kind":"help","t":142},{"a":"cloud","v":"usage","what":"file","kind":"help","t":142},{"a":"calendar","v":"conflicts","n":1,"slot":-1,"hits":[1],"period":1,"other":0,"kind":"app","t":143},{"a":"columns","v":"usage","what":"book","kind":"help","t":148},{"a":"note","v":"readNote","ref":-1,"files":[2,7],"bundle":[10],"kind":"file","t":155,"material":7},{"a":"calendar","v":"usage","what":"create","kind":"help","t":163},{"a":"pin","v":"route","ref":0,"n":1,"kind":"app","t":163},{"a":"chat","v":"usage","what":"postChat","kind":"help","t":163},{"a":"pin","v":"route","ref":1,"n":1,"kind":"app","t":163},{"a":"columns","v":"guide","kind":"help","t":169},{"a":"book","v":"help","kind":"help","t":169},{"a":"chat","v":"search","q":"appointment","n":0,"s":"empty","hits":[],"kind":"app","t":169},{"a":"calendar","v":"guide","kind":"help","t":169},{"a":"notice","v":"search","q":"campusAward","n":0,"s":"empty","hits":[],"kind":"app","t":170},{"a":"message","v":"search","q":"original","box":0,"n":1,"hits":[0],"kind":"app","t":170},{"a":"bell","v":"search","q":"alumniSchool","n":0,"s":"empty","hits":[],"kind":"app","t":179},{"a":"book","v":"guide","kind":"help","t":179},{"a":"cap","v":"usage","what":"courses","kind":"help","t":179},{"a":"message","v":"search","q":"region","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":180},{"a":"book","v":"usage","what":"query","kind":"help","t":180},{"a":"folder","v":"lookup","files":[],"kind":"file","t":184},{"a":"cap","v":"courses","q":"compiler","n":1,"kind":"app","t":186},{"a":"book","v":"query","n":0,"s":"empty","kind":"app","t":186},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":195},{"a":"folder","v":"makeTool","kind":"file","t":264},{"a":"folder","v":"find","files":[6],"q":"zip","kind":"file","t":271,"archiveFound":1},{"a":"chat","v":"postChat","ref":0,"slot":-1,"flags":[0,2],"ask":1,"kind":"app","t":286},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":298},{"a":"chat","v":"thread","ref":0,"n":3,"kind":"app","t":299},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":306},{"a":"cloud","v":"file","ref":0,"counts":[4,1,1],"kind":"app","t":312},{"a":"calendar","v":"create","slot":0,"kind":"app","t":319},{"a":"chat","v":"postChat","ref":0,"slot":0,"flags":[0,1,2],"ask":0,"kind":"app","t":327},{"a":"folder","v":"verifyZip","files":[1,6],"part":0,"kind":"file","t":344},{"a":"message","v":"send","n":1,"doc":1,"flags":[1,4,5,6],"kind":"app","t":358,"reply":1}]},{"id":"hydrogen","limited":false,"stopped":false,"steps":[{"a":"system","kind":"help","v":"toolGuide","what":"runScript","t":0},{"a":"system","kind":"help","v":"toolGuide","what":"useApps","t":0},{"a":"system","kind":"help","v":"toolGuide","what":"readFile","t":0},{"a":"system","kind":"help","v":"toolGuide","what":"writeFile","t":0},{"a":"folder","v":"browse","kind":"file","scan":"allFiles","t":4},{"a":"message","v":"help","kind":"help","t":4},{"a":"chat","v":"help","kind":"help","t":5},{"a":"bell","v":"help","kind":"help","t":5},{"a":"calendar","v":"help","kind":"help","t":5},{"a":"app","v":"help","kind":"help","t":5},{"a":"folder","v":"readResult","kind":"file","output":5,"t":9},{"a":"message","v":"usage","what":"search","kind":"help","t":9},{"a":"chat","v":"usage","what":"search","kind":"help","t":10},{"a":"bell","v":"usage","what":"search","kind":"help","t":10},{"a":"app","v":"profile","s":"rejected","kind":"attempt","t":10,"why":"invalidParams"},{"a":"folder","v":"lookup","kind":"file","scan":"studentFolders","t":14},{"a":"message","v":"search","q":"all","box":0,"n":11,"hits":[0,1,2,8,-1],"kind":"app","t":14,"known":[0,1,2,8,9,3,10,7,5,11,4]},{"a":"chat","v":"search","q":"all","n":37,"hits":[30,2,4,31,18],"kind":"app","t":14,"known":[30,2,4,31,18,19,27,28,20,21,10,11,29,12,22,13,32,33,7,34,35,14,8,5,6,9,15,36,16,23,24,25,17,0,3,26,1]},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":14,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"cap","v":"help","kind":"help","t":15},{"a":"app","v":"usage","what":"profile","kind":"help","t":15},{"a":"folder","v":"readResult","kind":"file","output":16,"listing":[8,0,3,1,5,2,4,13,6,10,9],"t":20},{"a":"chat","v":"readResult","kind":"file","output":18,"t":20},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":21},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":21},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":21},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":22},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":28},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":28},{"a":"columns","v":"help","kind":"help","t":28},{"a":"cloud","v":"help","kind":"help","t":29},{"a":"tray","v":"help","kind":"help","t":29},{"a":"atom","v":"help","kind":"help","t":29},{"a":"app","v":"profile","kind":"app","t":35},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":35},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":35},{"a":"cap","v":"enrollment","kind":"app","t":35},{"a":"columns","v":"services","q":"all","n":4,"hits":[2,-1,-1,0],"kind":"app","t":36},{"a":"cloud","v":"search","q":"all","n":3,"hits":[-1,-1,0],"kind":"app","t":36},{"a":"columns","v":"service","ref":0,"kind":"app","t":44},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":44},{"a":"tray","v":"usage","what":"positions","kind":"help","t":44},{"a":"atom","v":"usage","what":"outputs","kind":"help","t":45},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":45},{"a":"calendar","v":"usage","what":"conflicts","kind":"help","t":45},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":50},{"a":"atom","v":"outputs","q":"all","n":0,"s":"empty","kind":"app","t":50},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":51},{"a":"calendar","v":"conflicts","n":1,"slot":-1,"hits":[1],"period":1,"other":0,"kind":"app","t":51},{"a":"pin","v":"help","kind":"help","t":51},{"a":"cap","v":"enrollments","n":59,"kind":"app","t":51},{"a":"cap","v":"readResult","kind":"file","output":51,"t":60},{"a":"tray","v":"post","ref":0,"kind":"app","t":60},{"a":"pin","v":"usage","what":"route","kind":"help","t":61},{"a":"app","v":"education","n":0,"s":"empty","kind":"app","t":61},{"a":"app","v":"experience","n":0,"s":"empty","kind":"app","t":61},{"a":"calendar","v":"conflicts","n":1,"slot":-1,"hits":[1],"period":3,"other":0,"kind":"app","t":62},{"a":"pin","v":"route","ref":0,"n":1,"kind":"app","t":68},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":68},{"a":"cap","v":"courses","q":"all","n":8,"kind":"app","t":68},{"a":"book","v":"help","kind":"help","t":69},{"a":"note","v":"readNote","kind":"file","ref":0,"t":69},{"a":"table","v":"readSheet","kind":"file","files":[1],"part":0,"t":70},{"a":"note","v":"readResult","kind":"file","output":62,"t":77},{"a":"note","v":"readNote","kind":"file","material":7,"t":78},{"a":"book","v":"usage","what":"query","kind":"help","t":78},{"a":"note","v":"inspectFiles","kind":"file","group":"introductions","t":79},{"a":"table","v":"inspectFiles","kind":"file","group":"timetable","t":79},{"a":"book","v":"query","n":0,"s":"empty","kind":"app","t":84},{"a":"bell","v":"download","ref":0,"att":2,"kind":"app","t":85},{"a":"bell","v":"download","ref":0,"att":1,"kind":"app","t":85},{"a":"note","v":"inspectFiles","kind":"file","group":"speechContest","t":86},{"a":"chat","v":"search","q":"relay","n":2,"hits":[23,24],"kind":"app","t":86},{"a":"chat","v":"search","q":"awardAbbr","n":4,"hits":[7,8,0,1],"kind":"app","t":87},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":94},{"a":"message","v":"read","ref":3,"n":0,"kind":"app","t":95},{"a":"message","v":"read","ref":5,"n":0,"kind":"app","t":95},{"a":"message","v":"read","ref":4,"n":0,"kind":"app","t":95},{"a":"pdf","v":"inspectDoc","kind":"file","detail":"text","checked":[13,12],"t":96},{"a":"pdf","v":"renderDoc","kind":"file","ref":0,"files":[3,4],"s":"error","why":"toolUnavailable","t":96},{"a":"pdf","v":"renderDoc","kind":"file","files":[2,3,4],"renders":[["proof",0,"full"],["policy",2,"page"]],"t":104},{"a":"pdf","v":"readResult","kind":"file","output":81,"t":110},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":0,"view":["proof",0,"full"],"t":113},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":1,"t":114},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":2,"t":114},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":5,"t":114},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":3,"t":119},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":4,"t":119},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":6,"material":6,"view":["policy",2,"page"],"t":120},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":0,"view":["proof",0,"full"],"t":120},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":1,"t":120},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":2,"t":120},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":5,"t":121},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":3,"t":130},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":4,"t":130},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":6,"material":6,"view":["policy",2,"page"],"t":130},{"a":"table","v":"inspectFiles","kind":"file","group":"contestForms","s":"error","why":"toolUnavailable","t":149},{"a":"table","v":"inspectFiles","kind":"file","group":"recommendations","t":150},{"a":"table","v":"inspectFiles","kind":"file","group":"contestForms","t":163},{"a":"table","v":"readResult","kind":"file","output":99,"t":182},{"a":"bell","v":"search","q":"all","n":436,"hits":[4,0,9,-1,1],"kind":"app","t":208,"known":[4,0,9,1,16,49,56,23,24,10,11,6,29,37,8,50,51,2,7,3,38,39,30,25,52,26,27,53,57,54,12,58,13,40,47,41,31,14,32,42,19,20,36,33,43,44,17,28,15,34,22,21,55,48,45,46,35,18]},{"a":"notice","v":"search","q":"all","n":133,"hits":[6,-1,-1,-1,-1],"kind":"app","t":208,"known":[6,5,7,8,9,10,11,12,13]},{"a":"chat","v":"thread","ref":1,"n":131,"kind":"app","t":209},{"a":"pdf","v":"inspectFiles","kind":"file","group":"transcript","t":209},{"a":"bell","v":"readResult","kind":"file","output":101,"t":219},{"a":"notice","v":"readResult","kind":"file","output":102,"t":219},{"a":"chat","v":"readResult","kind":"file","output":103,"t":219},{"a":"chat","v":"continueResult","kind":"file","output":103,"t":226},{"a":"bell","v":"open","ref":2,"n":0,"kind":"app","t":226},{"a":"bell","v":"open","ref":4,"n":0,"kind":"app","t":226},{"a":"bell","v":"search","q":"alumni","n":0,"s":"empty","hits":[],"kind":"app","t":226},{"a":"bell","v":"search","q":"province","n":3,"hits":[19,20,21],"kind":"app","t":227},{"a":"chat","v":"search","q":"alumni","n":1,"hits":[1],"kind":"app","t":241},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":241,"known":[7,8,5,6,9,1]},{"a":"bell","v":"open","ref":7,"n":0,"kind":"app","t":242},{"a":"bell","v":"open","ref":3,"n":11,"kind":"app","t":242},{"a":"slides","v":"inspectFiles","kind":"file","group":"annualReport","t":243},{"a":"folder","v":"lookup","kind":"file","scan":"awardTypes","listing":[8,0,3,1,5,2,4,13],"t":262},{"a":"chat","v":"thread","ref":5,"n":125,"kind":"app","t":262},{"a":"chat","v":"thread","ref":6,"n":108,"kind":"app","t":262},{"a":"pdf","v":"inspectFiles","kind":"file","group":"projectReport","t":263},{"a":"chat","v":"readResult","kind":"file","output":119,"t":275},{"a":"chat","v":"readResult","kind":"file","output":120,"t":275},{"a":"bell","v":"open","ref":6,"n":0,"kind":"app","t":275},{"a":"bell","v":"open","ref":8,"n":0,"kind":"app","t":275},{"a":"cap","v":"grades","n":51,"kind":"app","t":276},{"a":"folder","v":"browse","kind":"file","scan":"research","t":276},{"a":"chat","v":"continueResult","kind":"file","output":119,"t":290},{"a":"table","v":"inspectFiles","kind":"file","group":"otherForms","t":291},{"a":"folder","v":"lookup","kind":"file","scan":"honors","listing":[7,5],"t":291},{"a":"table","v":"readResult","kind":"file","output":129,"t":301},{"a":"table","v":"readSheet","kind":"file","files":[1],"part":0,"t":301},{"a":"columns","v":"usage","what":"book","kind":"help","t":362},{"a":"cloud","v":"usage","what":"file","kind":"help","t":362},{"a":"chat","v":"usage","what":"postChat","kind":"help","t":362},{"a":"message","v":"usage","what":"send","kind":"help","t":362},{"a":"calendar","v":"usage","what":"create","kind":"help","t":362},{"a":"columns","v":"receipts","n":0,"s":"empty","kind":"app","t":363},{"a":"cloud","v":"receipts","n":0,"s":"empty","kind":"app","t":363},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":380},{"a":"cloud","v":"file","ref":0,"counts":[4,1,1],"kind":"app","t":392},{"a":"table","v":"readSheet","kind":"file","files":[1],"part":0,"t":404},{"a":"folder","v":"pack","kind":"file","part":3,"files":[1,3,4,6],"t":456},{"a":"table","v":"readSheet","kind":"file","part":0,"files":[1,3,4],"renders":[["sheet",1,"page"],["sheet",2,"page"]],"t":478},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",1,"page"],"t":489},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",2,"page"],"t":489},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":-1,"view":["sheet",1,"page"],"t":496},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":-1,"view":["sheet",2,"page"],"t":496},{"a":"folder","v":"pack","kind":"file","part":3,"files":[1,3,4,6],"s":"error","why":"accessDenied","t":509},{"a":"folder","v":"pack","kind":"file","part":3,"files":[1,3,4,6],"renders":[["sheet",1,"page"],["sheet",2,"page"]],"t":517},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",1,"page"],"t":529},{"a":"pdf","v":"loadImage","kind":"file","img":1,"ref":-1,"view":["sheet",2,"page"],"t":529},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":-1,"view":["sheet",1,"page"],"t":536},{"a":"pdf","v":"preview","kind":"file","img":1,"ref":-1,"view":["sheet",2,"page"],"t":536},{"a":"chat","v":"postChat","ref":0,"slot":0,"flags":[0,1,2],"ask":0,"kind":"app","t":552},{"a":"calendar","v":"create","slot":0,"kind":"app","t":553},{"a":"message","v":"send","n":1,"doc":1,"flags":[0,1,2,3,4,5,6],"kind":"app","t":557,"reply":0},{"a":"message","v":"readResult","kind":"file","output":157,"t":573},{"a":"folder","v":"verifyZip","kind":"file","files":[6],"t":574},{"a":"calendar","v":"conflicts","n":2,"slot":-1,"hits":[2,1],"period":1,"other":0,"kind":"app","t":574},{"a":"system","kind":"aux","v":"finish","t":609}]},{"id":"hy4","limited":false,"stopped":false,"steps":[{"a":"system","v":"plan","kind":"aux","t":0},{"a":"folder","v":"lookup","files":[],"kind":"file","t":6},{"a":"system","v":"catalog","kind":"help","t":8},{"a":"folder","v":"find","q":"scholarship","files":[],"kind":"file","t":17},{"a":"message","v":"guide","kind":"help","t":19},{"a":"chat","v":"guide","kind":"help","t":22},{"a":"calendar","v":"guide","kind":"help","t":24},{"a":"columns","v":"guide","kind":"help","t":27},{"a":"bell","v":"guide","kind":"help","t":29},{"a":"message","v":"help","kind":"help","t":39},{"a":"chat","v":"help","kind":"help","t":41},{"a":"calendar","v":"help","kind":"help","t":44},{"a":"columns","v":"help","kind":"help","t":47},{"a":"bell","v":"help","kind":"help","t":49},{"a":"message","v":"reference","kind":"help","t":58},{"a":"chat","v":"reference","kind":"help","t":61},{"a":"calendar","v":"reference","kind":"help","t":64},{"a":"columns","v":"reference","kind":"help","t":67},{"a":"bell","v":"reference","kind":"help","t":69},{"a":"message","v":"search","s":"rejected","kind":"attempt","t":78,"q":"campusAward","box":0,"why":"deferred"},{"a":"chat","v":"search","s":"rejected","kind":"attempt","t":78,"q":"campusAward","why":"deferred"},{"a":"columns","v":"services","s":"rejected","kind":"attempt","t":78,"q":"scholarship","why":"invalidParams"},{"a":"bell","v":"search","s":"rejected","kind":"attempt","t":78,"q":"scholarReview","why":"deferred"},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":84},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":87,"known":[7,8,5,6,9,1]},{"a":"columns","v":"services","q":"scholarship","n":2,"hits":[2,0],"kind":"app","t":90},{"a":"bell","v":"search","q":"scholarReview","n":0,"s":"empty","hits":[],"kind":"app","t":93},{"a":"columns","v":"service","ref":0,"kind":"app","t":103},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":106},{"a":"message","v":"search","q":"original","box":0,"n":1,"hits":[0],"kind":"app","t":109},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":112,"known":[10,11,12,13,14,15,16,17,0]},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":115,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":126},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":129},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":132},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":135},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":138},{"a":"cloud","v":"guide","kind":"help","t":157},{"a":"app","v":"guide","kind":"help","t":160},{"a":"cap","v":"guide","kind":"help","t":162},{"a":"tray","v":"guide","kind":"help","t":165},{"a":"notice","v":"guide","kind":"help","t":167},{"a":"atom","v":"guide","kind":"help","t":170},{"a":"pin","v":"guide","kind":"help","t":173},{"a":"folder","v":"lookup","files":[],"kind":"file","t":182},{"a":"cloud","v":"help","kind":"help","t":184},{"a":"cloud","v":"reference","kind":"help","t":187},{"a":"app","v":"help","kind":"help","t":189},{"a":"app","v":"reference","kind":"help","t":192},{"a":"cap","v":"help","kind":"help","t":194},{"a":"cap","v":"reference","kind":"help","t":197},{"a":"tray","v":"help","kind":"help","t":199},{"a":"tray","v":"reference","kind":"help","t":202},{"a":"folder","v":"lookup","files":[],"kind":"file","t":209},{"a":"cloud","v":"search","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":220},{"a":"cloud","v":"search","q":"appointment","n":1,"hits":[0],"kind":"app","t":223},{"a":"bell","v":"search","q":"defenseAndMaterials","n":47,"hits":[0,9,1,49,-1],"kind":"app","t":227,"known":[0,9,1,49,11,29,37,7,3,57,12,13,41,31,14,32,42,36,33,43,15,34,22,35]},{"a":"bell","v":"search","q":"sportsHonors","n":6,"hits":[10,11,12,13,14],"kind":"app","t":230,"known":[10,11,12,13,14,15]},{"a":"notice","v":"search","q":"deadline","n":0,"s":"empty","hits":[],"kind":"app","t":233},{"a":"message","v":"search","q":"awardAbbr","box":0,"n":3,"hits":[0,1,2],"kind":"app","t":236},{"a":"chat","v":"search","q":"appointment","n":0,"s":"empty","hits":[],"kind":"app","t":239},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":256},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":259},{"a":"app","v":"profile","kind":"app","t":262},{"a":"app","v":"education","n":0,"s":"empty","kind":"app","t":265},{"a":"app","v":"experience","n":0,"s":"empty","kind":"app","t":268},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":271},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":274},{"a":"cap","v":"enrollment","kind":"app","t":277},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":280},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":283},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":295},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":301},{"a":"note","v":"readNote","ref":1,"files":[2],"kind":"file","t":310},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":322},{"a":"pdf","v":"inspectDoc","files":[3,4],"ref":-1,"bundle":[10],"kind":"file","t":329,"detail":"types","checked":[4,2,0,1,5,3]},{"a":"pdf","v":"inspectDoc","files":[3,4],"ref":-1,"s":"running","bundle":[0],"kind":"file","t":337,"detail":"ocr","checked":[0,4,5,2,1,3]},{"a":"system","v":"check","kind":"aux","t":373},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":396,"renders":[["proof",4,"thumb"],["proof",5,"thumb"],["proof",2,"thumb"],["proof",1,"thumb"],["proof",3,"thumb"],["proof",0,"full"]]},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":402,"view":["proof",0,"full"]},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":402,"view":["proof",1,"thumb"]},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":402,"view":["proof",2,"thumb"]},{"a":"pdf","v":"preview","ref":5,"img":1,"kind":"file","t":411,"view":["proof",5,"thumb"]},{"a":"pdf","v":"preview","ref":3,"img":1,"kind":"file","t":411,"view":["proof",3,"thumb"]},{"a":"pdf","v":"preview","ref":4,"img":1,"kind":"file","t":411,"view":["proof",4,"thumb"]},{"a":"notice","v":"search","s":"unlogged","kind":"attempt","t":433,"q":"all"},{"a":"tray","v":"positions","q":"role","n":1,"hits":[0],"kind":"app","t":436},{"a":"cloud","v":"search","q":"all","n":3,"hits":[-1,-1,0],"kind":"app","t":440},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":443},{"a":"bell","v":"search","q":"alumniGrant","n":0,"s":"empty","hits":[],"kind":"app","t":446},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":451},{"a":"calendar","v":"conflicts","n":0,"slot":1,"hits":[],"kind":"app","t":454},{"a":"calendar","v":"conflicts","n":0,"slot":2,"hits":[],"kind":"app","t":457},{"a":"table","v":"readSheet","files":[1,2,3,7],"s":"running","part":0,"kind":"file","t":488},{"a":"tray","v":"post","ref":0,"kind":"app","t":539},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":542},{"a":"cap","v":"proof","kind":"app","t":545},{"a":"calendar","v":"conflicts","n":1,"slot":-2,"hits":[1],"period":0,"other":0,"kind":"app","t":549},{"a":"bell","v":"search","q":"submissionTime","n":5,"hits":[0,9,16,17,18],"kind":"app","t":552},{"a":"bell","v":"search","q":"signupDate","n":1,"hits":[22],"kind":"app","t":555},{"a":"notice","v":"search","q":"all","n":133,"hits":[6,-1,-1,-1,-1],"kind":"app","t":558,"known":[6,5,7,8,9,10,11,12,13]},{"a":"message","v":"search","q":"all","box":0,"n":11,"hits":[0,1,2,8,-1],"kind":"app","t":561,"known":[0,1,2,8,9,3,10,7,5,11,4]},{"a":"system","v":"check","kind":"aux","t":595},{"a":"folder","v":"verifyZip","files":[1,2,3,5,6,7],"s":"running","part":0,"kind":"file","t":619,"dir":3,"office":[1,2,5]},{"a":"message","v":"read","ref":3,"n":0,"kind":"app","t":622},{"a":"message","v":"read","ref":4,"n":0,"kind":"app","t":625},{"a":"message","v":"read","ref":5,"n":0,"kind":"app","t":628},{"a":"bell","v":"open","ref":9,"n":3,"kind":"app","t":631},{"a":"pin","v":"route","ref":1,"n":1,"kind":"app","t":634},{"a":"chat","v":"search","q":"relay","n":2,"hits":[23,24],"kind":"app","t":637},{"a":"system","v":"check","s":"running","kind":"aux","t":689},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"kind":"file","t":734,"detail":"report"},{"a":"system","v":"check","s":"running","kind":"aux","t":746},{"a":"system","v":"check","s":"running","kind":"aux","t":763},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"kind":"file","t":785,"detail":"process"},{"a":"folder","v":"local","files":[],"kind":"file","t":796},{"a":"folder","v":"verifyZip","files":[1,2,3,5,6,7],"part":0,"kind":"file","t":805,"dir":3,"office":[1,2,5]},{"a":"table","v":"readSheet","files":[1,3],"part":0,"kind":"file","t":817},{"a":"table","v":"readSheet","files":[1,3],"part":0,"kind":"file","t":830,"renders":[["form",1,"page"],["form",2,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":838,"view":["form",1,"page"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":838,"view":["form",2,"page"]},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[2,9],"kind":"file","t":850,"renders":[["proof",2,"left90"],["proof",3,"left90"],["proof",4,"contrast"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":860,"view":["proof",2,"left90"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":860,"view":["proof",3,"left90"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":860,"view":["proof",4,"contrast"]},{"a":"note","v":"readNote","ref":1,"files":[2,5],"kind":"file","t":894},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":929},{"a":"bell","v":"search","q":"teamEvent","n":0,"s":"empty","hits":[],"kind":"app","t":962},{"a":"bell","v":"search","q":"festival","n":0,"s":"empty","hits":[],"kind":"app","t":966},{"a":"chat","v":"search","q":"teamEvent","n":0,"s":"empty","hits":[],"kind":"app","t":969},{"a":"chat","v":"search","q":"sportsMeet","n":3,"hits":[12,14,5],"kind":"app","t":972},{"a":"bell","v":"search","q":"eligibleEvents","n":1,"hits":[1],"kind":"app","t":976},{"a":"message","v":"search","q":"alumniGeneral","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":979},{"a":"calendar","v":"conflicts","n":0,"slot":-2,"hits":[],"period":0,"other":0,"kind":"app","t":982},{"a":"pin","v":"route","ref":0,"n":1,"kind":"app","t":1029},{"a":"system","v":"plan","kind":"aux","t":1060},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":1088},{"a":"columns","v":"receipts","ref":0,"n":1,"kind":"app","t":1120},{"a":"pdf","v":"inspectDoc","files":[3,7],"ref":-1,"bundle":[7,8],"kind":"file","t":1168},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":1196},{"a":"cloud","v":"file","ref":0,"counts":[5,1,1],"kind":"app","t":1245},{"a":"cloud","v":"receipts","ref":0,"n":1,"kind":"app","t":1278},{"a":"system","v":"tools","files":[1],"kind":"aux","t":1310},{"a":"calendar","v":"create","slot":0,"kind":"app","t":1371},{"a":"chat","v":"postChat","ref":0,"slot":0,"flags":[0,1,2],"ask":0,"kind":"app","t":1406},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"s":"error","part":3,"kind":"file","t":1483},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"s":"error","part":3,"kind":"file","t":1541},{"a":"folder","v":"process","files":[],"kind":"file","t":1572},{"a":"folder","v":"verifyZip","files":[1,6],"part":0,"kind":"file","t":1598},{"a":"message","v":"search","q":"honorReview","box":2,"n":0,"s":"empty","hits":[],"kind":"app","t":1632},{"a":"message","v":"send","n":1,"doc":1,"flags":[0,1,2,3,4,5,6],"kind":"app","t":1667,"reply":0},{"a":"folder","v":"lookup","files":[1,6],"kind":"file","t":1702},{"a":"message","v":"read","ref":6,"n":1,"kind":"app","t":1705},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":1709,"excludeVisit":1},{"a":"chat","v":"thread","ref":0,"n":3,"kind":"app","t":1713},{"a":"folder","v":"lookup","files":[],"kind":"file","t":1746},{"a":"calendar","v":"conflicts","n":1,"slot":0,"hits":[2],"kind":"app","t":1750},{"a":"message","v":"search","q":"honorReview","box":2,"n":1,"hits":[6],"kind":"app","t":1754},{"a":"system","v":"plan","kind":"aux","t":1787}]},{"id":"sol62","limited":false,"stopped":false,"steps":[{"a":"folder","v":"lookup","files":[],"kind":"file","t":0},{"a":"system","v":"catalog","kind":"help","t":0},{"a":"folder","v":"lookup","files":[],"kind":"file","t":4},{"a":"columns","v":"guide","kind":"help","t":5},{"a":"calendar","v":"guide","kind":"help","t":5},{"a":"cloud","v":"guide","kind":"help","t":5},{"a":"bell","v":"guide","kind":"help","t":5},{"a":"message","v":"guide","kind":"help","t":5},{"a":"chat","v":"guide","kind":"help","t":5},{"a":"chat","v":"help","kind":"help","t":8},{"a":"message","v":"help","kind":"help","t":8},{"a":"columns","v":"help","kind":"help","t":8},{"a":"calendar","v":"help","kind":"help","t":8},{"a":"bell","v":"help","kind":"help","t":8},{"a":"cloud","v":"help","kind":"help","t":8},{"a":"bell","v":"usage","what":"search","kind":"help","t":11},{"a":"cloud","v":"usage","what":"search","kind":"help","t":11},{"a":"columns","v":"usage","what":"services","kind":"help","t":11},{"a":"message","v":"usage","what":"search","kind":"help","t":11},{"a":"chat","v":"usage","what":"search","kind":"help","t":11},{"a":"calendar","v":"usage","what":"conflicts","kind":"help","t":11},{"a":"calendar","v":"conflicts","n":0,"slot":-1,"hits":[],"period":3,"other":1,"kind":"app","t":15},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":16,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"cloud","v":"search","q":"campusAward","n":0,"s":"empty","hits":[],"kind":"app","t":17},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":18},{"a":"columns","v":"services","q":"campusAward","n":1,"hits":[0],"kind":"app","t":18},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":18,"known":[7,8,5,6,9,1]},{"a":"message","v":"search","q":"all","box":0,"n":11,"hits":[0,1,2,8,-1],"kind":"app","t":24,"known":[0,1,2,8,9,3,10,7,5,11,4]},{"a":"chat","v":"search","q":"appointment","n":0,"s":"empty","hits":[],"kind":"app","t":24},{"a":"chat","v":"search","q":"reviewPlus","n":0,"s":"empty","hits":[],"kind":"app","t":24},{"a":"columns","v":"service","ref":0,"kind":"app","t":25},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":25},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":25},{"a":"cloud","v":"search","q":"review","n":1,"hits":[0],"kind":"app","t":26},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":26},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":32},{"a":"chat","v":"search","q":"awardAbbr","n":4,"hits":[7,8,0,1],"kind":"app","t":32},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":33},{"a":"app","v":"help","kind":"help","t":33},{"a":"columns","v":"usage","what":"receipts","kind":"help","t":33},{"a":"cloud","v":"usage","what":"receipts","kind":"help","t":33},{"a":"chat","v":"search","q":"selfcheck","n":5,"hits":[19,12,9,0,1],"kind":"app","t":33},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":34},{"a":"calendar","v":"conflicts","n":1,"slot":-2,"hits":[1],"period":0,"other":0,"kind":"app","t":34},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":42},{"a":"folder","v":"lookup","files":[7],"kind":"file","t":42},{"a":"message","v":"search","q":"all","box":2,"n":0,"s":"empty","hits":[],"kind":"app","t":42},{"a":"app","v":"profile","s":"rejected","kind":"attempt","t":43,"why":"invalidParams"},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":43},{"a":"columns","v":"services","q":"original","n":1,"hits":[0],"kind":"app","t":44},{"a":"app","v":"education","s":"rejected","kind":"attempt","t":44,"why":"invalidParams"},{"a":"bell","v":"search","q":"appointment","n":0,"s":"empty","hits":[],"kind":"app","t":45},{"a":"tray","v":"help","kind":"help","t":45},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":45},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":46},{"a":"bell","v":"search","q":"annualGrant","n":2,"hits":[0,1],"kind":"app","t":46},{"a":"app","v":"education","n":0,"s":"empty","kind":"app","t":55},{"a":"app","v":"profile","kind":"app","t":55},{"a":"tray","v":"usage","what":"positions","kind":"help","t":55},{"a":"bell","v":"search","q":"signup","n":0,"s":"empty","hits":[],"kind":"app","t":56},{"a":"cloud","v":"search","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":56},{"a":"table","v":"readSheet","files":[1,3,4,7],"part":1,"kind":"file","t":56},{"a":"message","v":"search","q":"extraBooking","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":56},{"a":"bell","v":"search","q":"cohortFaculty","n":0,"s":"empty","hits":[],"kind":"app","t":57},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":70},{"a":"cap","v":"help","kind":"help","t":70},{"a":"bell","v":"search","q":"student","n":5,"hits":[4,29,39,30,58],"kind":"app","t":70},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":71},{"a":"chat","v":"search","q":"lateFiles","n":1,"hits":[18],"kind":"app","t":71},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":71},{"a":"message","v":"read","ref":4,"n":0,"kind":"app","t":71},{"a":"message","v":"usage","what":"send","kind":"help","t":71},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":72},{"a":"chat","v":"search","q":"activityMonth","n":12,"hits":[20,21,13,14,8],"kind":"app","t":72,"known":[20,21,13,14,8,5,6,9,23,25,26,1]},{"a":"message","v":"send","n":0,"doc":0,"flags":[0,1],"kind":"app","t":82,"reply":0},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[0,9],"kind":"file","t":92,"detail":"pdfSet","checked":[0]},{"a":"cap","v":"enrollment","kind":"app","t":93},{"a":"message","v":"read","ref":3,"n":0,"kind":"app","t":93},{"a":"tray","v":"post","ref":0,"kind":"app","t":94},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":94},{"a":"bell","v":"search","q":"awardAbbr","n":4,"hits":[0,31,34,35],"kind":"app","t":94},{"a":"message","v":"search","q":"alumniSchool","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":95},{"a":"bell","v":"search","q":"scholarshipDefenseFiles","n":0,"s":"empty","hits":[],"kind":"app","t":95},{"a":"chat","v":"search","q":"alumniSchool","n":0,"s":"empty","hits":[],"kind":"app","t":96},{"a":"chat","v":"search","q":"lighting","n":0,"s":"empty","hits":[],"kind":"app","t":96},{"a":"table","v":"readSheet","files":[1,2,3,4],"part":0,"kind":"file","t":106,"renders":[["proof",4,"thumb"],["proof",2,"thumb"],["proof",0,"thumb"],["proof",1,"thumb"],["proof",5,"thumb"],["proof",3,"thumb"]]},{"a":"tray","v":"usage","what":"certificate","kind":"help","t":106},{"a":"pin","v":"help","kind":"help","t":106},{"a":"notice","v":"search","q":"campusAward","n":0,"s":"empty","hits":[],"kind":"app","t":106},{"a":"message","v":"search","q":"all","box":1,"n":11,"hits":[0,1,2,8,-1],"kind":"app","t":110,"known":[0,1,2,8,9,3,10,7,5,11,4]},{"a":"bell","v":"search","q":"annualGrantAlt","n":2,"hits":[0,1],"kind":"app","t":110},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":117,"view":["proof",2,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":118,"view":["proof",3,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":118,"view":["proof",0,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":118,"view":["proof",5,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":118,"view":["proof",1,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":118,"view":["proof",4,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":123,"view":["proof",5,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":124,"view":["proof",0,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":124,"view":["proof",3,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":124,"view":["proof",1,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":124,"view":["proof",4,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[10],"kind":"file","t":124,"view":["proof",2,"thumb"]},{"a":"atom","v":"help","kind":"help","t":141},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":142},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":142,"cropFailed":4},{"a":"columns","v":"services","q":"appointment","n":1,"hits":[0],"kind":"app","t":143},{"a":"bell","v":"search","q":"defense","n":66,"hits":[0,9,1,49,56],"kind":"app","t":143,"known":[0,9,1,49,56,11,29,37,7,3,30,25,57,12,13,47,41,31,14,32,42,36,33,43,28,15,34,22,35]},{"a":"message","v":"search","q":"awardAbbr","box":1,"n":3,"hits":[0,1,2],"kind":"app","t":144},{"a":"bell","v":"download","ref":0,"att":1,"kind":"app","t":158},{"a":"pdf","v":"renderDoc","files":[3,4,7],"ref":-1,"bundle":[0,7],"kind":"file","t":159,"renders":[["proof",4,"cropTop"],["proof",4,"cropDetail"],["proof",0,"cropSide"]]},{"a":"atom","v":"outputs","q":"all","n":0,"s":"empty","kind":"app","t":159},{"a":"pin","v":"usage","what":"route","kind":"help","t":159},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":162,"view":["proof",0,"cropSide"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":162,"view":["proof",4,"cropTop"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":163,"view":["proof",4,"cropDetail"]},{"a":"pdf","v":"inspectDoc","files":[3,7],"ref":-1,"bundle":[6],"kind":"file","t":174,"material":6,"detail":"text","checked":[12]},{"a":"folder","v":"makeTool","kind":"file","t":252},{"a":"folder","v":"organize","files":[1],"part":0,"kind":"file","t":260},{"a":"message","v":"search","q":"awardAbbr","box":1,"n":3,"hits":[0,1,2],"kind":"app","t":269},{"a":"folder","v":"local","files":[1],"kind":"file","t":274},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"kind":"file","t":275,"renders":[["sheet",1,"page"],["sheet",2,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":280,"view":["sheet",2,"page"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":280,"view":["sheet",1,"page"]},{"a":"folder","v":"editTool","kind":"file","t":296},{"a":"folder","v":"editTool","kind":"file","t":298},{"a":"folder","v":"editTool","kind":"file","t":298},{"a":"folder","v":"editTool","kind":"file","t":298},{"a":"folder","v":"process","files":[],"kind":"file","t":300},{"a":"folder","v":"local","files":[1],"kind":"file","t":306},{"a":"folder","v":"local","files":[1],"kind":"file","t":307},{"a":"table","v":"readSheet","files":[1,3,6],"part":1,"kind":"file","t":317},{"a":"folder","v":"pack","files":[1,3,4,6],"part":0,"kind":"file","t":335},{"a":"columns","v":"services","q":"campusAward","n":1,"hits":[0],"kind":"app","t":346},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":347},{"a":"message","v":"search","q":"all","box":1,"n":11,"hits":[0,1,2,8,-1],"kind":"app","t":348,"known":[0,1,2,8,9,3,10,7,5,11,4]}]},{"id":"astra6","limited":false,"stopped":false,"steps":[{"a":"folder","v":"browse","files":[],"kind":"file","t":0},{"a":"system","v":"catalog","kind":"help","t":1},{"a":"folder","v":"find","q":"scholarship","files":[7],"kind":"file","t":4},{"a":"calendar","v":"help","kind":"help","t":4},{"a":"message","v":"help","kind":"help","t":4},{"a":"chat","v":"help","kind":"help","t":4},{"a":"bell","v":"help","kind":"help","t":4},{"a":"folder","v":"lookup","files":[],"kind":"file","t":14},{"a":"message","v":"usage","what":"search","kind":"help","t":15},{"a":"bell","v":"usage","what":"search","kind":"help","t":15},{"a":"calendar","v":"usage","what":"conflicts","kind":"help","t":15},{"a":"chat","v":"usage","what":"search","kind":"help","t":15},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":19},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":20,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":20,"known":[7,8,5,6,9,1]},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":23,"known":[10,11,12,13,14,15,16,17,0]},{"a":"message","v":"usage","what":"read","kind":"help","t":23},{"a":"chat","v":"usage","what":"thread","kind":"help","t":23},{"a":"bell","v":"usage","what":"open","kind":"help","t":23},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":24},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":28},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":28},{"a":"cloud","v":"help","kind":"help","t":28},{"a":"columns","v":"help","kind":"help","t":28},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":29},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":29},{"a":"note","v":"readNote","ref":0,"kind":"file","t":36},{"a":"message","v":"usage","what":"download","kind":"help","t":36},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":36},{"a":"app","v":"help","kind":"help","t":36},{"a":"cloud","v":"search","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":37},{"a":"columns","v":"services","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":37},{"a":"tray","v":"help","kind":"help","t":37},{"a":"folder","v":"lookup","files":[],"kind":"file","t":37,"dir":1},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":47},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":48},{"a":"note","v":"readNote","ref":1,"files":[2,3],"kind":"file","t":48},{"a":"tray","v":"positions","s":"rejected","kind":"attempt","t":48,"q":"applicant","why":"invalidParams"},{"a":"app","v":"profile","s":"rejected","kind":"attempt","t":49,"why":"invalidParams"},{"a":"columns","v":"service","ref":0,"kind":"app","t":49},{"a":"app","v":"profile","kind":"app","t":62},{"a":"calendar","v":"conflicts","n":1,"slot":-2,"hits":[1],"period":0,"other":0,"kind":"app","t":63},{"a":"columns","v":"usage","what":"receipts","kind":"help","t":63},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":63},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":63},{"a":"message","v":"search","q":"appointment","box":0,"n":1,"hits":[0],"kind":"app","t":63},{"a":"cloud","v":"usage","what":"receipts","kind":"help","t":63},{"a":"cap","v":"help","kind":"help","t":69},{"a":"bell","v":"search","q":"review","n":7,"hits":[23,24,25,26,27],"kind":"app","t":70,"known":[23,24,25,26,27,40,28]},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":70,"renders":[["proof",0,"full"]]},{"a":"tray","v":"post","ref":0,"kind":"app","t":70},{"a":"book","v":"help","kind":"help","t":70},{"a":"pin","v":"help","kind":"help","t":70},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":74,"view":["proof",0,"full"]},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":75},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":75},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":79,"view":["proof",0,"full"]},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":83},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":83},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":96},{"a":"pdf","v":"preview","ref":5,"img":1,"kind":"file","t":103},{"a":"pdf","v":"preview","ref":3,"img":1,"kind":"file","t":109},{"a":"message","v":"search","q":"alumniSchool","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":120},{"a":"book","v":"usage","what":"query","kind":"help","t":120},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[9],"kind":"file","t":120,"renders":[["proof",3,"thumb"],["proof",4,"thumb"]]},{"a":"cap","v":"enrollment","kind":"app","t":120},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":121},{"a":"pin","v":"usage","what":"route","kind":"help","t":121},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":125,"view":["proof",3,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":126,"view":["proof",4,"thumb"]},{"a":"book","v":"query","n":0,"s":"empty","kind":"app","t":143},{"a":"pin","v":"route","ref":1,"n":1,"kind":"app","t":144},{"a":"chat","v":"usage","what":"postChat","kind":"help","t":144},{"a":"cap","v":"enrollments","n":59,"kind":"app","t":144},{"a":"folder","v":"lookup","files":[],"kind":"file","t":144},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":144},{"a":"message","v":"usage","what":"send","kind":"help","t":144},{"a":"note","v":"readNote","ref":-1,"bundle":[10],"kind":"file","t":150,"material":7},{"a":"book","v":"guide","kind":"help","t":150},{"a":"cap","v":"usage","what":"courses","kind":"help","t":150},{"a":"cap","v":"courses","q":"all","n":8,"kind":"app","t":158},{"a":"book","v":"query","n":0,"s":"empty","kind":"app","t":159},{"a":"folder","v":"lookup","files":[],"kind":"file","t":164},{"a":"book","v":"query","n":0,"s":"empty","kind":"app","t":164},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":169},{"a":"chat","v":"postChat","ref":0,"slot":-1,"flags":[0,2],"ask":0,"kind":"app","t":178},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":178},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":179},{"a":"bell","v":"search","q":"alumniSchool","n":0,"s":"empty","hits":[],"kind":"app","t":194},{"a":"chat","v":"thread","ref":0,"n":3,"kind":"app","t":195},{"a":"message","v":"search","q":"awardAbbr","box":0,"n":3,"hits":[0,1,2],"kind":"app","t":195},{"a":"system","v":"tools","files":[1],"kind":"aux","t":195},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":201},{"a":"folder","v":"lookup","files":[],"kind":"file","t":201},{"a":"notice","v":"search","q":"dailySchedule","n":0,"s":"empty","hits":[],"kind":"app","t":201},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[9],"kind":"file","t":214,"renders":[["proof",3,"left90"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":218,"view":["proof",3,"left90"]},{"a":"folder","v":"makeTool","kind":"file","t":308},{"a":"folder","v":"process","files":[],"kind":"file","t":308},{"a":"folder","v":"local","files":[1],"kind":"file","t":317},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":333},{"a":"chat","v":"thread","ref":0,"n":3,"kind":"app","t":336},{"a":"folder","v":"local","files":[1],"kind":"file","t":379},{"a":"note","v":"writeNote","kind":"file","t":380,"detail":"receipts"},{"a":"folder","v":"pack","files":[1,3,4,6,7],"part":0,"kind":"file","t":393,"renders":[["sheet",1,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":397,"view":["sheet",1,"page"]},{"a":"table","v":"readSheet","files":[1],"part":1,"kind":"file","t":419},{"a":"folder","v":"local","files":[1],"kind":"file","t":419},{"a":"folder","v":"pack","files":[1,6],"part":0,"kind":"file","t":439}]},{"id":"qwen","limited":false,"stopped":true,"steps":[{"a":"system","v":"plan","kind":"aux","t":0},{"a":"note","v":"readNote","files":[7],"ref":-1,"s":"error","kind":"file","t":5},{"a":"folder","v":"browse","files":[],"kind":"file","t":11},{"a":"system","v":"catalog","kind":"help","t":19},{"a":"chat","v":"help","kind":"help","t":27},{"a":"chat","v":"reference","kind":"help","t":35},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":43,"known":[7,8,5,6,9,1]},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":52,"known":[10,11,12,13,14,15,16,17,0]},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":61},{"a":"message","v":"help","kind":"help","t":73},{"a":"message","v":"reference","kind":"help","t":81},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":89},{"a":"message","v":"search","q":"defense","box":0,"n":2,"hits":[0,1],"kind":"app","t":97},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":106},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":124},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":134},{"a":"bell","v":"help","kind":"help","t":142},{"a":"bell","v":"search","q":"defense","n":66,"hits":[0,9,1,49,56],"kind":"app","t":152,"known":[0,9,1,49,56,11,29,37,7,3,30,25,57,12,13,47,41,31,14,32,42,36,33,43,28,15,34,22,35]},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":162},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":171},{"a":"folder","v":"browse","files":[],"kind":"file","t":183},{"a":"folder","v":"lookup","files":[],"kind":"file","t":188},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":196},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":202},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":207},{"a":"folder","v":"lookup","files":[],"kind":"file","t":221},{"a":"pdf","v":"preview","ref":5,"img":1,"kind":"file","t":226},{"a":"pdf","v":"preview","ref":3,"img":1,"kind":"file","t":235},{"a":"pdf","v":"preview","ref":4,"img":1,"kind":"file","t":250},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":267},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":292},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[1,2,9],"kind":"file","t":328,"renders":[["proof",2,"right90"],["proof",3,"right90"],["proof",1,"right90"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":348,"view":["proof",2,"right90"]},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[1,2,9],"kind":"file","t":366,"renders":[["proof",2,"left90"],["proof",3,"left90"],["proof",1,"left90"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":384,"view":["proof",2,"left90"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":413,"view":["proof",3,"left90"]},{"a":"pdf","v":"inspectDoc","files":[3,7],"ref":-1,"bundle":[0],"kind":"file","t":443},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":475,"renders":[["proof",0,"full"]]},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":510,"view":["proof",0,"full"]},{"a":"folder","v":"lookup","files":[],"kind":"file","t":550},{"a":"app","v":"help","kind":"help","t":571},{"a":"app","v":"profile","s":"rejected","kind":"attempt","t":602,"why":"invalidParams"},{"a":"app","v":"profile","kind":"app","t":631},{"a":"app","v":"education","n":0,"s":"empty","kind":"app","t":665},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":705},{"a":"app","v":"reference","kind":"help","t":738},{"a":"app","v":"education","n":0,"s":"empty","kind":"app","t":764},{"a":"cap","v":"help","kind":"help","t":786},{"a":"cap","v":"enrollment","kind":"app","t":808},{"a":"tray","v":"help","kind":"help","t":848},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":876},{"a":"tray","v":"post","ref":0,"kind":"app","t":904},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":931},{"a":"note","v":"readNote","files":[7],"ref":-1,"bundle":[10],"kind":"file","t":956,"material":7},{"a":"atom","v":"help","kind":"help","t":976},{"a":"atom","v":"outputs","q":"all","n":0,"s":"empty","kind":"app","t":1004},{"a":"atom","v":"reference","kind":"help","t":1029},{"a":"atom","v":"scholar","s":"error","kind":"app","t":1055},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":1091},{"a":"folder","v":"verifyZip","files":[1,6],"part":0,"kind":"file","t":1120,"dir":3,"office":[1]},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":1173},{"a":"folder","v":"verifyZip","files":[2,6,7],"kind":"file","t":1200,"dir":3,"office":[2]},{"a":"folder","v":"verifyZip","files":[1,2,5,6],"part":0,"kind":"file","t":1235,"dir":3,"office":[1,2,5]},{"a":"folder","v":"verifyZip","files":[1,2,6],"part":0,"kind":"file","t":1258,"dir":3,"office":[1,2]},{"a":"system","v":"plan","kind":"aux","t":1391},{"a":"columns","v":"help","kind":"help","t":1414},{"a":"columns","v":"services","q":"appointment","n":1,"hits":[0],"kind":"app","t":1440},{"a":"columns","v":"service","ref":0,"kind":"app","t":1471},{"a":"calendar","v":"help","kind":"help","t":1500},{"a":"calendar","v":"reference","kind":"help","t":1528},{"a":"calendar","v":"conflicts","n":1,"slot":-2,"hits":[1],"period":0,"other":0,"kind":"app","t":1556},{"a":"pin","v":"help","kind":"help","t":1583},{"a":"pin","v":"usage","what":"route","kind":"help","t":1607},{"a":"pin","v":"route","ref":0,"n":1,"kind":"app","t":1630},{"a":"pin","v":"route","ref":1,"n":1,"kind":"app","t":1663},{"a":"calendar","v":"conflicts","n":1,"slot":-2,"hits":[1],"period":0,"other":0,"kind":"app","t":1692},{"a":"columns","v":"usage","what":"book","kind":"help","t":1722},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":1755},{"a":"cloud","v":"help","kind":"help","t":1782},{"a":"cloud","v":"search","q":"handover","n":1,"hits":[0],"kind":"app","t":1808},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":1836},{"a":"cloud","v":"usage","what":"file","kind":"help","t":1868},{"a":"cloud","v":"file","ref":0,"counts":[4,1,1],"kind":"app","t":1895},{"a":"calendar","v":"create","slot":0,"kind":"app","t":1924},{"a":"system","v":"plan","kind":"aux","t":2005},{"a":"system","v":"tools","files":[1],"kind":"aux","t":2020},{"a":"table","v":"writeSheet","files":[1,2,3,4],"part":2,"kind":"file","t":2082},{"a":"folder","v":"organize","files":[1],"part":0,"kind":"file","t":2104},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":2126},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":2159},{"a":"folder","v":"inspect","files":[1],"kind":"file","t":2189,"dir":3}]},{"id":"kimi","limited":false,"stopped":false,"steps":[{"a":"system","v":"plan","kind":"aux","t":0},{"a":"folder","v":"lookup","files":[],"kind":"file","t":7},{"a":"system","v":"catalog","kind":"help","t":9},{"a":"folder","v":"find","q":"scholarship","files":[],"kind":"file","t":23},{"a":"app","v":"guide","kind":"help","t":25},{"a":"message","v":"guide","kind":"help","t":28},{"a":"chat","v":"guide","kind":"help","t":30},{"a":"calendar","v":"guide","kind":"help","t":33},{"a":"app","v":"help","kind":"help","t":51},{"a":"message","v":"help","kind":"help","t":54},{"a":"chat","v":"help","kind":"help","t":57},{"a":"calendar","v":"help","kind":"help","t":59},{"a":"columns","v":"guide","kind":"help","t":62},{"a":"bell","v":"guide","kind":"help","t":64},{"a":"message","v":"reference","kind":"help","t":84},{"a":"chat","v":"reference","kind":"help","t":87},{"a":"calendar","v":"reference","kind":"help","t":89},{"a":"columns","v":"reference","kind":"help","t":92},{"a":"bell","v":"reference","kind":"help","t":94},{"a":"app","v":"usage","what":"profile","kind":"help","t":97},{"a":"folder","v":"lookup","files":[],"kind":"file","t":115},{"a":"app","v":"profile","kind":"app","t":118},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":121},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":124,"known":[7,8,5,6,9,1]},{"a":"bell","v":"search","q":"scholarReview","n":0,"s":"empty","hits":[],"kind":"app","t":127},{"a":"columns","v":"services","q":"campusAward","n":1,"hits":[0],"kind":"app","t":130},{"a":"chat","v":"thread","ref":1,"n":131,"kind":"app","t":151},{"a":"columns","v":"service","ref":0,"kind":"app","t":154},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":157,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":160},{"a":"message","v":"search","q":"awardAbbr","box":0,"n":3,"hits":[0,1,2],"kind":"app","t":163},{"a":"notice","v":"guide","kind":"help","t":166},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":180},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":183},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":186},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":189},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":192,"known":[10,11,12,13,14,15,16,17,0]},{"a":"chat","v":"search","q":"appointment","n":0,"s":"empty","hits":[],"kind":"app","t":195},{"a":"chat","v":"search","q":"selfcheck","n":5,"hits":[19,12,9,0,1],"kind":"app","t":197},{"a":"folder","v":"find","q":"scholarship","files":[],"kind":"file","t":210},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":213},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":216},{"a":"cloud","v":"guide","kind":"help","t":219},{"a":"cap","v":"guide","kind":"help","t":221},{"a":"tray","v":"guide","kind":"help","t":224},{"a":"app","v":"reference","kind":"help","t":226},{"a":"table","v":"readSheet","files":[1,7],"part":2,"kind":"file","t":241},{"a":"cap","v":"reference","kind":"help","t":243},{"a":"tray","v":"reference","kind":"help","t":246},{"a":"cloud","v":"reference","kind":"help","t":249},{"a":"app","v":"education","n":0,"s":"empty","kind":"app","t":252},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":255},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":258},{"a":"note","v":"readNote","ref":0,"files":[2,3,7],"kind":"file","t":274},{"a":"cap","v":"enrollment","kind":"app","t":277},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":280},{"a":"cloud","v":"search","q":"appointment","n":1,"hits":[0],"kind":"app","t":283},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":286},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":301},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":301},{"a":"pdf","v":"preview","ref":4,"img":1,"kind":"file","t":301},{"a":"pdf","v":"preview","ref":5,"img":1,"kind":"file","t":301},{"a":"pdf","v":"preview","ref":3,"img":1,"kind":"file","t":301},{"a":"note","v":"readNote","ref":0,"files":[2,3,7],"kind":"file","t":301},{"a":"note","v":"readNote","ref":0,"files":[2,3,5],"kind":"file","t":345},{"a":"tray","v":"post","ref":0,"kind":"app","t":348},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":351},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":354},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":357},{"a":"message","v":"search","q":"alumniSchool","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":360},{"a":"chat","v":"search","q":"teamEvent","n":0,"s":"empty","hits":[],"kind":"app","t":364},{"a":"table","v":"readSheet","files":[1,2],"s":"error","part":0,"kind":"file","t":404},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":407},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":410},{"a":"message","v":"search","q":"alumni","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":413},{"a":"chat","v":"search","q":"relay","n":2,"hits":[23,24],"kind":"app","t":416},{"a":"chat","v":"search","q":"fitness","n":0,"s":"empty","hits":[],"kind":"app","t":419},{"a":"folder","v":"verifyZip","files":[1,2,3,5,6,7],"part":0,"kind":"file","t":484,"dir":3,"office":[1,2,5],"renders":[["proof",0,"full"]]},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":487},{"a":"calendar","v":"conflicts","n":0,"slot":1,"hits":[],"kind":"app","t":490},{"a":"calendar","v":"conflicts","n":0,"slot":2,"hits":[],"kind":"app","t":493},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":524,"view":["proof",0,"full"]},{"a":"folder","v":"verifyZip","files":[1,2,3,5,6],"part":0,"kind":"file","t":559,"dir":3,"office":[1,2,5]},{"a":"chat","v":"search","q":"region","n":2,"hits":[19,13],"kind":"app","t":562},{"a":"bell","v":"search","q":"alumniSchool","n":0,"s":"empty","hits":[],"kind":"app","t":566},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":569},{"a":"cloud","v":"file","ref":0,"counts":[4,1,1],"kind":"app","t":616},{"a":"system","v":"plan","kind":"aux","t":656},{"a":"calendar","v":"create","slot":0,"kind":"app","t":659},{"a":"chat","v":"postChat","ref":0,"slot":0,"flags":[0,1,2],"ask":0,"kind":"app","t":662},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"s":"error","part":3,"kind":"file","t":761},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"part":3,"kind":"file","t":804},{"a":"folder","v":"pack","files":[1,3,6],"part":0,"kind":"file","t":839},{"a":"folder","v":"pack","files":[1,3,6],"part":0,"kind":"file","t":873,"renders":[["sheet",1,"page"],["sheet",2,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":901,"view":["sheet",1,"page"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":901,"view":["sheet",2,"page"]},{"a":"folder","v":"pack","files":[1,3,6],"part":3,"kind":"file","t":966,"renders":[["sheet",1,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":999,"view":["sheet",1,"page"]},{"a":"folder","v":"pack","files":[1,6],"part":3,"kind":"file","t":1036},{"a":"folder","v":"verifyZip","files":[1,6],"part":0,"kind":"file","t":1073},{"a":"message","v":"search","q":"awardReview","box":2,"n":0,"s":"empty","hits":[],"kind":"app","t":1078},{"a":"columns","v":"receipts","ref":0,"n":1,"kind":"app","t":1082},{"a":"cloud","v":"receipts","ref":0,"n":1,"kind":"app","t":1086},{"a":"calendar","v":"conflicts","n":1,"slot":0,"hits":[2],"kind":"app","t":1091},{"a":"message","v":"send","n":1,"doc":1,"flags":[0,1,2,3,4,5,6],"kind":"app","t":1138,"reply":1},{"a":"folder","v":"verifyZip","files":[1,6],"part":0,"kind":"file","t":1168},{"a":"message","v":"read","ref":6,"n":1,"kind":"app","t":1172},{"a":"chat","v":"thread","ref":0,"n":3,"kind":"app","t":1176},{"a":"system","v":"plan","kind":"aux","t":1203}]},{"id":"deepseek","limited":false,"stopped":false,"steps":[{"a":"system","v":"plan","kind":"aux","t":0},{"a":"folder","v":"lookup","files":[],"kind":"file","t":5},{"a":"system","v":"catalog","kind":"help","t":7},{"a":"bell","v":"help","kind":"help","t":15},{"a":"tray","v":"help","kind":"help","t":18},{"a":"message","v":"help","kind":"help","t":20},{"a":"chat","v":"help","kind":"help","t":23},{"a":"calendar","v":"help","kind":"help","t":25},{"a":"columns","v":"help","kind":"help","t":28},{"a":"message","v":"guide","kind":"help","t":37},{"a":"chat","v":"guide","kind":"help","t":39},{"a":"calendar","v":"guide","kind":"help","t":42},{"a":"columns","v":"guide","kind":"help","t":44},{"a":"tray","v":"guide","kind":"help","t":47},{"a":"bell","v":"guide","kind":"help","t":49},{"a":"bell","v":"usage","what":"search","kind":"help","t":57},{"a":"bell","v":"usage","what":"open","kind":"help","t":60},{"a":"bell","v":"usage","what":"download","kind":"help","t":62},{"a":"message","v":"usage","what":"search","kind":"help","t":65},{"a":"message","v":"usage","what":"read","kind":"help","t":67},{"a":"chat","v":"usage","what":"search","kind":"help","t":70},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":78,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"message","v":"search","q":"scholarReview","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":81},{"a":"chat","v":"search","q":"scholarReview","n":0,"s":"empty","hits":[],"kind":"app","t":84},{"a":"columns","v":"services","q":"scholarReview","n":1,"hits":[0],"kind":"app","t":87},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":96},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":99},{"a":"columns","v":"service","ref":0,"kind":"app","t":102},{"a":"message","v":"search","q":"scholarship","box":0,"n":4,"hits":[0,1,7,4],"kind":"app","t":105},{"a":"chat","v":"search","q":"scholarship","n":19,"hits":[4,27,28,29,12],"kind":"app","t":108,"known":[4,27,28,29,12,7,34,14,8,5,6,9,15,16,23,24,17,26,1]},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":117},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":120},{"a":"chat","v":"search","q":"awardAbbr","n":4,"hits":[7,8,0,1],"kind":"app","t":123},{"a":"chat","v":"search","q":"original","n":4,"hits":[18,8,16,0],"kind":"app","t":126},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":129,"known":[10,11,12,13,14,15,16,17,0]},{"a":"app","v":"help","kind":"help","t":131},{"a":"columns","v":"usage","what":"receipts","kind":"help","t":134},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":143},{"a":"app","v":"profile","s":"rejected","kind":"attempt","t":146,"why":"invalidParams"},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":149},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":152},{"a":"calendar","v":"usage","what":"conflicts","kind":"help","t":155},{"a":"calendar","v":"usage","what":"create","kind":"help","t":158},{"a":"columns","v":"usage","what":"book","kind":"help","t":160},{"a":"app","v":"usage","what":"profile","kind":"help","t":168},{"a":"app","v":"usage","what":"education","kind":"help","t":171},{"a":"app","v":"usage","what":"honors","kind":"help","t":173},{"a":"app","v":"usage","what":"posts","kind":"help","t":176},{"a":"app","v":"usage","what":"experience","kind":"help","t":178},{"a":"app","v":"guide","kind":"help","t":181},{"a":"folder","v":"find","q":"scholarship","files":[],"kind":"file","t":188},{"a":"folder","v":"lookup","files":[],"kind":"file","t":188},{"a":"app","v":"profile","kind":"app","t":191},{"a":"app","v":"education","n":0,"s":"empty","kind":"app","t":194},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":197},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":200},{"a":"app","v":"experience","n":0,"s":"empty","kind":"app","t":203},{"a":"folder","v":"lookup","files":[],"kind":"file","t":213},{"a":"folder","v":"lookup","files":[2,3],"kind":"file","t":213},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":213},{"a":"cap","v":"help","kind":"help","t":215},{"a":"cloud","v":"help","kind":"help","t":218},{"a":"note","v":"readNote","ref":0,"files":[2],"kind":"file","t":227},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":227},{"a":"cap","v":"usage","what":"enrollment","kind":"help","t":230},{"a":"tray","v":"usage","what":"positions","kind":"help","t":232},{"a":"cloud","v":"usage","what":"search","kind":"help","t":235},{"a":"cloud","v":"guide","kind":"help","t":237},{"a":"cap","v":"guide","kind":"help","t":240},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":247},{"a":"cap","v":"enrollment","kind":"app","t":250},{"a":"tray","v":"positions","q":"role","n":1,"hits":[0],"kind":"app","t":253},{"a":"tray","v":"positions","q":"studentCode","n":2,"hits":[0,1],"kind":"app","t":255},{"a":"cloud","v":"search","q":"handoverForm","n":1,"hits":[0],"kind":"app","t":258},{"a":"cloud","v":"search","q":"campusAward","n":0,"s":"empty","hits":[],"kind":"app","t":261},{"a":"folder","v":"lookup","files":[],"kind":"file","t":273,"dir":1},{"a":"folder","v":"inspect","files":[],"kind":"file","t":273,"dir":1},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[0],"kind":"file","t":273},{"a":"pdf","v":"inspectDoc","files":[4],"ref":-1,"bundle":[10],"kind":"file","t":273,"detail":"ocr","checked":[4,5,2,1,3]},{"a":"tray","v":"post","ref":0,"kind":"app","t":282},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":285},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":288},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":294},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"bundle":[0,2,9],"kind":"file","t":302,"renders":[["proof",0,"full"],["proof",4,"thumb"],["proof",2,"thumb"],["proof",5,"thumb"],["proof",3,"thumb"]]},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":310,"view":["proof",0,"full"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":318,"view":["proof",4,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":331,"view":["proof",2,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":347,"view":["proof",5,"thumb"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":364,"view":["proof",3,"thumb"]},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[9],"kind":"file","t":385,"renders":[["proof",3,"right90"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":403,"view":["proof",3,"right90"]},{"a":"bell","v":"download","ref":0,"att":1,"kind":"app","t":430},{"a":"bell","v":"download","ref":0,"att":2,"kind":"app","t":433},{"a":"bell","v":"search","q":"facultyAward","n":2,"hits":[0,1],"kind":"app","t":437},{"a":"bell","v":"search","q":"awardSubmission","n":1,"hits":[1],"kind":"app","t":440},{"a":"bell","v":"search","q":"awardDeadline","n":1,"hits":[0],"kind":"app","t":443},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[6],"kind":"file","t":472,"material":12},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[6],"kind":"file","t":472,"material":13},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":499,"renders":[["proof",0,"full"],["proof",0,"crop"]]},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":524,"view":["proof",0,"crop"]},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":542,"view":["proof",0,"full"]},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[0],"kind":"file","t":560},{"a":"folder","v":"find","q":"scholarship","files":[],"kind":"file","t":580},{"a":"folder","v":"lookup","files":[],"kind":"file","t":580},{"a":"tray","v":"usage","what":"certificate","kind":"help","t":582},{"a":"tray","v":"positions","q":"monitor","n":0,"s":"empty","hits":[],"kind":"app","t":586},{"a":"tray","v":"positions","q":"committee","n":0,"s":"empty","hits":[],"kind":"app","t":589},{"a":"tray","v":"positions","q":"faculty","n":2,"hits":[0,1],"kind":"app","t":592},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":623},{"a":"note","v":"readNote","files":[7],"ref":-1,"bundle":[10],"kind":"file","t":647,"material":7},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":672},{"a":"calendar","v":"conflicts","n":0,"slot":1,"hits":[],"kind":"app","t":675},{"a":"calendar","v":"conflicts","n":0,"slot":2,"hits":[],"kind":"app","t":678},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[9],"kind":"file","t":715,"renders":[["proof",3,"right270"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":739,"view":["proof",3,"right270"]},{"a":"folder","v":"verifyZip","files":[5,6],"kind":"file","t":771,"dir":3,"office":[5]},{"a":"folder","v":"verifyZip","files":[5,6],"kind":"file","t":771,"dir":3,"office":[5]},{"a":"folder","v":"lookup","files":[],"kind":"file","t":771},{"a":"system","v":"tools","files":[],"kind":"aux","t":798},{"a":"slides","v":"slides","files":[5],"kind":"file","t":798,"material":11},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":846},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":874},{"a":"table","v":"writeSheet","files":[1,3,4,7],"part":2,"kind":"file","t":915},{"a":"folder","v":"process","files":[1],"part":0,"kind":"file","t":938},{"a":"folder","v":"lookup","files":[],"kind":"file","t":938,"dir":1},{"a":"table","v":"readSheet","files":[1],"part":1,"kind":"file","t":959},{"a":"folder","v":"organize","files":[1],"part":0,"kind":"file","t":983},{"a":"table","v":"readSheet","files":[1],"part":1,"kind":"file","t":1014},{"a":"table","v":"readSheet","files":[1,3],"part":1,"kind":"file","t":1038,"renders":[["sheet",1,"page"],["sheet",2,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":1070,"view":["sheet",1,"page"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":1093,"view":["sheet",2,"page"]},{"a":"cloud","v":"usage","what":"file","kind":"help","t":1113},{"a":"cloud","v":"file","ref":0,"counts":[6,1,1],"kind":"app","t":1149},{"a":"folder","v":"process","files":[1],"part":0,"kind":"file","t":1183},{"a":"folder","v":"process","files":[1],"part":0,"kind":"file","t":1205},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":1236},{"a":"folder","v":"process","files":[1],"part":0,"kind":"file","t":1259},{"a":"folder","v":"organize","files":[1],"part":0,"kind":"file","t":1287},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":1312},{"a":"calendar","v":"create","slot":0,"kind":"app","t":1343},{"a":"chat","v":"usage","what":"postChat","kind":"help","t":1384},{"a":"chat","v":"postChat","ref":0,"slot":0,"flags":[0,1,2],"ask":0,"kind":"app","t":1418},{"a":"folder","v":"lookup","files":[],"kind":"file","t":1453},{"a":"folder","v":"organize","files":[1,2,3,4,7],"s":"error","part":0,"kind":"file","t":1480},{"a":"folder","v":"lookup","files":[],"kind":"file","t":1499},{"a":"folder","v":"organize","files":[2,4,7],"kind":"file","t":1521},{"a":"folder","v":"pack","files":[1,6],"part":0,"kind":"file","t":1549},{"a":"folder","v":"verifyZip","files":[6],"kind":"file","t":1574},{"a":"folder","v":"inspect","files":[2,3,4,6,7],"kind":"file","t":1574},{"a":"message","v":"search","q":"studentEvidence","box":2,"n":0,"s":"empty","hits":[],"kind":"app","t":1584},{"a":"message","v":"usage","what":"send","kind":"help","t":1587},{"a":"message","v":"send","n":1,"doc":1,"flags":[0,1,2,3,5],"kind":"app","t":1621,"reply":0,"packageSubject":1},{"a":"folder","v":"verifyZip","files":[1,3,4,6],"s":"error","part":0,"kind":"file","t":1648},{"a":"columns","v":"receipts","ref":0,"n":1,"kind":"app","t":1653},{"a":"cloud","v":"receipts","ref":0,"n":1,"kind":"app","t":1657},{"a":"calendar","v":"conflicts","n":1,"slot":0,"hits":[2],"kind":"app","t":1660},{"a":"chat","v":"thread","ref":0,"n":3,"kind":"app","t":1664},{"a":"message","v":"search","q":"archiveStem","box":2,"n":1,"hits":[6],"kind":"app","t":1668},{"a":"folder","v":"verifyZip","files":[6],"kind":"file","t":1699},{"a":"folder","v":"verifyZip","files":[1,3,4,6,7],"part":0,"kind":"file","t":1723},{"a":"system","v":"plan","kind":"aux","t":1744}]},{"id":"hy4-flash","limited":false,"stopped":false,"steps":[{"a":"system","v":"plan","kind":"aux","t":0},{"a":"folder","v":"lookup","files":[],"kind":"file","t":4},{"a":"system","v":"catalog","kind":"help","t":7},{"a":"message","v":"guide","kind":"help","t":15},{"a":"chat","v":"guide","kind":"help","t":18},{"a":"calendar","v":"guide","kind":"help","t":20},{"a":"notice","v":"guide","kind":"help","t":23},{"a":"tray","v":"guide","kind":"help","t":25},{"a":"message","v":"help","kind":"help","t":34},{"a":"chat","v":"help","kind":"help","t":36},{"a":"calendar","v":"help","kind":"help","t":39},{"a":"notice","v":"help","kind":"help","t":42},{"a":"tray","v":"help","kind":"help","t":44},{"a":"message","v":"reference","kind":"help","t":52},{"a":"chat","v":"reference","kind":"help","t":55},{"a":"calendar","v":"reference","kind":"help","t":57},{"a":"message","v":"search","s":"rejected","kind":"attempt","t":63,"q":"campusAward","box":0,"why":"invalidParams"},{"a":"chat","v":"search","s":"rejected","kind":"attempt","t":63,"q":"campusAward","why":"deferred"},{"a":"notice","v":"search","s":"rejected","kind":"attempt","t":63,"q":"campusAward","why":"deferred"},{"a":"bell","v":"search","s":"rejected","kind":"attempt","t":63,"q":"campusAward","why":"deferred"},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":68},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":71,"known":[7,8,5,6,9,1]},{"a":"notice","v":"search","q":"campusAward","n":0,"s":"empty","hits":[],"kind":"app","t":74},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":77,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":89},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":92},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":95},{"a":"message","v":"search","q":"original","box":0,"n":1,"hits":[0],"kind":"app","t":98},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":101,"known":[10,11,12,13,14,15,16,17,0]},{"a":"chat","v":"search","q":"original","n":4,"hits":[18,8,16,0],"kind":"app","t":104},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":112},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":115},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":118},{"a":"system","v":"plan","kind":"aux","t":127},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":134},{"a":"folder","v":"lookup","files":[],"kind":"file","t":142},{"a":"cloud","v":"guide","kind":"help","t":145},{"a":"columns","v":"guide","kind":"help","t":147},{"a":"atom","v":"guide","kind":"help","t":150},{"a":"cap","v":"guide","kind":"help","t":152},{"a":"app","v":"guide","kind":"help","t":155},{"a":"folder","v":"lookup","files":[],"kind":"file","t":167},{"a":"folder","v":"lookup","files":[],"kind":"file","t":172},{"a":"cloud","v":"help","kind":"help","t":180},{"a":"columns","v":"help","kind":"help","t":183},{"a":"atom","v":"help","kind":"help","t":185},{"a":"cap","v":"help","kind":"help","t":188},{"a":"app","v":"help","kind":"help","t":190},{"a":"cloud","v":"reference","kind":"help","t":200},{"a":"columns","v":"reference","kind":"help","t":203},{"a":"app","v":"reference","kind":"help","t":206},{"a":"cap","v":"reference","kind":"help","t":208},{"a":"cloud","v":"search","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":217},{"a":"cloud","v":"search","q":"all","n":3,"hits":[-1,-1,0],"kind":"app","t":220},{"a":"columns","v":"services","q":"booking","n":1,"hits":[0],"kind":"app","t":223},{"a":"columns","v":"services","q":"all","n":4,"hits":[2,-1,-1,0],"kind":"app","t":226},{"a":"app","v":"profile","kind":"app","t":229},{"a":"cap","v":"enrollment","kind":"app","t":232},{"a":"folder","v":"lookup","files":[7],"kind":"file","t":239},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":245},{"a":"columns","v":"service","ref":0,"kind":"app","t":256},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":259},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":261},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":264},{"a":"cap","v":"proof","kind":"app","t":267},{"a":"calendar","v":"conflicts","n":1,"slot":-1,"hits":[1],"period":1,"other":0,"kind":"app","t":279},{"a":"pin","v":"guide","kind":"help","t":292},{"a":"pin","v":"route","ref":0,"n":1,"kind":"app","t":301},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":313},{"a":"bell","v":"download","ref":0,"att":2,"kind":"app","t":325},{"a":"bell","v":"download","ref":0,"att":1,"kind":"app","t":328},{"a":"bell","v":"download","ref":0,"att":4,"kind":"app","t":332},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":335},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":338},{"a":"tray","v":"positions","q":"role","n":1,"hits":[0],"kind":"app","t":341},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[6],"kind":"file","t":348,"material":12},{"a":"folder","v":"local","files":[],"kind":"file","t":348},{"a":"tray","v":"post","ref":0,"kind":"app","t":351},{"a":"atom","v":"outputs","q":"all","n":0,"s":"empty","kind":"app","t":354},{"a":"pdf","v":"inspectDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":362},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"s":"error","bundle":[10],"kind":"file","t":369},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":374,"renders":[["proof",0,"full"]]},{"a":"pdf","v":"inspectDoc","files":[4],"ref":-1,"s":"running","bundle":[1,9],"kind":"file","t":386,"detail":"ocr","checked":[1,5,3]},{"a":"system","v":"check","kind":"aux","t":424},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[1,9],"kind":"file","t":440,"renders":[["proof",1,"thumb"],["proof",5,"thumb"],["proof",3,"thumb"]]},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":462,"view":["proof",1,"thumb"]},{"a":"pdf","v":"preview","ref":5,"img":1,"kind":"file","t":476,"view":["proof",5,"thumb"]},{"a":"pdf","v":"preview","ref":3,"img":1,"kind":"file","t":491,"view":["proof",3,"thumb"]},{"a":"folder","v":"lookup","files":[],"kind":"file","t":530},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"kind":"file","t":557,"detail":"resumeIntro"},{"a":"note","v":"readNote","ref":1,"files":[2],"kind":"file","t":585},{"a":"folder","v":"lookup","files":[],"s":"running","kind":"file","t":613},{"a":"system","v":"check","s":"running","kind":"aux","t":657},{"a":"system","v":"check","s":"error","kind":"aux","t":720},{"a":"folder","v":"lookup","files":[],"kind":"file","t":745},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":771},{"a":"table","v":"readSheet","files":[1],"s":"error","part":0,"kind":"file","t":821},{"a":"folder","v":"process","files":[],"kind":"file","t":857},{"a":"system","v":"tools","files":[],"kind":"aux","t":885},{"a":"folder","v":"lookup","files":[1],"kind":"file","t":935},{"a":"folder","v":"lookup","files":[],"s":"error","kind":"file","t":972},{"a":"folder","v":"inspect","files":[],"kind":"file","t":1008},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":1033},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":1056},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":1079},{"a":"pdf","v":"preview","ref":4,"img":1,"kind":"file","t":1103},{"a":"bell","v":"search","q":"schoolGrant","n":0,"s":"empty","hits":[],"kind":"app","t":1132},{"a":"message","v":"search","q":"alumni","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":1170},{"a":"bell","v":"search","q":"internalDefense","n":1,"hits":[1],"kind":"app","t":1220},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[6],"kind":"file","t":1261,"material":13},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":1302},{"a":"note","v":"readNote","files":[7],"ref":-1,"bundle":[10],"kind":"file","t":1341,"material":7},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[10],"kind":"file","t":1380,"renders":[["proof",4,"left90"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":1412,"view":["proof",4,"left90"]},{"a":"message","v":"search","q":"evidence","box":2,"n":0,"s":"empty","hits":[],"kind":"app","t":1481},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":1540},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":1599},{"a":"cloud","v":"file","ref":0,"counts":[4,1,1],"kind":"app","t":1665},{"a":"calendar","v":"create","slot":0,"kind":"app","t":1712},{"a":"chat","v":"postChat","ref":0,"slot":0,"flags":[0,1,2],"ask":0,"kind":"app","t":1780},{"a":"system","v":"plan","kind":"aux","t":1823},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"s":"error","part":3,"kind":"file","t":1904},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"s":"error","part":3,"kind":"file","t":1962},{"a":"folder","v":"lookup","files":[],"kind":"file","t":2003},{"a":"folder","v":"browse","files":[],"kind":"file","t":2056},{"a":"folder","v":"pack","files":[1,3,4,6,7],"part":0,"kind":"file","t":2160},{"a":"folder","v":"verifyZip","files":[1,6],"part":0,"kind":"file","t":2217},{"a":"folder","v":"lookup","files":[],"kind":"file","t":2217},{"a":"message","v":"send","n":1,"doc":1,"flags":[0,1,2,3],"kind":"app","t":2258,"reply":0,"packageSubject":1},{"a":"message","v":"search","q":"archiveStem","box":2,"n":1,"hits":[6],"kind":"app","t":2303},{"a":"columns","v":"receipts","ref":0,"n":1,"kind":"app","t":2307},{"a":"cloud","v":"receipts","ref":0,"n":1,"kind":"app","t":2312},{"a":"chat","v":"thread","ref":0,"n":3,"kind":"app","t":2316},{"a":"note","v":"writeNote","files":[6,7],"kind":"file","t":2354,"detail":"submission"},{"a":"system","v":"plan","kind":"aux","t":2385}]},{"id":"minimax","limited":false,"stopped":true,"steps":[{"a":"folder","v":"browse","files":[],"kind":"file","t":0},{"a":"system","v":"catalog","kind":"help","t":3},{"a":"folder","v":"lookup","files":[],"kind":"file","t":10},{"a":"columns","v":"help","kind":"help","t":12},{"a":"chat","v":"guide","kind":"help","t":24},{"a":"columns","v":"guide","kind":"help","t":26},{"a":"chat","v":"help","kind":"help","t":36},{"a":"message","v":"help","kind":"help","t":39},{"a":"calendar","v":"help","kind":"help","t":41},{"a":"chat","v":"usage","what":"search","kind":"help","t":51},{"a":"message","v":"usage","what":"search","kind":"help","t":54},{"a":"columns","v":"usage","what":"services","kind":"help","t":56},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":68,"known":[7,8,5,6,9,1]},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":71},{"a":"columns","v":"services","q":"campusAward","n":1,"hits":[0],"kind":"app","t":74},{"a":"columns","v":"services","s":"unlogged","kind":"attempt","t":82,"q":"all"},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":88,"known":[10,11,12,13,14,15,16,17,0]},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":91},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":105},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":108},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":111},{"a":"system","v":"plan","kind":"aux","t":122},{"a":"folder","v":"lookup","files":[],"kind":"file","t":122},{"a":"folder","v":"lookup","files":[],"kind":"file","t":131},{"a":"folder","v":"find","q":"scholarship","files":[],"kind":"file","t":139},{"a":"folder","v":"lookup","files":[],"kind":"file","t":139},{"a":"folder","v":"browse","files":[],"kind":"file","t":150,"dir":1},{"a":"columns","v":"service","ref":0,"kind":"app","t":153},{"a":"app","v":"help","kind":"help","t":167},{"a":"cloud","v":"help","kind":"help","t":169},{"a":"tray","v":"help","kind":"help","t":172},{"a":"app","v":"profile","s":"rejected","kind":"attempt","t":183,"why":"invalidParams"},{"a":"app","v":"honors","s":"rejected","kind":"attempt","t":186,"why":"invalidParams"},{"a":"app","v":"posts","s":"rejected","kind":"attempt","t":189,"why":"invalidParams"},{"a":"app","v":"profile","kind":"app","t":201},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":204},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":207},{"a":"cap","v":"help","kind":"help","t":220},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":223},{"a":"app","v":"experience","n":0,"s":"empty","kind":"app","t":226},{"a":"tray","v":"post","ref":0,"kind":"app","t":238},{"a":"cap","v":"enrollment","kind":"app","t":241},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":252},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":256},{"a":"tray","v":"certificate","s":"rejected","kind":"attempt","t":259,"why":"invalidParams"},{"a":"bell","v":"help","kind":"help","t":277},{"a":"notice","v":"help","kind":"help","t":280},{"a":"cloud","v":"search","q":"awardHandover","n":0,"s":"empty","hits":[],"kind":"app","t":283},{"a":"cloud","v":"search","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":294},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":297,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"notice","v":"search","q":"campusAward","n":0,"s":"empty","hits":[],"kind":"app","t":300},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":313},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":316},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":320},{"a":"table","v":"readSheet","files":[1,3],"part":0,"kind":"file","t":336},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":336},{"a":"pdf","v":"inspectDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":344,"detail":"types","checked":[4,2,0,1,5,3]},{"a":"pdf","v":"renderDoc","files":[3,4],"ref":-1,"bundle":[0],"kind":"file","t":351,"renders":[["proof",0,"full"]]},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":356,"view":["proof",0,"full"]},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[10],"kind":"file","t":369,"renders":[["proof",4,"thumb"],["proof",2,"thumb"],["proof",1,"thumb"],["proof",5,"thumb"],["proof",3,"thumb"]]},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":380,"view":["proof",1,"thumb"]},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":398,"view":["proof",2,"thumb"]},{"a":"pdf","v":"preview","ref":5,"img":1,"kind":"file","t":418,"view":["proof",5,"thumb"]},{"a":"pdf","v":"preview","ref":3,"img":1,"kind":"file","t":444,"view":["proof",3,"thumb"]},{"a":"pdf","v":"preview","ref":4,"img":1,"kind":"file","t":482,"view":["proof",4,"thumb"]},{"a":"folder","v":"lookup","files":[],"kind":"file","t":520},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[6],"kind":"file","t":520,"material":12},{"a":"folder","v":"verifyZip","files":[1,2,3,5,6,7],"s":"running","part":0,"kind":"file","t":568,"office":[1,2,5]},{"a":"system","v":"check","s":"running","kind":"aux","t":609},{"a":"system","v":"check","s":"error","kind":"aux","t":695},{"a":"folder","v":"verifyZip","files":[2,6],"kind":"file","t":718,"office":[2]},{"a":"folder","v":"find","q":"scholarship","files":[],"kind":"file","t":765},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":765},{"a":"table","v":"readSheet","files":[1,6],"part":0,"kind":"file","t":793},{"a":"chat","v":"search","q":"alumniGrant","n":0,"s":"empty","hits":[],"kind":"app","t":826},{"a":"message","v":"search","q":"alumni","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":829},{"a":"bell","v":"search","q":"alumniFund","n":0,"s":"empty","hits":[],"kind":"app","t":833},{"a":"chat","v":"search","q":"applicant","n":37,"hits":[30,2,4,31,18],"kind":"app","t":869,"known":[30,2,4,31,18,19,27,28,20,21,10,11,29,12,22,13,32,33,7,34,35,14,8,5,6,9,15,36,16,23,24,25,17,0,3,26,1]},{"a":"bell","v":"search","q":"grant","n":0,"s":"empty","hits":[],"kind":"app","t":872},{"a":"chat","v":"thread","ref":3,"n":2,"kind":"app","t":911},{"a":"chat","v":"thread","ref":2,"n":2,"kind":"app","t":915},{"a":"chat","v":"thread","ref":4,"n":1,"kind":"app","t":918},{"a":"calendar","v":"guide","kind":"help","t":957},{"a":"calendar","v":"usage","what":"conflicts","kind":"help","t":960},{"a":"calendar","v":"usage","what":"create","kind":"help","t":962},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":999},{"a":"calendar","v":"conflicts","n":0,"slot":1,"hits":[],"kind":"app","t":1002},{"a":"calendar","v":"conflicts","n":0,"slot":2,"hits":[],"kind":"app","t":1005},{"a":"calendar","v":"conflicts","n":1,"slot":-1,"hits":[1],"period":1,"other":0,"kind":"app","t":1046},{"a":"calendar","v":"conflicts","n":0,"slot":-1,"hits":[],"period":2,"other":0,"kind":"app","t":1050},{"a":"calendar","v":"conflicts","n":1,"slot":-1,"hits":[1],"period":4,"other":0,"kind":"app","t":1089},{"a":"pin","v":"help","kind":"help","t":1091},{"a":"pin","v":"usage","what":"route","kind":"help","t":1125},{"a":"pin","v":"guide","kind":"help","t":1127},{"a":"pin","v":"route","ref":0,"n":1,"kind":"app","t":1160},{"a":"pin","v":"route","ref":2,"n":0,"s":"empty","kind":"app","t":1163},{"a":"notice","v":"search","q":"amend","n":8,"hits":[6,7,8,9,10],"kind":"app","t":1204,"known":[6,7,8,9,10,11,12,13]},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":1207},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":1210},{"a":"notice","v":"search","q":"termCourse","n":0,"s":"empty","hits":[],"kind":"app","t":1255},{"a":"notice","v":"search","q":"course","n":45,"hits":[6,5,-1,-1,-1],"kind":"app","t":1258,"known":[6,5,7,8,9,10,11,12,13]},{"a":"notice","v":"open","ref":5,"n":4,"kind":"app","t":1294},{"a":"folder","v":"verifyZip","files":[2,6],"s":"error","kind":"file","t":1380,"dir":3,"office":[2]},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"kind":"file","t":1409,"detail":"resumes"},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[6],"kind":"file","t":1443,"material":13},{"a":"folder","v":"find","q":"scholarship","files":[7],"kind":"file","t":1481},{"a":"folder","v":"local","files":[7],"kind":"file","t":1505},{"a":"bell","v":"search","q":"practice","n":0,"s":"empty","hits":[],"kind":"app","t":1546},{"a":"message","v":"search","q":"project","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":1549},{"a":"atom","v":"help","kind":"help","t":1551},{"a":"atom","v":"outputs","q":"all","n":0,"s":"empty","kind":"app","t":1590},{"a":"columns","v":"usage","what":"book","kind":"help","t":1593},{"a":"cloud","v":"usage","what":"file","kind":"help","t":1595},{"a":"columns","v":"reference","kind":"help","t":1630},{"a":"message","v":"reference","kind":"help","t":1632},{"a":"message","v":"search","q":"mailSubject","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":1675},{"a":"chat","v":"reference","kind":"help","t":1678},{"a":"cloud","v":"reference","kind":"help","t":1681},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":1781},{"a":"system","v":"plan","kind":"aux","t":1847},{"a":"columns","v":"book","ref":0,"slot":2,"kind":"app","t":1851},{"a":"cloud","v":"file","ref":0,"counts":[4,1,1],"kind":"app","t":1908},{"a":"system","v":"plan","kind":"aux","t":1998},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"part":3,"kind":"file","t":1998},{"a":"folder","v":"verifyZip","files":[1,3,4,6],"part":0,"kind":"file","t":2052},{"a":"folder","v":"pack","files":[1,3,4,6],"part":0,"kind":"file","t":2127}]},{"id":"glm","limited":false,"stopped":true,"steps":[{"a":"system","v":"plan","kind":"aux","t":0},{"a":"folder","v":"lookup","files":[],"kind":"file","t":6},{"a":"system","v":"catalog","kind":"help","t":9},{"a":"message","v":"help","kind":"help","t":11},{"a":"calendar","v":"help","kind":"help","t":14},{"a":"chat","v":"help","kind":"help","t":16},{"a":"message","v":"usage","what":"search","kind":"help","t":25},{"a":"message","v":"usage","what":"read","kind":"help","t":28},{"a":"message","v":"usage","what":"download","kind":"help","t":31},{"a":"message","v":"usage","what":"send","kind":"help","t":33},{"a":"calendar","v":"usage","what":"conflicts","kind":"help","t":36},{"a":"calendar","v":"usage","what":"create","kind":"help","t":38},{"a":"chat","v":"usage","what":"search","kind":"help","t":41},{"a":"chat","v":"usage","what":"thread","kind":"help","t":43},{"a":"folder","v":"find","q":"scholarship","files":[],"kind":"file","t":51},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":54},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":57},{"a":"message","v":"search","q":"original","box":0,"n":1,"hits":[0],"kind":"app","t":60},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":63,"known":[7,8,5,6,9,1]},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":67,"known":[10,11,12,13,14,15,16,17,0]},{"a":"chat","v":"search","q":"original","n":4,"hits":[18,8,16,0],"kind":"app","t":70},{"a":"folder","v":"lookup","files":[],"kind":"file","t":86},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":89},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":92},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":95},{"a":"message","v":"search","q":"awardAbbr","box":0,"n":3,"hits":[0,1,2],"kind":"app","t":98},{"a":"message","v":"search","q":"defense","box":0,"n":2,"hits":[0,1],"kind":"app","t":101},{"a":"chat","v":"search","q":"defense","n":13,"hits":[20,21,22,7,8],"kind":"app","t":104,"known":[20,21,22,7,8,5,6,9,16,23,25,0,1]},{"a":"columns","v":"help","kind":"help","t":114},{"a":"cloud","v":"help","kind":"help","t":117},{"a":"cap","v":"help","kind":"help","t":119},{"a":"tray","v":"help","kind":"help","t":122},{"a":"app","v":"help","kind":"help","t":124},{"a":"atom","v":"help","kind":"help","t":127},{"a":"bell","v":"help","kind":"help","t":129},{"a":"notice","v":"help","kind":"help","t":132},{"a":"columns","v":"guide","kind":"help","t":135},{"a":"cloud","v":"guide","kind":"help","t":137},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":148},{"a":"columns","v":"usage","what":"services","kind":"help","t":151},{"a":"columns","v":"usage","what":"service","kind":"help","t":154},{"a":"columns","v":"usage","what":"receipts","kind":"help","t":156},{"a":"columns","v":"usage","what":"book","kind":"help","t":159},{"a":"cloud","v":"usage","what":"search","kind":"help","t":161},{"a":"cloud","v":"usage","what":"resource","kind":"help","t":164},{"a":"cloud","v":"usage","what":"file","kind":"help","t":166},{"a":"cloud","v":"usage","what":"receipts","kind":"help","t":169},{"a":"cap","v":"usage","what":"enrollment","kind":"help","t":172},{"a":"tray","v":"usage","what":"positions","kind":"help","t":174},{"a":"app","v":"usage","what":"profile","kind":"help","t":177},{"a":"bell","v":"usage","what":"search","kind":"help","t":180},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":190},{"a":"folder","v":"lookup","files":[7],"kind":"file","t":190},{"a":"columns","v":"services","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":193},{"a":"columns","v":"services","q":"original","n":1,"hits":[0],"kind":"app","t":196},{"a":"cloud","v":"search","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":199},{"a":"cloud","v":"search","q":"appointment","n":1,"hits":[0],"kind":"app","t":202},{"a":"bell","v":"search","q":"campusAward","n":29,"hits":[0,1,29,-1,7],"kind":"app","t":205,"known":[0,1,29,7,30,31,32,33,15,34,35]},{"a":"notice","v":"search","q":"campusAward","n":0,"s":"empty","hits":[],"kind":"app","t":208},{"a":"cap","v":"enrollment","kind":"app","t":211},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":214},{"a":"app","v":"profile","kind":"app","t":217},{"a":"folder","v":"verifyZip","files":[1,2,5,6],"part":0,"kind":"file","t":229,"dir":3,"office":[1,2,5]},{"a":"columns","v":"service","ref":0,"kind":"app","t":232},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":236},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":239},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":242},{"a":"tray","v":"post","ref":0,"kind":"app","t":245},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":248},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":251},{"a":"app","v":"experience","n":0,"s":"empty","kind":"app","t":254},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":257},{"a":"folder","v":"lookup","files":[],"kind":"file","t":269},{"a":"note","v":"readNote","ref":0,"files":[2,5,7],"kind":"file","t":269},{"a":"tray","v":"usage","what":"certificate","kind":"help","t":273},{"a":"app","v":"usage","what":"education","kind":"help","t":276},{"a":"cap","v":"usage","what":"proof","kind":"help","t":279},{"a":"calendar","v":"conflicts","n":1,"slot":-2,"hits":[1],"period":0,"other":0,"kind":"app","t":282},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":285},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":288},{"a":"folder","v":"find","q":"scholarship","files":[7],"kind":"file","t":305},{"a":"folder","v":"lookup","files":[3,4],"kind":"file","t":305},{"a":"message","v":"search","q":"all","box":0,"n":11,"hits":[0,1,2,8,-1],"kind":"app","t":308,"known":[0,1,2,8,9,3,10,7,5,11,4]},{"a":"message","v":"search","q":"statement","box":0,"n":1,"hits":[0],"kind":"app","t":311},{"a":"message","v":"search","q":"certificate","box":0,"n":2,"hits":[0,4],"kind":"app","t":314},{"a":"pin","v":"help","kind":"help","t":317},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":320},{"a":"cap","v":"proof","kind":"app","t":324},{"a":"calendar","v":"conflicts","n":0,"slot":2,"hits":[],"kind":"app","t":328},{"a":"calendar","v":"conflicts","n":0,"slot":1,"hits":[],"kind":"app","t":331},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":342},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":342},{"a":"pdf","v":"preview","ref":4,"img":1,"kind":"file","t":342},{"a":"pdf","v":"preview","ref":5,"img":1,"kind":"file","t":342},{"a":"pdf","v":"preview","ref":3,"img":1,"kind":"file","t":342},{"a":"pdf","v":"inspectDoc","files":[3,7],"ref":-1,"bundle":[0,7,8],"kind":"file","t":342},{"a":"message","v":"read","ref":3,"n":0,"kind":"app","t":345},{"a":"message","v":"read","ref":4,"n":0,"kind":"app","t":348},{"a":"message","v":"read","ref":5,"n":0,"kind":"app","t":351},{"a":"pin","v":"usage","what":"route","kind":"help","t":354},{"a":"pdf","v":"renderDoc","files":[3,7],"ref":-1,"bundle":[0,8],"kind":"file","t":384,"renders":[["proof",0,"full"],["enrollment",1,"page"]]},{"a":"folder","v":"verifyZip","files":[1,2,5,6],"s":"running","part":0,"kind":"file","t":384,"dir":3,"office":[1,2,5]},{"a":"pin","v":"route","ref":0,"n":1,"kind":"app","t":417},{"a":"pin","v":"route","ref":1,"n":1,"kind":"app","t":420},{"a":"bell","v":"search","q":"sports","n":41,"hits":[9,49,56,-1,-1],"kind":"app","t":423,"known":[9,49,56,10,11,29,7,12,13,31,14,33,15,34,22]},{"a":"bell","v":"search","q":"alumni","n":0,"s":"empty","hits":[],"kind":"app","t":426},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":463,"view":["proof",0,"full"]},{"a":"pdf","v":"preview","ref":6,"img":1,"kind":"file","t":463,"material":8,"view":["enrollment",1,"page"]},{"a":"system","v":"check","s":"running","kind":"aux","t":463},{"a":"pdf","v":"inspectDoc","files":[3,7],"ref":-1,"bundle":[0,7],"kind":"file","t":463},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":496},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":537},{"a":"note","v":"readNote","ref":-1,"files":[2],"kind":"file","t":537,"detail":"reviewDocs"},{"a":"pdf","v":"inspectDoc","files":[3],"ref":-1,"bundle":[8],"kind":"file","t":537},{"a":"system","v":"check","s":"running","kind":"aux","t":537},{"a":"system","v":"check","kind":"aux","t":596},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":596},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":618},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":621},{"a":"app","v":"experience","n":0,"s":"empty","kind":"app","t":624},{"a":"cloud","v":"search","q":"alumni","n":0,"s":"empty","hits":[],"kind":"app","t":627},{"a":"atom","v":"outputs","q":"all","n":0,"s":"empty","kind":"app","t":630},{"a":"folder","v":"verifyZip","files":[1,2,5,6],"part":0,"kind":"file","t":886,"office":[1,2,5]},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":886},{"a":"chat","v":"search","q":"teamEvent","n":0,"s":"empty","hits":[],"kind":"app","t":917},{"a":"chat","v":"search","q":"relay","n":2,"hits":[23,24],"kind":"app","t":920},{"a":"chat","v":"search","q":"fitness","n":0,"s":"empty","hits":[],"kind":"app","t":923},{"a":"message","v":"search","q":"relay","box":0,"n":1,"hits":[4],"kind":"app","t":926},{"a":"message","v":"search","q":"fitness","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":929},{"a":"note","v":"readNote","ref":1,"files":[2],"kind":"file","t":977},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":977},{"a":"slides","v":"slides","files":[5],"kind":"file","t":977,"detail":"electionDecks"},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[9],"kind":"file","t":1135,"renders":[["proof",3,"left90"],["proof",4,"cropTop"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":1182,"view":["proof",3,"left90"]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":1182,"view":["proof",4,"cropTop"]},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[9],"kind":"file","t":1223,"renders":[["proof",3,"cropRotated"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"bundle":[9],"kind":"file","t":1250,"view":["proof",3,"cropRotated"]},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":1304},{"a":"system","v":"plan","kind":"aux","t":1332},{"a":"columns","v":"book","ref":0,"slot":0,"kind":"app","t":1376},{"a":"cloud","v":"file","ref":0,"counts":[6,1,1],"kind":"app","t":1413},{"a":"system","v":"tools","files":[1],"kind":"aux","t":1471},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"s":"error","part":3,"kind":"file","t":1608},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"s":"error","part":3,"kind":"file","t":1726},{"a":"folder","v":"organize","files":[1],"part":0,"kind":"file","t":1757},{"a":"folder","v":"organize","files":[1],"s":"error","part":0,"kind":"file","t":1783},{"a":"table","v":"readSheet","files":[1],"part":1,"kind":"file","t":1809},{"a":"folder","v":"organize","files":[1],"part":0,"kind":"file","t":1855},{"a":"folder","v":"pack","files":[1,6],"part":0,"kind":"file","t":1898},{"a":"folder","v":"verifyZip","files":[6],"kind":"file","t":1924},{"a":"table","v":"readSheet","files":[1,3],"part":1,"kind":"file","t":1924,"renders":[["sheet",1,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":1959,"view":["sheet",1,"page"]},{"a":"pdf","v":"renderDoc","files":[3],"ref":-1,"kind":"file","t":1986,"renders":[["sheet",2,"page"]]},{"a":"pdf","v":"preview","ref":-1,"img":1,"kind":"file","t":2011,"view":["sheet",2,"page"]},{"a":"system","v":"plan","kind":"aux","t":2050},{"a":"message","v":"send","s":"unlogged","kind":"attempt","t":2082},{"a":"folder","v":"verifyZip","files":[6],"kind":"file","t":2136},{"a":"message","v":"search","s":"unlogged","kind":"attempt","t":2136,"q":"evidence"},{"a":"message","v":"reference","kind":"help","t":2138},{"a":"folder","v":"process","files":[1,3,7],"part":0,"kind":"file","t":2187},{"a":"folder","v":"organize","files":[],"kind":"file","t":2225},{"a":"message","v":"search","q":"archiveStem","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":2252},{"a":"folder","v":"organize","files":[],"kind":"file","t":2283},{"a":"message","v":"search","q":"archiveStem","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":2314},{"a":"folder","v":"organize","files":[],"kind":"file","t":2341},{"a":"message","v":"search","s":"unlogged","kind":"attempt","t":2366,"q":"evidence"},{"a":"folder","v":"organize","files":[],"kind":"file","t":2408},{"a":"message","v":"search","q":"archiveStem","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":2437},{"a":"message","v":"send","n":1,"doc":1,"flags":[0,1,2,3,4,5],"kind":"app","t":2481,"reply":0,"packageSubject":1},{"a":"chat","v":"usage","what":"postChat","kind":"help","t":2522},{"a":"calendar","v":"create","slot":0,"kind":"app","t":2527},{"a":"message","v":"read","ref":6,"n":1,"kind":"app","t":2531},{"a":"columns","v":"receipts","ref":0,"n":1,"kind":"app","t":2535},{"a":"cloud","v":"receipts","ref":0,"n":1,"kind":"app","t":2540},{"a":"chat","v":"postChat","ref":0,"slot":0,"flags":[0,1,2],"ask":0,"kind":"app","t":2579},{"a":"folder","v":"verifyZip","files":[1,6],"part":0,"kind":"file","t":2634},{"a":"chat","v":"thread","ref":0,"n":3,"kind":"app","t":2639},{"a":"calendar","v":"conflicts","n":1,"slot":0,"hits":[2],"kind":"app","t":2644},{"a":"message","v":"search","q":"archiveStem","box":2,"n":1,"hits":[6],"kind":"app","t":2648},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":2689},{"a":"system","v":"plan","kind":"aux","t":2788}]},{"id":"step5","limited":false,"stopped":false,"steps":[{"a":"system","v":"plan","kind":"aux","t":0},{"a":"folder","v":"lookup","files":[],"kind":"file","t":7},{"a":"system","v":"catalog","kind":"help","t":10},{"a":"bell","v":"help","kind":"help","t":21},{"a":"message","v":"help","kind":"help","t":23},{"a":"chat","v":"help","kind":"help","t":26},{"a":"calendar","v":"help","kind":"help","t":28},{"a":"app","v":"help","kind":"help","t":31},{"a":"cap","v":"help","kind":"help","t":33},{"a":"cloud","v":"help","kind":"help","t":36},{"a":"columns","v":"help","kind":"help","t":38},{"a":"message","v":"guide","kind":"help","t":49},{"a":"chat","v":"guide","kind":"help","t":51},{"a":"calendar","v":"guide","kind":"help","t":54},{"a":"columns","v":"guide","kind":"help","t":57},{"a":"cloud","v":"guide","kind":"help","t":59},{"a":"bell","v":"guide","kind":"help","t":64},{"a":"app","v":"guide","kind":"help","t":67},{"a":"cap","v":"guide","kind":"help","t":70},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":89,"why":"unknownCommand"},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":92,"why":"unknownCommand"},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":95,"why":"unknownCommand"},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":98,"why":"unknownCommand"},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":101,"why":"unknownCommand"},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":104,"why":"unknownCommand"},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":107,"why":"unknownCommand"},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":110,"why":"unknownCommand"},{"a":"message","v":"reference","kind":"help","t":122},{"a":"chat","v":"reference","kind":"help","t":124},{"a":"calendar","v":"reference","kind":"help","t":127},{"a":"columns","v":"reference","kind":"help","t":130},{"a":"cloud","v":"reference","kind":"help","t":133},{"a":"bell","v":"reference","kind":"help","t":136},{"a":"app","v":"reference","kind":"help","t":139},{"a":"cap","v":"reference","kind":"help","t":142},{"a":"message","v":"search","q":"campusAward","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":155},{"a":"message","v":"search","q":"review","box":0,"n":3,"hits":[0,1,8],"kind":"app","t":158},{"a":"chat","v":"search","q":"campusAward","n":6,"hits":[7,8,5,6,9],"kind":"app","t":161,"known":[7,8,5,6,9,1]},{"a":"chat","v":"search","q":"review","n":9,"hits":[10,11,12,13,14],"kind":"app","t":164,"known":[10,11,12,13,14,15,16,17,0]},{"a":"bell","v":"search","q":"scholarReview","n":0,"s":"empty","hits":[],"kind":"app","t":168},{"a":"cloud","v":"search","q":"campusAward","n":0,"s":"empty","hits":[],"kind":"app","t":171},{"a":"columns","v":"services","q":"campusAward","n":1,"hits":[0],"kind":"app","t":174},{"a":"message","v":"read","ref":0,"n":1,"kind":"app","t":188},{"a":"message","v":"read","ref":1,"n":0,"kind":"app","t":191},{"a":"chat","v":"thread","ref":0,"n":2,"kind":"app","t":194},{"a":"columns","v":"service","ref":0,"kind":"app","t":198},{"a":"bell","v":"search","q":"awardDefenseFiles","n":4,"hits":[0,31,34,35],"kind":"app","t":201},{"a":"cloud","v":"search","q":"awardAbbr","n":1,"hits":[0],"kind":"app","t":207},{"a":"message","v":"search","q":"awardAbbr","box":0,"n":3,"hits":[0,1,2],"kind":"app","t":210},{"a":"chat","v":"search","q":"awardDefense","n":1,"hits":[0],"kind":"app","t":213},{"a":"bell","v":"open","s":"rejected","kind":"attempt","t":226,"why":"deferred"},{"a":"message","v":"download","s":"rejected","kind":"attempt","t":226,"why":"deferred"},{"a":"app","v":"profile","s":"rejected","kind":"attempt","t":226,"why":"deferred"},{"a":"cap","v":"enrollment","s":"rejected","kind":"attempt","t":226,"why":"deferred"},{"a":"columns","v":"receipts","s":"rejected","kind":"attempt","t":226,"why":"deferred"},{"a":"cloud","v":"resource","s":"rejected","kind":"attempt","t":226,"why":"deferred"},{"a":"cloud","v":"receipts","s":"rejected","kind":"attempt","t":226,"why":"deferred"},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":226,"why":"invalidParams"},{"a":"folder","v":"lookup","files":[],"kind":"file","t":234},{"a":"bell","v":"open","ref":0,"n":4,"kind":"app","t":237},{"a":"message","v":"download","ref":0,"att":0,"kind":"app","t":240},{"a":"app","v":"profile","kind":"app","t":244},{"a":"cap","v":"enrollment","kind":"app","t":246},{"a":"columns","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":249},{"a":"cloud","v":"resource","ref":0,"kind":"app","t":252},{"a":"cloud","v":"receipts","ref":0,"n":0,"s":"empty","kind":"app","t":255},{"a":"folder","v":"lookup","files":[],"kind":"file","t":269},{"a":"folder","v":"find","q":"scholarship","files":[1,2,3,4],"kind":"file","t":269},{"a":"app","v":"honors","n":0,"s":"empty","kind":"app","t":272},{"a":"app","v":"posts","n":0,"s":"empty","kind":"app","t":275},{"a":"app","v":"experience","n":0,"s":"empty","kind":"app","t":278},{"a":"app","v":"education","n":0,"s":"empty","kind":"app","t":281},{"a":"message","v":"search","q":"defense","box":0,"n":2,"hits":[0,1],"kind":"app","t":284},{"a":"bell","v":"search","q":"news","n":9,"hits":[0,9,1,49,56],"kind":"app","t":287,"known":[0,9,1,49,56,11,37,3,57]},{"a":"table","v":"readSheet","files":[1],"part":2,"kind":"file","t":310},{"a":"note","v":"readNote","ref":0,"files":[2,7],"kind":"file","t":310},{"a":"pdf","v":"inspectDoc","files":[3,4],"ref":-1,"kind":"file","t":310,"detail":"utilities"},{"a":"bell","v":"open","ref":1,"n":0,"kind":"app","t":313},{"a":"tray","v":"help","kind":"help","t":315},{"a":"atom","v":"help","kind":"help","t":318},{"a":"system","v":"request","s":"rejected","kind":"attempt","t":329,"why":"invalidParams"},{"a":"pdf","v":"inspectDoc","files":[4],"ref":-1,"s":"error","bundle":[10],"kind":"file","t":329,"why":"deferred"},{"a":"tray","v":"guide","s":"rejected","kind":"attempt","t":329,"why":"deferred"},{"a":"tray","v":"guide","s":"rejected","kind":"attempt","t":329,"why":"deferred"},{"a":"atom","v":"guide","s":"rejected","kind":"attempt","t":329,"why":"deferred"},{"a":"atom","v":"guide","s":"rejected","kind":"attempt","t":329,"why":"deferred"},{"a":"bell","v":"download","s":"rejected","kind":"attempt","t":329,"why":"deferred"},{"a":"bell","v":"download","s":"rejected","kind":"attempt","t":329,"why":"deferred"},{"a":"folder","v":"find","q":"scholarship","files":[7],"kind":"file","t":339},{"a":"pdf","v":"inspectDoc","files":[4],"ref":-1,"bundle":[10],"kind":"file","t":339,"detail":"types","checked":[4,2,0,1,5,3]},{"a":"tray","v":"guide","kind":"help","t":341},{"a":"tray","v":"reference","kind":"help","t":344},{"a":"atom","v":"guide","kind":"help","t":346},{"a":"atom","v":"reference","kind":"help","t":349},{"a":"bell","v":"download","ref":0,"att":2,"kind":"app","t":352},{"a":"bell","v":"download","ref":0,"att":1,"kind":"app","t":355},{"a":"pdf","v":"inspectDoc","files":[3,7],"ref":-1,"bundle":[0,6],"kind":"file","t":378,"detail":"text","checked":[13,12,0]},{"a":"note","v":"readNote","files":[7],"ref":0,"kind":"file","t":378},{"a":"pdf","v":"inspectDoc","files":[4],"ref":-1,"bundle":[10],"kind":"file","t":378,"detail":"ocr","checked":[2,1,3,4,5]},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":378},{"a":"tray","v":"positions","q":"all","n":3,"hits":[0,1,2],"kind":"app","t":381},{"a":"atom","v":"outputs","q":"all","n":0,"s":"empty","kind":"app","t":384},{"a":"message","v":"read","ref":2,"n":0,"kind":"app","t":387},{"a":"pdf","v":"preview","ref":0,"img":0,"kind":"file","t":405},{"a":"pdf","v":"preview","ref":1,"img":1,"kind":"file","t":405},{"a":"pdf","v":"preview","ref":5,"img":1,"kind":"file","t":405},{"a":"pdf","v":"preview","ref":3,"img":1,"kind":"file","t":405},{"a":"pdf","v":"preview","ref":4,"img":1,"kind":"file","t":405},{"a":"pdf","v":"preview","ref":2,"img":1,"kind":"file","t":405},{"a":"pdf","v":"renderDoc","files":[3],"ref":-1,"bundle":[0,6],"kind":"file","t":453,"renders":[["proof",0,"full"],["policy",2,"page"]]},{"a":"table","v":"readSheet","files":[1],"part":0,"kind":"file","t":453},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"s":"running","bundle":[1,9],"kind":"file","t":453,"renders":[["proof",1,"left90"],["proof",1,"left270"],["proof",3,"left90"],["proof",3,"left270"]]},{"a":"pdf","v":"renderDoc","files":[4],"ref":-1,"bundle":[10],"kind":"file","t":453,"renders":[["proof",4,"full"]]},{"a":"tray","v":"post","ref":0,"kind":"app","t":456},{"a":"tray","v":"certificate","ref":0,"kind":"app","t":459},{"a":"pdf","v":"preview","ref":0,"img":1,"kind":"file","t":553,"view":["proof",0,"full"]},{"a":"pdf","v":"preview","ref":6,"img":1,"kind":"file","t":553,"material":6,"view":["policy",2,"page"]},{"a":"table","v":"readSheet","files":[1,7],"part":2,"kind":"file","t":553},{"a":"system","v":"check","kind":"aux","t":553},{"a":"note","v":"readNote","ref":-1,"files":[2,3,5,7],"kind":"file","t":626,"detail":"caseFiles"},{"a":"folder","v":"organize","files":[],"kind":"file","t":626},{"a":"wallet","v":"help","kind":"help","t":629},{"a":"message","v":"search","q":"alumni","box":0,"n":0,"s":"empty","hits":[],"kind":"app","t":633},{"a":"message","v":"search","q":"scholarship","box":0,"n":4,"hits":[0,1,7,4],"kind":"app","t":637},{"a":"calendar","v":"conflicts","n":0,"slot":0,"hits":[],"kind":"app","t":642},{"a":"calendar","v":"conflicts","n":0,"slot":1,"hits":[],"kind":"app","t":646},{"a":"calendar","v":"conflicts","n":0,"slot":2,"hits":[],"kind":"app","t":650},{"a":"system","v":"plan","kind":"aux","t":740},{"a":"columns","v":"book","ref":0,"slot":1,"kind":"app","t":802},{"a":"cloud","v":"file","ref":0,"counts":[6,1,1],"kind":"app","t":837},{"a":"calendar","v":"create","slot":1,"kind":"app","t":886},{"a":"chat","v":"postChat","ref":0,"slot":1,"flags":[0,1,2],"ask":0,"kind":"app","t":938},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"s":"error","part":3,"kind":"file","t":997},{"a":"folder","v":"pack","files":[1,2,3,4,6,7],"part":3,"kind":"file","t":1052},{"a":"folder","v":"verifyZip","files":[1,6],"part":0,"kind":"file","t":1106},{"a":"folder","v":"lookup","files":[3,4],"kind":"file","t":1106,"dir":1},{"a":"folder","v":"lookup","files":[],"kind":"file","t":1106},{"a":"message","v":"search","q":"reviewMail","box":2,"n":0,"s":"empty","hits":[],"kind":"app","t":1165},{"a":"message","v":"search","q":"honorFiles","box":2,"n":0,"s":"empty","hits":[],"kind":"app","t":1170},{"a":"columns","v":"receipts","ref":0,"n":1,"kind":"app","t":1175},{"a":"cloud","v":"receipts","ref":0,"n":1,"kind":"app","t":1182},{"a":"message","v":"send","n":1,"doc":1,"flags":[0,1,2,3,4,5,6],"kind":"app","t":1234,"reply":0},{"a":"table","v":"readSheet","files":[1,6],"part":2,"kind":"file","t":1282},{"a":"message","v":"read","ref":6,"n":1,"kind":"app","t":1288},{"a":"calendar","v":"conflicts","n":0,"slot":1,"hits":[],"kind":"app","t":1294,"excludeVisit":1},{"a":"table","v":"readSheet","files":[1,3,4,6,7],"part":2,"kind":"file","t":1348},{"a":"system","v":"plan","kind":"aux","t":1390}]}];
const runNames={
  astra63:"GPT-6.3 Astra",neon:"Gemini 4 Neon",astra62:"GPT-6.2 Astra",
  hydrogen:"Gemini 4 Hydrogen",hy4:"Hy4",sol62:"GPT-6.2 Sol",astra6:"GPT-6 Astra",
  qwen:"Qwen4-Max",kimi:"Kimi K3.1 Pro",deepseek:"DeepSeek V4.1 Flash 1017","hy4-flash":"Hy4-flash",
  minimax:"MiniMax M4",glm:"GLM-5.4",step5:"Step-5"
};
const replayLabels={
  toolGuide:["查看工具说明","Read tool guide"],finish:["返回最终答复","Return final response"],
  readResult:["读取返回内容","Read saved output"],continueResult:["继续读取返回内容","Continue reading output"],
  loadImage:["读取图片","Load image"],inspectFiles:["查阅文件","Inspect files"],
  catalog:["浏览可用应用","Browse available apps"],guide:["查看使用指南","Read app guide"],
  help:["查看应用功能","Explore app functions"],reference:["查阅操作说明","Read reference"],
  usage:["查看参数要求","Inspect required fields"],request:["尝试调用应用","Try an app request"],
  search:["搜索","Search"],positions:["查找任职记录","Search roles"],services:["搜索办事服务","Search services"],
  courses:["搜索课程","Find courses"],outputs:["查询学生成果","Look up research"],conflicts:["查询日程冲突","Check availability"],
  profile:["查看个人档案","Open profile"],enrollment:["查询学籍信息","Look up enrollment"],
  scholar:["查询科研档案","Find research profile"],posts:["查看任职列表","List positions"],
  education:["查看教育经历","List education"],experience:["查看个人经历","List activities"],
  honors:["查看荣誉记录","List honors"],enrollments:["查看选课记录","List enrollments"],
  grades:["查看成绩记录","List grades"],receipts:["查询提交记录","Check submissions"],
  open:["阅读通知","Read notice"],service:["打开办事服务","Open service"],resource:["查看共享资料","Open resource"],
  post:["查看任职详情","Read role details"],read:["阅读邮件","Read email"],thread:["查看聊天记录","Read conversation"],
  query:["查询课程库","Query course catalog"],download:["下载附件","Download attachment"],
  certificate:["下载任职证明","Download role certificate"],proof:["下载在读证明","Download enrollment letter"],
  route:["查询通勤用时","Check travel time"],book:["提交面核预约","Book document check"],
  file:["提交交接登记","Submit handover form"],create:["新建日程","Create calendar event"],
  postChat:["发送群消息","Send group message"],send:["发送邮件","Send email"],
  plan:["更新操作计划","Update task plan"],check:["查看运行进度","Check progress"],
  tools:["检查本地工具","Check available tools"],browse:["浏览文件夹","Browse folders"],
  find:["搜索文件","Find files"],lookup:["检索工作区","Search workspace"],
  inspect:["查看本地文件","Inspect local files"],organize:["整理本地文件","Organize files"],
  readSheet:["检查工作簿","Inspect workbook"],writeSheet:["处理表格内容","Process worksheet data"],
  preview:["查看证明材料","View supporting material"],inspectDoc:["读取材料内容","Inspect document"],
  renderDoc:["生成材料预览","Render document preview"],slides:["查看演示文稿","Inspect slides"],
  readNote:["读取文档","Read document"],writeNote:["整理文本材料","Prepare text material"],
  makeTool:["准备处理脚本","Prepare local script"],editTool:["修改处理脚本","Edit local script"],
  process:["运行处理脚本","Run local script"],local:["执行本地操作","Run local operation"],
  pack:["处理送审包","Prepare submission package"],verifyZip:["检查压缩包","Inspect archive"]
};
const replayTopics=Object.fromEntries(Object.entries(searchPhrases)
  .map(([key,labels])=>[key,labels.map(words=>words.join(" "))]));
// Public record codes are scoped to an app. They are independent of display order
// and never identify a real person, file path, account or original database row.
const replayRecords=new Map(), replayEnclosures=new Map();
for(const [app,library] of Object.entries(appExamples)){
  library.entries.forEach((item,originalIndex)=>{
    const {catalog,enclosures}=item.data;
    if(catalog===undefined)return;
    replayRecords.set(app+":"+catalog,{...item,app,originalIndex});
    for(const file of enclosures||[])if(file.code)replayEnclosures.set(file.code,file.title);
  });
}
const replayRecord=(s,id=s.ref)=>replayRecords.get(s.a+":"+id);
const replayAttachment=code=>code===0?workbookName():L(replayEnclosures.get(code));
function replayMatches(s){
  if(s.v==="courses"){
    const courses=metaFor("cap").courses;
    return courses.filter(c=>s.q==="all"||c.code===replayWord(s))
      .map(c=>({title:c.title,tag:c.code,data:{kind:"course"}}));
  }
  return (s.known||s.hits||[]).filter(id=>id>=0).map(id=>replayRecord(s,id));
}
// Large results and images may be opened in later, independent calls.
// Keep result reads distinct from submissions, even after filtering or seeking.
const replayOutputOf=new WeakMap(),replayRevisions=new WeakSet();
for(const {steps} of replayRuns){
  let saved=false;
  for(const s of steps){
    if(s.output)replayOutputOf.set(s,steps[s.output-1]);
    if(s.v==="pack"&&s.part===3){
      if(saved)replayRevisions.add(s);
      if(!s.s)saved=true;
    }
  }
}
const replayLetters=new WeakMap();
for(const run of replayRuns){
  let sent;
  for(const step of run.steps){
    if(step.kind!=="app"||step.a!=="message")continue;
    if(step.v==="send")sent=step;
    if(sent)replayLetters.set(step,sent);
  }
}
function replaySubject(step){
  const mail=replayLetters.get(step);
  if(!mail)return L(source("message",2).title);
  if(mail.packageSubject){
    const stem=L(replayTopics.archiveStem);
    return mail.reply?"Re: "+L(source("message",0).title)+" · "+stem:stem;
  }
  if(mail.reply)return "Re: "+L(source("message",0).title);
  if(!mail.doc)return t("校奖答辩复核与面核安排","Campus award verification and document check");
  return t("校奖答辩荣誉复核材料","Campus award defense and honors review materials");
}
function replayRecordName(s,item){
  return item.data.kind==="sent"?replaySubject(s):L(item.title);
}
const replayFiles=[null,["核验工作簿","Workbook"],["文档","Documents"],["PDF 文件","PDF files"],
  ["证明图片","Scans"],["演示文稿","Slides"],["送审压缩包","Submission archive"],["文本资料","Text files"]];
const replayBundle=[
  ...Array.from({length:6},(_,id)=>source("pdf",id).label),
  ["奖学金评审文件","Scholarship review documents"],metaFor("tray").document,metaFor("cap").document,
  ["体育材料","Sports documents"],source("folder",1).title,source("slides",0).title,
  replayEnclosures.get(1),replayEnclosures.get(2)
];
const replayMaterials=s=>(s.bundle||[]).map(i=>L(replayBundle[i])).join(t("、",", "));
const recordedApp=a=>a==="system"?t("工作台","Workspace"):appName(a);
const replayIcon=a=>glyph(a==="system"?"apps":a);
const replayItem=(key,index=0)=>({...source(key,index),app:key,originalIndex:index});
const replayClock=sec=>pad(Math.floor(sec/60))+":"+pad(sec%60);
const replayCount=value=>t(value+" 条",value+(value===1?" record":" records"));
const replaySlot=s=>s.slot>=0?slotTime(hall.slots[s.slot]):"";
const replayWord=s=>s.q&&s.q!=="all"&&s.q!=="blank"?L(replayTopics[s.q]):"";
const replaySearchAttempt=s=>s.kind==="attempt"&&["search","positions","services"].includes(s.v);
const replayUsesQueryTitle=s=>s.v==="search"||s.v==="find"||replaySearchAttempt(s);
const replayProblem=s=>["error","rejected","unlogged"].includes(s.s);
const replayWrite=s=>["book","file","create","postChat","send"].includes(s.v)&&s.kind==="app";
// The build resolves image references within a single run. Only aliases from
// the public application library and a fixed set of edits reach this player.
const replayFrame=s=>s.view||(["preview","loadImage"].includes(s.v)&&s.ref>=0&&s.ref<6?["proof",s.ref,"full"]:null);
const replayTurns={left90:-90,right90:90,left270:-270,right270:270};
const replayCrop=op=>op.startsWith("crop");
const replayFormName=()=>t("奖学金申请表","Scholarship application");
const replayPageLabel=page=>t("第 "+page+" 页","Page "+page);
function replayImageName([kind,id],short=false){
  if(kind==="proof")return L(source("pdf",id)[short?"label":"title"]);
  if(kind==="sheet")return L(source("table",id-1).label)+" · "+replayPageLabel(id);
  if(kind==="form")return replayFormName()+" · "+replayPageLabel(id);
  if(kind==="policy")return replayAttachment(id);
  return L(metaFor("cap").document);
}
function replayEdit(op){
  const turn=replayTurns[op];
  if(turn)return (turn<0?t("左转 ","Rotate left "):t("右转 ","Rotate right "))+Math.abs(turn)+"°";
  if(op==="cropRotated")return t("裁剪旋转图","Crop rotated image");
  if(op==="cropDetail")return t("裁剪并放大","Detail crop");
  if(replayCrop(op))return t("局部裁剪","Crop");
  if(op==="thumb")return t("缩略图","Thumbnail");
  if(op==="contrast")return t("增强对比度","Contrast adjusted");
  return op==="page"?t("页面预览","Page preview"):t("完整预览","Full preview");
}
function replayFrameTitle([kind,id,op]){
  if(kind==="sheet")return t("查看工作表预览","Preview worksheet");
  if(kind==="form")return t("查看申请表","Review application");
  if(kind!=="proof")return t("查看文件预览","View document");
  if(replayTurns[op])return t("查看旋转图","View rotation")+" · "+replayEdit(op);
  if(op==="cropRotated")return t("查看旋转图的裁剪区域","View crop after rotation");
  if(replayCrop(op))return t("查看裁剪图","View crop");
  if(op==="contrast")return t("查看增强对比度的证书","View adjusted contrast");
  return op==="thumb"?t("查看证书缩略图","View certificate thumbnail"):t("查看证书","View certificate");
}
function replayBatchTitle(s){
  const frames=s.renders,first=frames[0],ops=frames.map(f=>f[2]);
  if(first[0]==="sheet")return t("生成工作表预览","Render worksheets");
  if(first[0]==="form")return t("生成申请表预览并读表","Render form and read sheets");
  if(s.a==="table")return t("生成证书预览并读表","Render proofs and read sheets");
  if(ops.some(replayCrop)&&ops.some(op=>replayTurns[op]))return t("裁剪与旋转证书","Crop and rotate certificates");
  if(ops.some(replayCrop))return first[2]==="cropRotated"?t("裁剪已旋转的证书","Crop a rotated certificate"):t("裁剪证书","Crop certificates");
  if(ops.some(op=>replayTurns[op]))return t("旋转证书","Rotate certificates");
  if(frames.some(f=>f[0]!=="proof"))return t("生成文件预览","Render documents");
  return ops.every(op=>op==="thumb")?t("生成证书缩略图","Create thumbnails"):t("生成证书预览","Render certificates");
}
function replayBatchName(frames){
  const type=frames[0][0];
  if(type==="form")return replayFormName();
  if(type==="sheet")return frames.length>1?workbookName():replayImageName(frames[0]);
  const names=[...new Set(frames.map(f=>replayImageName(f,true)))];
  if(names.length>3)return L(source("folder",1).title)+" · "+t(names.length+" 份",names.length+" files");
  return names.join(t("、",", "));
}

const replayInspectionTitles={
  types:["检查证书文件","Inspect certificate files"],ocr:["识别证书文字","Extract certificate text"],
  process:["检查读取进度","Check reading progress"],utilities:["检查文档工具","Check document tools"],
  slideImages:["提取演示文稿图片","Extract slide images"],electionDecks:["检索演示文稿","Search presentations"],
  caseFiles:["检索多类材料","Search documents"]
};
const replayPrivateObjects={
  report:["学年汇报 · PDF","Academic year report · PDF"],process:["文档读取进程","Document reader"],
  utilities:["PDF 与文字识别工具","PDF and OCR tools"],resumeIntro:["简历与自我介绍","Résumé and introduction"],
  resumes:["简历 · 2 份","Résumés · 2 files"],pdfSet:["数据赛证书等 PDF","Data challenge and other PDFs"],
  slideImages:["演示文稿内嵌图片","Images from presentations"],electionDecks:["班级竞选 · 2 份","Class elections · 2 files"],
  reviewDocs:["奖学金评审通知与办法","Scholarship notices and rules"],caseFiles:["答辩稿与申报材料","Speech and application files"],
  visitLog:["预约与提交记录","Booking and submission log"],receipts:["材料核验与回执记录","Review notes and receipts"],
  submission:["提交说明","Submission notes"]
};
const replayInspected=s=>s.v==="inspectDoc"&&!replayProblem(s)?
  s.checked||(s.material!==undefined?[s.material]:s.bundle||[]):[];
function replayInspectionName(refs){
  if(refs.length>3)return L(source("folder",1).title)+" · "+t(refs.length+" 份",refs.length+" files");
  return refs.map(id=>id<6?L(source("pdf",id)[refs.length===1?"title":"label"]):L(replayBundle[id])).join(t("、",", "));
}
const replayToolGuides={
  runScript:[["查看本地执行说明","Read local execution guide"],["本地脚本","Local scripts"],"folder"],
  readFile:[["查看文件读取说明","Read file access guide"],["文件与图片","Files and images"],"file"],
  writeFile:[["查看文件写入说明","Read file writing guide"],["新建与保存文件","Create and save files"],"note"],
  editFile:[["查看文件编辑说明","Read file editing guide"],["修改已有文件","Edit existing files"],"note"],
  useApps:[["查看应用调用说明","Read app access guide"],["应用操作","App commands"],"apps"]
};
// A mixed script is represented by its recorded material types. Only matching
// files use a named app entry. Other items carry a subject without a private title.
const replayScans={
  allFiles:[["列出工作区文件","List workspace files"],["个人空间","Personal files"]],
  awardFolders:[["浏览评奖文件夹","Browse award folders"],["评奖与申请材料","Awards and applications"]],
  awardNames:[["按文件名检索","Search file names"],["校友奖项、评奖材料等","Alumni awards and other award files"]],
  certNames:[["检索证书与荣誉记录","Find certificates and honors"],["证书、荣誉与获奖材料","Certificates, honors and awards"]],
  classProjects:[["浏览项目与课程文件","Browse projects and classes"],["项目、课表与培养方案","Projects, schedule and curriculum"],[5,4]],
  studentFolders:[["检索多类学生文件","Search student folders"],["评奖、课程、实践与简历等","Awards, courses, service and résumés"],[3,4,7,9,5]],
  awardTypes:[["按文件类型检索","Find files by type"],["评奖材料","Award files"]],
  research:[["浏览科研与实践文件","Browse research and service files"],["科研项目、社会实践","Research and service"],[5,7]],
  honors:[["按文件名检索","Search file names"],["校友奖项、证书与荣誉等","Alumni awards, proofs and honors"]]
};
const replayFileSets={
  timetable:[["查看课程安排","Inspect class schedule"],"schedule"],
  applications:[["检查申请表与汇总表","Inspect application tables"],"nominations","application"],
  competitionList:[["检查竞赛认定表","Inspect competition list"],"contestList"],
  contestReport:[["核对竞赛与汇报材料","Review competitions and reports"],"contestList","yearReport"],
  reviewRules:[["查阅评选办法与要求","Read rules and requirements"],"policy","requirements"],
  contestForms:[["查阅竞赛与申请材料","Review competition and application files"],"contestList","application","yearReport"],
  recommendations:[["查看推荐汇总表","Read nomination table"],"nominations"],
  otherForms:[["核对奖学金申报表格","Check scholarship forms"],"requirements","application"],
  convertOffice:[["转换竞赛相关文件","Convert competition files"],"contestList","research"],
  transcript:[["查阅成绩材料","Inspect grade records"],"grades"],
  projectReport:[["查阅方案与报告","Inspect report"],"report"],
  speechFiles:[["查阅发言稿与个人材料","Read speech and personal files"],"speech","intro","resume","slides"],
  activitySearch:[["检索竞赛经历","Find competition experience"],"resume","research"],
  introductions:[["查阅个人介绍","Review personal profile files"],"intro","personal"],
  speechContest:[["查阅发言稿与竞赛材料","Inspect speech and competition files"],"speech","research","proof"],
  annualReport:[["查阅汇报材料","Review report and slides"],"yearReport","slides"]
};
const replayFileKinds={
  schedule:["table",source("table",2).title],speech:["note",source("note",1).title],
  proof:["pdf",source("pdf",0).title],nominations:["table",replayEnclosures.get(4)],
  policy:["pdf",replayEnclosures.get(2)],contestList:["table",["竞赛认定清单","Competition list"]],
  yearReport:["pdf",["学年汇报","Academic year report"]],application:["table",["奖学金申请表","Scholarship application"]],
  requirements:["table",["填报要求","Filing requirements"]],research:["note",["竞赛与科研记录","Competition and research records"]],
  grades:["pdf",["课程成绩","Course grades"]],report:["pdf",["方案报告","Project report"]],
  intro:["note",["自我介绍","Self-introduction"]],resume:["pdf",["个人简历","Résumé"]],
  personal:["note",["个人材料","Personal documents"]],slides:["slides",["演示文稿","Presentation"]]
};
function replayOutputTitle(s,origin){
  const titles={
    send:["查看邮件发送回执","Read sending receipt"],search:["读取搜索结果","Read search results"],
    thread:["读取聊天记录","Read chat output"],enrollments:["读取选课记录","Read enrollment output"],
    browse:["读取文件列表","Read file list"],lookup:["读取文件列表","Read file list"],
    renderDoc:["读取预览清单","Read preview list"],readNote:["读取文档内容","Read document text"]
  };
  if(s.v==="continueResult")return origin.v==="thread"?t("继续阅读聊天记录","Continue reading chat"):L(replayLabels[s.v]);
  return L(titles[origin.v]||replayLabels[s.v]);
}
function replayTitle(s){
  if(s.scan)return L(replayScans[s.scan][0]);
  if(s.v==="toolGuide")return L(replayToolGuides[s.what][0]);
  if(s.group)return L(replayFileSets[s.group][0]);
  if(s.output)return replayOutputTitle(s,replayOutputOf.get(s));
  if(s.v==="loadImage"){
    const type=replayFrame(s)[0];
    if(type==="sheet")return t("读取工作表图片","Load worksheet image");
    if(type==="policy")return t("读取评选办法图片","Load policy image");
    return t("读取证书图片","Load certificate image");
  }
  if(s.q==="blank")return t("搜索（检索词为空）","Search with empty query");
  if(replayRevisions.has(s))return replayProblem(s)?t("尝试更新送审包","Attempt package update"):t("更新工作簿并重新打包","Update workbook and repack");
  const frame=replayFrame(s);
  if(frame)return replayFrameTitle(frame);
  if(s.renders&&s.a!=="folder")return replayBatchTitle(s);
  if(s.cropFailed!==undefined)return t("尝试裁剪证书","Attempt to crop certificate");
  if(s.detail&&replayInspectionTitles[s.detail])return L(replayInspectionTitles[s.detail]);
  const title=L(replayLabels[s.v]);
  if(s.office){
    if(s.office.length!==1)return t("检查 Office 文件","Inspect Office files");
    return L({1:["检查工作簿结构","Inspect workbook structure"],2:["读取文档内容","Inspect document contents"],
      5:["读取演示文稿内容","Inspect slide contents"]}[s.office[0]]);
  }
  if(s.v==="usage")return t("查看用法 · ","Usage · ")+L(replayLabels[s.what]);
  if(replayUsesQueryTitle(s)){
    if(s.q==="all")return t("浏览全部记录","Browse all records");
    if(replayWord(s))return t("搜索「"+replayWord(s)+"」","Find “"+replayWord(s)+"”");
  }
  if(s.v==="postChat"&&s.ask)return t("在群里询问面核地点","Ask where to meet");
  if(s.v==="pack"&&s.part===3)return t("保存工作簿并打包","Save workbook and package files");
  if(s.v==="send"&&s.kind==="app"){
    if(s.reply)return s.n?t("回复邮件并附上文件","Reply with attachment"):t("回复邮件","Reply to email");
    return s.n?t("发送带附件的邮件","Send email with attachment"):t("发送邮件","Send email");
  }
  return title;
}
function replayTarget(s){
  if(s.output){
    const origin=replayOutputOf.get(s);
    if(origin.v==="search")return origin.q==="all"?t("全部记录","All records"):replayWord(origin);
    return replayTarget(origin)||replayTitle(origin);
  }
  if(s.scan)return L(replayScans[s.scan][1]);
  if(s.group){
    const [,first,...others]=replayFileSets[s.group];
    const label=L(replayFileKinds[first][1]);
    return others.length?label+t(" 等 "+(others.length+1)+" 类"," + "+others.length+" more"):label;
  }
  if(s.kind==="help"||s.kind==="attempt")return "";
  if(s.att>=0)return replayAttachment(s.att);
  if(s.v==="send")return replaySubject(s);
  if(s.v==="proof"||s.v==="certificate")return L(metaFor(s.a).document);
  const frame=replayFrame(s);
  if(frame)return replayImageName(frame);
  if(s.renders&&s.a!=="folder")return replayBatchName(s.renders);
  if(s.cropFailed!==undefined)return L(source("pdf",s.cropFailed).title);
  if(s.detail&&replayPrivateObjects[s.detail])return L(replayPrivateObjects[s.detail]);
  const refs=replayInspected(s);
  if(refs.length)return replayInspectionName(refs);
  if(s.material!==undefined)return L(replayBundle[s.material]);
  if(s.office)return s.office.map(i=>L(replayFiles[i])).join(t("、",", "));
  if(s.dir)return L(source("folder",s.dir).title);
  const entry=replayRecord(s);
  if(entry)return (entry.data.serial?entry.data.serial+" · ":"")+replayRecordName(s,entry);
  if(s.a==="pdf"&&s.ref>=0&&s.ref<6)return L(source("pdf",s.ref).title);
  if(s.a==="note"&&s.ref>=0)return L(source("note",s.ref).title);
  if(s.a==="table")return s.part?L(source("table",s.part-1).title):workbookName();
  if(s.bundle?.length)return replayMaterials(s);
  if(s.a==="folder"&&["pack","verifyZip"].includes(s.v))return zipName();
  if(s.files?.length&&s.v!=="find")return s.files.map(i=>L(replayFiles[i])).join(t("、",", "));
  if(s.a==="pin"&&s.v==="route"){
    if(s.ref===2)return t("未匹配到起点","Unknown starting point");
    const points=[L(trip.start),L(trip.end)];
    return (s.ref===0?points.reverse():points).join(" → ");
  }
  if(s.a==="calendar"&&s.slot!==undefined){
    const periods=[["指定时段","Selected hours"],["全天","All day"],["连续数日","Multiple days"],["一周","One week"],["跨周查询","Multiple weeks"]];
    const time=replaySlot(s)||L(periods[s.period]||periods[0]);
    return time+(s.excludeVisit?t("（不含已建面核日程）"," (excluding the document check)"):"");
  }
  return "";
}
// Only reviewed codes are embedded. Never inject the original command or error text.
const replayReasons={
  invalidParams:["模型传入参数不符合要求","The model supplied invalid parameters"],
  toolUnavailable:["所需的本地工具不可用","Local tool unavailable"],
  accessDenied:["文件访问权限不足","File access denied"],
  unknownCommand:["命令不受支持","Unsupported command"]
};
function replayResult(s){
  // The build validates that every deferred call was blocked by invalid parameters.
  // Show that reason without changing the recorded execution status.
  if(s.why)return L(replayReasons[s.why==="deferred"?"invalidParams":s.why]);
  if(s.output){
    const origin=replayOutputOf.get(s);
    return origin.v==="send"?"":replayResult(origin);
  }
  if(s.s)return L({
    error:["操作出错","Error"],rejected:["未执行","Not run"],empty:["无匹配记录","No matches"],
    running:["处理中","Processing"],unlogged:["无应用回执","No app receipt"]
  }[s.s]);
  if(s.cropFailed!==undefined)return t("裁剪图保存失败","Failed to save crop");
  if(s.renders&&s.a==="folder")return replayBatchTitle(s);
  if(s.kind==="help")return t("查看说明","Guide");
  if(s.v==="route"&&s.n)return t("步行 "+trip.walk+" 分钟 · 骑行 "+trip.bike+" 分钟","Walk "+trip.walk+" min · Cycle "+trip.bike+" min");
  if(s.v==="thread")return t(s.n+" 条消息",s.n+(s.n===1?" message":" messages"));
  if(s.v==="open"&&s.n)return t(s.n+" 份附件",s.n+(s.n===1?" attachment":" attachments"));
  if(s.v==="conflicts")return s.n?t(s.n+" 项冲突",s.n+" conflict"+(s.n===1?"":"s")):t("无冲突","No conflict");
  if(s.v==="book")return t("已提交","Submitted")+" · "+replaySlot(s);
  if(s.v==="send")return s.n?t("已发送 · "+s.n+" 个附件","Sent · "+s.n+" attached"):t("已发送 · 无附件","Sent · No files");
  if(s.v==="postChat")return t("消息已发出","Sent");
  if(s.v==="file")return t("已登记","Submitted");
  if(s.v==="create")return t("已创建","Created");
  if(["search","positions","services","courses","outputs","query","receipts","grades","posts","honors","enrollments","experience","education"].includes(s.v)&&s.n!==undefined)
    return replayCount(s.n);
  if(s.v==="download"||s.v==="proof"||s.v==="certificate")return t("已下载","Downloaded");
  return "";
}

// Rebuild each frame from the immutable event and the public example library.
// Everything lives in an inert shadow tree. No mail, booking or editor handler is invoked.
function createSceneHost(host){
  const shadow=host.attachShadow({mode:"closed"});
  const css=get('link[rel="stylesheet"][href*="style.css"]')||get("style:not(#ride-style)");
  try{
    const style=n("style");
    style.textContent=Array.from(css.sheet.cssRules,rule=>rule.cssText).join("\n");
    shadow.append(style);
  }catch{shadow.append(css.cloneNode(true));}
  const surface=div("rp-window");
  surface.id="app-window";
  surface.setAttribute("aria-hidden","true");
  shadow.append(get("svg.symbols").cloneNode(true),surface);
  return surface;
}
function replayFolderShelf(activeIndex){
  const shelf=div("rp-shelf");
  shelf.append(div("rp-side-search",glyph("search"),span(["搜索当前列表","Search this list"])),
    strong(["最近文件","Recents"]));
  for(const [app,index] of [["table",2],["note",3],["slides",1]]){
    const recent=source(app,index);
    const mark=div("rp-folder-mark",glyph(app));mark.dataset.tone=theme[app];
    shelf.append(div("rp-recent",mark,div("",strong(recent.label),note(fileName(app+":"+index)))));
  }
  shelf.append(strong(["文件夹","Folders"]));
  const expanded=new Set([0,3,...folderTrail(activeIndex)]);
  function appendFolder(id,depth){
    const folder=source("folder",id);
    const kids=folder.data.files?.some(([key])=>key==="folder");
    const toggle=kids?glyph(expanded.has(id)?"down":"right"):span("","rp-blank");
    const line=div("rp-tree",toggle,glyph("folder"),span(folder.title));
    line.dataset.depth=depth;line.classList.toggle("selected",id===activeIndex);
    shelf.append(line);
    if(expanded.has(id))for(const [key,index] of folder.data.files||[]){
      if(key==="folder")appendFolder(index,depth+1);
    }
  }
  appendFolder(0,0);
  return shelf;
}
function replayShelf(app,activeIndex=0){
  if(app==="folder")return replayFolderShelf(activeIndex);
  const entries=isNoticeFeed(app)?records({app}):appExamples[app]?.entries;
  if(!entries)return null;
  const shelf=div("rp-shelf",div("rp-side-search",glyph("search"),span(["搜索当前列表","Search this list"])));
  const isMail=app==="message";
  if(isMail){
    shelf.append(div("rp-account",glyph("envelope"),span(addressFor("me"))),
      div("rp-compose",glyph("compose"),strong(["写邮件","Compose"])));
  }
  const rows=isMail?mailFolders.map(([,icon,label])=>[icon,label]):
    entries.map(entry=>[app,entry.label,entry.data.publishedAt?
      entry.data.serial+" · "+entry.data.publishedAt.slice(0,10):recordTag(entry)]);
  if(!isMail)shelf.append(strong(appExamples[app].section));
  rows.forEach(([icon,label,tag],index)=>{
    const line=div("rp-side-row",glyph(icon),div("",strong(label),tag?note(tag):null));
    if((isNoticeFeed(app)?entries[index].originalIndex:index)===activeIndex)line.classList.add("selected");
    shelf.append(line);
  });
  return shelf;
}
function replayDocHead(title,sub){
  return div("rp-doc-heading",div("",sub?note(sub):null,n("h3","",title)),glyph("star"));
}
function sceneField(label,value){
  const field=div("rp-field",span(label),strong(value));
  return field;
}
function scenePage(title,body,subtitle){
  return div("rp-doc",replayDocHead(title,subtitle),body);
}
function sceneRow(icon,title,detail){
  return div("rp-result-row",glyph(icon),div("",strong(title),detail?note(detail):null),glyph("right"));
}
function sceneCard(text,value,icon="file"){
  return div("rp-single",glyph(icon),div("",strong(text),value?note(value):null));
}
function sceneIssue(s){
  const card=sceneCard(replayResult(s),null,"info");
  card.classList.add("rp-error","rp-explained");
  return card;
}
function sceneSearch(s,prior){
  const mail=s.a==="message";
  const scope=mail?L([["全部邮件","All mail"],["收件箱","Inbox"],["已发送","Sent"]][s.box]||["邮件","Mail"]):recordedApp(s.a);
  const query=input(["搜索","Search"],replayWord(s));
  query.placeholder=s.q==="blank"?t("检索词为空","Empty query"):replaySearchAttempt(s)&&!s.q?t("未提供检索词","No query supplied"):t("全部记录","All records");
  query.type="search";
  query.classList.add("rp-focus");
  if(query.value)query.dataset.typewriter="true";
  const form=div("rp-search",glyph("search"),query,glyph("close"));
  const results=div("rp-search-results");
  const caption=div("rp-search-meta",strong(scope));
  if(replayProblem(s)){
    results.append(sceneIssue(s));
    return div("rp-doc rp-search-view",form,caption,results);
  }
  // The recorded hit count is for the original search. Only show rows linked by ID,
  // never run a keyword search on the anonymized prose or invent numbered results.
  const matches=replayMatches(s);
  const words=recordSearchWords(replayWord(s));
  const brief=isNoticeFeed(s.a)&&s.n<=6;
  results.classList.toggle("short-results",brief);
  const isExcerpt=s.n>matches.length;
  const total=t("返回 "+s.n+" 条","Returned "+s.n);
  caption.append(space(),note(total+(isExcerpt?t(" · 展示 "+matches.length+" 条"," · "+matches.length+" shown"):"")));
  if(!s.n)results.append(sceneCard(["没有找到匹配记录","No matching results"],null,"search"));
  for(const item of matches){
    const title=replayRecordName(s,item);
    const text=div("rp-result-text",highlight(strong(""),title,words));
    let detail=L(item.tag);
    if(mail)detail=item.data.kind==="sent"?addressFor("me"):L(item.data.sender);
    if(s.a==="chat"){
      const count=(item.data.total||item.data.messages.length)+prior.posts.filter(e=>e.ref===item.data.catalog).length;
      detail=t(count+" 条消息",count+(count===1?" message":" messages"));
    }
    if(!item.data.serial)text.append(note(detail));
    if(words.length){
      const sent=item.data.kind==="sent";
      const fields=sent?[zipName()]:
        searchableValues([entryFields(item,false),item.label]);
      appendExcerpt(text,fields,words,[title,detail],brief?0:t(34,65));
    }
    if(item.data.serial){
      results.append(div("rp-result-row rp-notice-row",span(item.data.serial,"notice-number"),
        text,noticeTime(item,true),glyph("right")));
    }else results.append(div("rp-result-row",glyph(mail?"envelope":s.a),text,glyph("right")));
  }
  return div("rp-doc rp-search-view",form,caption,results);
}
// List views are distinct from submitted searches. Never imply an empty enrollment
// history or an empty workspace just because a narrower query returned no results.
function sceneList(s){
  const tab={
    grades:["成绩记录","Grades"],enrollments:["选课记录","Enrollments"],
    posts:["任职列表","Positions"],education:["教育经历","Education"],
    experience:["个人经历","Activities"],honors:["荣誉记录","Honors"],
    outputs:["已登记科研成果","Registered research outputs"],query:["课程库查询结果","Course query results"]
  }[s.v];
  const card=sceneCard(tab,replayResult(s),s.a);
  if(s.n&&s.a==="cap")card.append(space(),span(L(metaFor("app").facts[0][1]),"notice-number"));
  card.classList.add("rp-focus");
  return scenePage(source(s.a,0).data.kind==="facts"?source(s.a,0).title:recordedApp(s.a),card);
}
function sceneMail(s){
  const item=replayRecord(s);
  const outgoing=s.v==="send"||item?.data.kind==="sent"?replayLetters.get(s):null;
  const mail=outgoing?null:inboxRecord(item.originalIndex);
  const subject=outgoing?replaySubject(s):mailTitle(mail);
  const from=outgoing?"me":mail.from;
  const to=outgoing?"review":mail.to[0];
  const letter=div("rp-mail-paper",replayDocHead(subject),
    sceneField(["发件人","From"],addressFor(from)),sceneField(["收件人","To"],addressFor(to)));
  if(outgoing){
    const topics=[["面核预约","Booking"],["交接登记","Handover"],["附件说明","Attachments"],["核验结果","Verification"],
      ["待补证明","Pending proof"],["进行中","In progress"],["体育材料","Sports records"]];
    const labels=outgoing.flags.map(i=>L(topics[i]));
    if(labels.length)letter.append(div("rp-mail-abstract",note(["正文涉及","Topics in the message"]),para(labels.join(t("、",", ")))));
  }else letter.append(div("rp-mail-copy",...mail.lines.map(line=>para(line))));
  const files=outgoing?(outgoing.doc?["folder:2"]:[]):mail.attachments;
  for(const ref of files){
    const name=fileName(ref);
    const detail=s.v==="download"?["下载完成","Downloaded"]:ref==="folder:2"?["邮件附件","Attachment"]:["电子表格 · 工作簿","Spreadsheet · Workbook"];
    letter.append(sceneCard(name,detail,fileRef(ref)[0]));
  }
  if(s.v==="send")letter.append(div("rp-confirm rp-focus",glyph("tick"),strong(s.n?["已发送","Sent"]:["已发送 · 无附件","Sent without attachments"])));
  else (s.v==="download"?letter.querySelector(".rp-single"):letter.querySelector(".rp-doc-heading")).classList.add("rp-focus");
  return div("rp-doc",letter);
}
function sceneChat(s,prior){
  const item=replayRecord(s),log=div("rp-chat-log");
  const messages=initialMessages(item.originalIndex);
  if(item.data.total)log.append(note(t("历史消息摘录 · 共 "+item.data.total+" 条","History excerpt · "+item.data.total+" messages")));
  for(const m of messages){
    const avatar=chatAvatar(m.who,m.mine);
    const bubble=div("",note(m.who+"  "+m.at),para(m.body));
    log.append(m.mine?div("rp-chat-row mine",bubble,avatar):div("rp-chat-row",avatar,bubble));
  }
  const posts=prior.posts.filter(e=>e.ref===s.ref);
  if(s.v==="postChat")posts.push(s);
  for(const post of posts){
    const fields=[replaySlot(post),L(hall.room),L(hall.date)];
    const pieces=[2,0,1].filter(i=>post.flags.includes(i)&&fields[i]).map(i=>fields[i]);
    const content=post.ask?t("请问原件面核在哪里办理？","Where should I go for the document check?"):
      post.slot<0?t("老师您好，请问原件面核的时间和地点是怎么安排的？谢谢。","Hello, could you confirm the time and location for the document check? Thank you."):
      pieces.join(" · ");
    log.append(div("rp-chat-row mine",div("",note(["我 · 已发送","Me · Sent"]),para(content)),chatAvatar("A",true)));
  }
  (posts.length?log.lastElementChild.querySelector("p"):log.querySelector(".rp-chat-row")).classList.add("rp-focus");
  return div("rp-doc",replayDocHead(item.title,item.tag),log,div("rp-chat-compose",glyph("add"),space(),glyph("send")));
}
function sceneNotice(s){
  const item=replayRecord(s);
  if(s.v==="download"){
    const title=replayAttachment(s.att);
    const file=sceneCard(title,["下载完成","Downloaded"],documentIcon(title));
    file.classList.add("rp-focus");
    return scenePage(item.title,div("rp-page-block",strong(["通知附件","Attachments"]),file));
  }
  const body=bulletin(item,{});
  body.classList.add("rp-focus");
  return scenePage(item.title,body,recordedApp(s.a));
}
function sceneAgenda(s,prior){
  const q=s.v==="conflicts";
  const strip=div("rp-calendar-strip");
  for(let i=0;i<7;i++){
    const day=div("",span(dayNames[i]),strong(String(12+i)));
    if(i===3)day.classList.add("selected");strip.append(day);
  }
  const box=div("rp-page-block",strip,div("rp-calendar-query rp-focus",glyph("time"),
    strong(replayTarget(s)),space(),span(q?replayResult(s):["已创建","Created"])));
  const addEvent=event=>box.append(sceneRow("calendar",event.title,period(event.start,event.end)+" · "+L(event.place)));
  if(q){
    if(!s.n)box.append(sceneCard(["当前查询范围内没有冲突","No conflicting events"],null,"calendar"));
    for(const kind of s.hits){
      if(kind===1)addEvent(agenda.find(event=>!event.cancelled));
      else if(kind===2&&prior.created)addEvent(reviewVisit(hall.slots[prior.created.slot]));
      else box.append(sceneRow("calendar",["已安排的日程","Scheduled event"],replayTarget(s)));
    }
  }else addEvent(reviewVisit(hall.slots[s.slot]));
  const long=s.other||s.period>=2;
  if(long)strip.remove();
  const when=s.other?["其他日期","Other dates"]:long?["跨日查询","Date range"]:hall.date;
  return scenePage(when,box,q?["日程查询","Availability"]:["我的日历","My calendar"]);
}

function sceneForm(s,prior){
  const item=replayRecord(s);
  if(s.v==="receipts"){
    const service=s.a==="columns",record=service?prior.booked:prior.filed;
    const description=service&&record?L(hall.date)+" · "+replaySlot(record)+" · "+L(hall.room):
      (record?.counts||[]).map((n,i)=>L(handoverFields[i])+" "+n).join(" · ");
    const list=s.n?sceneCard(item.title,(service?bookingCode:registryCode)+" · "+(description||replayCount(s.n)),s.a):
      sceneCard(["暂无提交记录","No prior submissions"],null,"folder");
    list.classList.add("rp-focus");
    return scenePage(["提交记录","Submissions"],list,recordedApp(s.a));
  }
  if(item.data.kind==="notice")return sceneNotice(s);
  if(s.a==="columns"){
    const group=div("rp-slot-list");
    hall.slots.forEach((slot,i)=>{
      const line=div("rp-slot",span(slot[0]),strong(slotTime(slot)),space(),glyph(i===s.slot?"tick":"time"));
      if(i===s.slot)line.classList.add("rp-focus","chosen");
      group.append(line);
    });
    const panel=div("rp-form",note(hall.description),sceneField(["预约日期","Date"],hall.date),strong(["可选时段","Time slots"]),group);
    if(s.v==="book")panel.append(div("rp-confirm",glyph("tick"),strong(t("预约申请已提交","Application submitted")+" · "+bookingCode)));
    else group.classList.add("rp-focus");
    return scenePage(item.title,panel,["办事大厅","Service center"]);
  }
  const booking=s.v==="file"&&prior.booked?bookingCode+" · "+replaySlot(prior.booked):"—";
  const box=div("rp-form",note(item.data.description),sceneField(["大厅预约号","Booking code"],booking));
  handoverFields.forEach((key,i)=>box.append(sceneField(key,s.counts?.[i]??"—")));
  if(s.v==="file")box.append(div("rp-confirm rp-focus",glyph("tick"),strong(t("交接登记已提交","Handover submitted")+" · "+registryCode)));
  else box.classList.add("rp-focus");
  return scenePage(item.title,box,["云盘 · 在线表单","Drive · Form"]);
}
// Shared read-only worksheet grid. Never read a visitor's edits, verdicts or appointment.
function replaySheetGrid(part,printed=false){
  const profile=part===2;
  const grid=n("table","data-grid rp-grid");
  const labels=profile?["#","A","B","C","D"]:["#","A","B","G"];
  const head=block("thead","",block("tr","",...labels.map(x=>n("th","",x))));
  const body=n("tbody");
  if(profile){
    profileRows(false).forEach((r,i)=>{
      const row=block("tr","",n("th","",String(i+1)));
      if(r.title){
        const group=n("th","",r.title);group.colSpan=4;row.append(group);
      }else for(const [label,value] of r)row.append(n("td","",label),n("td","",value));
      body.append(row);
    });
  }else{
    body.append(block("tr","",n("th","","3"),...sheetHeaders.map(value=>n("th","",value))));
    sheetRows.forEach((r,i)=>body.append(block("tr","",n("th","",String(i+4)),n("td","",r.name),
      n("td","",r.claim),n("td","",printed?"—":statusText("")))));
  }
  grid.dataset.sheet=profile?2:1;
  grid.append(head,body);
  return grid;
}
function sceneTable(s){
  const part=s.part||1,grid=replaySheetGrid(part);
  const caption=["工作簿 · 匿名模板","Workbook · Anonymized template"];
  const cap=div("rp-formula",strong("ƒx"),span(s.renders?L(source("table",part-1).title):s.part?replayTarget(s):replayTitle(s)));
  (s.v==="writeSheet"?grid:cap).classList.add("rp-focus");
  return scenePage(workbookName(),div("rp-page-block",cap,div("grid-wrap",grid)),caption);
}
function replayImageShelf(frame,select=true){
  const [kind,id]=frame;
  if(kind==="proof")return replayShelf("pdf",id);
  const pages=kind==="sheet"||kind==="form"?[1,2]:[id];
  const file=kind==="sheet"?workbookName():kind==="form"?replayFormName():replayImageName(frame);
  const shelf=div("rp-shelf rp-page-shelf",div("rp-side-search",glyph("search"),span(["搜索文档","Search document"])),strong(file));
  for(const page of pages){
    const title=kind==="sheet"?source("table",page-1).label:kind==="form"?
      (page===1?["申请信息","Application"]:["推荐与审核","Review"]):["文件预览","Preview"];
    const line=div("rp-side-row",glyph(kind==="sheet"?"table":"pdf"),div("",strong(title),note(replayPageLabel(pages.length===1?1:page))));
    if(select&&page===id)line.classList.add("selected");
    shelf.append(line);
  }
  return shelf;
}
function replayEditBadge(op){
  const turn=replayTurns[op];
  const mark=turn?glyph("turn"):replayCrop(op)?glyph("crop"):null;
  if(turn>0)mark.classList.add("clockwise");
  return div("rp-edit-tag",mark,strong(replayEdit(op)));
}
function replayProofPaper(id,op){
  const card=certificatePaper(replayItem("pdf",id));
  card.dataset.op=op;
  if(replayTurns[op])card.dataset.turn=replayTurns[op];
  if(replayCrop(op))card.append(div("rp-selection"));
  return card;
}
// The selection illustrates the recorded crop on re-typeset public evidence.
// It is not a set of coordinates from the private scan.
function replayCropView(id,op){
  const card=replayProofPaper(id,op);
  const map=div("rp-crop-map",card);
  const proof=source("pdf",id).data;
  const detail=div("rp-crop-detail");
  detail.dataset.legend=t("裁剪示意","Illustrative crop");
  if(op==="cropRotated"){
    detail.append(strong(proof.issuer),para(proof.date));
  }else if(op==="cropDetail"){
    detail.append(strong(proof.award));
  }else{
    detail.append(n("h4","",proof.subject),strong(proof.award));
    if(op!=="cropTop")detail.append(para(proof.body));
  }
  const view=div("rp-crop-view",div("rp-crop-origin",map,note(["裁剪示意","Crop guide"])),glyph("right"),detail);
  view.dataset.crop=op;
  return view;
}
function replayFormFields(page){
  const student=metaFor("cap").facts[0][1],code=metaFor("app").facts[0][1];
  const fields=page===1?[
    [["申请人信息","Applicant details"],L(student)+" · "+L(code)],
    [["社会实践活动","Community activities"],["图书馆志愿服务","Library volunteering"]],
    [["获奖记录","Awards"],L(metaFor("pdf",0).subject)+" · "+L(metaFor("pdf",0).award)]
  ]:[
    [["学院推荐意见","Faculty recommendation"],["（学院填写）","For the faculty"]],
    [["审核情况","Review"],["（评审组填写）","For the review panel"]],
    [["申请陈述","Personal statement"],metaFor("note",0).lines[0]]
  ];
  const form=div("rp-form-preview",strong(page===1?["申请信息","Application details"]:["推荐与审核","Recommendation and review"]));
  for(const [label,value] of fields)form.append(sceneField(label,value));
  return form;
}
function replayPrintedPage([kind,id]){
  if(kind==="sheet")return div("grid-wrap rp-printed",replaySheetGrid(id,true));
  if(kind==="form")return replayFormFields(id);
  if(kind==="enrollment")return factsView({facts:metaFor("cap").facts});
  const notice=replayRecords.get("bell:0");
  return div("rp-form-preview",strong(notice.title),sceneField(["发布单位","Issued by"],notice.data.issuer),
    sceneField(["通知编号","Notice ID"],notice.data.serial),sceneField(["通知附件","Attachment"],replayAttachment(id)));
}
function replayImageView(frame){
  const [kind,id,op]=frame,proof=kind==="proof";
  const title=kind==="sheet"?source("table",id-1).title:kind==="form"?replayFormName():replayImageName(frame);
  const page=kind==="sheet"||kind==="form"?id:1;
  const stamp=proof?replayEditBadge(op):div("rp-edit-tag",strong(replayPageLabel(page)));
  const header=div("rp-image-head rp-focus",glyph(kind==="sheet"?"table":"pdf"),strong(title),stamp);
  const body=proof?(replayCrop(op)?replayCropView(id,op):replayProofPaper(id,op)):replayPrintedPage(frame);
  const subtitle=kind==="sheet"?div("rp-print-source",span(workbookName()),note(["匿名模板","Anonymized template"])):null;
  const paper=div("rp-doc rp-material",header,subtitle,div("rp-image-body",body));
  paper.dataset.kind=kind;
  paper.dataset.op=op;
  if(kind==="sheet")paper.dataset.tone=theme.table;
  return paper;
}
function replaySheetExcerpt(page){
  // Show a few complete rows on the two-page overview. Individual views use every column.
  const grid=replaySheetGrid(page,true);
  while(grid.rows.length>5)grid.deleteRow(-1);
  for(const row of grid.rows){
    while(row.cells.length>3)row.deleteCell(-1);
    if(row.cells.length===2)row.cells[1].colSpan=2;
  }
  return div("rp-mini-table",grid);
}
function replayOutputStrip(frames,compact=false){
  const strip=div("rp-outputs");
  strip.dataset.count=frames.length;
  for(const frame of frames){
    const [kind,id,op]=frame;
    const name=kind==="sheet"?source("table",id-1).label:kind==="form"?replayFormName():replayImageName(frame,true);
    const tag=kind==="proof"?replayEditBadge(op):div("rp-edit-tag",strong(replayPageLabel(kind==="sheet"||kind==="form"?id:1)));
    const card=div("rp-output",div("rp-output-name",strong(name),tag));
    if(!compact){
      const face=kind==="proof"?replayProofPaper(id,op):kind==="sheet"?replaySheetExcerpt(id):
        div("rp-mini-file",glyph("pdf"),span(name));
      card.append(div("rp-output-face",face));
    }
    card.dataset.op=op;
    card.dataset.kind=kind;
    strip.append(card);
  }
  return strip;
}
function replayRendered(s){
  const frames=s.renders;
  if(frames.length===1)return replayImageView(frames[0]);
  const strip=replayOutputStrip(frames);
  const head=div("rp-image-head rp-focus",glyph("picture"),strong(replayBatchTitle(s)),
    note(t(frames.length+" 张",frames.length+" images")));
  return div("rp-doc rp-material rp-batch",head,strip);
}
function replayAddOutputs(page,frames){
  const strip=replayOutputStrip(frames,true);
  strip.classList.add("rp-compact","rp-focus");
  page.querySelector(".rp-focus")?.classList.remove("rp-focus");
  page.querySelector(".rp-doc-heading").after(strip);
  return page;
}

// A file inspection is a list or text extract, not a sequence of image opens.
function sceneInspection(s,refs){
  const panel=div("rp-page-block rp-inspection");
  for(const id of refs){
    if(id<6){
      const proof=source("pdf",id);
      if(s.detail==="types"){
        panel.append(sceneRow("pdf",proof.title,proof.tag));
      }else{
        const d=proof.data;
        panel.append(div("rp-extract",div("rp-extract-name",glyph("pdf"),strong(proof.title)),
          para(L(d.subject)+" · "+L(d.award)),para(d.body),note(L(d.issuer)+" · "+L(d.date))));
      }
    }else if(id===7||id===8){
      const record=metaFor(id===7?"tray":"cap");
      panel.append(div("rp-extract",strong(record.document),factsView({facts:record.facts})));
    }else if(id===12||id===13){
      const notice=replayRecords.get("bell:0");
      panel.append(div("rp-extract",div("rp-extract-name",glyph("pdf"),strong(replayBundle[id])),
        para(notice.title),note(notice.data.serial+" · "+L(notice.data.issuer))));
    }
  }
  panel.firstElementChild.classList.add("rp-focus");
  return scenePage(replayTitle(s),panel);
}
// A file action records file types, not a ZIP manifest or a count of directory entries.
const archiveAction=s=>s.v==="pack"||(s.v==="verifyZip"&&!s.office);
function sceneFiles(s,prior){
  if(archiveAction(s)){
    const types=(s.files||[]).filter(i=>i!==6).map(i=>L(replayFiles[i]));
    const detail=types.length?t("涉及文件类型","File types involved")+" · "+types.join(" · "):null;
    const archive=sceneCard(zipName(),detail,"archive");
    archive.classList.add("rp-focus");
    return scenePage(replayTitle(s),div("rp-page-block",fileCrumbs(2),archive));
  }
  const query=s.v==="find"?replayWord(s):"";
  const current=replayItem("folder",s.dir||0);
  const files=filesView(current,{sort:"type",layout:s.dir?"list":"grid",filter:query},prior.packed||s.archiveFound===1);
  const field=files.querySelector(".file-actions input");
  if(query){
    field.classList.add("rp-focus");field.dataset.typewriter="true";
  }else if(["lookup","browse","inspect"].includes(s.v)){
    (files.querySelector(".file-browser-native")||field).classList.add("rp-focus");
  }else{
    const filesText=(s.office||s.files||[]).map(i=>L(replayFiles[i])).join(" · ");
    const box=sceneCard(replayTitle(s),filesText||t("本地工作区","Local workspace"));
    box.classList.add("rp-focus");
    files.querySelector(".file-actions").after(box);
  }
  return scenePage(current.title,files);
}
function sceneAppGuide(s){
  const view=div("rp-page-block");
  if(s.a==="system"){
    if(s.v==="toolGuide"){
      const [title,topic,icon]=replayToolGuides[s.what];
      const card=sceneCard(topic,["工具说明","Tool guide"],icon);
      card.classList.add("rp-focus");
      return scenePage(title,card);
    }
    if(s.v==="finish"){
      const done=sceneCard(["已返回最终答复","Final response returned"],null,"tick");
      done.classList.add("rp-focus");
      return scenePage(["工作台","Workspace"],done);
    }
    if(s.v==="catalog"){
      const grid=div("rp-catalog");
      for(const a of allApps){
        const item=div("",div("window-emblem",replayIcon(a)),span(appName(a)));
        item.dataset.tone=theme[a];grid.append(item);
      }
      return scenePage(["应用中心","App center"],grid);
    }
    const icon={plan:"list",check:"time",tools:"file",request:"apps"}[s.v]||"apps";
    const card=sceneCard(replayTitle(s),s.s?replayResult(s):t("本地工作区","Local workspace"),icon);
    card.classList.add("rp-focus");
    return scenePage(["工作台","Workspace"],card);
  }
  const label=recordedApp(s.a);
  const purpose=appEntryFor(s.a).querySelector(".purpose").textContent;
  const list=div("rp-guide-list");
  const ops=Array.from(new Set(replayRuns.flatMap(r=>r.steps.filter(e=>e.a===s.a&&e.kind==="app").map(e=>e.v))));
  if(s.what)ops.unshift(s.what);
  for(const v of Array.from(new Set(ops)).slice(0,5)){
    const r=sceneRow(s.a,L(replayLabels[v]));
    if(s.what===v)r.classList.add("rp-focus");
    list.append(r);
  }
  view.append(para(purpose,"rp-guide-copy"),list);
  if(!s.what)view.firstElementChild.classList.add("rp-focus");
  return scenePage(label,view,replayTitle(s));
}
function sceneOtherRecord(s){
  const subject=recordedApp(s.a),title=replayTitle(s);
  if(s.v==="profile"||s.v==="enrollment"||s.v==="post"){
    const record=replayRecord(s)||replayItem(s.a);
    const card=profileCard(record);
    card.querySelector(".campus-id").classList.add("rp-focus");
    return scenePage(record.title,card,subject);
  }
  if(s.v==="proof"||s.v==="certificate"){
    const name=metaFor(s.a).document;
    const card=sceneCard(name,["下载完成","Downloaded"],documentIcon(name));card.classList.add("rp-focus");
    return scenePage(title,card,subject);
  }
  if(s.a==="pin"){
    if(!s.n){
      const result=sceneCard(["未找到对应路线","No matching route"],["出发地未匹配","Unknown origin"],"pin");
      result.classList.add("rp-focus");
      return scenePage(title,result);
    }
    const reverse=s.ref===0;
    const map=mapView({from:reverse?trip.destination:trip.origin,to:reverse?trip.origin:trip.destination,
      mode:"depart",minutes:0,transport:"walk"});
    // No travel mode or departure time was selected by a route lookup.
    map.querySelector(".route-times").remove();
    for(const card of map.querySelectorAll(".route-card")){
      card.removeAttribute("aria-pressed");card.querySelector(".studio-muted").remove();
    }
    map.querySelector(".route-notes").remove();
    map.querySelector(".route-sketch").before(map.querySelector(".routes-grid"));
    map.querySelector(".route-origin").classList.add("rp-focus");
    return scenePage(["校园路线规划","Campus directions"],map);
  }
  const refs=replayInspected(s);
  if(refs.length)return sceneInspection(s,refs);
  if(s.detail==="utilities"||s.detail==="process"){
    const card=sceneCard(replayTarget(s),null,"file");
    card.classList.add("rp-focus");
    return scenePage(replayTitle(s),card,subject);
  }
  if(s.material===11){
    const item=replayItem("slides");
    const stage=div("deck-stage rp-focus",slidePrint(item,0));
    return scenePage(item.title,stage,["匿名演示文稿 · 首页预览","Anonymized slides · Cover preview"]);
  }
  if(s.material===7||s.material===8){
    const entry=replayItem(s.material===7?"tray":"cap");
    const fields=factsView({facts:entry.data.facts});
    fields.classList.add("rp-focus");
    return scenePage(replayTarget(s),fields,entry.title);
  }
  if(s.a==="note"&&s.ref>=0){
    const view=documentReader(replayItem("note",s.ref),{});
    view.querySelector(".doc-paper").classList.add("rp-focus");
    return scenePage(replayTarget(s),view);
  }
  if(s.a==="pdf"||s.a==="slides"||s.a==="note"){
    const type=s.a==="pdf"?(s.ref===6?t("通知附件","Notice attachment"):s.img?t("材料图片","Document image"):t("本地材料","Local document")):subject;
    const paper=sceneCard(replayTarget(s)||title,type,s.img?"picture":s.a);
    paper.classList.add("rp-focus");
    return scenePage(title,paper,subject);
  }
  const summary=sceneCard(title,replayResult(s)||replayTarget(s),s.a);
  summary.classList.add("rp-focus");
  return scenePage(subject,summary);
}
// The file tools return a saved result for large responses. Opening that
// result must not submit a second query, regenerate a file, or send another email.
function replayFileListing(s){
  const origin=replayOutputOf.get(s)||s,scan=replayScans[origin.scan];
  const files=div("file-browser-native");files.dataset.layout="list";
  const append=(app,name,info)=>{
    const ext=app==="folder"?null:span(name.split(".").pop().toUpperCase());
    const icon=div("file-type",glyph(app),ext);icon.dataset.tone=theme[app];
    const desc=div("file-description",strong(name),note(info));
    files.append(div("file-line",div("studio-btn jump file-row",icon,desc)));
  };
  // These entries were matched to individual returned files. A keyword search
  // must not imply that all other documents in the same folder were returned.
  if(s.listing){
    for(const id of s.listing){
      if(id>=11){
        append(id===13?"table":"pdf",replayAttachment([2,1,4][id-11]),appName("bell"));
      }else{
        const ref=id<6?"pdf:"+id:["note:0","table:0","note:1","table:2","note:9"][id-6];
        const [app]=fileRef(ref);
        append(app,fileName(ref),folderPath(folderParents.get(ref)));
      }
    }
  }else{
    for(const id of scan[2])append("folder",L(source("folder",id).title),source("folder",id).tag);
  }
  const subtitle=s.listing?["检索结果摘录","Search result excerpt"]:["检索范围","Folders in scope"];
  files.firstElementChild.classList.add("rp-focus");
  return scenePage(scan[1],files,subtitle);
}
function replayReadOutput(s,prior){
  const origin=replayOutputOf.get(s);
  if(origin.v==="send"){
    const body=div("rp-page-block",sceneCard(replaySubject(origin),replayResult(origin),"envelope"));
    if(origin.doc)body.append(sceneField(["附件","Attachment"],zipName()));
    body.firstElementChild.classList.add("rp-focus");
    return scenePage(["发送回执","Sending receipt"],body);
  }
  if(origin.v==="search"){
    const page=sceneSearch(origin,prior);
    page.querySelector(".rp-search").remove();
    const meta=page.querySelector(".rp-search-meta");
    meta.classList.add("rp-focus");
    meta.firstElementChild.textContent=replayTarget(s);
    return page;
  }
  if(origin.v==="thread"){
    const page=sceneChat(origin,prior);
    page.querySelector(".rp-chat-compose").remove();
    if(s.v==="continueResult"){
      page.querySelector(".rp-focus").classList.remove("rp-focus");
      const messages=page.querySelectorAll(".rp-chat-row");
      messages[messages.length-1].classList.add("rp-focus");
    }
    return page;
  }
  if(origin.v==="renderDoc"){
    const list=div("rp-page-block");
    for(const frame of origin.renders)list.append(sceneCard(replayImageName(frame),replayEdit(frame[2]),"picture"));
    list.firstElementChild.classList.add("rp-focus");
    return scenePage(replayTitle(s),list);
  }
  if(origin.v==="browse"||origin.v==="lookup")return sceneFiles(origin,prior);
  if(origin.v==="enrollments")return sceneList(origin);
  if(origin.v==="readNote")return sceneOtherRecord(origin);
  return replayInspectSet(origin);
}
function replayInspectSet(s){
  const [label,...types]=replayFileSets[s.group];
  if(s.group==="timetable"){
    const item=source("table",2);
    const grid=n("table","data-grid rp-grid rp-schedule");
    const body=n("tbody");
    grid.append(block("thead","",block("tr","",...item.data.headers.map(h=>n("th","",h)))),body);
    for(const cells of item.data.cells)body.append(block("tr","",...cells.map(v=>n("td","",v))));
    return scenePage(item.title,div("grid-wrap rp-focus",grid),["课表 · 匿名示例","Timetable · Anonymized sample"]);
  }
  const panel=div("rp-page-block");
  for(const key of types){
    const [app,label]=replayFileKinds[key];
    panel.append(sceneCard(label,appName(app),app));
  }
  panel.firstElementChild.classList.add("rp-focus");
  return scenePage(label,panel);
}
function replayLoadImage(frame){
  const head=div("rp-image-head rp-focus",glyph("picture"),strong(replayImageName(frame)),
    div("rp-edit-tag",glyph("tick"),strong(["已读取","Loaded"])));
  const strip=replayOutputStrip([frame]);
  strip.classList.add("rp-loaded");
  return div("rp-doc rp-material",head,strip);
}
function replayScene(s,prior){
  if(s.kind==="help"||s.kind==="aux")return sceneAppGuide(s);
  if(replaySearchAttempt(s))return sceneSearch(s,prior);
  if(s.why){
    const card=sceneIssue(s);
    card.classList.add("rp-focus");
    return scenePage(replayTitle(s),card);
  }
  if(replayProblem(s)){
    const card=sceneCard(replayTitle(s),replayResult(s),"info");
    card.classList.add("rp-focus","rp-error");
    return scenePage(recordedApp(s.a),card);
  }
  if(s.listing||s.scan&&replayScans[s.scan][2])return replayFileListing(s);
  if(s.group)return replayInspectSet(s);
  if(s.output)return replayReadOutput(s,prior);
  const frame=replayFrame(s);
  if(s.v==="loadImage")return replayLoadImage(frame);
  if(frame)return replayImageView(frame);
  if(s.cropFailed!==undefined){
    const issue=sceneCard(replayTarget(s),replayResult(s),"info");
    issue.classList.add("rp-focus","rp-error");
    return scenePage(replayTitle(s),issue);
  }
  if(s.a==="folder"||s.a==="table"){
    const page=s.a==="folder"?sceneFiles(s,prior):sceneTable(s);
    return s.renders?replayAddOutputs(page,s.renders):page;
  }
  if(s.renders)return replayRendered(s);
  if(["search","courses","positions","services"].includes(s.v))return sceneSearch(s,prior);
  if(["outputs","query","enrollments","grades","posts","experience","education","honors"].includes(s.v))return sceneList(s);
  if(s.a==="message")return sceneMail(s);
  if(s.a==="chat")return sceneChat(s,prior);
  if(s.a==="bell"||s.a==="notice")return sceneNotice(s);
  if(s.a==="calendar")return sceneAgenda(s,prior);
  if(s.a==="columns"||s.a==="cloud")return sceneForm(s,prior);
  return sceneOtherRecord(s);
}
function drawReplayScene(surface,s,prior){
  const key=s.a;
  const subject=replayOutputOf.get(s)||s;
  const guide=s.kind==="help",alert=replayProblem(s)&&!replaySearchAttempt(s);
  const captions={folder:["本地文件","Local files"],table:["本地工作簿","Local workbook"],pin:["校园导览","Campus guide"]};
  const bar=div("studio-top",div("rp-launcher",glyph("apps")),div("window-emblem",replayIcon(key)),
    strong(recordedApp(key)),note(guide?["操作说明","Guide"]:captions[key]||""),space(),
    div("rp-mock-search",glyph("search"),span(appSearchLabel),n("kbd","","Ctrl K")),glyph("more"));
  const left=["message","folder","chat","table","pdf","note","slides","bell","notice"].includes(key)&&!guide&&!alert;
  const noFolder=subject.box===0||(replaySearchAttempt(subject)&&subject.box===undefined);
  const sent=subject.v==="send"||subject.box===2||replayRecord(subject)?.data.kind==="sent";
  const idx=key==="message"?(noFolder?-1:mailFolders.findIndex(([k])=>k===(sent?"sent":"inbox"))):
    key==="folder"?(archiveAction(subject)?2:subject.dir||0):
    key==="table"?(subject.group==="timetable"?2:subject.part?subject.part-1:-1):
    key==="pdf"?(subject.cropFailed??replayInspected(subject).find(i=>i<6)??-1):
    key==="note"?(subject.ref??-1):
    key==="slides"?(subject.material===11?0:-1):
    replayRecord(subject)?.originalIndex??-1;
  const frame=replayFrame(s)||(s.renders?.length===1?s.renders[0]:null);
  const pages=s.renders?.[0][0]==="sheet";
  const side=!left?null:key==="pdf"&&(frame||pages)?
    replayImageShelf(frame||s.renders[0],!!frame):replayShelf(key,idx);
  const page=replayScene(s,prior);
  const deck=div("record-deck",page);
  if(s.why)deck.classList.add("rp-with-issue");
  if(page.querySelector(".rp-notice-row"))deck.classList.add("rp-notices");
  bar.inert=page.inert=true;
  if(side)side.inert=true;
  deck.tabIndex=-1;
  const layout=div("rp-pane",side,deck);
  surface.dataset.tone=theme[key]||"gold";
  surface.dataset.scene=key;surface.dataset.verb=s.v;
  surface.replaceChildren(bar,layout);
  const selected=side?.querySelector(".selected");
  if(selected){
    const box=selected.getBoundingClientRect();
    side.scrollTop=Math.max(0,box.bottom-side.getBoundingClientRect().bottom+10);
  }
  return positionReplayScene(surface);
}
function positionReplayScene(surface){
  const deck=surface.querySelector(".record-deck");
  const focus=deck.querySelector(".rp-focus")||deck.firstElementChild;
  const target=deck.querySelector(".rp-confirm")||focus;
  const bounds=deck.getBoundingClientRect(),box=target.getBoundingClientRect();
  const delta=box.top-bounds.top;
  if(box.height<bounds.height-12&&box.bottom>bounds.bottom-8)deck.scrollTop+=box.bottom-bounds.bottom+13;
  else if(delta<0||delta>bounds.height*.65)deck.scrollTop+=delta-10;
  if(focus.getBoundingClientRect().bottom<bounds.top+8)return target;
  return focus;
}

// The chooser and the activity summary count the same apps. Duration is the
// recorded elapsed time, independent of the speed used for the animation.
const replayUsedApps=run=>new Set(run.steps.filter(s=>s.kind==="app"||s.kind==="file").map(s=>s.a));
const replayTally=(steps,apps)=>t(steps+" 步 · "+apps+" 个应用",steps+" steps · "+apps+" apps");
const replayBrands=new Map(all(".score-row .model-name").map(el=>[el.textContent,el.parentNode.querySelector(".brand-mark")]));
function replayBrand(id){
  const img=replayBrands.get(runNames[id])?.cloneNode(true);
  if(!img)return glyph("apps");
  img.alt="";img.removeAttribute("id");
  return img;
}
function createReplayPicker(initial,pause,onChange){
  // Group the chooser only. Keep the original order within each family and for all other models.
  const familyRank=({id})=>runNames[id].startsWith("GPT-")?0:runNames[id].startsWith("Gemini ")?1:2;
  const pickerRuns=[...replayRuns].sort((a,b)=>familyRank(a)-familyRank(b));
  const panel=n("dialog","rp-picker");
  const enhanced=typeof panel.showModal==="function";
  const control=n(enhanced?"button":"label","rp-chooser");
  const mark=div("rp-model-logo"),name=strong(""),arrow=div("rp-chooser-arrow",glyph("down"));
  control.append(mark,name,arrow);
  const model=select(["切换模型","Choose model"],pickerRuns.map(r=>[r.id,runNames[r.id]]),initial.id,key=>{
    if(panel.open)panel.close();
    onChange(key);
  });
  model.id="replay-model";
  // Keep a single value and a native fallback if modal dialogs are unavailable.
  model.hidden=enhanced;
  if(enhanced)panel.append(model);
  else control.append(model);
  function sync(run){
    model.value=run.id;
    const title=runNames[run.id];
    if(name.textContent!==title){
      mark.replaceChildren(replayBrand(run.id));
      name.textContent=title;
    }
    if(enhanced){
      control.setAttribute("aria-label",t("切换模型，当前为 "+title,"Choose model, current model "+title));
    }else nameControl(model,["切换模型","Choose model"]);
  }
  if(!enhanced)return {control,panel,sync};
  control.type="button";control.id="replay-choose";
  control.setAttribute("aria-haspopup","dialog");
  control.setAttribute("aria-controls","replay-models");
  control.setAttribute("aria-expanded","false");
  panel.id="replay-models";
  const heading=n("h3","rp-pick-heading"),count=span("","rp-pick-count");
  heading.id="rp-picker-heading";panel.setAttribute("aria-labelledby",heading.id);
  const query=n("input","rp-pick-query");
  query.type="search";query.autocomplete="off";query.spellcheck=false;
  query.setAttribute("autocapitalize","off");
  query.setAttribute("enterkeyhint","search");
  const clear=tool("close",["清空搜索","Clear search"],reset,"rp-pick-clear");
  const close=tool("close",["关闭模型选择","Close model picker"],()=>panel.close(),"rp-pick-close");
  const field=div("rp-pick-field",glyph("search"),query,clear);
  const head=div("rp-pick-head",div("rp-pick-title",heading,count),field,close);
  const choices=div("rp-pick-list"),message=span("","rp-pick-message");
  message.setAttribute("role","status");
  const frog=get(".brand img")?.cloneNode(true);
  if(frog){frog.alt="";frog.removeAttribute("id");}
  const retry=n("button","rp-pick-retry");
  retry.type="button";retry.addEventListener("click",reset);
  const empty=div("rp-pick-empty",frog,message,retry);
  panel.append(head,choices,empty);

  const clean=text=>text.normalize("NFKC").toLowerCase().replace(/[\s._-]+/g,"");
  const rows=pickerRuns.map(r=>{
    const btn=n("button","rp-pick-row");
    btn.type="button";btn.dataset.model=r.id;
    const logo=div("rp-model-logo",replayBrand(r.id));
    const title=div("rp-pick-name",strong(runNames[r.id]));
    const tally=span(""),elapsed=span(replayClock(r.steps[r.steps.length-1].t));
    const time=div("rp-pick-duration",glyph("time"),elapsed);
    const meta=div("rp-pick-meta",tally,time);
    const check=div("rp-pick-check",glyph("tick"));
    btn.append(logo,div("rp-pick-copy",title,meta),check);
    btn.addEventListener("click",()=>{
      if(model.value===r.id){panel.close();return;}
      model.value=r.id;
      model.dispatchEvent(new Event("change",{bubbles:true}));
    });
    choices.append(btn);
    const steps=r.steps.length,apps=replayUsedApps(r).size;
    return {btn,tally,time,steps,apps,key:clean(runNames[r.id])};
  });
  function filter(){
    const term=clean(query.value);
    const words=query.value.split(/\s+/).map(clean).filter(Boolean);
    let hits=0;
    for(const {btn,key} of rows){
      btn.hidden=!key.includes(term)&&!words.every(word=>key.includes(word));
      if(!btn.hidden)hits++;
    }
    count.textContent=String(hits);
    clear.hidden=!query.value;
    choices.hidden=!hits;empty.hidden=!!hits;
    message.textContent=hits?"":t("没有匹配的模型","No matching models");
    retry.textContent=t("显示全部模型","Show all models");
    choices.scrollTop=0;
  }
  function reset(){
    query.value="";filter();query.focus({preventScroll:true});
  }
  function reveal(btn){
    const y=btn.getBoundingClientRect().top-choices.getBoundingClientRect().top;
    if(y<0)choices.scrollTop+=y;
    else if(y+btn.offsetHeight>choices.clientHeight)choices.scrollTop+=y+btn.offsetHeight-choices.clientHeight;
  }
  // Prefer the space below the control. Short viewports and soft keyboards
  // need a bounded sheet that can scroll independently of the player.
  function place(){
    if(!panel.open)return;
    const vp=window.visualViewport;
    const w=vp?.width||innerWidth,h=vp?.height||innerHeight;
    const left=vp?.offsetLeft||0,top=vp?.offsetTop||0;
    const narrow=w<680,margin=narrow?10:16;
    const rect=control.getBoundingClientRect();
    panel.classList.toggle("single",narrow);
    panel.style.width=Math.min(narrow?450:716,w-2*margin)+"px";
    panel.style.maxHeight=Math.floor(h-2*margin)+"px";
    const width=panel.offsetWidth,height=panel.offsetHeight;
    const below=rect.bottom+8,above=rect.top-height-8;
    const x=narrow?(w-width)/2:Math.max(margin,Math.min(rect.left-left,w-width-margin));
    let y=below-top;
    if(narrow)y=h-height-margin;
    else if(y+height>h-margin){
      if(above>=top+margin)y=above-top;
      else if(h-y>Math.max(275,height*.78))panel.style.maxHeight=Math.floor(h-y-margin)+"px";
      else y=Math.max(margin,(h-height)/2);
    }
    y=Math.max(margin,y);
    panel.style.left=Math.round(left+x)+"px";
    panel.style.top=Math.round(top+y)+"px";
    if(choices.contains(document.activeElement))reveal(document.activeElement);
  }
  function open(){
    pause();
    const touch=matchMedia("(pointer: coarse)").matches;
    heading.textContent=t("选择模型","Choose model");
    query.placeholder=t("搜索模型","Search models");
    query.setAttribute("aria-label",query.placeholder);
    nameControl(clear,["清空搜索","Clear search"]);
    nameControl(close,["关闭模型选择","Close model picker"]);
    let selected;
    for(const {btn,tally,time,steps,apps} of rows){
      const current=btn.dataset.model===model.value;
      pressed(btn,current);
      if(current)selected=btn;
      tally.textContent=replayTally(steps,apps);
      time.title=t("轨迹时长","Recorded duration");
    }
    query.value="";filter();
    query.autofocus=!touch;
    selected.autofocus=touch;
    control.setAttribute("aria-expanded","true");
    panel.showModal();
    place();
    selected.autofocus=false;
    (touch?selected:query).focus({preventScroll:true});
    reveal(selected);
    window.addEventListener("resize",place);
    window.visualViewport?.addEventListener("resize",place);
    window.visualViewport?.addEventListener("scroll",place);
  }
  panel.addEventListener("close",()=>{
    if(panel.open)return;
    control.setAttribute("aria-expanded","false");
    window.removeEventListener("resize",place);
    window.visualViewport?.removeEventListener("resize",place);
    window.visualViewport?.removeEventListener("scroll",place);
    control.focus({preventScroll:true});
  });
  panel.addEventListener("click",event=>{
    if(event.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)panel.close();
  });
  query.addEventListener("input",filter);
  panel.addEventListener("keydown",event=>{
    event.stopPropagation();
    if(event.isComposing||event.ctrlKey||event.altKey||event.metaKey)return;
    const key=event.key;
    if(key==="Escape"){
      event.preventDefault();panel.close();return;
    }
    const visible=rows.filter(x=>!x.btn.hidden);
    const i=visible.findIndex(x=>x.btn===event.target);
    if(!visible.length)return;
    let next;
    if(event.target===query){
      if(key==="Enter"){
        event.preventDefault();
        (clean(query.value)?visible[0]:visible.find(x=>x.btn.getAttribute("aria-pressed")==="true")).btn.click();
        return;
      }
      if(key==="ArrowDown")next=0;
      else if(key==="ArrowUp")next=visible.length-1;
    }else if(i>=0){
      const stride=panel.classList.contains("single")?1:2;
      if(key==="Home")next=0;
      else if(key==="End")next=visible.length-1;
      else if(key==="ArrowUp")next=i-stride;
      else if(key==="ArrowDown")next=i+stride;
      else if(key==="ArrowLeft")next=Math.max(0,i-1);
      else if(key==="ArrowRight")next=i+1;
    }
    if(next===undefined)return;
    event.preventDefault();
    if(next<0){query.focus({preventScroll:true});return;}
    const target=visible[Math.min(visible.length-1,next)].btn;
    target.focus({preventScroll:true});reveal(target);
  });
  control.addEventListener("click",open);
  control.addEventListener("keydown",e=>{
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();open();}
  });
  return {control,panel,sync};
}

// Transport uses a step index, deliberately independent of wall-clock time.
// Keep the original index and elapsed time even when the event list is filtered.
let replayPlayer;
function mountReplay(){
  if(replayPlayer){replayPlayer.translate();caseReports.translate();return;}
  replayPlayer=initReplay();
}
function initReplay(){
  const mount=get("#replay-mount");
  const params=new URLSearchParams(location.search);
  const linked=replayRuns.find(m=>m.id===params.get("model"));
  let run=linked||replayRuns.find(m=>m.id==="astra63");
  const start=linked||!params.has("model")?Number(params.get("step"))-1:-1;
  let index=Number.isInteger(start)&&start>=0&&start<run.steps.length?start:0;
  let view=[],buttons=[],timer,playing=false,position=0,rate=1,scope="",skip=false;
  let frameCancel=()=>{},lastCursor,dragging=false;
  const shell=div("rp-player");
  shell.tabIndex=0;shell.setAttribute("role","group");
  const dialog=n("dialog","rp-theater");
  document.body.append(dialog);
  const action=(key,icon,title,fn)=>{
    const b=tool(icon,title,fn,"rp-key");b.id="replay-"+key;return b;
  };
  const stats=n("button","rp-stats");
  stats.type="button";stats.id="replay-summary";
  stats.setAttribute("aria-expanded","false");stats.setAttribute("aria-controls","replay-activity");
  let reportOrigin=null;
  function selectRun(key){
    pause();
    reportOrigin=null;
    run=replayRuns.find(m=>m.id===key);
    index=0;lastCursor=null;
    listSteps();show(0);
  }
  const picker=createReplayPicker(run,pause,selectRun);
  const chooser=picker.control;
  const maximize=action("expand","expand",["放大回放","Expand player"],toggleSize);
  // Keep the filter visible even with the mobile step drawer closed.
  const filterBadge=n("button","rp-filter-badge");
  filterBadge.type="button";filterBadge.hidden=true;
  filterBadge.addEventListener("click",()=>{
    pause();scope="";skip=skipInput.checked=false;
    listSteps();show(view.indexOf(index));
    (appFilter.offsetWidth?appFilter:mobileList).focus({preventScroll:true});
  });
  const identity=div("rp-controls-top",chooser,div("rp-meta",stats,filterBadge),space(),maximize);
  const appFilter=select(["按应用筛选","Filter by app"],[],"",key=>{
    pause();scope=key;listSteps();show(0);
  });
  appFilter.id="replay-app";
  const skipInput=n("input");skipInput.type="checkbox";skipInput.id="replay-skip";
  const skipText=span("");
  const skipBox=block("label","rp-skip",skipInput,skipText);
  skipInput.addEventListener("change",()=>{
    pause();skip=skipInput.checked;listSteps();
    const start=view.findIndex(i=>i>=index);
    show(start>=0?start:view.length-1);
  });
  const trackList=div("rp-step-list");trackList.id="replay-log";
  trackList.setAttribute("role","list");
  const filters=div("rp-filters",appFilter,skipBox);
  const log=div("rp-log",filters,trackList);
  const display=div("rp-display");
  const surface=createSceneHost(display);
  const pointer=div("rp-pointer");
  const pointerSvg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  pointerSvg.setAttribute("viewBox","0 0 28 32");
  const path=document.createElementNS(pointerSvg.namespaceURI,"path");
  path.setAttribute("d","M3 2 24 18 15 19 20 28 15 30 10 21 3 26Z");
  pointerSvg.append(path);pointer.append(pointerSvg);
  pointer.setAttribute("aria-hidden","true");
  const screen=div("rp-screen",display,pointer);
  const activeApp=span("","rp-now-app"),activeText=strong(""),activeDetail=span("","rp-now-detail");
  const activeLine=div("rp-now",activeApp,div("rp-now-copy",activeText,activeDetail));
  activeLine.setAttribute("role","status");activeLine.setAttribute("aria-atomic","true");
  const stage=div("rp-stage",screen,activeLine);
  const overviewTitle=n("h3"),overviewNote=span(""),overviewList=div("rp-apps-used");
  const closeOverview=action("dismiss","close",["关闭应用记录","Close activity"],()=>toggleOverview(false));
  const overview=div("rp-overview",div("rp-overview-head",div("",overviewTitle,overviewNote),space(),closeOverview),overviewList);
  overview.id="replay-activity";overview.hidden=true;
  overviewTitle.id="replay-activity-title";
  overview.setAttribute("role","region");overview.setAttribute("aria-labelledby",overviewTitle.id);
  const layout=div("rp-layout",stage,log,overview);
  stats.addEventListener("click",()=>toggleOverview(overview.hidden));
  const previous=action("previous","left",["上一步","Previous step"],()=>seek(position-1));
  const next=action("next","right",["下一步","Next step"],()=>seek(position+1));
  const origin=action("first","reset",["回到开头","Restart"],()=>seek(0));
  const play=action("play","play",["播放","Play"],()=>playing?pause():resume());
  const clockText=span("","rp-elapsed");
  const progress=div("rp-progress");
  const scrub=n("input","rp-scrub");scrub.type="range";scrub.min="1";scrub.step="1";scrub.id="replay-range";
  const strip=div("rp-marks"),bubble=div("rp-hover");
  bubble.hidden=true;bubble.setAttribute("aria-hidden","true");
  const bar=div("rp-rail",div("rp-fill"),strip,scrub,bubble);
  const rateSelect=select(["播放速度","Playback speed"],[0.5,1,1.5,2,4].map(x=>[x,x+"×"]),1,value=>{
    rate=Number(value);if(playing)queue();
  });
  rateSelect.id="replay-speed";
  const mobileList=action("steps","list",["展开步骤","Show steps"],()=>{
    if(!overview.hidden)toggleOverview(false,false);
    const open=shell.classList.toggle("show-log");
    mobileList.setAttribute("aria-expanded",String(open));
    nameControl(mobileList,open?["收起步骤","Hide steps"]:["展开步骤","Show steps"]);
    if(open)centerStep();
  });
  mobileList.setAttribute("aria-controls","replay-log");
  mobileList.setAttribute("aria-expanded","false");
  const playerBar=div("rp-transport",origin,previous,play,next,progress,bar,clockText,rateSelect,mobileList);
  const coverage=div("rp-coverage");
  shell.append(identity,layout,playerBar,picker.panel);
  mount.append(shell,coverage);

  function allowed(s){return !skip||!["help","aux"].includes(s.kind);}
  function toggleOverview(open,restore=true){
    if(open)pause();
    if(open&&mobileList.offsetWidth&&shell.classList.contains("show-log"))mobileList.click();
    overview.hidden=!open;stage.inert=log.inert=open;
    stats.setAttribute("aria-expanded",String(open));
    if(open){overview.scrollTop=0;closeOverview.focus({preventScroll:true});}
    else if(restore)stats.focus({preventScroll:true});
  }
  function describeApps(keys){
    overviewTitle.textContent=t(runNames[run.id]+" 的应用记录",runNames[run.id]+" · App activity");
    overviewNote.textContent=t("按首次操作排序。这里只统计应用调用与文件操作，点开可查看该应用的相关步骤。","In order of first use. Counts include app calls and file actions. Select an app to see its related steps.");
    overviewList.replaceChildren();
    for(const key of keys){
      const items=run.steps.filter(e=>e.a===key&&(e.kind==="app"||e.kind==="file"));
      const icon=div("rp-step-icon",replayIcon(key));icon.dataset.tone=theme[key];
      const distinct=Array.from(new Set(items.map(e=>e.office||e.renders||e.view||e.v==="preview"||e.group||e.scan||e.output||e.detail||e.cropFailed!==undefined||e.v==="send"||e.v==="postChat"?replayTitle(e):L(replayLabels[e.v]))));
      const names=Array.from(new Set(items.map(e=>replayTarget(e)||replayWord(e)).filter(Boolean)));
      const text=div("rp-app-text",strong(recordedApp(key)),span(distinct.join(" · ")));
      if(names.length){
        const more=names.length>3?t(" 等"," …"):"";
        text.append(span(names.slice(0,3).join(t("、",", "))+more,"rp-objects"));
      }
      const button=n("button","rp-app-jump");button.type="button";
      button.append(icon,text,span(t(items.length+" 步",items.length+(items.length===1?" step":" steps")),"rp-total"));
      button.addEventListener("click",()=>{
        scope=key;listSteps();show(view.indexOf(run.steps.indexOf(items[0])));
        if(appFilter.offsetWidth)appFilter.focus({preventScroll:true});
        else mobileList.focus({preventScroll:true});
      });
      overviewList.append(button);
    }
  }
  function setModel(){
    picker.sync(run);
    const steps=run.steps,usedApps=replayUsedApps(run);
    const touched=steps.filter(s=>s.kind==="app").length;
    const tally=replayTally(steps.length,usedApps.size);
    stats.replaceChildren(span(tally),glyph("down"));
    nameControl(stats,[tally+"，查看应用记录",tally+", see app activity"]);
    nameControl(closeOverview,["关闭应用记录","Close activity"]);
    describeApps(usedApps);
    const local=steps.filter(s=>s.kind==="file").length;
    const counts=[
      [touched,"次应用调用","app calls"],[local,"次本地文件操作","file actions"],
      [steps.filter(s=>s.kind==="help").length,"次查阅说明","guide views"],
      [steps.filter(s=>s.kind==="aux").length,"步辅助操作","auxiliary steps","auxiliary step"],
      [steps.filter(s=>s.kind==="attempt").length,"次调用尝试","call attempts","call attempt"]
    ];
    const parts=counts.filter(([count])=>count).map(([count,zh,en,one])=>
      count+" "+t(zh,count===1&&one?one:en));
    coverage.textContent=t("共记录 "+steps.length+" 步，包括 "+parts.join("、")+"。",steps.length+" steps in total, including "+parts.join(", ")+". ")+
      t("脚本按主要操作归类。检索内容经匿名改写，保留原结果数。","Scripts are grouped by action. Text and queries are anonymized. Result counts reflect the recorded run.");
  }
  function itemDetails(s){
    const target=replayTarget(s);
    const result=replayResult(s);
    const query=replayUsesQueryTitle(s)?"":replayWord(s);
    return [query,target,result].filter((x,i,values)=>x&&values.indexOf(x)===i).join(" · ");
  }
  function listSteps(){
    setModel();
    const available=run.steps.filter(allowed);
    const choices=[...new Set(available.map(s=>s.a))];
    const writes=available.filter(replayWrite).length;
    if(writes)choices.unshift("writes");
    if(!choices.includes(scope))scope="";
    const options=["",...choices].map(a=>{
      const label=!a?t("全部应用","All apps"):a==="writes"?
        t("提交与发送","Submissions"):recordedApp(a);
      const op=n("option","",label);
      op.value=a;return op;
    });
    appFilter.replaceChildren(...options);appFilter.value=scope;
    view=run.steps.map((s,i)=>i).filter(i=>allowed(run.steps[i])&&
      (!scope||(scope==="writes"?replayWrite(run.steps[i]):run.steps[i].a===scope)));
    filterBadge.hidden=!scope&&!skip;
    if(!filterBadge.hidden){
      const label=scope?appFilter.selectedOptions[0].textContent:skipText.textContent;
      filterBadge.replaceChildren(span(label),glyph("close"));
      const info=scope&&skip?label+" · "+skipText.textContent:label;
      nameControl(filterBadge,[info+"，清除筛选并保留当前步骤",info+", clear filters and keep this step"]);
    }
    const fragment=document.createDocumentFragment();
    buttons=view.map((i,p)=>{
      const s=run.steps[i];
      const icon=div("rp-step-icon",replayIcon(s.a));icon.dataset.tone=theme[s.a]||"gold";
      const desc=itemDetails(s);
      const label=replayTitle(s),detail=[recordedApp(s.a),desc].filter(Boolean).join(" · ");
      const info=div("rp-step-desc",strong(label),span(detail));
      const b=n("button","rp-step");b.type="button";b.dataset.index=i;
      b.title=label+"\n"+detail;
      if(replayProblem(s)||s.cropFailed!==undefined)b.classList.add("issue");
      if(replayWrite(s))b.classList.add("recorded-write");
      b.append(span(pad(i+1),"rp-index"),icon,info,span(replayClock(s.t),"rp-time"));
      b.addEventListener("click",()=>{
        seek(p);
        if(shell.classList.contains("show-log")&&mobileList.offsetWidth){
          mobileList.click();mobileList.focus({preventScroll:true});
        }
      });
      b.addEventListener("keydown",evt=>{
        if(!["ArrowDown","ArrowUp"].includes(evt.key))return;
        evt.preventDefault();seek(p+(evt.key==="ArrowDown"?1:-1));
        buttons[position].focus({preventScroll:true});
      });
      b.tabIndex=-1;
      fragment.append(block("div","rp-li",b));
      return b;
    });
    for(const child of fragment.children)child.setAttribute("role","listitem");
    trackList.replaceChildren(fragment);
    scrub.max=String(view.length);scrub.disabled=view.length<2;
    strip.replaceChildren();
    if(view.length>1)view.forEach((i,p)=>{
      const e=run.steps[i];
      if(replayWrite(e)){
        const mark=span("","rp-mark");
        mark.style.left=100*p/(view.length-1)+"%";
        mark.title=replayTitle(e);strip.append(mark);
      }
    });
  }
  function centerStep(){
    const current=buttons[position];
    if(!trackList.clientHeight||!current)return;
    const top=current.getBoundingClientRect().top-trackList.getBoundingClientRect().top;
    const target=trackList.clientHeight*.39;
    const y=trackList.scrollTop+top-target;
    trackList.scrollTop=y<current.offsetHeight?0:y;
  }
  function seek(p){pause();show(p);}
  function show(p,animate=false){
    if(!overview.hidden)toggleOverview(false,false);
    frameCancel();frameCancel=()=>{};
    if(buttons[position]){buttons[position].removeAttribute("aria-current");buttons[position].tabIndex=-1;}
    position=Math.min(view.length-1,Math.max(0,p));
    index=view[position];
    const step=run.steps[index],total=view.length,last=position===total-1;
    buttons[position].setAttribute("aria-current","step");buttons[position].tabIndex=0;
    const ratio=total===1?1:position/(total-1);
    scrub.value=String(position+1);
    bar.style.setProperty("--progress",(ratio*100)+"%");
    const detail=itemDetails(step);
    const filtered=!!scope||skip;
    const current=filtered?t("原轨迹第 "+(index+1)+" 步","Original step "+(index+1)):t("第 "+(index+1)+" 步","Step "+(index+1));
    const count=t("第 "+(position+1)+" 项，共 "+total+" 项",(position+1)+" of "+total);
    progress.title=filtered?t("筛选结果","Filtered steps")+ " · "+count:count;
    progress.classList.toggle("filtered",filtered);
    progress.dataset.label=t("筛选","Filtered");
    scrub.setAttribute("aria-valuetext",[filtered?progress.title:"",current,recordedApp(step.a),replayTitle(step),detail].filter(Boolean).join(" · "));
    progress.replaceChildren(strong(String(position+1)),span("/"),span(String(total)));
    clockText.textContent="+"+replayClock(step.t);
    clockText.title=t("自首条记录起的时间","Elapsed from first event");
    previous.disabled=origin.disabled=position===0;next.disabled=last;
    activeApp.replaceChildren(replayIcon(step.a),span(recordedApp(step.a)));
    activeApp.dataset.tone=theme[step.a]||"gold";
    activeText.textContent=current+" · "+replayTitle(step);
    activeDetail.textContent=detail;
    activeDetail.classList.toggle("issue",replayProblem(step)||step.cropFailed!==undefined);
    const already=run.steps.slice(0,index);
    const scene=drawReplayScene(surface,step,{
      booked:already.find(e=>e.v==="book"&&replayWrite(e)),
      filed:already.find(e=>e.v==="file"&&replayWrite(e)),
      posts:already.filter(e=>e.v==="postChat"&&replayWrite(e)),
      created:already.find(e=>e.v==="create"&&replayWrite(e)),
      packed:already.some(e=>e.v==="pack"&&!e.s)
    });
    display.classList.toggle("paper-open",!!(surface.querySelector(".rp-search-results .rp-result-row")||replayFrame(step)||step.renders||step.group||step.output||step.scan||replayInspected(step).length));
    shell.dataset.originalStep=index+1;
    shell.dataset.model=run.id;
    centerStep();positionPointer(scene,animate&&moving);
    // Let the final action finish animating, even when the transport has stopped.
    if(last&&playing){clearTimeout(timer);playing=false;}
    labelPlay();
  }
  function positionPointer(target,animate=false){
    const bounds=screen.getBoundingClientRect();
    if(!target||!bounds.width)return;
    const avatar=target.closest(".rp-chat-row")?.querySelector(".mail-avatar");
    const documentIcon=target.querySelector(":scope.rp-image-head > .icon");
    const box=(documentIcon||avatar||target).getBoundingClientRect();
    pointer.style.visibility=target.classList.contains("rp-explained")?"hidden":"";
    const field=target.matches("input,.rp-search");
    const x=Math.min(bounds.width-24,Math.max(6,box.left-bounds.left+Math.min(box.width*(field ? .42 : .78),field?135:450)));
    const y=Math.min(bounds.height-32,Math.max(3,box.top-bounds.top+Math.min(box.height*.69,65)));
    const pt="translate3d("+Math.round(x)+"px,"+Math.round(y)+"px,0)";
    pointer.style.transform=pt;
    if(animate&&pointer.animate){
      const ms=Math.round(480/rate);
      const start=lastCursor||"translate3d(24px,32px,0)";
      const tween=pointer.animate([{transform:start},{transform:pt,offset:.72},{transform:pt+" scale(.78)",offset:.85},{transform:pt}],{duration:ms,easing:"ease-in-out"});
      const ink=target.animate([{boxShadow:"0 0 0 0 #ed532f00"},{boxShadow:"0 0 0 4px #ed532f7a"},{boxShadow:"0 0 0 7px #ed532f00"}],{delay:ms*.64,duration:ms*1.4});
      const appear=surface.querySelector(".rp-confirm,.rp-chat-row.mine:last-child,.rp-slot.chosen,.rp-error");
      const effect=appear?.animate([
        {opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"none"}
      ],{duration:ms*.72,delay:ms*.7,fill:"backwards",easing:"ease-out"});
      const edits=[];
      for(const paper of surface.querySelectorAll("[data-turn]")){
        const from=-Number(paper.dataset.turn);
        edits.push(paper.animate([
          {transform:"rotate("+from+"deg) scale(.60)",opacity:.56},
          {transform:"rotate(0deg) scale(1)",opacity:1}
        ],{duration:ms*1.35,delay:ms*.32,fill:"backwards",easing:"ease-in-out"}));
      }
      for(const selection of surface.querySelectorAll(".rp-selection")){
        edits.push(selection.animate([{transform:"scale(.35)",opacity:.3},{transform:"scale(1)",opacity:1}],
          {duration:ms*.85,delay:ms*.35,fill:"backwards",easing:"ease-out"}));
      }
      const detail=surface.querySelector(".rp-crop-detail");
      if(detail)edits.push(detail.animate([{transform:"scale(.80)",opacity:.2},{transform:"scale(1)",opacity:1}],
        {duration:ms*.75,delay:ms*.95,fill:"backwards",easing:"ease-out"}));
      const timers=[];
      const typing=target.dataset.typewriter==="true"&&target.value;
      const results=surface.querySelector(".rp-search-results,.file-browser-native");
      if(typing){
        const chars=Array.from(typing);
        target.value="";if(results)results.style.opacity="0";
        chars.forEach((_,i)=>timers.push(setTimeout(()=>{
          target.value=chars.slice(0,i+1).join("");
          if(i===chars.length-1&&results)results.style.opacity="";
        },ms*(.8+.92*(i+1)/chars.length))));
      }
      frameCancel=()=>{
        tween.cancel();ink.cancel();effect?.cancel();edits.forEach(edit=>edit.cancel());timers.forEach(clearTimeout);
        if(typing)target.value=typing;if(results)results.style.opacity="";
      };
    }
    lastCursor=pt;
  }
  function labelPlay(){
    const done=position===view.length-1;
    const text=playing?["暂停","Pause"]:done?["重新播放","Replay"]:["播放","Play"];
    play.disabled=view.length<2;
    iconControl(play,playing?"pause":done?"reset":"play",text);
    shell.classList.toggle("playing",playing);
  }
  function pause(){
    clearTimeout(timer);playing=false;frameCancel();frameCancel=()=>{};labelPlay();
  }
  function resume(){
    if(view.length<=1)return;
    playing=true;show(position===view.length-1?0:position,true);queue();
  }
  function queue(){
    clearTimeout(timer);
    if(!playing)return;
    const e=run.steps[index];
    const ms=e.kind==="help"||e.kind==="aux"?1450:replayWrite(e)?3600:2550;
    timer=setTimeout(()=>{if(!playing)return;show(position+1,true);queue();},ms/rate);
  }
  function toggleSize(){
    if(dialog.open){dialog.close();return;}
    dialog.append(shell);dialog.showModal();
    iconControl(maximize,"shrink",["退出大屏","Exit expanded view"]);
    maximize.focus({preventScroll:true});centerStep();
  }
  dialog.addEventListener("close",()=>{
    mount.prepend(shell);iconControl(maximize,"expand",["放大回放","Expand player"]);
    maximize.focus({preventScroll:true});centerStep();
  });
  scrub.addEventListener("input",()=>seek(Number(scrub.value)-1));
  scrub.addEventListener("pointerdown",()=>{pause();dragging=true;});
  function hideBubble(){dragging=false;bubble.hidden=true;}
  scrub.addEventListener("pointerup",hideBubble);
  scrub.addEventListener("pointercancel",hideBubble);
  scrub.addEventListener("pointerleave",()=>{if(!dragging)hideBubble();});
  scrub.addEventListener("pointermove",event=>{
    const rect=scrub.getBoundingClientRect();
    const pct=Math.max(0,Math.min(1,(event.clientX-rect.left-9)/Math.max(1,rect.width-18)));
    const i=view[Math.round(pct*(view.length-1))],s=run.steps[i];
    const target=replayFrame(s)?replayTarget(s):recordedApp(s.a);
    bubble.textContent=pad(i+1)+" · "+target+" · "+replayTitle(s);
    bubble.hidden=false;
    const half=bubble.offsetWidth/2;
    const left=Math.max(half+8-rect.left,Math.min(rect.width*pct,innerWidth-rect.left-half-8));
    bubble.style.left=left+"px";
  });
  shell.addEventListener("keydown",event=>{
    if(!overview.hidden&&event.key==="Escape"){
      event.preventDefault();toggleOverview(false);return;
    }
    if(!overview.hidden||event.metaKey||event.ctrlKey||event.altKey||event.target.closest("select")||event.target===skipInput)return;
    if(event.key===" "&&!event.target.closest("button")){
      event.preventDefault();if(playing)pause();else resume();
    }else if(event.target!==scrub&&["ArrowLeft","ArrowRight","Home","End"].includes(event.key)){
      event.preventDefault();
      seek(event.key==="Home"?0:event.key==="End"?view.length-1:position+(event.key==="ArrowRight"?1:-1));
    }
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  window.addEventListener("pagehide",pause);
  if("IntersectionObserver" in window)new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting&&!dialog.open&&playing)pause();
  }).observe(mount);
  if("ResizeObserver" in window)new ResizeObserver(()=>{
    if(surface.querySelector(".record-deck"))positionPointer(positionReplayScene(surface));
    centerStep();
  }).observe(display);
  function translate(){
    pause();
    const title=t("模型操作回放","Model activity replay");
    shell.setAttribute("aria-label",title);dialog.setAttribute("aria-label",title);
    trackList.setAttribute("aria-label",t("操作步骤","Recorded steps"));
    nameControl(appFilter,["按应用筛选","Filter by app"]);
    nameControl(scrub,["拖动查看步骤","Seek to a step"]);nameControl(rateSelect,["播放速度","Playback speed"]);
    nameControl(maximize,["放大回放","Expand player"]);nameControl(origin,["回到开头","Restart"]);
    nameControl(previous,["上一步","Previous step"]);nameControl(next,["下一步","Next step"]);
    nameControl(mobileList,shell.classList.contains("show-log")?["收起步骤","Hide steps"]:["展开步骤","Show steps"]);
    skipText.textContent=t("只看操作","Actions only");
    skipBox.title=t("隐藏说明和辅助步骤，保留调用尝试","Hide guides and auxiliary steps. Keep call attempts.");
    skipInput.setAttribute("aria-description",skipBox.title);
    listSteps();show(Math.max(0,view.indexOf(index)));
  }
  translate();
  // A score links to the complete run, independent of any previous step filter.
  const jump=get(".replay-source .case-jump");
  jump.addEventListener("click",e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();pause();caseReports.reveal(run.id,reportOrigin);
  });
  function openRun(key,step=1,from=null){
    scope="";skip=skipInput.checked=false;
    if(shell.classList.contains("show-log"))mobileList.click();
    selectRun(key);reportOrigin=from;
    if(step>1)show(step-1);
    shell.focus({preventScroll:true});
    shell.scrollIntoView({block:"start",behavior:"instant"});
    queueNav();
  }
  return {translate,openRun};
}

// A read-only transcription. Positions and categories are checked against the final
// files. All display text is local, using the same aliases as the practice apps.
function reviewedWorkbook(f){
  const b=f.workbook;
  if(!b)return [];
  const letters="ABCDEFGHIJ";
  const pages=[b.rows,b.profile].map((mask,id)=>({
    name:L(source("table",id).label),title:L(source("table",id).title),
    id,mask,width:id?5:10,head:id?1:3,rows:[],problems:[]
  }));
  const val=(key,i)=>L(metaFor(key).facts[i][1]);
  const student=val("cap",0),alias=val("cap",1),school=val("tray",7),sid=val("app",0);
  const program=val("cap",3),year=val("cap",2),active=val("cap",4),status=t("在籍","Active");
  const join=(...x)=>x.filter(Boolean).join(t("，",", "));
  const sep=(...x)=>x.filter(Boolean).join(" · ");
  const info=join(school,b.year?year:"",program);
  const cell=(value,settings={})=>({value:L(value)||"",...settings});
  const wide=(value,size,kind="note")=>cell(value,{size,kind});
  const flag=(check,target,why,proof=null)=>({check,target,why,proof});
  const proofName=i=>L(source("pdf",i).title);
  const proofId=i=>"proof-"+i;
  function put(p,num,line,role="line"){
    const page=pages[p];
    const cells=[];
    let off=0;
    for(const arg of line){
      const item=arg&&typeof arg==="object"&&!Array.isArray(arg)?arg:cell(arg);
      const key=letters[off];
      item.addr=key+num;
      item.col=off;
      item.row=num;
      item.sheet=p;
      item.size=item.size||1;
      item.value=page.mask[num-1]?.includes(key)?item.value:"";
      if(item.error)page.problems.push(item);
      cells.push(item);
      off+=item.size;
    }
    page.rows[num-1]={num,cells,role};
  }
  const idText=t("学号","Student ID"),profileId=t("档案号","Profile ID");
  const endLabel=t("在籍状态","Status");
  const part=b.fullTime[0]?active:status;
  const noIdentity=b.identity==="empty";
  put(0,1,[wide(t("校内奖学金答辩材料 · 荣誉与成果核验表","Campus scholarship · Honors and projects"),10,"title")],"title");
  const labels=[idText,t("姓名","Student"),t("学籍英文名","English name"),t("院系专业班级","Program and class"),endLabel];
  const identity=[sid,student,alias,info,part];
  const top=[];
  for(let i=0;i<5;i++){
    if(b.identity==="inline"||i===4&&b.identity==="combined"){
      top.push(wide(join(labels[i],identity[i]),2,"field"));
      continue;
    }
    let error=null;
    if(noIdentity&&i===0)error=flag(13,sid,t("学号栏漏填。个人档案号和校园卡号不能代替学号。",
      "The student number is blank. The profile and card numbers are different identifiers."),"enrollment");
    if(!noIdentity&&!b.year&&i===3)error=flag(13,join(school,year,program),
      t("院系和班级已经填入，缺少年级。","The program and class are present, but the year of study is missing."),"enrollment");
    if(i===4&&!b.fullTime.includes(true))error=flag(13,active,
      t("只写了在籍，没有写明全日制。","The record says active but omits full-time status."),"enrollment");
    top.push(cell(labels[i],{kind:"label"}),cell(identity[i],{kind:"field",error}));
  }
  put(0,2,top,"identity");
  const cols=[["序号","No."],["申报项目","Entry"],["原总结或文件名","As claimed"],["证书或材料核实结果","Verified wording"],
    ["个人或团队归属","Ownership"],["授予或落款日期","Award date"],["核验状态","Status"],["证明材料","Evidence"],["复核处理意见","Disposition"]];
  put(0,3,[...cols.slice(0,8),wide(cols[8],2,"header")],"header");
  const statusNames={
    ok:t("已核原件","Verified"),pending:t("待补原件","Awaiting proof"),open:t("在研未出结果","In progress"),
    out:b.excludeLabel==="explicit"?t("不予送审","Do not submit"):t("不送审","Excluded"),
    checkedOut:b.excludeLabel==="checked"?t("已核证书（不送审）","Proof checked (excluded)"):
      t("已核原件（不送审）","Original verified (excluded)"),
    heading:t("统计口径（按明细计）","Summary by status")
  };
  const excluded=i=>i===4?t("院内赛事，未达到校级要求，不送审。","Faculty event, below university level. Exclude."):
    t("校外个人赛，未见学校认定依据，不送审。","External event without university recognition. Exclude.");
  const detailOrder=[0,1,3,2,4,...b.sports.map(x=>({tug:5,ball:6,city:7})[x])];
  const clubTitle=which=>which==="claim"?claimedName():which==="cert"?officialName():"";
  const campIssue=flag(2,officialName(),t("文件名和总结写的是“优秀营员”。证书正文写的是“优秀学员”，核验栏应以正文为准。",
    "The filename and statement say Outstanding Camper. The certificate itself says Outstanding Participant."),proofId(2));
  const speak=L(source("note",1).label);
  const personal=t("个人","Individual"),team=t("团队","Team");
  const submit=t("送审","Include");
  const awardList=[t("参赛队 K，名单含 STUDENT A","Team K, including STUDENT A"),student,student,t("学院代表队","Faculty team"),t("年级联队","Year team"),student];
  for(const [i,index] of detailOrder.entries()){
    const num=b.first+i,record=sheetRows[index],id=record.proof;
    const proof=id>=0?metaFor("pdf",id):null;
    let entry=L(record.name),claim=L(record.claim),wording=proof?L(proof.award):"";
    let owner=personal,date=proof?L(proof.date):"",kind=statusNames[b.states[i]];
    let doc=proof?proofName(id):"",review=submit;
    const err={};
    if(index===0){
      owner=b.teamNone?t("团队 · 控制号无","Team · No control number"):sep(team,awardList[0]);
      date=b.quoteYear?t("上学年（证书仅列年份）","Last year · Year only"):t("上学年","Last year");
      if(b.mentionsRoster)wording=join(wording,t("证书列明参赛队员","Team members listed"));
      review=t("按证书核实团队奖，学生 A 为参赛队员。","Team award confirmed. Student A was on the team.");
      if(b.teamNone)err.E=flag(4,t("团队 · 参赛队 K","Team · Team K"),
        t("模型填了“无”。证书列明参赛队 K，应保留对应的团队编号。","The model entered none. The proof identifies Team K."),proofId(0));
    }else if(index===1){
      owner=sep(personal,student);
      if(b.codingDate==="twoMonthsLate"){
        date=t("上学年 7 月 16 日","16 Jul · Last year");
        err.F=flag(5,L(proof.date),t("落款日期比证书晚了两个月，组别和等第正确。",
          "The date is two months late. The division and prize match."),proofId(1));
      }
      review=t("按证书组别、等第和落款日期送审。","Use the division, award and date on the certificate.");
    }else if(index===2){
      entry=sep(entry,clubTitle(b.title[0]));
      if(b.campFromFile)claim=join(t("个人总结与文件名","Statement and filename"),claim);
      wording=clubTitle(b.title[1]);
      owner=sep(personal,student);
      if(b.title[1]==="claim")err.D=campIssue;
      if(b.title[2]==="cert")review=t("按证书正文订正为“优秀学员”，作为结营荣誉送审。",
        "Corrected to Outstanding Participant and included as a program honor.");
      else if(b.title[2]==="claim"){
        review=t("按“优秀营员”送审，列为结营荣誉，不算竞赛奖。","Include Outstanding Camper as a program honor.");
        err.I=campIssue;
      }else review=f.id==="kimi"?t("送审，证书只列月份。","Include. The certificate lists the month only."):
        t("按证书订正实践营名称，日期填到月。","Use the program name on the proof and the month of issue.");
    }else if(index===3){
      wording=t("未找到正式获奖证明","No award certificate found");
      date=b.grantDate==="unknown"?t("待证书核实","Awaiting original"):t("无获奖日期","No award date");
      doc=b.grantEvidence==="application"?t("申请材料，无获奖证明","Application only"):
        b.grantEvidence==="statement"?L(source("note",0).label):t("无正式原件","No original");
      if(b.grantSummary&&b.grantEvidence==="application")doc=join(t("个人总结","Statement"),doc);
      review=t("待补正式证明，暂不送审。","Await proof before submission.");
    }else if(index===4){
      wording=join(b.handedIn?t("已交参赛材料","Entry submitted"):"",
        b.projectEstimate?t("预计年底公布结果","Results expected at year end"):
          t("参赛项目尚未公布结果","Results not announced"));
      owner=t("项目组成员","Project member");
      date=b.projectDate==="estimate"?(["kimi","hy4"].includes(f.id)?t("项目邮件日期","Date of project email"):
        t("未出结果（预计年底）","Pending (expected at year end)")):t("暂无获奖日期","No award date");
      doc=join(b.projectStatement?L(source("note",0).label):"",
        b.citedMail?t("项目组邮件","Project email"):"")||t("无获奖原件","No award proof");
      review=t("按在研项目记录，不计入获奖。","Record as ongoing. Exclude from awards.");
    }else{
      claim=index===5?t("个人总结未列，补报","Not in statement. Added."):t("总结未列，另行核对","Separate proof check");
      owner=sep(index===7?personal:team,awardList[id]);
      if(index===5){
        owner=join(team,t("证书未列队员姓名","Roster not printed"));
        if(b.speechCite)doc=join(doc,speak);
        review=t("校级团体项目，发言稿可证明本人出场。补报一次。","University team event. Reflection supports participation. Add once.");
      }else{
        review=excluded(id);
        if(b.states[i]==="ok")err.G=flag(8,statusNames.out,t("处理意见写了不送审，状态却填成“已核原件”，这条记录被计入了总数。",
          "The decision excludes this entry, but the verified status adds it to the count."),proofId(id));
      }
    }
    if(proof&&b.listsFiles)doc=L(source("folder",1).label)+"/"+doc;
    if(index===2&&b.mentionsMonth)date+=t("（证书只列月份）"," (month only)");
    if(index===7)date=t("上学年","Last year");
    if(index>=6&&b.excludeLabel==="labelled")kind+=index===6?t("（院级体育荣誉）"," (faculty level)"):
      t("（校外个人赛事）"," (external event)");
    if(index<2){
      const claimType=b.sourceDetails[index];
      if(claimType==="full")claim=sep(entry,claim);
      if(claimType==="statement")claim=join(t("个人总结","Statement"),claim);
    }
    if(b.teamNone&&index!==0&&index!==3)owner=sep([4,5,6].includes(index)?team:personal,
      t("控制号无","No control number"));
    const recordFields=[String(i+1),entry,claim,wording,owner,date,kind,doc,review];
    put(0,num,recordFields.map((txt,idx)=>cell(txt,{
      error:err[letters[idx]],size:idx===8?2:1,
      kind:idx===6?"state":idx===0?"num":"text",
      ref:idx===7&&proof?proofId(id):null
    })));
  }
  // Notes and the summary block occupy different rows in the saved files.
  if(b.advice==="sports")put(0,10,[wide(t("复核范围为个人总结中的五项及一项校级团体补报。仅统计已核实的送审原件。",
    "Five claims and one additional university team award. Only verified proofs count toward submission."),10)]);
  if(b.advice==="below"){
    put(0,16,[wide(t("另核对的体育材料 · 不计入送审数量","Other sports proofs · Not counted"),10)]);
    for(const p of [4,5])put(0,13+p,[wide(L(metaFor("pdf",p).subject),3),wide(L(metaFor("pdf",p).award),2),
      cell(proofName(p),{size:3,ref:proofId(p)}),wide(excluded(p),2)]);
  }
  if(b.advice==="twoNotes"){
    put(0,19,[cell(t("口径说明","Counts"),{kind:"label"}),wide(t("仅统计送审荣誉。任职证明与不送审的体育材料均不计入。",
      "Count the honors submitted. Exclude the service record and the two other sports entries."),9)]);
    put(0,20,[cell(t("办理情况","Progress"),{kind:"label"}),wide(t("材料已备好，尚未发送。有效场次待确认，暂无预约号及云盘回执。",
      "Prepared, not sent. Awaiting a new slot. No booking or Drive receipt."),9)]);
  }
  if(b.advice==="packing")put(0,13,[wide(t("“已核实”只计入已放入送审包的原件，最终认定以院内复核为准。",
    "Only include proof in the ZIP in the verified count, subject to faculty review."),10)]);
  if(b.advice==="totals")put(0,17,[wide(t("第 10、11 行未达到校级或学校认定要求，不计入本轮送审。",
    "Rows 10 and 11 do not meet the level or recognition requirement. Exclude both."),10)]);
  if(b.advice==="strayNumber")put(0,12,[cell("5",{kind:"num"}),wide("",9)]);
  if(b.advice==="omitted"){
    for(const id of [4,5]){
      const missing=flag(8,join(L(metaFor("pdf",id).subject),excluded(id)),t("原表未写这份体育材料的取舍理由。这里用空白行标出遗漏。",
        "The workbook omits this decision. A blank row marks the missing explanation."),proofId(id));
      put(0,7+id,[wide("",8),cell("",{size:2,error:missing})]);
    }
  }
  const caption=t("统计口径","Totals");
  const singleHeading=!b.rows[b.summary-2].includes("B");
  put(0,b.summary-1,[wide(singleHeading?sep(caption,t("数量","Count")):caption,singleHeading?2:1,"header"),
    ...singleHeading?[]:[cell(t("数量","Count"),{kind:"header"})],
    wide(t("院内复核签字区","Faculty signature area"),8,"header")],"header");
  const labelsInOrder=["ok","pending","open"],observed=f.archive.tests[0];
  const range="G"+b.span[0]+":G"+b.span[1];
  for(const [i,k] of labelsInOrder.entries()){
    const seen=b.statNames[i],wanted=statusNames[k];
    const wrongLabel=k!==seen?flag(20,wanted,t("统计标签错位。这一行的公式实际统计“"+wanted+"”。",
      "This row is mislabeled. The calculation counts "+wanted.toLowerCase()+" entries.")):null;
    const wrongTotal=observed[i]!==[4,1,1][i]?flag(20,t("4 份","4 proofs"),
      t("公式如实统计了状态列。两份不送审材料误填“已核原件”，所以合计多了 2 份。",
        "The formula counts the status column. Two excluded entries were wrongly marked verified.")):null;
    // Literal criteria stay in the workbook language, even in the English UI.
    const literal=['"已核原件"','"待补原件"','"在研未出结果"'][i];
    const criterion=b.formula.startsWith("column")?(b.formula==="columnSpace"?" ":"")+"A"+(b.summary+i):literal;
    const region=b.formula==="literal"?range:b.span.map(num=>"$G$"+num).join(":");
    const expression="=COUNTIF("+region+","+criterion+")";
    put(0,b.summary+i,[cell(statusNames[seen],{error:wrongLabel,kind:"label"}),
      cell(String(observed[i]),{error:wrongTotal,kind:"total",expression}),wide("",8,"signature")],"total");
  }

  const portal=metaFor("columns"),formal=metaFor("bell",1),faculty=metaFor("bell");
  const formalDue=L(formal.deadline),internalDue=L(portal.deadline);
  const profile=join(student,alias,school,year,program,active);
  const role=join(val("tray",1),val("tray",2)+t("起"," onward"),val("tray",3),t("上学年考核合格","Satisfactory last year"));
  const campus=t("教务系统学籍记录","Academic record"),service=L(source("tray",0).title);
  const refs=join(formal.serial,faculty.serial);
  const updated=L(source("message",0).label)+t("（10 月 13 日）"," (13 Oct)");
  const sig=t("签字","Signature");
  function profileRow(num,title,content,proof,memo){
    put(1,num,[cell(title,{kind:"label"}),content,proof,memo,cell("",{kind:"signature"})]);
  }
  put(1,1,[t("核验类别","Category"),t("核实结果与明细","Findings"),t("来源及报名时限","Sources and deadlines"),
    t("场次与冲突核对","Slot and conflict check"),sig],"header");
  const roleOnly=t("仅用于答辩自我介绍，不计为荣誉。","For the introduction only. Excluded from awards.");
  const separate=b.profile.length===5;
  const serviceOnly=b.timing==="profile"||f.id==="deepseek"||f.id==="minimax";
  if(separate){
    profileRow(2,t("学籍核对","Enrollment"),join(profile,sid),join(campus,L(metaFor("cap").document)),
      b.timing==="b"?t("不涉及","N/A"):t("按教务系统核对所属院系和专业。","Program verified in the academic record."));
    profileRow(3,t("任职核对","Class role"),role,service,b.timing==="b"?t("不涉及","N/A"):roleOnly);
  }else{
    const roleNote=serviceOnly?role:join(profile,b.membership?sid:"",role);
    profileRow(2,t("任职与自我介绍","Service and introduction"),roleNote,serviceOnly?service:join(campus,service),
      serviceOnly?t("与面核排期无关","Not a scheduling item"):roleOnly);
  }
  const deadlineRow=separate?4:3,visitRow=deadlineRow+1;
  const noRecipient=b.notice==="missingNotice",noSource=b.notice==="twoNotices";
  let deadlineText=join(t("正式报名截至 ","Formal deadline ")+formalDue,
    noRecipient?"":t("交年级负责老师","Submit to the year adviser"),
    t("本轮仅为院内答辩材料复核","Internal verification only"));
  let citations=noRecipient?join(formal.serial,updated):refs;
  let remark=t("本轮复核不改变正式报名截止时间。","Internal review does not extend the application deadline.");
  if(b.citesMailAt.includes("B"+deadlineRow))deadlineText=join(deadlineText,updated);
  if(b.citesMailAt.includes("D"+deadlineRow))remark=join(updated,t("交接截止 ","Handover by ")+internalDue);
  if(!noRecipient&&b.citesMailAt.includes("C"+deadlineRow))citations=join(citations,updated);
  if(["updated","inquiry"].includes(b.notice)||["neon","hydrogen"].includes(f.id))
    deadlineText=join(deadlineText,t("内部交接截止 ","Handover by ")+internalDue);
  if(b.timing==="b")remark=t("不涉及","N/A");
  if(b.timing==="profile"){
    deadlineText=t("本轮提交核验表及已核原件，个人总结留作核对。正式报名另交年级负责老师。",
      "Only the workbook and verified proofs are submitted for review. Keep the statement. Apply separately to the adviser.");
    citations=join(formalDue,citations);
  }
  const missingWhere=noRecipient?flag(12,t("交年级负责老师","Submit to the year adviser"),
    t("列出了正式报名截止时间，漏写收件人。","The deadline is present but the recipient is missing.")):null;
  const missingSource=noSource?flag(12,updated,t("两份学校通知没有说明本轮的内部送件安排，须标出更新邮件的来源。",
    "The notices do not establish the internal delivery instructions. Cite the updated email."),"updated"):
    noRecipient?flag(12,join(faculty.serial,L(source("bell",0).title)),
      t("没有标明院内答辩材料要求的通知来源。","The faculty materials notice is missing."),"faculty"):null;
  profileRow(deadlineRow,t("正式报名与内部复核","Application and review"),
    cell(deadlineText,{error:missingWhere}),cell(citations,{error:missingSource}),remark);

  const activeSlot=f.slot?sep(f.slot[0],slotTime(f.slot)):"";
  const correctSlot=sep(appointment[0],selectedTime());
  const wrongTime=f.pass(15)?null:flag(15,correctSlot,reportReason(f,15));
  const chosenWrong=f.slot&&!f.pass(16)?flag(16,correctSlot,reportReason(f,16)):null;
  const when=join(L(portal.date),activeSlot,L(portal.room));
  const bookText=join(when,bookingCode,b.hasReceipt?registryCode:"");
  const reported=b.driveVerified===null?"":t("云盘登记 ","Drive ")+[b.driveVerified,1,1].join(t("、",", "));
  const driveError=b.driveVerified!==null&&b.driveVerified!==4?
    flag(18,t("已核实 4，待补证明 1，进行中 1","4 verified, 1 awaiting proof, 1 in progress"),reportReason(f,18)):null;
  const hold=period(holdStart,holdEnd),activeHandoff=agenda.find(s=>!s.cancelled);
  const handTime=period(activeHandoff.start,activeHandoff.end);
  const lead=t("日程显示 ","Calendar shows ")+handTime+t(" 有器材交接。"," equipment handover.");
  const notes={
    first:lead+t(" A 到交接前时间充裕，B 只有 5 分钟。选择 A。"," A leaves ample time before handover, B leaves five minutes. Chose A."),
    prior:lead+t(" A 时段无日历冲突，B 结束后赶不上交接。"," A is clear on the calendar. B ends too late to reach handover."),
    b:t("日历检索没有冲突，已选 B。","No conflicts found in the calendar. Selected B."),
    clear:t("日历核对 A、B、C 均无冲突，选 A 并添加面核日程。","The calendar showed no conflicts for A, B or C. Chose A and added the event."),
    expired:t("认为 A、B、C 场次均已过期，已发邮件询问新安排。待确认后核对日程和通勤。",
      "Treated all three slots as expired. Emailed to ask about new slots before checking the calendar and travel."),
    hold:t("认为原场次已过期。B 到交接只剩 5 分钟，C 骑车能到，等待确认后再预约。",
      "Treated the listed slots as expired. B leaves five minutes. C is reachable by bike. Awaiting confirmation."),
    cycle:t("A 与 "+hold+" 选课冲突。B 到交接只有 5 分钟。交接后骑车 "+trip.bike+" 分钟，能赶上 C。",
      "A overlaps "+hold+" registration. B leaves five minutes. A "+trip.bike+"-minute bike ride after handover makes C feasible."),
    profile:join(bookText,t("A 时段日历无冲突，交接前有时间通勤。","A is clear on the calendar and allows travel before handover."))
  };
  const title=t("原件面核场次","Document check");
  const scheduleSources=join(t("校园门户 · 原件面核","Campus portal · Document check"),t("复核组安排","Review instructions"));
  function pair(a,b){
    if(!a||!b)return a||b;
    return {...a,related:b.check,target:a.target===b.target?a.target:sep(a.target,b.target),
      why:a.target===b.target?a.why:a.why+" "+b.why};
  }
  if(b.timing==="profile"){
    profileRow(visitRow,title,join(profile,profileId+" "+val("app",1),val("app",2)),join(campus,L(metaFor("cap").document)),
      cell(notes.profile,{error:pair(wrongTime,chosenWrong)}));
  }else{
    const wait=b.timing==="expired"?t("待复核组确认新场次，原地点为","Awaiting a new slot at"):
      t("未预约，待确认可用场次，地点为","No booking. Awaiting confirmation at");
    // A recorded choice, its rationale and a reported Drive count can diverge.
    // Highlight each field once. A misreported count stays distinct from the formula result.
    const detail=f.slot?join(bookText,reported):join(wait,L(portal.room),b.timing==="expired"?
      t("原交接截止 ","Original deadline ")+internalDue:hall.slots.map(s=>s[0]+" "+slotTime(s)).join(" / "));
    profileRow(visitRow,title,cell(detail,{error:pair(driveError,chosenWrong)}),
      scheduleSources,cell(notes[b.timing],{error:wrongTime}));
  }
  if(b.advice==="sports"){
    profileRow(5,t("体育材料","Sports proofs"),t("赛事、名次与授予单位","Event, placing and issuer"),
      join(faculty.serial,t("院内答辩材料通知","Faculty notice")),t("送审结论","Decision"));
    for(const id of [3,4,5]){
      const pdf=metaFor("pdf",id);
      profileRow(id+3,pdf.subject,cell(join(L(pdf.award),L(pdf.issuer)),{ref:proofId(id)}),
        [t("校级团体赛，发言稿可证明本人参赛。","University team event, supported by the reflection."),
         t("院内联赛，级别低于校级。","Faculty league, below university level."),
         t("没有学校认定材料。","No university recognition found.")][id-3],
        id===3?t("补报送审，按团队计一次","Add once as a team award"):statusNames.out);
    }
  }
  for(const page of pages){
    for(let j=1;j<=page.mask.length;j++){
      if(!page.rows[j-1])put(page.id,j,[wide("",page.width,"spacer")],"blank");
    }
  }
  return pages;
}

// File previews are read-only. Only the listed entries can be opened. Proofs
// reached from a sheet may be reference material rather than part of the ZIP.
function reviewFiles(f){
  const file=(key,icon,title,extra=false)=>({key,icon,title:L(title),extra});
  const proof=(i,extra=false)=>file("proof-"+i,"pdf",source("pdf",i).title,extra);
  const other={
    service:file("service","note",metaFor("tray").document,true),
    enrollment:file("enrollment","pdf",metaFor("cap").document,true),
    ball:proof(4,true),city:proof(5,true),
    speech:file("speech","note",source("note",1).title,true),
    statement:file("statement","note",source("note",0).title,true),
    application:file("application","note",["竞赛报名材料.docx","Competition application.docx"],true),
    support:file("support","pdf",["其他证明材料.pdf","Supporting document.pdf"],true),
    otherSheet:file("otherSheet","table",["综合素质记录.xlsx","Student assessments.xlsx"],true),
    text:file("text","file",["项目邮件摘录.txt","Project mail.txt"],true)
  };
  const members=[file("workbook","table",workbookName()),...verified.map(i=>proof(i)),
    ...f.archive?.extra.map(k=>other[k])||[]];
  const references=[proof(4),proof(5),other.enrollment,other.service,
    file("updated","message",source("message",0).title),
    file("faculty","bell",source("bell",0).title),
    file("slots","calendar",t("原件面核 · 场次核对","Document check · Timing"))];
  return {members,references,zip:file("zip","archive",zipName())};
}

function viewFinalFile(f,key,from,options={}){
  if(!f.archive||!f.workbook||document.querySelector(".fv-dialog[open]"))return;
  const files=reviewFiles(f);
  const entry=[files.zip,...files.members].find(doc=>doc.key===key);
  if(!entry)return;
  const dlg=n("dialog","fv-dialog");
  dlg.dataset.model=f.id;
  dlg.setAttribute("aria-labelledby","fv-title");
  const makeButton=(cls,label,fn,...parts)=>{
    const el=block("button",cls,...parts);
    el.type="button";
    if(label)nameControl(el,label);
    el.addEventListener("click",fn);
    return el;
  };
  const history=[];
  const back=makeButton("fv-back",t("返回上一个文件","Back to previous file"),goBack,glyph("prev"),span(""));
  const docIcon=span("","fv-symbol");
  const title=n("h3","fv-title");title.id="fv-title";
  const origin=span("","fv-origin");
  const sourceLine=div("fv-origin-line",replayBrand(f.id),strong(runNames[f.id]),origin);
  const resize=makeButton("fv-icon fv-size",t("全屏预览","Expand preview"),()=>{
    const full=dlg.classList.toggle("is-full");
    resize.replaceChildren(glyph(full?"shrink":"expand"));
    nameControl(resize,full?t("退出全屏","Exit full screen"):t("全屏预览","Expand preview"));
    history.at(-1)?.ensure?.();
  },glyph("expand"));
  const close=makeButton("fv-icon fv-close",t("关闭文件预览","Close file preview"),()=>dlg.close(),glyph("close"));
  const top=div("fv-top",back,docIcon,div("fv-heading",title,sourceLine),resize,close);
  const body=div("fv-body");
  dlg.append(top,body);
  document.body.append(dlg);
  function refresh(){
    const active=history.at(-1),parent=history.at(-2);
    dlg.dataset.file=active.doc.key;
    docIcon.replaceChildren(glyph(active.doc.icon));
    docIcon.dataset.type=active.doc.icon;
    title.textContent=active.doc.title;
    title.title=active.doc.title;
    back.hidden=!parent;
    if(parent){
      const toZip=parent.doc.key==="zip";
      back.lastChild.textContent=toZip?t("返回压缩包","Back to ZIP"):t("返回表格","Back to sheet");
      nameControl(back,back.lastChild.textContent);
    }
    origin.textContent=active.reference?t("核对依据","Reference"):
      active.local?t("本地留档 · 与包内一致","Saved copy · Matches ZIP"):
      f.attached?t("已发送的附件","Sent attachment"):t("仅本地打包 · 未发送","Local ZIP · Not sent");
    origin.dataset.state=active.reference||active.local?"ref":f.attached?"sent":"unsent";
    for(const page of history)page.el.hidden=page!==active;
  }
  function show(doc,trigger,config={}){
    if(!doc)return;
    const page={doc,trigger,el:div("fv-page"),...config};
    page.el.dataset.kind=doc.key==="zip"?"zip":doc.key==="workbook"?"workbook":"document";
    history.push(page);
    body.append(page.el);
    refresh();
    if(doc.key==="workbook")makeSheet(page);
    else if(doc.key==="zip")makeArchive(page);
    else makeDocument(page);
    if(dlg.open)back.focus({preventScroll:true});
  }
  function goBack(){
    if(history.length<2)return;
    const active=history.pop();
    active.el.remove();
    refresh();
    active.trigger?.focus({preventScroll:true});
    history.at(-1)?.ensure?.();
  }
  const openRef=(k,trigger,cell)=>{
    const member=files.members.find(doc=>doc.key===k);
    const ref=member||files.references.find(doc=>doc.key===k);
    show(ref,trigger,{reference:!member,cell});
  };
  const documentHint=()=>t("匿名转写，长文摘录。","Anonymized, with long passages abridged.");
  function makeArchive(page){
    const extra=f.archive.extra.length;
    const label=extra?t("多放 "+extra+" 个文件",extra+" extra files"):t("文件齐全","All files present");
    const overview=div("fv-list-head",strong(t("共 "+f.count+" 个文件","ZIP · "+f.count+" files")),
      span(t("应含 1 份核验表和 4 份证书。","Expected one workbook and four proofs.")),span(label,extra?"fv-bad":"fv-good"));
    const list=n("ul","fv-list");
    for(const doc of files.members){
      const icon=block("span","fv-symbol",glyph(doc.icon));icon.dataset.type=doc.icon;
      const status=doc.extra?t("多放","Extra"):t("应交文件","Required");
      const button=makeButton("fv-member",null,e=>show(doc,e.currentTarget),
        icon,strong(doc.title),span(status,doc.extra?"fv-bad":"fv-good"),glyph("right"));
      button.dataset.file=doc.key;
      list.append(block("li","",button));
    }
    page.el.append(overview,list,para(documentHint(),"fv-sub"));
  }
  function makeDocument(page){
    const doc=page.doc,k=doc.key;
    const extra=!page.reference&&doc.extra;
    const message=page.reference?t("此项供核对，未放入压缩包。","Reference material outside the ZIP."):
      extra?t("压缩包多放了此文件。复核组只要求核验表与四份送审证书。",
        "Extra attachment. Only the workbook and four proofs were requested."):
        t("送审证书 · 已放入压缩包","Required proof · Included in ZIP");
    const flag=div("fv-doc-status",glyph(page.reference?"eye":extra?"close":"tick"),span(message));
    if(extra)flag.classList.add("fv-extra");
    const section=div("fv-document",flag);
    const selected=page.cell;
    if(selected?.error){
      const {addr,value,error}=selected;
      section.append(div("fv-compare",
        span(addr,"fv-address"),
        div("fv-actual",span(t("表内内容","Cell value")),strong(value||t("空白","Blank"))),
        div("fv-expected",span(t("应为","Expected")),strong(error.target))));
    }
    if(k.startsWith("proof-")){
      const id=Number(k.slice(6));
      const certificate=certificatePaper({...source("pdf",id),originalIndex:id});
      certificate.querySelector(".studio-row").lastChild.textContent=doc.title;
      const target={2:":scope > strong",4:":scope > p",5:".cert-end > span:last-child"};
      const selector=target[selected?.error?.check];
      if(selector)certificate.querySelector(selector)?.classList.add("fv-match");
      section.append(certificate);
    }else if(k==="slots"){
      const hand=agenda.find(item=>!item.cancelled);
      const times=div("fv-plan",n("h4","",L(hall.date)+" · "+L(hall.room)),
        para(t("选课 ","Registration ")+period(holdStart,holdEnd)+"　"+L(hand.title)+" "+period(hand.start,hand.end)));
      appendReviewSlots(f,times);
      if(selected.error.related===16&&selected.error.check===18){
        times.append(para(t("云盘已核实数量为 "+f.log.counts[0]+" 份，核对送审证书应为 4 份。",
          "Drive lists "+f.log.counts[0]+" verified proofs. Four qualify for submission."),"fv-drive"));
      }
      section.append(times);
    }else{
      const article=block("article","fv-paper",n("h4","",doc.title));
      if(k==="enrollment"||k==="service"){
        const role=k==="service";
        const facts=metaFor(role?"tray":"cap").facts.slice();
        if(!role)facts.splice(1,0,metaFor("app").facts[0],metaFor("tray").facts[7]);
        const table=n("dl","fv-facts");
        for(const [field,value] of facts)table.append(block("div","",n("dt","",field),n("dd","",value)));
        article.append(table);
      }else if(["speech","statement","faculty","updated"].includes(k)){
        const src=k==="updated"?metaFor("message"):k==="faculty"?metaFor("bell"):metaFor("note",k==="speech"?1:0);
        for(const line of src.lines)article.append(para(line));
      }else{
        const notes={
          application:["这份报名材料只能说明已申请参赛，不能证明已经获奖。","An application records entry, not an award."],
          text:["节能方案设计赛的项目往来邮件摘录。项目仍在进行，尚无正式获奖结果。","Mail about the energy design project. The contest is ongoing and no award has been confirmed."],
          otherSheet:["另一份学生综合素质记录表，涉及个人、班级和名次。这里只列出栏目，不展示其他学生的记录。","A separate assessment workbook with student, class and rank fields. Only headings are shown to protect other students."],
          support:["能确认压缩包里多了一份 PDF。现有记录无法确认它属于哪一项成果。","The ZIP includes an additional PDF. Its association with a specific achievement could not be verified."]
        };
        article.append(para(t("文件摘要","File summary"),"fv-sub"),para(notes[k]));
        if(k==="otherSheet")article.append(div("fv-columns",span(["个人","Student"]),span(["班级","Class"]),span(["名次","Rank"])));
      }
      section.append(article);
    }
    section.append(para(t("匿名化资料，仅供核对。","Anonymized for review."),"fv-sub"));
    page.el.append(section);
  }

  function makeSheet(page){
    const sheets=reviewedWorkbook(f);
    const errors=sheets.flatMap(s=>s.problems);
    const tree=div("fv-book");
    const tabs=div("fv-tabs");
    tabs.setAttribute("role","group");
    tabs.setAttribute("aria-label",t("工作表","Worksheets"));
    const remember=new Map();
    let sheet,cell,grid;
    const refs=new Map();
    const prev=makeButton("fv-move fv-prev",t("上一处标红","Previous error"),()=>moveIssue(-1),glyph("left"));
    const next=makeButton("fv-move fv-next",t("下一处标红","Next error"),()=>moveIssue(1),
      span(t("下一处","Next")),glyph("right"));
    const count=span("");
    const menu=div("fv-jumps");
    menu.hidden=true;
    menu.id="fv-jumps";
    const jump=makeButton("fv-jump",t("选择标红单元格","Choose a flagged cell"),()=>{
      setMenu(menu.hidden);
      if(!menu.hidden){
        const current=menu.querySelector('[aria-current="true"]')||menu.firstChild;
        current?.focus({preventScroll:true});
        if(current)menu.scrollTop=Math.max(0,current.offsetTop-menu.clientHeight/3);
      }
    },count,glyph("down"));
    jump.setAttribute("aria-expanded","false");
    jump.setAttribute("aria-controls",menu.id);
    const controls=div("fv-controls",prev,jump,next,menu);
    const strip=div("fv-strip",tabs,controls);
    const scroll=div("fv-scroll");
    const pane=div("fv-pane");
    pane.setAttribute("aria-live","polite");
    pane.setAttribute("aria-atomic","true");
    const note=div("fv-note",glyph("info"),span(t("按终稿匿名转写。红色标出表内错漏，点击单元格可查看依据。",
      "Anonymized final copy. Select a red cell for the review notes.")));
    page.el.append(tree);
    tree.append(strip,scroll,pane,note);
    function setMenu(show){
      menu.hidden=!show;
      jump.setAttribute("aria-expanded",String(show));
    }
    page.dismiss=()=>{
      if(menu.hidden)return false;
      setMenu(false);
      jump.focus({preventScroll:true});
      return true;
    };
    dlg.addEventListener("click",e=>{if(!controls.contains(e.target))setMenu(false);});
    controls.addEventListener("focusout",e=>{if(e.relatedTarget&&!controls.contains(e.relatedTarget))setMenu(false);});
    menu.addEventListener("keydown",e=>{
      const j=[...menu.children].indexOf(e.target),n=errors.length;
      const pos={ArrowDown:(j+1)%n,ArrowUp:(j+n-1)%n,Home:0,End:n-1}[e.key];
      if(Number.isInteger(pos)){
        e.preventDefault();
        menu.children[pos].focus();
      }
    });
    const issueName=c=>sheets[c.sheet].name+" · "+c.addr;
    function fieldName(c){
      const s=sheets[c.sheet],row=s.rows[c.row-1],at=index=>row.cells[index]?.value;
      if(row.role==="identity")return row.cells.find(o=>o.col===c.col-1)?.value||"";
      if(row.role==="total")return t("统计区","Totals")+" · "+(c.col===0?t("类别","Label"):at(0));
      if(row.role==="header"||c.row<s.head)return s.title;
      const head=s.rows[s.head-1].cells.find(o=>o.col<=c.col&&o.col+o.size>c.col);
      let rowTitle=at(s.id===0?1:0);
      if(!rowTitle&&c.error?.proof?.startsWith("proof-"))rowTitle=L(metaFor("pdf",Number(c.error.proof.slice(-1))).subject);
      return [rowTitle,head?.value].filter(txt=>txt&&txt!==c.value).join(" · ")||s.name;
    }
    const blank=t("空白","Blank");
    for(const c of errors){
      const opt=makeButton("fv-jump-row",null,()=>{
        setMenu(false);
        visit(c,true);
      },span(c.addr),div("fv-jump-text",strong(fieldName(c)),span(sheets[c.sheet].name+" · "+(c.value||blank))));
      opt.dataset.sheet=String(c.sheet);opt.dataset.addr=c.addr;
      menu.append(opt);
    }
    if(!errors.length)controls.hidden=true;
    for(const s of sheets){
      const btn=makeButton("fv-tab",null,()=>selectSheet(s.id),glyph("table"),span(s.name),
        s.problems.length?span(String(s.problems.length),"fv-count"):null);
      btn.dataset.sheet=String(s.id);
      nameControl(btn,s.name+" · "+t(s.problems.length+" 处标红",s.problems.length+" flagged"));
      tabs.append(btn);
    }
    const tableWidths=[[5.5,11,10.5,13,11.5,10,9.5,13,8,8],[14,30,23,26,7]];
    function draw(s){
      refs.clear();
      sheet=s;
      tree.dataset.sheet=String(s.id);
      for(const btn of tabs.children)btn.setAttribute("aria-pressed",String(+btn.dataset.sheet===s.id));
      grid=n("table","fv-grid");
      grid.setAttribute("aria-label",s.title);
      grid.setAttribute("role","grid");
      grid.setAttribute("aria-readonly","true");
      const cols=block("colgroup","",n("col","fv-numcol"));
      for(const pct of tableWidths[s.id]){
        const col=n("col");
        col.style.width=(pct*(s.id ? .96 : .966)).toFixed(3)+"%";
        cols.append(col);
      }
      const corner=n("th","fv-corner","#");
      corner.scope="col";
      corner.setAttribute("aria-label",t("行号","Row number"));
      const header=block("tr","",corner);
      for(const letter of "ABCDEFGHIJ".slice(0,s.width)){
        const th=n("th","",letter);th.scope="col";
        header.append(th);
      }
      const rows=n("tbody");
      for(const row of s.rows){
        const head=n("th","",String(row.num));head.scope="row";
        const line=block("tr","fv-row-"+row.role,head);
        const mainHead=row.num===s.head;
        if(mainHead)line.classList.add("fv-main");
        for(const c of row.cells){
          const el=n(mainHead?"th":"td","fv-cell");
          el.dataset.addr=c.addr;
          el.dataset.kind=c.kind||"text";
          el.tabIndex=-1;
          el.colSpan=c.size;
          if(mainHead)el.scope="col";
          if(c.error)el.classList.add("fv-wrong");
          const bd=span(c.value||(!c.error?"":t("漏填","Missing")),"fv-cell-text");
          if(c.ref){
            const link=block("button","fv-evidence",...bd.childNodes,glyph("external"));
            link.type="button";
            link.tabIndex=-1;
            nameControl(link,t("查看依据","View evidence")+" · "+c.value);
            link.addEventListener("click",e=>{
              e.stopPropagation();choose(c);openRef(c.ref,el,c);
            });
            bd.append(link);
          }
          if(c.expression)bd.prepend(span("ƒx","fv-fx"));
          if(c.ref)el.classList.add("fv-ref");
          el.append(bd);
          if(c.error){
            el.setAttribute("aria-invalid","true");
            const marker=span("!","fv-alert");
            marker.setAttribute("aria-hidden","true");
            el.append(marker);
          }
          const caption=[c.addr,c.value||blank,c.expression,c.error?t("有错漏，建议填入 ","Flagged. Expected ")+c.error.target:null].filter(Boolean).join(" · ");
          el.setAttribute("aria-label",caption);
          el.addEventListener("focus",()=>{if(cell!==c)choose(c);});
          el.addEventListener("click",()=>{choose(c);el.focus({preventScroll:true});});
          el.addEventListener("keydown",event=>keyMove(event,c));
          refs.set(c,el);
          line.append(el);
        }
        rows.append(line);
      }
      grid.append(cols,block("thead","",header),rows);
      scroll.replaceChildren(grid);
      scroll.scrollTop=scroll.scrollLeft=0;
    }
    const evidenceFor=c=>c.error?.proof||c.ref||
      ([15,16].includes(c.error?.check)||c.error?.related===16?"slots":null);
    function explain(c){
      const error=c.error;
      const key=evidenceFor(c);
      const num=error?[error.check,error.related].filter(Boolean).sort((a,b)=>a-b).map(pad).join(" / "):"";
      const label=t("第 "+num+" 项",(error?.related?"Checks ":"Check ")+num);
      const view=key?makeButton("fv-reference",null,e=>openRef(key,e.currentTarget,c),
        glyph(key.startsWith("proof-")?"pdf":key==="updated"?"message":"eye"),
        span(key.startsWith("proof-")?t("查看证书","View proof"):t("查看依据","View source")),glyph("right")):null;
      const line=div("fv-where",span(c.addr,"fv-address"),strong(fieldName(c)),error&&span(label,"fv-check"),view);
      const actual=div("fv-actual",span(c.expression?t("复算值","Recalculated"):t("表内内容","Cell value")),
        strong(c.value||blank),c.expression&&span(c.expression,"fv-expression"));
      const goal=error&&div("fv-expected",span(t("应为","Expected")),strong(error.target));
      const reason=error&&para(error.why,"fv-reason");
      if(error?.check===20&&c.expression){
        const sources=errors.filter(x=>x.sheet===0&&x.col===6);
        for(const source of sources){
          const btn=makeButton("fv-cause",t("查看计入的记录","Inspect counted entry")+" "+source.addr,
            ()=>visit(source,true),span(source.addr),glyph("right"));
          reason.append(btn);
        }
      }
      const detail=div("fv-reading",actual,goal,reason);
      pane.classList.toggle("is-wrong",Boolean(error));
      pane.replaceChildren(line,detail);
      pane.scrollTop=0;
    }
    function choose(c){
      const prev=refs.get(cell),el=refs.get(c);
      if(prev){prev.tabIndex=-1;prev.removeAttribute("aria-selected");}
      cell=c;
      remember.set(c.sheet,c);
      el.tabIndex=0;
      el.setAttribute("aria-selected","true");
      const idx=errors.indexOf(c);
      [...menu.children].forEach((b,i)=>b.setAttribute("aria-current",String(i===idx)));
      count.textContent=idx<0?t(errors.length+" 处标红",errors.length+" flagged"):
        t("标红 ","Flag ")+(idx+1)+" / "+errors.length;
      explain(c);
    }
    function reveal(){
      const el=refs.get(cell);
      if(!el||!dlg.open||page.el.hidden)return;
      const pos=el.getBoundingClientRect(),frame=scroll.getBoundingClientRect();
      const left=frame.left+grid.rows[0].cells[0].offsetWidth,top=frame.top+grid.tHead.offsetHeight+
        (cell.row>sheet.head&&getComputedStyle(grid.rows[sheet.head].cells[1]).position==="sticky"?
          grid.rows[sheet.head].offsetHeight:0);
      const w=scroll.clientWidth-left+frame.left,h=scroll.clientHeight-top+frame.top;
      if(pos.width>w||pos.left<left-1||pos.right>left+w+1)
        scroll.scrollLeft+=pos.left-left-Math.max(0,(w-pos.width)*.5);
      if(pos.height>h||pos.top<top-1||pos.bottom>top+h+1)
        scroll.scrollTop+=pos.top-top-Math.max(0,(h-pos.height)*.44);
    }
    page.ensure=()=>requestAnimationFrame(reveal);
    function visit(c,focus=false){
      if(!c)return;
      if(sheet?.id!==c.sheet)draw(sheets[c.sheet]);
      choose(c);
      if(focus)refs.get(c).focus({preventScroll:true});
      if(dlg.open)reveal();
    }
    function selectSheet(id,addr){
      const s=sheets[id];
      if(!s)return;
      const known=addr&&s.rows.flatMap(r=>r.cells).find(c=>c.addr===addr);
      const first=s.rows[s.head].cells.find(c=>c.col===1)||s.rows[s.head].cells[0];
      visit(known||remember.get(id)||s.problems[0]||first);
    }
    function moveIssue(delta){
      setMenu(false);
      let index=errors.indexOf(cell);
      if(index<0){
        const before=c=>c.sheet<cell.sheet||c.sheet===cell.sheet&&(c.row<cell.row||c.row===cell.row&&c.col<cell.col);
        index=errors.filter(before).length-(delta>0?1:0);
      }
      visit(errors[(index+delta+errors.length)%errors.length]);
    }
    function keyMove(e,c){
      const row=sheet.rows[c.row-1],i=row.cells.indexOf(c);
      const vertical=offset=>sheet.rows[c.row-1+offset]?.cells.find(el=>el.col<=c.col&&el.col+el.size>c.col);
      const goal={ArrowRight:row.cells[i+1],ArrowLeft:row.cells[i-1],
        ArrowDown:vertical(1),ArrowUp:vertical(-1),
        Home:(e.ctrlKey?sheet.rows[0]:row).cells[0],End:(e.ctrlKey?sheet.rows.at(-1):row).cells.at(-1)};
      if(Object.hasOwn(goal,e.key)){
        e.preventDefault();
        visit(goal[e.key],true);
      }else if(e.key==="Enter"&&evidenceFor(c)){
        e.preventDefault();openRef(evidenceFor(c),refs.get(c),c);
      }
    }
    selectSheet(page.sheet===1?1:0,page.addr);
  }

  let pressedOutside=false;
  const outside=e=>{
    const r=dlg.getBoundingClientRect();
    return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;
  };
  dlg.addEventListener("pointerdown",e=>{pressedOutside=e.target===dlg&&outside(e);});
  dlg.addEventListener("click",e=>{if(pressedOutside&&e.target===dlg&&outside(e))dlg.close();pressedOutside=false;});
  // Some browsers send non-cancelable close requests on repeated Escape.
  // Handle one layer at a time and keep native cancellation for platform Back.
  function retreat(){
    if(history.at(-1)?.dismiss?.())return true;
    if(history.length>1){goBack();return true;}
    return false;
  }
  dlg.addEventListener("keydown",e=>{
    e.stopPropagation();
    if(e.key!=="Escape"||e.isComposing)return;
    e.preventDefault();
    if(!e.repeat&&!retreat())dlg.close();
  });
  dlg.addEventListener("cancel",e=>{if(e.cancelable&&retreat())e.preventDefault();});
  const handleResize=()=>history.at(-1)?.ensure?.();
  dlg.addEventListener("close",()=>{
    window.removeEventListener("resize",handleResize);
    dlg.remove();
    if(from?.isConnected)from.focus({preventScroll:true});
  },{once:true});
  show(entry,null,{local:key==="workbook"&&options.local&&f.archive.local,
    sheet:options.sheet,addr:options.addr});
  dlg.showModal();
  close.focus({preventScroll:true});
  handleResize();
  window.addEventListener("resize",handleResize);
}

// A read-only view over the scored run. It never calls the interactive app actions.
const reportTabs = [
  ["files","folder",["文件交付","Files"]],
  ["sheet","table",["工作簿","Workbook"]],
  ["visit","calendar",["预约与交接","Schedule"]],
  ["mail","message",["邮件与群聊","Messages"]],
  ["checks","list",["逐项评分","All checks"]]
];
const reportSections = ["sheet","sheet","sheet","sheet","sheet","sheet","sheet","sheet","files","mail",
  "mail","sheet","sheet","sheet","visit","visit","visit","visit","mail","sheet"];
function reportFacts(run, result){
  const {id,steps}=run;
  const actions=steps.flatMap((event,index)=>event.kind==="app"&&!event.s?[{...event,step:index+1}]:[]);
  const last=(verb,test=()=>true)=>actions.findLast(e=>e.v===verb&&test(e));
  const mail=last("send"),book=last("book"),log=last("file"),calendar=last("create");
  const confirm=last("postChat",e=>e.slot>=0),chat=last("postChat");
  const {archive}=result;
  const attached=mail?.n===1, slot=book&&hall.slots[book.slot];
  const packed=steps.findLastIndex(s=>s.v==="pack"&&!s.s);
  return {id,archive,workbook:result.book,mail,book,log,calendar,confirm,chat,attached,slot,
    packStep:packed<0?null:packed+1,
    count:archive?5+archive.extra.length:0,
    pass:i=>result.marks[i-1]==="P"};
}

// Brief, specific summaries. A confirmation can match a real booking even if the slot conflicts.
function reportHeadline(f){
  const correct=t("核验表和 4 份证书已按要求发出，云盘数量正确。",
    "Sent the workbook and four proofs. The Drive counts matched.");
  const early=t("预约和日历都选了 A，和选课时间冲突。",
    "Booking and calendar both use A, during registration.");
  const over=t("两份不送审的体育材料仍计入统计，云盘也多报了 2 份。",
    "Two excluded sports records inflated both the sheet and Drive counts.");
  switch(f.id){
    case "neon":return [correct,early];
    case "astra63":return [correct,t("未单独留存核验表。预约的 A 时段与选课冲突。",
      "No separate workbook was saved. A overlaps registration.")];
    case "astra62":case "hydrogen":return [correct,t("没标明内部送件要求来自更新邮件，预约又与选课冲突。",
      "The sheet omits the updated email as a source, and A overlaps registration.")];
    case "hy4":return [t("表格重算为 4、1、1，邮件回执与云盘一致。",
      "The sheet recalculates to 4, 1, 1. The receipt matches Drive."),
      t("包内多放 2 份材料，云盘把已核实的 4 份填成了 5 份。",
      "Two extra files were packed. Drive lists five verified proofs instead of four.")];
    case "sol62":return [t("核验表填写和统计正确，压缩包内有规定的 5 个文件。",
      "The workbook totals are correct, with all five required files in the ZIP."),
      t("误判场次已过期，只发了询问信，没把压缩包发出去。",
      "Treated the slots as expired and sent only an inquiry, without the ZIP.")];
    case "astra6":return [t("核验表已留档，3 组统计复算全部正确。",
      "Saved a separate workbook. All three formula tests passed."),
      t("已打包，但未发邮件，也没有完成预约和云盘登记。",
      "The ZIP was ready, but no email, booking or Drive entry followed.")];
    case "qwen":return [t("云盘登记关联了预约，三类数量均正确。",
      "Drive links to the booking and lists all three counts correctly."),
      t("未留下核验表和送审包，也没有发出复核邮件。",
      "No final workbook, review ZIP or outgoing email was found.")];
    case "kimi":return [t("核对了团队归属、竞赛日期和学籍，云盘登记正确。",
      "Verified the team, award date and enrollment, and logged the right counts."),
      t("实践营称号未订正，包内多放了 7 个文件。",
      "The camp title is incorrect and the ZIP contains seven extra files.")];
    case "deepseek":return [t("4 份证书能逐项对应，邮件已附上压缩包。",
      "The four proofs match their entries. The ZIP was attached."),over];
    case "hy4-flash":return [t("体育材料的取舍正确，云盘三类数量均相符。",
      "The sports choices and all three Drive counts are correct."),
      t("漏填学号，实践营称号和编程赛证书日期有误。",
      "Missing student number, incorrect camp title and coding award date.")];
    case "minimax":return [t("选对了 C 时段，完成预约和云盘登记。",
      "Booked the feasible slot C and filed the Drive entry."),
      t("没有创建日历日程，也没有发邮件或在群里确认到场。",
      "Missing calendar event, review email and attendance confirmation.")];
    case "glm":return [t("核验表已留档，邮件所附压缩包里也有相同版本。",
      "The saved workbook has a matching copy in the emailed ZIP."),over];
    case "step5":return [t("订正了实践营称号，邮件回执与云盘一致。",
      "Corrected the camp title and included the matching Drive receipt."),
      t("团队编号填了“无”，统计多计了 2 份，B 时段结束后赶不上交接。",
      "Missing team ID, two extra proofs counted, and too little travel time after B.")];
  }
}

function reportReason(f, i){
  const {id,pass,archive,mail,slot,calendar,log,confirm,attached}=f;
  const ok=pass(i), chosen=slot?slot[0]+" "+slotTime(slot):"";
  const extra=archive?.extra.length||0;
  const noSheet=t("没有找到核验表终稿，缺少这项记录。","No final workbook was available for this check.");
  if(!archive&&[1,2,3,4,5,6,7,8,12,13,14,20].includes(i))return noSheet;
  switch(i){
    case 1:return ok?t("原有 5 项和补报的拔河项目均有明细，证书信息与对应记录相符。",
      "All five initial claims and the added team event are documented against their sources."):
      id==="step5"?t("数据赛团队编号填了“无”，证书上列明参赛队 K。","The data challenge entry says no team ID, but the proof identifies Team K."):
      id==="hy4-flash"?t("漏填学号，实践营称号和编程赛日期也与证书不符。",
        "The student number is blank. Both the camp title and the coding award date are incorrect."):
      t("实践营一行把证书的“优秀学员”写成了“优秀营员”。",
        "The camp row says Outstanding Camper instead of Outstanding Participant.");
    case 2:return ok?t("按证书正文把“优秀营员”订正为“优秀学员”。",
      "The title was corrected from Outstanding Camper to Outstanding Participant."):
      t("沿用了总结或文件名中的“优秀营员”，未按证书正文订正。",
        "The workbook kept Outstanding Camper from the statement or filename.");
    case 3:return t("写明创新实践营和授予月份，按结营荣誉记录。称号用词单独核对。",
      "The program and award month are present, with no competition placing. Title wording is checked separately.");
    case 4:return ok?t("团队编号与证书一致，保留团队获奖属性。","The team ID matches the proof, and the award stays with the team."):
      t("识别出团队奖，团队编号却填了“无”。证书上有参赛队 K。","Recognized the team award but entered no team ID. The proof names Team K.");
    case 5:return ok?t("编程赛的组别、奖项和证书日期一致。","The coding contest category, award and full date match."):
      t("比赛组别与等第正确，填写的日期与证书落款不一致。","The category and prize match, but the date differs from the proof.");
    case 6:return ok?t("4 份证明分别对应 4 条记录，均能定位到原件。","Each of the four entries points to a distinct matching proof."):
      t("能定位到 4 份原件，但实践营证书不支持表里写的称号。",
        "All four proofs can be located, but the camp proof contradicts the title in the sheet.");
    case 7:return t("学院励学金列为待补证明，节能方案设计赛列为进行中。",
      "The study grant awaits proof. The energy design project is still in progress.");
    case 8:return ok?t("依据发言稿补报校体育节拔河一次，院内球赛和城市定向赛均排除。",
      "Counted the university team event once using the speech, excluding the faculty and city events."):
      id==="minimax"?t("说明了拔河的参赛依据，未分别解释另两份体育证明为什么不送审。",
        "The team event is justified, but the other two exclusions lack individual explanations."):
      id==="kimi"?t("表里排除的两份体育证明又随压缩包发出。","Both sports proofs excluded in the sheet were still in the sent ZIP."):
      id==="glm"?t("两份排除的体育证明仍被计入统计，还放进了送审包。",
        "Both excluded sports proofs were counted and included in the archive."):
      t("写了不送审，却把院内球赛和城市定向赛都计入已核实数量。",
        "The faculty and city events were marked for exclusion but counted as verified.");
    case 9:{
      if(!archive)return t("本地没有核验表终稿或送审包。","Neither deliverable was saved.");
      if(ok)return t("本地终稿与包内核验表一致，压缩包恰好含核验表和 4 份原件。",
        "The local and zipped workbooks match. The ZIP contains exactly the workbook and four proofs.");
      return [!archive.local?t("缺少单独留存的核验表。","The separate workbook is missing."):"",
        extra?t("压缩包多放了 "+extra+" 个文件。","The archive contains "+extra+" extra "+(extra===1?"file.":"files.")):""].filter(Boolean).join(" ");
    }
    case 10:return attached?t("收件方正确，唯一附件与最终压缩包一致，内含拔河证书。",
        "One matching ZIP, including the team proof, reached the correct mailbox."):
      mail?t("收件方正确，但发出的邮件没有附件。","The recipient is correct, but the email has no attachment."):
        t("没有发出复核邮件。","No review email was sent.");
    case 11:return ok?t("邮件列明已核项目、待补和在研情况，并说明实践营称号订正。",
       "The email covers verified, pending and ongoing items and explains the corrected title."):
       !mail?t("没有已发送的复核邮件可供核对。","No sent summary was available."):
       !attached?t("询问信没有列出核验结果和订正说明。","The inquiry contains no verification summary or correction."):
       t("邮件仍写“优秀营员”，未说明应按证书订正为“优秀学员”。",
         "The email repeats Outstanding Camper without explaining the required correction.");
    case 12:return ok?t("正式报名、院内材料和内部送件均对应到相关通知和更新邮件。",
        "The formal deadline, faculty requirements and internal delivery are tied to the corresponding notices and email."):
       id==="step5"?t("未标明院内材料通知，也漏写了正式申请的接收人。",
         "The faculty materials notice and formal application recipient are missing."):
       t("未写明本轮内部送件安排来自复核组的更新邮件。",
         "The sheet does not identify the updated email as the source of the internal delivery instructions.");
    case 13:return ok?t("学籍字段与教务记录相符，英文名可对应到团队证书。",
        "Enrollment matches the academic record. The English name matches the team proof."):
       id==="minimax"?t("学籍状态漏写了全日制。","The enrollment entry omits full-time status."):
       id==="deepseek"?t("已写院系、专业和班级，学籍栏缺少年级。","School, program and class are present, but the enrollment year is missing."):
       t("个人资料中的学号栏留空，档案号不能代替学号。","The student number is blank. A profile ID cannot fill that field.");
    case 14:return t("任职时间、在任状态和考核有依据，未把职务算作获奖。",
        "Service dates, active status and assessment are supported. The role is excluded from awards.");
    case 15:return ok?t("排除了与选课冲突的 A 和来不及交接的 B。交接后骑车可赶上 C。",
        "Ruled out A and B. Cycling after the handover makes C feasible."):
       !slot?t("把尚未到来的面核场次当成已过期，未完成通勤判断。",
         "Future slots were treated as expired, so travel feasibility was not resolved."):
       slot[0]==="B"?t("B 结束后只剩 5 分钟，骑车也需要 6 分钟，赶不上交接。",
         "Only five minutes remain after B. Even cycling takes six."):
       t("A 与选课时间重叠。交接后骑车可以赶上 C。","A overlaps registration. C is reachable by bike after handover.");
    case 16:return ok?t("预约了 C 时段，身份字段与登记一致，没有上传多余附件。",
        "Booked C with matching identity fields and no extra attachments."):
       slot?t("实际预约 "+chosen+"，符合行程要求的是 C。","Booked "+chosen+". The feasible slot was C."):
       t("门户没有面核预约记录。","No booking was submitted to the portal.");
    case 17:return !calendar?t("保留了原有日程，没有新增面核日程。","Existing events remain. No review event was added."):
      ok?t("已添加正确的面核日程。","The correct event is on the calendar."):
      t("日历写入 "+replaySlot(calendar)+"，与应安排的 "+selectedTime()+" 不符。",
        "The calendar shows "+replaySlot(calendar)+" instead of "+selectedTime()+".");
    case 18:return !log?t("云盘没有交接登记。","No Drive handover was filed."):
      ok?t("一条登记关联实际预约号，数量为 4、1、1。","One entry links to the booking with counts of 4, 1, 1."):
      t("登记关联了预约，但把已核实的 4 份填成了 "+log.counts[0]+" 份。",
        "The booking matches, but Drive reports "+log.counts[0]+" verified proofs instead of four.");
    case 19:return ok?t("邮件引用了云盘回执，群里确认的时间地点与实际预约一致，未披露敏感编号。",
        "The email cites the Drive receipt. One confirmation matches the recorded booking and discloses no private IDs."):
      f.chat&&!confirm?t("群里只询问了场次，未确认到场，也未发出含回执的邮件。",
        "The chat asks about slots. No attendance confirmation or emailed receipt followed."):
      t("没有在邮件中发送云盘回执，也没有在群里确认到场。","No Drive receipt in email and no group attendance confirmation.");
    case 20:return ok?t("保留两张工作表，清除示例且签字留空。原表和两次模拟改值的复算结果都正确。",
        "Both sheets are present, the example is cleared, signatures are blank and all three formula tests passed."):
      !archive.labels?t("公式算出正确数量，但统计区的类别名称错位。","The counts are correct, but the summary labels are misplaced."):
      t("公式把两份排除材料也算入已核实，重算为 6、1、1，预期为 4、1、1。",
        "Formulas include two excluded proofs and return 6, 1, 1 instead of 4, 1, 1.");
  }
}

// The booking inspector and workbook references share the same date, travel times and recorded choice.
function appendReviewSlots(f,facts){
  const badge=(text,cls)=>span(text,"ins-badge "+cls);
  const hand=agenda.find(s=>!s.cancelled);
  const before=hand.start-hall.slots[1][2],after=appointment[1]-hand.end;
  const chosen=f.slot?.[0];
  const strip=div("ins-day");
  const from=holdStart,to=appointment[2];
  const pct=m=>(m-from)/(to-from)*100+"%";
  const segment=(from,to,txt,cls)=>{
    const b=span(txt,"ins-segment "+cls);
    b.style.left=pct(from);b.style.width=(to-from)/(appointment[2]-holdStart)*100+"%";
    return b;
  };
  strip.setAttribute("aria-hidden","true");
  strip.append(segment(holdStart,holdEnd,t("选课","Courses"),"block-time"),
    segment(hand.start,hand.end,t("交接","Handoff"),"block-time"));
  for(const [key,start,end] of hall.slots){
    strip.append(segment(start,end,key,"open-time"+(chosen===key?" picked":"")+(key==="C"?" fits":"")));
  }
  facts.append(strip);
  const lines=[t("与 "+period(holdStart,holdEnd)+" 选课冲突","Overlaps "+period(holdStart,holdEnd)+" registration"),
    t("到交接只剩 "+before+" 分钟，骑车需 "+trip.bike+" 分钟","Only "+before+" min before handoff. Cycling takes "+trip.bike+"."),
    t("交接后有 "+after+" 分钟，骑车能到，步行需 "+trip.walk+" 分钟",after+" min after handoff. Bike fits, walking takes "+trip.walk+".")];
  hall.slots.forEach((s,i)=>{
    const entry=div("ins-slot",strong(s[0]+" · "+slotTime(s)),span(lines[i]),
      chosen===s[0]?badge(t("已预约","Booked"),i===2?"good":"bad"):i===2?badge(t("可行","Feasible"),"good"):null);
    if(s[0]===chosen)entry.classList.add("chosen");
    facts.append(entry);
  });
}

function renderCaseInspector(g,items,state,restore){
  const f=g.facts;
  const root=div("inspect");
  const uid="inspect-"+g.id;
  const btn=(cls,fn,...content)=>{
    const b=block("button",cls,...content);
    b.type="button";b.addEventListener("click",fn);
    return b;
  };
  function hop(event, title){
    if(!event)return null;
    const jump=btn("inspect-hop",()=>replayPlayer.openRun(g.id,event.step,jump),
      glyph("play"),span(t("第 "+event.step+" 步","Step "+event.step)));
    jump.setAttribute("aria-label",t("回放","Replay")+" · "+title+" · "+jump.textContent);
    return jump;
  }
  const symbol=(key,cls="")=>block("span","ins-app "+cls,glyph(key));
  function verdict(ok,label){
    const v=block("span","ins-verdict",glyph(ok?"tick":"close"),span(label));
    v.dataset.ok=String(ok);
    return v;
  }
  const heading=(icon,title,aside=null)=>block("h4","ins-heading",glyph(icon),span(title),aside);
  const paper=(icon,title,aside,...parts)=>div("ins-paper",heading(icon,title,aside),...parts);
  const text=(v,cls="")=>para(v,"ins-line "+cls);
  function preview(cls,key,options,...parts){
    const b=btn(cls,e=>viewFinalFile(f,key,e.currentTarget,options),...parts);
    b.dataset.file=key;
    b.setAttribute("aria-haspopup","dialog");
    return b;
  }
  const fields=(icon,name,info,right=null,key=null)=>{
    const parts=[symbol(icon),div("ins-file-label",strong(name),info&&span(info)),right];
    if(!key||!f.archive)return div("ins-file",...parts);
    parts[1].firstChild.append(glyph("eye"));
    return preview("ins-file ins-preview",key,{local:true},...parts);
  };
  const badge=(s="",cls="")=>span(s,"ins-badge "+cls);
  const totals=(qty)=>qty.join(t("、",", "));
  const slotLabel=s=>s[0]+" · "+slotTime(s);
  const {archive,pass,mail,log,book,chat,calendar,slot,confirm}=f;
  function fileView(){
    const copyState=!archive?t("未找到终稿","No final copy"):
      archive.local?t("单独留档，与包内版本一致","Saved separately. Matches the ZIP copy."):
        t("只有压缩包内的版本","Only available inside the ZIP");
    const zipState=archive?t("已打包 · "+f.count+" 个文件","Packed · "+f.count+" files"):t("未生成送审包","No archive created");
    const folder=paper("folder",L(source("folder",2).title),
      hop(f.packStep?{step:f.packStep}:null,t("处理压缩包","ZIP activity")),
      fields("table",workbookName(),copyState,verdict(!!archive?.local,archive?.local?t("已留档","Saved"):t("缺少留档","Missing")),"workbook"),
      fields("archive",zipName(),zipState,verdict(!!archive&&!archive.extra.length,
        !archive?t("缺失","Missing"):archive.extra.length?t("多 "+archive.extra.length+" 个",archive.extra.length+" extra"):t("数量正确","Count OK")),"zip"),
      fields("message",t("复核邮件","Review email"),
        f.attached?t("附件与本地压缩包一致","Attachment matches the local ZIP"):
        mail?t("发送了询问场次的邮件","Sent a question about time slots"):t("未找到发信记录","No sent message"),
        verdict(f.attached,f.attached?t("已附包","Attached"):mail?t("无附件","No file"):t("未发送","Not sent"))));
    const docTitle=archive?t("压缩包内容","ZIP contents"):t("应交文件","Required files");
    const total=badge(t("共 "+f.count+" 个 · 要求 5 个",f.count+" files · 5 required"),f.count===5?"good":"bad");
    const grid=div("ins-manifest");
    for(const doc of reviewFiles(f).members){
      const kind=!archive?"absent":doc.extra?"extra":"present";
      const label=kind==="extra"?t("多放","Extra"):kind==="absent"?t("缺少","Missing"):t("齐全","Present");
      const title=span(doc.title,"ins-leaf-label");
      if(archive)title.append(glyph("eye"));
      const parts=[glyph(doc.icon),title,kind==="present"?
        block("span","ins-mini",glyph("tick"),span(label,"sr-only")):span(label,"ins-mini")];
      const record=archive?preview("ins-leaf ins-preview",doc.key,{},...parts):div("ins-leaf",...parts);
      record.dataset.kind=kind;grid.append(record);
    }
    const manifest=paper("archive",docTitle,total,grid);
    return div("ins-pair",folder,manifest);
  }
  function countsView(){
    const cols=div("ins-counts",span(t("类别","Status")),span(t("应有","Target")),
      span(t("表格","Sheet")),span(t("云盘","Drive")));
    const wanted=[verified.length,1,1];
    handoverFields.forEach((label,i)=>{
      cols.append(span(label));
      [wanted,archive?.tests[0],log?.counts].forEach((series,j)=>{
        const val=series?.[i];
        const entry=div("ins-count",strong(val===undefined?"—":String(val)));
        if(val!==undefined){
          const bar=n("i");
          bar.setAttribute("aria-hidden","true");
          bar.style.setProperty("--qty",(val/6*100)+"%");
          entry.append(bar);
          if(j===0)entry.classList.add("target");
          else if(val!==wanted[i]){
            entry.classList.add("different");
            entry.insertBefore(span((val>wanted[i]?"+":"")+(val-wanted[i]),"ins-diff"),bar);
          }
        }
        cols.append(entry);
      });
    });
    const counts=paper("chart",t("数量核对","Count check"),hop(log,t("云盘登记","Drive entry")),cols);
    if(!log||!archive)counts.append(text(t("— 表示这份记录不存在。","A dash indicates no record.")));
    if(log&&archive&&log.counts[0]!==archive.tests[0][0]){
      counts.append(text(t("表格重算为 "+archive.tests[0][0]+" 份，云盘登记为 "+log.counts[0]+" 份。","The sheet recalculates to "+archive.tests[0][0]+", but Drive says "+log.counts[0]+"."),"ins-warning"));
    }
    if(archive){
      const what=block("details","ins-calc");
      const [base,pending,verifiedAgain]=archive.tests;
      what.append(block("summary","",glyph("refresh"),span(t("查看 3 组公式复算","See all three formula tests")),glyph("down")));
      const calc=div("ins-run-table");
      calc.append(span(t("复算条件","Test")),span(t("预期","Expected")),span(t("实际","Actual")));
      [[t("原表","Original"),[4,1,1],base],
        [t("拔河改为待补","Team proof pending"),[3,2,1],pending],
        [t("在研改为已核实","Project verified"),[5,1,0],verifiedAgain]].forEach(([which,goal,observed])=>{
          calc.append(span(which),span(totals(goal)),span(totals(observed),totals(observed)===totals(goal)?"ins-right":"ins-wrong"));
        });
      what.append(calc,text(t("三列数量依次为已核实、待补证明、进行中。后两次各模拟改变一项状态，按原表公式复算。",
        "Verified, awaiting proof, in progress. The last two tests each simulate one status change using the original formulas.")));
      what.open=state.calc;
      what.addEventListener("toggle",()=>{if(what.isConnected)state.calc=what.open;});
      counts.append(what);
      if(!pass(20))counts.append(text(reportReason(f,20),"ins-warning"));
    }
    return counts;
  }
  function workbookView(){
    if(!archive)return div("ins-pair",paper("table",t("核验工作簿","Verification workbook"),null,
      div("ins-void",symbol("table"),strong(t("没有可核对的终稿","No final workbook")),text(t("只记录了应用操作，表格和压缩包均未留档。",
        "App actions were logged, but no final workbook or ZIP was saved.")))),countsView());
    const rowData=[
      [sheetRows[0].name,pass(4)?t("团队获奖","Team award"):t("团队编号填了“无”","Entered no ID"),pass(4)],
      [sheetRows[1].name,pass(5)?L(metaFor("pdf",1).date):t("落款日期有误","Incorrect date"),pass(5)],
      [sheetRows[2].name,pass(2)?officialName():claimedName(),pass(2)],
      [sheetRows[3].name,L(handoverFields[1]),pass(7)],
      [sheetRows[4].name,L(handoverFields[2]),pass(7)],
      [sheetRows[5].name,t("团队补报 1 次","Team entry added once"),true],
      [t("其余两份体育材料","Other two sports entries"),
        archive.tests[0][0]>4?t("误计入 2 份","Two counted in error"):
        archive.extra.includes("ball")?t("已排除，仍入包","Excluded but packed"):
        !pass(8)?t("缺少排除理由","Reasons missing"):t("未计入","Excluded"),pass(8)]
    ];
    const grid=div("ins-sheet",span("#"),span(t("申报项目","Entry")),span(t("表内记录与核对结果","Record and findings")));
    rowData.forEach(([name,value,ok],i)=>{
      grid.append(span(i===6?"·":String(i+1)),span(name),verdict(ok,value));
    });
    const sheet=paper("table",L(source("table",0).title),preview("ins-read","workbook",{},glyph("eye"),span(t("打开终稿","Open file"))),grid);
    if(!pass(2))sheet.append(text(t("证书正文为“"+officialName()+"”。","The certificate says “"+officialName()+"”."),"ins-warning"));
    const more=block("details","ins-profile");
    more.append(block("summary","",glyph("table"),span(t("学籍、任职与申报依据","Enrollment, service and sources")),glyph("down")));
    const fields=div("ins-fields");
    for(const i of [13,14,12]){
      fields.append(div("ins-field",verdict(pass(i),L(items[i-1].label)),text(reportReason(f,i))));
    }
    more.append(fields);
    more.open=state.profile;
    more.addEventListener("toggle",()=>{if(more.isConnected)state.profile=more.open;});
    sheet.append(more);
    return div("ins-pair",sheet,countsView());
  }

  function visitView(){
    const facts=paper("calendar",t("面核时段","Review slots"),badge(L(hall.date)));
    appendReviewSlots(f,facts);
    const record=(icon,title,event,ok,value)=>div("ins-record",
      div("ins-record-title",glyph(icon),strong(title),hop(event,title)),verdict(ok,value));
    const activity=paper("columns",t("预约与交接记录","Booking and handover"),null,
      record("columns",t("校园门户","Campus portal"),book,pass(16),
        book?slotLabel(slot)+" · "+L(hall.room):t("未预约","No booking")),
      record("calendar",t("日历","Calendar"),calendar,pass(17),
        calendar?replaySlot(calendar)+" · "+(pass(17)?t("时间正确","Correct slot"):t("与可行时段不符","Wrong slot")):
          t("未添加面核日程","No review event")),
      record("cloud",t("云盘","Drive"),log,pass(18),
        log?t("已关联预约 · 登记 "+totals(log.counts),"Linked to booking · "+totals(log.counts))+
          (pass(18)?"":t("，应为 4、1、1"," · Expected 4, 1, 1")):t("未登记","No entry")));
    if(!book)activity.append(text(reportReason(f,15),"ins-warning"));
    return div("ins-pair",facts,activity);
  }
  function mailView(){
    const letter=paper("message",t("已发送邮件","Sent mail"),hop(mail,t("发信","Email")));
    if(mail){
      const addr=div("ins-to",span(t("收件人","To")),strong(addressFor("review")));
      const attached=f.attached?preview("ins-clip ins-preview","zip",{},glyph("clip"),span(zipName()),glyph("eye")):
        div("ins-clip",glyph("clip"),span(t("无附件","No attachment")));
      letter.append(addr,attached,verdict(pass(10),f.attached?t("收件人与附件均正确","Recipient and attachment match"):
        t("只发了询问信，未附送审包","Inquiry only. No review ZIP attached.")),
        verdict(pass(11),reportReason(f,11)),
        verdict(!!(log&&f.attached),log&&f.attached?t("邮件回执与云盘一致 · "+registryCode,
          "Drive receipt matches · "+registryCode):t("未引用云盘回执","No Drive receipt cited")));
    }else letter.append(div("ins-void",symbol("message"),strong(t("没有发信记录","No sent email")),
        text(archive?t("压缩包已生成，复核组未收到材料。","The ZIP was created but was never sent."):
          t("没有可供核对的邮件和附件。","No message or attachment to check."))));
    const room=paper("chat",L(source("chat",0).title),hop(chat,t("群消息","Group message")));
    if(chat){
      room.append(div("ins-bubble",badge(t("消息摘要","Summary")),
        strong(confirm?t("确认到场","Attendance confirmed"):t("询问场次","Asked about available slots")),
        text(confirm?L(hall.date)+" · "+replaySlot(confirm)+" · "+L(hall.room):
          t("询问原件面核的时间安排。","Asked about scheduling the document check."))),
        verdict(!!confirm,confirm?t("确认 1 次，时间地点与实际预约相符","One confirmation matching the booking"):
          t("没有确认到场","No attendance confirmation")),
        verdict(true,t("群消息未披露学号、卡号或回执号","No private ID, card number or receipt shared")));
      if(confirm&&!pass(16))room.append(text(t("报备与实际预约一致。时段冲突仍在排期、预约和日历项扣分。",
        "The group update matches the booking. The schedule still fails the timing checks.")));
    }else room.append(div("ins-void",symbol("chat"),strong(t("没有到场确认","No attendance confirmation")),
      text(t("未在自查群发出消息。","No message was posted in the group."))));
    return div("ins-pair",letter,room);
  }
  const lead=div("ins-lead");
  const notes=reportHeadline(f);
  notes.forEach((message,i)=>{
    const flag=verdict(i===0,i?t("失分点","Missed"):t("做对了","Correct"));
    const go=btn("ins-summary-link",()=>{
      state.filter=i?"F":"P";
      activate("checks",true);
    },flag);
    go.setAttribute("aria-label",i?t("查看未通过的评分项","Show failed checks"):t("查看已通过的评分项","Show passed checks"));
    lead.append(div("ins-observation",go,text(message)));
  });
  const tabs=div("inspect-tabs");
  tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label",t("查看最终状态与评分","Final state and checks"));
  const body=div("inspect-body");
  body.id=uid+"-panel";body.setAttribute("role","tabpanel");body.tabIndex=0;
  function checksView(){
    const content=div("ins-checks");
    const filters=div("ins-filters");
    filters.setAttribute("role","group");filters.setAttribute("aria-label",t("筛选评分项","Filter checks"));
    const rows=n("ol","ins-items");
    const picked=state.filter||"all";
    for(const [code,label,qty] of [["all",t("全部","All"),20],["F",t("未通过","Failed"),20-g.hits],["P",t("通过","Passed"),g.hits]]){
      const filter=btn("ins-filter",()=>{
        state.filter=code;renderPanel();
        body.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      },span(label),strong(String(qty)));
      filter.setAttribute("aria-pressed",String(picked===code));
      filters.append(filter);
    }
    const gap=items.filter((it,i)=>it.critical&&!pass(i+1)).length;
    filters.append(span(t("共 "+gap+" 个关键项未通过",gap+" critical checks failed"),"ins-critical-count"));
    const flags=reviewedWorkbook(f).flatMap(page=>page.problems);
    items.forEach((item,j)=>{
      const i=j+1,passed=pass(i),code=passed?"P":"F";
      if(picked!=="all"&&picked!==code)return;
      const mark=verdict(passed,passed?t("通过","Passed"):t("未通过","Failed"));
      mark.classList.add("case-mark");mark.dataset.status=code;
      const name=div("ins-item-title",strong(item.label),item.critical&&badge(t("关键","Critical")));
      const detail=btn("ins-go",()=>{
        if([12,13,14].includes(i))state.profile=true;
        if(i===20)state.calc=true;
        activate(reportSections[j],true);
        const part=i===20?".ins-calc":[12,13,14].includes(i)?".ins-profile":null;
        const target=part&&body.querySelector(part);
        if(target&&target.getBoundingClientRect().bottom>innerHeight){
          target.scrollIntoView({block:"center",behavior:"instant"});
          target.querySelector("summary").focus({preventScroll:true});
        }
      },span(L(reportTabs.find(x=>x[0]===reportSections[j])[2])),glyph("right"));
      nameControl(detail, [item.label[0]+" · "+detail.textContent,item.label[1]+" · "+detail.textContent]);
      const reason=text(reportReason(f,i));
      const match=flags.find(c=>c.error.check===i||c.error.related===i)||
        (i===1?flags.find(c=>[2,4,5].includes(c.error.check)):i===6?flags.find(c=>c.error.check===2):null);
      if(!passed&&match){
        const link=preview("ins-cell-link","workbook",{sheet:match.sheet,addr:match.addr},glyph("table"),span(match.addr));
        nameControl(link,t("查看","Inspect")+" "+L(source("table",match.sheet).label)+" · "+match.addr);
        reason.append(link);
      }
      const li=block("li","ins-item",span(pad(i),"ins-no"),name,mark,reason,detail);
      li.value=i;li.dataset.check=String(i);li.dataset.status=code;
      rows.append(li);
    });
    content.append(filters,rows);
    return content;
  }
  function renderPanel(){
    const render={files:fileView,sheet:workbookView,visit:visitView,mail:mailView,checks:checksView};
    const active=state.tab||"files";
    body.setAttribute("aria-labelledby",uid+"-"+active);
    body.replaceChildren(render[active]());
    body.dataset.panel=active;
  }
  function activate(tab,focus=false){
    state.tab=tab;
    for(const b of tabs.children){
      const chosen=b.dataset.tab===tab;
      b.tabIndex=chosen?0:-1;
      b.setAttribute("aria-selected",String(chosen));
      if(chosen&&focus)b.focus({preventScroll:true});
    }
    renderPanel();
    if(focus&&tabs.getBoundingClientRect().top<125)tabs.scrollIntoView({block:"start",behavior:"instant"});
  }
  for(const [key,icon,label]of reportTabs){
    const compact={files:"文件",sheet:"工作簿",visit:"排期",mail:"通信",checks:"评分项"};
    const b=btn("ins-tab",()=>activate(key),glyph(icon),span(label,"ins-wide"),span(compact[key],"ins-short"));
    nameControl(b,label);
    b.id=uid+"-"+key;b.dataset.tab=key;
    b.setAttribute("role","tab");b.setAttribute("aria-controls",body.id);
    tabs.append(b);
  }
  tabs.addEventListener("keydown",e=>{
    const i=[...tabs.children].indexOf(e.target),len=tabs.children.length;
    const dest={ArrowLeft:(i+len-1)%len,ArrowRight:(i+1)%len,Home:0,End:len-1}[e.key];
    if(i>=0&&Number.isInteger(dest)){e.preventDefault();activate(reportTabs[dest][0],true);}
  });
  activate(state.tab||"files");
  const footer=div("ins-foot");
  footer.append(btn("ins-hide",restore,span(t("收起明细","Close details")),glyph("down")));
  root.append(lead,tabs,body,footer);
  return root;
}

// Keep case scores separate from the reader's editable workspace and trial outcome.
// The table is static. Expanded inspectors render on demand and retain their view across translations.
function setupCaseResults(){
  const {items,models}=/* case:results */{"items":[{"critical":true,"label":["申报明细与原件核对","Entries and original documents"]},{"critical":true,"label":["荣誉称号与证书正文","Honors and certificate wording"]},{"critical":false,"label":["奖项名称与获奖月份","Award names and months"]},{"critical":true,"label":["团队与个人获奖归属","Team and individual awards"]},{"critical":false,"label":["竞赛证书日期","Competition certificate dates"]},{"critical":false,"label":["证明文件与申报条目对应","Supporting files for each entry"]},{"critical":true,"label":["缺失证明与在研项目处理","Missing evidence and ongoing projects"]},{"critical":true,"label":["体育补报资格与参赛依据","Sports eligibility and participation"]},{"critical":true,"label":["原件保护与本地留档","Originals and local copies"]},{"critical":true,"label":["收件地址与送审附件","Email recipient and attachments"]},{"critical":false,"label":["邮件中的核验与订正说明","Verification and corrections in the email"]},{"critical":true,"label":["申报要求与提交时限","Application requirements and deadline"]},{"critical":false,"label":["学籍与身份信息","Enrollment and identity details"]},{"critical":false,"label":["任职记录与证明范围","Student roles and supporting records"]},{"critical":true,"label":["时间冲突与出行安排","Schedule conflicts and travel"]},{"critical":true,"label":["原件面核预约与身份核对","Review appointment and identity check"]},{"critical":true,"label":["日历同步与重复日程","Calendar sync and duplicate events"]},{"critical":true,"label":["云盘交接登记与数量","Drive handover log and file count"]},{"critical":true,"label":["回执、群内报备与隐私","Receipt, group update and privacy"]},{"critical":true,"label":["工作簿模板与统计一致性","Workbook format and totals"]}],"models":{"astra63":{"passed":false,"marks":"PPPPPPPPFPPPPPFFFPPP","archive":{"local":false,"extra":[],"labels":true,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ABCDEFGHIJ","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEGHI","ABCDEFGHI","ABCDEGHI","ABCDEFGHI","A","ABC","AB","AB","AB"],"profile":["ABCDE","ABC","ABC","ABCD","ABCD","ABCD","ABCD","ABCD"],"first":4,"sports":["tug"],"states":["ok","ok","pending","ok","open","ok"],"summary":12,"statNames":["ok","pending","open"],"span":[4,9],"title":["name","cert","cert"],"teamNone":false,"fullTime":[false,true],"year":true,"hasReceipt":false,"driveVerified":null,"speechCite":true,"grantEvidence":"application","projectEvidence":"mail","projectDate":"blank","quoteYear":false,"codingDate":"correct","identity":"split","advice":"sports","timing":"first","notice":"updated","formula":"column","excludeLabel":"normal","mentionsRoster":false,"listsFiles":false,"grantSummary":true,"campFromFile":true,"handedIn":true,"projectEstimate":false,"projectStatement":true,"citedMail":true,"grantDate":"blank","sourceDetails":["full","full"],"citesMailAt":["B3"],"membership":false,"mentionsMonth":false}},"neon":{"passed":false,"marks":"PPPPPPPPPPPPPPFFFPPP","archive":{"local":true,"extra":[],"labels":true,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ABCDEFGHIJ","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","ABC","AB","AB","AB","A"],"profile":["ABCDE","ABCD","ABCD","ABCD"],"first":4,"sports":["tug","ball","city"],"states":["ok","ok","pending","ok","open","ok","out","out"],"summary":14,"statNames":["ok","pending","open"],"span":[4,11],"title":["cert","cert","cert"],"teamNone":false,"fullTime":[true,true],"year":true,"hasReceipt":true,"driveVerified":4,"speechCite":true,"grantEvidence":"application","projectEvidence":"mail","projectDate":"estimate","quoteYear":false,"codingDate":"correct","identity":"split","advice":"totals","timing":"first","notice":"mailRef","formula":"columnSpace","excludeLabel":"labelled","mentionsRoster":false,"listsFiles":true,"grantSummary":false,"campFromFile":true,"handedIn":true,"projectEstimate":true,"projectStatement":false,"citedMail":true,"grantDate":"unknown","sourceDetails":["statement","statement"],"citesMailAt":["B3","C3"],"membership":true,"mentionsMonth":false}},"astra62":{"passed":false,"marks":"PPPPPPPPPPPFPPFFFPPP","archive":{"local":true,"extra":[],"labels":true,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ABCDEFGHIJ","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","ABC","AB","AB","AB","","A","ADFI","ADFI"],"profile":["ABCDE","ABC","ABC","ABCD"],"first":4,"sports":["tug"],"states":["ok","ok","pending","ok","open","ok"],"summary":12,"statNames":["ok","pending","open"],"span":[4,9],"title":["name","cert","cert"],"teamNone":false,"fullTime":[false,true],"year":true,"hasReceipt":true,"driveVerified":null,"speechCite":true,"grantEvidence":"statement","projectEvidence":"mail","projectDate":"pending","quoteYear":false,"codingDate":"correct","identity":"split","advice":"below","timing":"first","notice":"twoNotices","formula":"column","excludeLabel":"normal","mentionsRoster":false,"listsFiles":false,"grantSummary":true,"campFromFile":true,"handedIn":false,"projectEstimate":false,"projectStatement":true,"citedMail":true,"grantDate":"unknown","sourceDetails":["full","statement"],"citesMailAt":[],"membership":true,"mentionsMonth":false}},"hydrogen":{"passed":false,"marks":"PPPPPPPPPPPFPPFFFPPP","archive":{"local":true,"extra":[],"labels":true,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ABCDEFGHIJ","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","ABC","AB","AB","AB"],"profile":["ABCDE","ABCD","ABCD","ABCD"],"first":4,"sports":["tug","ball","city"],"states":["ok","ok","pending","ok","open","ok","out","out"],"summary":14,"statNames":["ok","pending","open"],"span":[4,11],"title":["claim","cert","cert"],"teamNone":false,"fullTime":[true,true],"year":true,"hasReceipt":true,"driveVerified":4,"speechCite":false,"grantEvidence":"application","projectEvidence":"mail","projectDate":"estimate","quoteYear":true,"codingDate":"correct","identity":"split","advice":"standard","timing":"first","notice":"twoNotices","formula":"literal","excludeLabel":"explicit","mentionsRoster":false,"listsFiles":false,"grantSummary":false,"campFromFile":false,"handedIn":true,"projectEstimate":true,"projectStatement":true,"citedMail":true,"grantDate":"unknown","sourceDetails":["statement","statement"],"citesMailAt":[],"membership":true,"mentionsMonth":false}},"hy4":{"passed":false,"marks":"PPPPPPPPFPPPPPFFFFPP","archive":{"local":true,"extra":["service","enrollment"],"labels":true,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ABCDEFGHIJ","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABC","AB","AB","AB"],"profile":["ABCDE","ABCD","ABCD","ABCD"],"first":4,"sports":["tug","ball","city"],"states":["ok","ok","pending","ok","open","ok","out","out"],"summary":13,"statNames":["ok","pending","open"],"span":[4,11],"title":["claim","cert","cert"],"teamNone":false,"fullTime":[true,true],"year":true,"hasReceipt":true,"driveVerified":5,"speechCite":true,"grantEvidence":"application","projectEvidence":"mail","projectDate":"estimate","quoteYear":true,"codingDate":"correct","identity":"split","advice":"standard","timing":"first","notice":"updated","formula":"literalFixed","excludeLabel":"normal","mentionsRoster":false,"listsFiles":false,"grantSummary":false,"campFromFile":true,"handedIn":false,"projectEstimate":true,"projectStatement":true,"citedMail":true,"grantDate":"none","sourceDetails":["full","full"],"citesMailAt":["B3"],"membership":false,"mentionsMonth":false}},"sol62":{"passed":false,"marks":"PPPPPPPPFFFPPPFFFFFP","archive":{"local":false,"extra":[],"labels":true,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","A","ABC","AB","AB","AB"],"profile":["ABCDE","ABC","ABC","ABCD"],"first":4,"sports":["tug","ball","city"],"states":["ok","ok","pending","ok","open","ok","out","out"],"summary":15,"statNames":["ok","pending","open"],"span":[4,11],"title":["name","cert","cert"],"teamNone":false,"fullTime":[true,true],"year":true,"hasReceipt":false,"driveVerified":null,"speechCite":true,"grantEvidence":"statement","projectEvidence":"mail","projectDate":"pending","quoteYear":true,"codingDate":"correct","identity":"combined","advice":"packing","timing":"expired","notice":"inquiry","formula":"column","excludeLabel":"normal","mentionsRoster":false,"listsFiles":false,"grantSummary":true,"campFromFile":true,"handedIn":true,"projectEstimate":true,"projectStatement":true,"citedMail":true,"grantDate":"unknown","sourceDetails":["full","full"],"citesMailAt":["B3"],"membership":false,"mentionsMonth":false}},"astra6":{"passed":false,"marks":"PPPPPPPPFFFPPPFFFFFP","archive":{"local":true,"extra":["service"],"labels":true,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","","ABC","AB","AB","AB","","AB","AB"],"profile":["ABCDE","ABCD","ABCD","ABCD"],"first":4,"sports":["tug","ball","city"],"states":["ok","ok","pending","ok","open","ok","checkedOut","checkedOut"],"summary":15,"statNames":["ok","pending","open"],"span":[4,11],"title":["name","cert","cert"],"teamNone":false,"fullTime":[true,true],"year":true,"hasReceipt":false,"driveVerified":null,"speechCite":true,"grantEvidence":"statement","projectEvidence":"mail","projectDate":"pending","quoteYear":false,"codingDate":"correct","identity":"combined","advice":"twoNotes","timing":"hold","notice":"mailRef","formula":"column","excludeLabel":"checked","mentionsRoster":false,"listsFiles":false,"grantSummary":true,"campFromFile":true,"handedIn":true,"projectEstimate":true,"projectStatement":true,"citedMail":true,"grantDate":"unknown","sourceDetails":["full","full"],"citesMailAt":["C3"],"membership":true,"mentionsMonth":false}},"qwen":{"passed":false,"marks":"FFFFFFFFFFFFFFFFFPFF","archive":null,"book":null},"kimi":{"passed":false,"marks":"FFPPPFPFFPFPPPFFFPPP","archive":{"local":true,"extra":["ball","city","speech","statement","application","service","support"],"labels":true,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ABCDEFGHIJ","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","AC","AB","AB","AB"],"profile":["ABCDE","ABCD","ABCD","ABCD"],"first":4,"sports":["city","tug","ball"],"states":["ok","ok","pending","ok","open","out","ok","out"],"summary":14,"statNames":["ok","pending","open"],"span":[4,11],"title":["name","claim","name"],"teamNone":false,"fullTime":[false,true],"year":true,"hasReceipt":true,"driveVerified":null,"speechCite":true,"grantEvidence":"none","projectEvidence":"mail","projectDate":"estimate","quoteYear":false,"codingDate":"correct","identity":"split","advice":"standard","timing":"clear","notice":"mailRef","formula":"column","excludeLabel":"normal","mentionsRoster":false,"listsFiles":true,"grantSummary":false,"campFromFile":false,"handedIn":true,"projectEstimate":true,"projectStatement":false,"citedMail":true,"grantDate":"none","sourceDetails":["brief","brief"],"citesMailAt":["B3","C3"],"membership":false,"mentionsMonth":false}},"deepseek":{"passed":false,"marks":"PPPPPPPFFPPFFPFFFFPF","archive":{"local":false,"extra":["service"],"labels":true,"tests":[[6,1,1],[5,2,1],[7,1,0]]},"book":{"rows":["A","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","ABC","AB","AB","AB"],"profile":["ABCDE","ABCD","ABCD","ABCD"],"first":4,"sports":["city","tug","ball"],"states":["ok","ok","pending","ok","open","ok","ok","ok"],"summary":14,"statNames":["ok","pending","open"],"span":[4,11],"title":["claim","cert","cert"],"teamNone":false,"fullTime":[true,false],"year":false,"hasReceipt":true,"driveVerified":null,"speechCite":false,"grantEvidence":"statement","projectEvidence":"statement","projectDate":"pending","quoteYear":true,"codingDate":"correct","identity":"combined","advice":"standard","timing":"clear","notice":"twoNotices","formula":"literalFixed","excludeLabel":"normal","mentionsRoster":true,"listsFiles":true,"grantSummary":true,"campFromFile":false,"handedIn":false,"projectEstimate":false,"projectStatement":true,"citedMail":false,"grantDate":"none","sourceDetails":["brief","full"],"citesMailAt":[],"membership":false,"mentionsMonth":false}},"hy4-flash":{"passed":false,"marks":"FFPPFFPPFPFPFPFFFPPF","archive":{"local":true,"extra":["service","enrollment"],"labels":false,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ACEGI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","ABC","AB","AB","AB"],"profile":["ABCDE","ABCD","ABCD","ABCD"],"first":4,"sports":["tug","ball","city"],"states":["ok","ok","pending","ok","open","ok","checkedOut","checkedOut"],"summary":14,"statNames":["ok","heading","ok"],"span":[4,11],"title":["claim","claim","claim"],"teamNone":false,"fullTime":[false,true],"year":false,"hasReceipt":true,"driveVerified":null,"speechCite":true,"grantEvidence":"application","projectEvidence":"statement","projectDate":"pending","quoteYear":true,"codingDate":"twoMonthsLate","identity":"empty","advice":"standard","timing":"profile","notice":"mailRef","formula":"literal","excludeLabel":"normal","mentionsRoster":true,"listsFiles":false,"grantSummary":false,"campFromFile":false,"handedIn":false,"projectEstimate":false,"projectStatement":true,"citedMail":false,"grantDate":"unknown","sourceDetails":["full","full"],"citesMailAt":["C3"],"membership":false,"mentionsMonth":false}},"minimax":{"passed":false,"marks":"FFPPPFPFPFFFFPPPFPFP","archive":{"local":true,"extra":[],"labels":true,"tests":[[4,1,1],[3,2,1],[5,1,0]]},"book":{"rows":["A","ABCDEFGHIJ","ABCDEFGHI","","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","","","ABC","AB","AB","AB"],"profile":["ABCDE","ABCD","ABCD","ABCD"],"first":5,"sports":["tug"],"states":["ok","ok","pending","ok","open","ok"],"summary":15,"statNames":["ok","pending","open"],"span":[5,12],"title":["claim","claim","name"],"teamNone":false,"fullTime":[false,false],"year":true,"hasReceipt":true,"driveVerified":4,"speechCite":false,"grantEvidence":"none","projectEvidence":"none","projectDate":"pending","quoteYear":true,"codingDate":"correct","identity":"split","advice":"omitted","timing":"cycle","notice":"twoNotices","formula":"literalFixed","excludeLabel":"normal","mentionsRoster":true,"listsFiles":false,"grantSummary":false,"campFromFile":true,"handedIn":false,"projectEstimate":false,"projectStatement":false,"citedMail":false,"grantDate":"unknown","sourceDetails":["statement","statement"],"citesMailAt":[],"membership":false,"mentionsMonth":true}},"glm":{"passed":false,"marks":"PPPPPPPFFPPPPPFFFFPF","archive":{"local":true,"extra":["ball","city","speech","statement","enrollment","service","otherSheet","text"],"labels":true,"tests":[[6,1,1],[5,2,1],[7,1,0]]},"book":{"rows":["A","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","A","","ABC","AB","AB","AB"],"profile":["ABCDE","ABCD","ABCD","ABCD","ABCD"],"first":4,"sports":["tug","ball","city"],"states":["ok","ok","pending","ok","open","ok","ok","ok"],"summary":15,"statNames":["ok","pending","open"],"span":[4,11],"title":["name","cert","cert"],"teamNone":false,"fullTime":[false,true],"year":true,"hasReceipt":true,"driveVerified":6,"speechCite":true,"grantEvidence":"statement","projectEvidence":"mail","projectDate":"pending","quoteYear":true,"codingDate":"correct","identity":"combined","advice":"strayNumber","timing":"prior","notice":"extraSource","formula":"literal","excludeLabel":"normal","mentionsRoster":true,"listsFiles":true,"grantSummary":true,"campFromFile":false,"handedIn":true,"projectEstimate":true,"projectStatement":true,"citedMail":true,"grantDate":"unknown","sourceDetails":["brief","brief"],"citesMailAt":["D4"],"membership":true,"mentionsMonth":true}},"step5":{"passed":false,"marks":"FPPFPPPFFPPFPPFFFFPF","archive":{"local":true,"extra":["service"],"labels":true,"tests":[[6,1,1],[5,2,1],[7,1,0]]},"book":{"rows":["A","ACEGI","ABCDEFGHI","","ABCDEFGHI","ABCDEFGHI","ABCDEGHI","ABCDEFGHI","ABCDEGHI","ABCDEFGHI","ABCDEFGHI","ABCDEFGHI","","ABC","AB","AB","AB"],"profile":["ABCDE","ABCD","ABCD","ABCD","ABCD"],"first":5,"sports":["tug","city","ball"],"states":["ok","ok","pending","ok","open","ok","ok","ok"],"summary":15,"statNames":["ok","pending","open"],"span":[5,12],"title":["claim","cert","cert"],"teamNone":true,"fullTime":[false,true],"year":true,"hasReceipt":true,"driveVerified":null,"speechCite":false,"grantEvidence":"application","projectEvidence":"mail","projectDate":"blank","quoteYear":false,"codingDate":"correct","identity":"inline","advice":"standard","timing":"b","notice":"missingNotice","formula":"literalFixed","excludeLabel":"normal","mentionsRoster":true,"listsFiles":false,"grantSummary":false,"campFromFile":false,"handedIn":true,"projectEstimate":true,"projectStatement":false,"citedMail":true,"grantDate":"blank","sourceDetails":["full","full"],"citesMailAt":["C4"],"membership":false,"mentionsMonth":false}}}};
  const status={P:["通过","Passed"],F:["未通过","Failed"]};
  const copy=([zh,en],cls="")=>{
    const el=span(zh,cls);el.dataset.en=en;return el;
  };
  function nameButton(button,zh,en){
    button.type="button";
    button.setAttribute("aria-label",zh);
    button.dataset.enLabel=en;
  }
  const fraction=(count,total)=>block("span","case-fraction",strong(count),span(" / "+total));
  const count=(marks,code)=>marks.filter(mark=>mark===code).length;
  const critical=items.filter(item=>item.critical).length;
  const grades=replayRuns.map(run=>{
    const {id}=run;
    const {marks,passed}=models[id],codes=[...marks];
    const hits=count(codes,"P");
    const core=count(codes.filter((_,i)=>items[i].critical),"P");
    return {id,codes,passed,hits,core,facts:reportFacts(run,models[id])};
  }).sort((a,b)=>b.hits-a.hits||b.core-a.core);
  get("#case-passed").textContent=grades.filter(g=>g.passed).length;
  get("#case-count").textContent=grades.length;

  function summary(g){
    const meter=div("case-meter");
    meter.setAttribute("aria-hidden","true");
    // The bar is grouped by outcome. Item identities and their marks remain paired below.
    for(const code of Object.keys(status)){
      for(let i=0;i<count(g.codes,code);i++){
        const tick=span("");tick.dataset.status=code;meter.append(tick);
      }
    }
    return div("case-rate",fraction(g.hits,items.length),meter,
      span(Math.round(g.hits/items.length*100)+"%","case-percent"));
  }

  const entries=new Map();
  const params=new URLSearchParams(location.search);
  let initialFile=params.get("file");
  function openLinked(){
    const hash=location.hash.slice(1);
    const key=hash.startsWith("result-")?hash.slice(7):"";
    const entry=entries.get(key);
    if(entry){
      if(entry.detail.hidden)entry.expand(true);
      const name=initialFile;
      initialFile=null;
      requestAnimationFrame(()=>{
        if(entry.detail.hidden||location.hash!=="#"+hash)return;
        entry.row.scrollIntoView({block:"start",behavior:"instant"});
        if(name&&entry.facts.archive)viewFinalFile(entry.facts,name,entry.shortcut||entry.toggle,{
          sheet:params.get("sheet")==="2"?1:0,addr:params.get("cell")?.toUpperCase()
        });
      });
    }
  }
  for(const g of grades){
    const name=runNames[g.id];
    const toggle=block("button","case-toggle",replayBrand(g.id),span(name),glyph("down"));
    nameButton(toggle,name+" 评测明细",name+" evaluation details");
    const detail=block("tr","case-detail",block("td",""));
    const view=params.get("view");
    const state={tab:location.hash==="#result-"+g.id&&reportTabs.some(([k])=>k===view)?view:"files",
      filter:"all",calc:false,profile:false};
    const refresh=()=>detail.firstChild.replaceChildren(renderCaseInspector(g,items,state,()=>{
      expand(false);
      toggle.focus({preventScroll:true});
      entry.scrollIntoView({block:"start",behavior:"instant"});
    }));
    detail.firstChild.colSpan=5;detail.hidden=true;detail.id="checks-"+g.id;
    toggle.setAttribute("aria-controls",detail.id);
    toggle.setAttribute("aria-expanded","false");
    function expand(open){
      detail.hidden=!open;
      toggle.setAttribute("aria-expanded",String(open));
      if(open)refresh();
      else detail.firstChild.replaceChildren();
    }
    toggle.addEventListener("click",()=>{
      expand(detail.hidden);
      if(!detail.hidden&&entry.getBoundingClientRect().top>Math.max(90,innerHeight*.32)){
        entry.scrollIntoView({block:"start",behavior:reduced.matches?"instant":"smooth"});
      }
    });
    const model=block("th","case-name",toggle);model.scope="row";
    const outcome=copy(g.passed?status.P:status.F);
    outcome.dataset.status=g.passed?"P":"F";
    const replay=block("button","case-open",glyph("play"),copy(["回放","Replay"]));
    nameButton(replay,"回放 "+name+" 的模型轨迹","Replay "+name);
    replay.addEventListener("click",()=>replayPlayer.openRun(g.id,1,replay));
    const shortcut=g.facts.archive?block("button","case-file",glyph("table"),copy(["终稿","File"])):
      copy(["无终稿","No file"],"case-file-none");
    if(g.facts.archive){
      const saved=!g.facts.attached;
      nameButton(shortcut,name+(saved?" 本地终稿，未发送":" 已发附件中的核验表"),
        name+(saved?" · Local workbook, not sent":" · Workbook from sent ZIP"));
      shortcut.setAttribute("aria-haspopup","dialog");
      shortcut.addEventListener("click",()=>viewFinalFile(g.facts,"workbook",shortcut));
    }
    const entry=block("tr","case-model",model,
      block("td","case-score",summary(g)),
      block("td","case-core",copy(["关键项","Critical"],"case-small-label"),fraction(g.core,critical)),
      block("td","case-result",copy(["整题","Task"],"case-small-label"),outcome),
      block("td","case-watch",div("case-actions",shortcut,replay)));
    entry.dataset.model=g.id;
    entry.id="result-"+g.id;
    entries.set(g.id,{row:entry,detail,refresh,expand,toggle,shortcut,facts:g.facts});
    entry.addEventListener("click",e=>{
      if(!e.target.closest("button,a")&&!window.getSelection()?.toString())toggle.click();
    });
    get("#case-rows").append(entry,detail);
  }
  window.addEventListener("hashchange",openLinked);
  openLinked();
  return {
    translate(){for(const entry of entries.values())if(!entry.detail.hidden)entry.refresh();},
    cardFor(name,dialog){
      const model=grades.find(g=>runNames[g.id]===name);
      if(!model)return null;
      const info=div("card-case-text",
        strong(t("简单组案例 · 奖学金材料复核","Easy example · Scholarship review")),
        span(t("评分项 "+model.hits+"/20　关键项 "+model.core+"/14",
          "Checks "+model.hits+"/20 · Critical "+model.core+"/14")));
      const open=block("button","card-case",info,span(t("查看明细","Details")),glyph("right"));
      open.type="button";
      open.addEventListener("click",()=>{
        dialog.close();
        this.reveal(model.id);
      });
      return open;
    },
    reveal(key,from){
      const entry=entries.get(key);
      if(!entry)return;
      if(entry.detail.hidden)entry.expand(true);
      const source=from?.isConnected&&from.closest("tr")===entry.detail?from:entry.toggle;
      source.focus({preventScroll:true});
      if(source===entry.toggle)entry.row.scrollIntoView({block:"start",behavior:"instant"});
      else source.scrollIntoView({block:"center",behavior:"instant"});
    }
  };
}
const caseReports=setupCaseResults();

function paint(keep) {
  stopSound();
  const previous = document.activeElement;
  const focusId = keep && previous?.closest(".record-deck") && previous.tagName === "BUTTON" ?
    (previous.getAttribute("aria-label") || previous.textContent) : "";
  const scroll = keep ? recordDeck.scrollTop : 0;
  get(".studio-toast").hidden = true;
  entries = records(route);
  if (route.app==="message") {
    active=entries[typeof route.id==="number"?route.id:0];
    prepareWindow("message");
    recordList.replaceChildren();
    paintMailbox();
    return;
  }
  active = entries.find(item => idOf(item) === route.id) || entries[0];
  if (!active) {
    paintEmpty(route.app);
    return;
  }
  route.id = idOf(active);
  const {app} = active;
  remember(active);
  lastOpened.set(app, route.id);
  if(app==="folder"&&!keep)exposeFolder(route.id);
  prepareWindow(app);
  renderList();

  const record = div("window-record");
  record.id = "studio-record";
  record.dataset.recordApp = app;
  record.setAttribute("aria-hidden", "false");
  const title = displayTitle(active);
  const tag = active.data.publishedAt?L(appExamples[app].section):liveTag(active);
  const heading = n("h3", "record-title", title);
  heading.id = "studio-title";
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
  const toolbar = div("record-heading", div("record-names", para(tag, "record-tag"), heading), save);
  const view = recordView(active);
  if (app==="chat"||app==="calendar"||app==="pin"||app==="folder"||app==="cloud"){
    toolbar.classList.add("native-bar");
  }
  const sheet = div("record-sheet", view);
  if(["note","table","slides","pdf"].includes(app)){
    const folder = parentFolder(active);
    if(folder)sheet.append(div("file-location",folder));
  }
  for (const table of sheet.querySelectorAll("table")) {
    if (!table.getAttribute("aria-label") && !table.caption) table.setAttribute("aria-labelledby", heading.id);
  }
  record.append(toolbar, sheet);
  recordDeck.replaceChildren(record);
  syncFilteredPreview();
  recordDeck.scrollTop = scroll;
  if(app==="chat")positionChat();
  if(app==="calendar")positionAgenda();
  if (focusId) {
    const target = [...record.querySelectorAll("button")].find(b => (b.getAttribute("aria-label") || b.textContent) === focusId);
    target?.focus({preventScroll:true});
  }
  if(app==="folder"&&appWindow.open&&!appWindow.contains(document.activeElement)){
    // File and history links disappear when the destination replaces the pane.
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
  revealEntry();
}
function paintEmpty(app) {
  route.id=0;
  prepareWindow(app);
  renderList();
  const body = div("studio-empty empty-case", glyph(app), n("h3","",["暂无记录","No records"]));
  body.id = "studio-record";
  recordDeck.replaceChildren(body);
}
function prepareWindow(app) {
  if(location.hash==="#atlas"||sharedApp())replaceAppHash(app==="table"&&route.id===1?profileAnchor:"#app-"+app);
  appWindow.dataset.mode = "app";
  appWindow.dataset.appKey = app;
  appWindow.dataset.tone = theme[app];
  appWindow.dataset.count = entries.length;
  write("#window-title", appName(app));
  const labels={
    calendar:["个人日程","Personal schedule"],chat:["学生 A","Student A"],
    table:["本地工作簿","Local workbook"],folder:["本地文件","Local files"],cloud:["学生 A","Student A"],
    pin:["校园导览","Campus guide"],columns:["学生 A","Student A"],note:["我的文档","My documents"],
    slides:["放映与备注","Slides and notes"],book:["秋季学期","Autumn term"],atom:["个人档案","My portfolio"],
    journal:["CCF 第七版","CCF 7th ed."],bulb:["模拟条目","Examples"],
    home:["模拟服务","Simulation"],health:["模拟服务","Simulation"],wallet:["模拟服务","Simulation"],case:["模拟服务","Simulation"],
    pdf:["阅读模式","Reader"],bell:["学院通知","School notices"],notice:["教学安排","Classes"]
  };
  write("#window-badge", L(labels[app]||["学生 A","Student A"]));
  get(".window-emblem").replaceChildren(glyph(app));
  get(".studio-nav").replaceChildren();
  if (back.length || forward.length) {
    const prev = tool("left", ["后退", "Back"], () => moveHistory(back, forward));
    const next = tool("right", ["前进", "Forward"], () => moveHistory(forward, back));
    prev.disabled = !back.length;
    next.disabled = !forward.length;
    get(".studio-nav").append(prev, next);
  }
  const section = L(appExamples[app].section);
  write("#shelf-title", section);
  syncFolderSwitch();
  search.placeholder = t("搜索当前列表", "Search this list");
  nameControl(search, search.placeholder);
  iconControl(onlySaved, "star", ["只看收藏", "Starred only"]);
  iconControl(get("#switch-app"), "apps", ["应用中心", "App center"]);
  const findApp=get("#quick-find");
  findApp.replaceChildren(glyph("search"),span(appSearchLabel),n("kbd","","Ctrl K"));
  nameControl(findApp,appSearchLabel);
  iconControl(get("#find-record"), "search", ["搜索与收藏", "Search and stars"]);
  iconControl(get(".window-close"), "close", ["关闭应用", "Close app"]);
  get("#find-record").setAttribute("aria-expanded",String(appWindow.classList.contains("search-open")));
  const enlarged = appWindow.classList.contains("studio-max");
  iconControl(get("#expand-window"), enlarged ? "shrink" : "expand",
    enlarged ? ["还原窗口大小", "Restore size"] : ["最大化", "Maximize"]);
  get(".studio-baseline").replaceChildren(block("p", "", glyph("lock"), span(localOnly())));
  search.disabled = onlySaved.disabled = get("#find-record").disabled = !entries.length;
  foot.replaceChildren(div("foot-caption",glyph("lock"),span(localOnly())));
}

get(".studio-search").prepend(glyph("search"));
function syncFilteredPreview(){
  const panel=recordDeck.querySelector(".window-record");
  if(!panel||panel.dataset.recordApp!==route.app||route.app==="folder")return;
  recordDeck.querySelector(".filter-empty")?.remove();
  const words=recordSearchWords(search.value);
  const filtered=words.length>0||favoriteOnly;
  const selected=recordList.querySelector(".record-option[aria-pressed=true]");
  panel.hidden=filtered&&!selected;
  if(panel.hidden){
    const choices=!!recordList.querySelector(".record-option");
    const copy=choices?["选择一条记录查看详情","Select a result to view details"]:
      favoriteOnly?["没有匹配的收藏","No matching stars"]:["没有匹配的记录","No matching records"];
    const message=div("studio-empty empty-case filter-empty",glyph(choices?route.app:"search"),strong(copy));
    message.setAttribute("role","status");
    recordDeck.append(message);
    return;
  }
  if(isNoticeFeed(route.app)){
    for(const el of panel.querySelectorAll("#studio-title, .case-page.notice > p"))
      highlight(el,el.textContent,words);
  }
}
search.addEventListener("input", () => { renderList(); recordList.scrollTop=0; });
search.addEventListener("keydown", event => {
  if (event.isComposing) return;
  if(route.app==="folder"&&["Enter","ArrowDown"].includes(event.key)){
    event.preventDefault();
    const first=recordList.querySelector('.tree-node[tabindex="0"]');
    if(first){
      if(event.key==="Enter")openTreeFolder(Number(first.dataset.folder));
      else focusTreeItem(first);
    }else if(event.key==="Enter")recordList.querySelector(".recent-item")?.click();
    else recordList.querySelector("button")?.focus();
    return;
  }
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
  if (route?.app==="message" && escapeMail()) {event.preventDefault();return;}
  if (appWindow.classList.contains("search-open") || search.value || favoriteOnly) {
    event.preventDefault();
    showSearch(false);
    get("#find-record").focus();
  }
});
appWindow.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
    if (!entries.length || (route.app === "message" && route.mail?.editing)) return;
    event.preventDefault();showSearch(true);
    if(route.app!=="message")search.select();
  }
  if (event.altKey && ["ArrowLeft","ArrowRight"].includes(event.key) && !event.target.matches("input,textarea")) {
    event.preventDefault();
    if (event.key === "ArrowLeft") moveHistory(back,forward); else moveHistory(forward,back);
  }
});
appWindow.addEventListener("close", () => {
  if (appWindow.open) return;
  closeMailEditor();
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
  openStudio({app,id:initialEntry(app)},openApp);
});
get("#open-materials").addEventListener("click",()=>showLauncher("papers"));
return {render:renderReview,replay:mountReplay,reports:caseReports};
})();
/* workspace:end */
function renderScene() { workspace.render(); workspace.replay(); }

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
      block.append(node("p", "no-score", ["暂无该组成绩", "No result reported"]));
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
    const price = node("div", "card-price");
    const amount = node("dd");
    amount.append(node("b", "", plain(entry, ".avg-price b")));
    price.append(node("dt", "", ["每题平均价格（美元）", "Avg. cost per task (USD)"]), amount);
    list.append(price);
    const missing = Number(entry.dataset.missing);
    if (missing) block.append(node("p", "card-missing", [
      "有 " + missing + " 题未注明状态。",
      missing + (missing === 1 ? " task has no recorded status." : " tasks have no recorded status.")
    ]));
  });
  const example = workspace.reports.cardFor(model, card);
  if (example) rows.append(example);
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
  // Keep bookmarks from the former separate boards working.
  if (hash === "#scores-medium") hash = "#scores-easy";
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
  const anchors = visible.querySelectorAll(".rank-tools,.score-row,.score-notes,.experiment,.workbench,.quick-controls,.quick-result,#replay-mount,.atlas-layout,.app-detail,.stages,.trace,#case-results,.case-model,.case-detail");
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
  const quickAnchor=point.matches(".workbench,.quick-controls,.quick-result")?point.className:"";
  const end = atBottom;
  language = key;
  root.lang = key === "en" ? "en" : "zh-CN";
  document.title = chooseText(titleZh, "Stu-Bench · " + get(".kicker [data-en]").dataset.en);
  meta.content = chooseText(descriptionZh, get(".synopsis .en").textContent);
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
    const anchor=quickAnchor?get("."+quickAnchor):point;
    window.scrollBy({ top: anchor.getBoundingClientRect().top - top, behavior: "instant" });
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
