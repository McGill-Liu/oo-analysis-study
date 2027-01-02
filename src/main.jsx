import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Timer,
  Zap,
  Star,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Grid2X2,
} from "lucide-react";
import { Q, types, flows, remarks } from "./data";
import "./style.css";
const letters = "ABCD";
const read = () => {
  try {
    const db = JSON.parse(localStorage.ooFinal || "{}");
    // Older manual marks were saved without an attempt history.
    db.stats ??= {};
    for (const item of Q) {
      const mark = db[item.i];
      if (!db.stats[item.i] && (mark === 1 || mark === -1)) {
        db.stats[item.i] = nextStats(emptyStats, mark === 1);
      }
    }
    return db;
  } catch {
    return {};
  }
};
function Flow({ i }) {
  let y = 102;
  const rows = flows[i].map((s) => {
    const [name, ...ops] = s.split("/"),
      h = ops.length * 49,
      mid = y + h / 2,
      top = y;
    y += h + 33;
    return (
      <g key={name}>
        <path markerEnd="url(#arr)" d={`M30 97V${mid}H194M510 ${mid}H548`} />
        <text x="111" y={mid - 11}>
          [{name}]
        </text>
        {ops.length > 1 &&
          [205, 499].map((x) => (
            <polygon
              key={x}
              points={`${x - 12},${mid} ${x},${mid - 12} ${x + 12},${mid} ${x},${mid + 12}`}
            />
          ))}
        {ops.map((o, k) => {
          let v = top + k * 49 + 24.5;
          return (
            <g key={o}>
              <path
                markerEnd="url(#arr)"
                d={`M${ops.length > 1 ? 217 : 194} ${mid}H230V${v}H261`}
              />
              <rect x="263" y={v - 17} width="200" height="34" rx="12" />
              <text x="363" y={v + 5}>
                {o}
              </text>
              <path d={`M463 ${v}H478V${mid}H${ops.length > 1 ? 487 : 510}`} />
            </g>
          );
        })}
      </g>
    );
  });
  return (
    <>
      <p>
        参考活动图 · 选择一个模块，再按操作名称择一执行。每次处理一项后结束。
      </p>
      <div className="flow">
        <svg viewBox={`0 0 580 ${y + 76}`}>
          <defs>
            <marker
              id="arr"
              markerWidth="6"
              markerHeight="6"
              refX="5"
              refY="3"
              orient="auto"
            >
              <path fill="#286587" d="M0 0L6 3L0 6Z" />
            </marker>
          </defs>
          <circle cx="290" cy="12" r="8" fill="#163c55" />
          <path
            d={`M290 20V30M290 64V85H42M548 ${102 + 24.5 * (flows[i][0].split("/").length - 1)}V${y - 8}M536 ${y + 4}H290V${y + 30}`}
            markerEnd="url(#arr)"
          />
          <rect x="210" y="30" width="160" height="34" rx="12" />
          <text x="290" y="52">
            显示主菜单
          </text>
          <polygon points="18,85 30,73 42,85 30,97" />
          <polygon
            transform={`translate(548 ${y + 4})`}
            points="-12,0 0,-12 12,0 0,12"
          />
          {rows}
          <circle cx="290" cy={y + 44} r="13" />
          <circle cx="290" cy={y + 44} r="8" fill="#163c55" />
        </svg>
      </div>
      {remarks[i]}
    </>
  );
}

const sections = types.map((type) => ({
  type,
  items: Q.filter((q) => q.type === type).map((q, i) => ({
    ...q,
    number: i + 1,
  })),
}));
const allItems = sections.flatMap((section) => section.items);
const shortTypes = ["单选", "填空", "简答", "大题"];
const statusName = (value) =>
  value === 1 ? "记住了" : value === -1 ? "不会" : "未标记";
function NumberGrid({ items, current, db, go }) {
  return (
    <div className="grid">
      {items.map((item) => {
        const value = stats(db, item).streak;
        const saved = db["s" + item.i];
        const label =
          item.type +
          "第" +
          item.number +
          "题，" +
          streakName(value) +
          "，答对" +
          stats(db, item).right +
          "次，答错" +
          stats(db, item).wrong +
          "次" +
          (saved ? "，已收藏" : "");
        return (
          <button
            key={item.i}
            className={value > 0 ? "known" : value < 0 ? "missed" : ""}
            aria-current={item.i === current.i ? "true" : undefined}
            aria-label={label}
            title={label}
            onClick={() => go(item.i)}
          >
            {shortTypes[types.indexOf(item.type)]} {item.number}
            {saved && <Star size={10} fill="currentColor" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

const batchSizes = [5, 3, 1, 1];
const emptyStats = { right: 0, wrong: 0, streak: 0 };
function stats(db, item) {
  const entry = db.stats?.[item.i] || emptyStats;
  // Earlier versions reset the streak to zero on a miss.
  if (entry.streak === 0 && entry.wrong > 0) {
    return { ...entry, streak: entry.right ? -1 : -entry.wrong };
  }
  return entry;
}
function nextStats(prev, correct) {
  return {
    right: prev.right + Number(correct),
    wrong: prev.wrong + Number(!correct),
    streak: correct
      ? Math.max(0, prev.streak) + 1
      : Math.min(0, prev.streak) - 1,
  };
}
function streakName(streak) {
  if (!streak) return "未做过";
  return (streak > 0 ? "连对 " : "连错 ") + Math.abs(streak) + " 次";
}
function groupByStreak(db) {
  const groups = new Map();
  for (const item of allItems) {
    const streak = stats(db, item).streak;
    const level = Math.max(-5, Math.min(3, streak));
    if (!groups.has(level)) groups.set(level, []);
    groups.get(level).push(item);
  }
  for (const level of [-5, 3]) {
    groups
      .get(level)
      ?.sort((a, b) => stats(db, a).streak - stats(db, b).streak);
  }
  return groups;
}
function mastered(db, item) {
  return stats(db, item).streak >= 3;
}
function Stats({ db, item }) {
  const record = stats(db, item);
  return (
    <div className="counts">
      <span>答对 {record.right}</span>
      <span>答错 {record.wrong}</span>
      <span>
        {record.streak >= 3 ? "已牢记 · " : ""}
        {streakName(record.streak)}
      </span>
    </div>
  );
}
function draw(items, size, db) {
  return items
    .map((item) => {
      const { right, wrong } = stats(db, item);
      return { item, count: right + wrong, random: Math.random() };
    })
    .sort((a, b) => a.count - b.count || a.random - b.random)
    .slice(0, size)
    .map((entry) => entry.item);
}
function Countdown({ onMiss }) {
  const [seconds, setSeconds] = useState(20);
  useEffect(() => {
    const deadline = Date.now() + 20000;
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(left);
      if (!left) clearInterval(interval);
    }, 200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={seconds <= 5 ? "countdown urgent" : "countdown"}>
      <Timer size={17} />
      {seconds ? (
        <span role="timer">剩余 {seconds} 秒</span>
      ) : (
        <>
          <span role="status">时间到</span>
          <button onClick={onMiss}>标记为答错</button>
        </>
      )}
    </div>
  );
}
function SpeedCard({ item, db, rate, judgment, active }) {
  const [revealed, reveal] = useState(false);
  return (
    <section className="panel speed">
      <div className="spread">
        <strong>
          {item.type} · 第 {item.number} 题
        </strong>
        {judgment !== undefined && (
          <b className={judgment ? "correct" : "incorrect"}>
            {judgment ? "答对了" : "答错了"}
          </b>
        )}
      </div>
      <Stats db={db} item={item} />
      {active && item.a && !revealed && (
        <Countdown
          onMiss={() => {
            reveal(true);
            rate(item, false);
          }}
        />
      )}
      <h3 className="stem">{item.t}</h3>
      {item.pic && <img className="pic" src={item.pic} alt="题目配图" />}
      {item.o?.map((text, i) => (
        <div
          key={i}
          className={
            "choice " + (revealed && letters[i] === item.a ? "good" : "")
          }
        >
          <b>{letters[i]}</b>
          {text}
        </div>
      ))}
      {revealed ? (
        <>
          <article>
            {item.o ? (
              <strong>
                文档答案　{item.a}　{item.o[letters.indexOf(item.a)]}
              </strong>
            ) : item.a ? (
              <strong>文档答案　{item.a.join(" / ")}</strong>
            ) : (
              <>
                <strong>参考答案</strong>
                {item.i >= 142 ? (
                  <Flow i={item.i - 142} />
                ) : (
                  <p>{item.quick}</p>
                )}
              </>
            )}
          </article>
          {judgment === undefined && (
            <div className="rate">
              <button className="known" onClick={() => rate(item, true)}>
                答对了
              </button>
              <button className="missed" onClick={() => rate(item, false)}>
                答错了
              </button>
            </div>
          )}
        </>
      ) : (
        <button className="primary reveal" onClick={() => reveal(true)}>
          看答案
        </button>
      )}
    </section>
  );
}
function App() {
  const [db, setDb] = useState(read);
  const [index, setIndex] = useState(() => (Q[db.current] ? db.current : 0));
  const [answers, setAnswers] = useState({});
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mode, setMode] = useState("practice");
  const [round, setRound] = useState([]);
  const [ratings, setRatings] = useState({});
  const [roundId, setRoundId] = useState(0);
  const pending = sections.map(({ type, items }) => ({
    type,
    items: items.filter((item) => !mastered(db, item)),
  }));
  const groups = groupByStreak(db);
  const unseen = groups.get(0) || [];
  const done = Q.length - unseen.length;
  const completed = Object.keys(ratings).length;
  const batch = mode === "round";
  const q = Q[index];
  const number = sections
    .find((section) => section.type === q.type)
    .items.find((item) => item.i === index).number;
  const favorites = sections
    .map(({ type, items }) => ({
      type,
      items: items.filter((item) => db["s" + item.i]),
    }))
    .filter((section) => section.items.length);
  const totalSaved = favorites.reduce(
    (sum, section) => sum + section.items.length,
    0,
  );
  const saved = !!db["s" + index];
  function save(patch) {
    const next = { ...db, ...patch };
    setDb(next);
    try {
      localStorage.ooFinal = JSON.stringify(next);
    } catch {
      setFailed(true);
    }
  }
  function changeMode(next) {
    setMode(next);
    setExpanded(false);
    window.scrollTo(0, 0);
  }
  function startRound(i) {
    setRound(draw(pending[i].items, batchSizes[i], db));
    setRoundId((id) => id + 1);
    setRatings({});
    changeMode("round");
  }
  function record(item, correct) {
    const next = nextStats(stats(db, item), correct);
    save({
      stats: { ...db.stats, [item.i]: next },
      [item.i]: correct ? 1 : -1,
    });
  }
  function rate(item, correct) {
    if (ratings[item.i] !== undefined) return;
    record(item, correct);
    setRatings({ ...ratings, [item.i]: correct });
  }
  function go(i) {
    setMode("practice");
    setExpanded(false);
    setIndex(i);
    save({ current: i });
    window.scrollTo(0, 0);
  }
  function gradePractice(correct) {
    if (answers[index]?.pass != null) return;
    record(q, correct);
    update({ show: true, pass: correct });
  }
  function update(patch) {
    setAnswers((prev) => ({ ...prev, [index]: { ...prev[index], ...patch } }));
  }
  return (
    <>
      <header>
        <div className="bar">
          <div className="brand">
            <span>
              <BookOpen size={23} />
            </span>
            面向对象系统分析与设计
          </div>
        </div>
      </header>
      <main>
        <div className="spread heading">
          <h1>{mode === "practice" ? "题库练习" : "速刷"}</h1>
          <button
            className="primary switch"
            onClick={() =>
              changeMode(mode === "practice" ? "choose" : "practice")
            }
          >
            {mode === "practice" ? (
              <>
                <Zap size={16} />
                速刷
              </>
            ) : (
              "返回题库"
            )}
          </button>
          <button
            className="mobileNav"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
          >
            <Grid2X2 size={17} />
            {expanded ? "收起题号" : "全部题号"}
          </button>
        </div>
        {failed && <p>当前浏览器无法保存标记，刷新后可能丢失。</p>}
        <div className="workspace">
          {mode === "choose" ? (
            <section className="panel picker">
              <h2>选择题型</h2>
              <p>
                先在心里作答，点开答案后自评。连续答对 3
                次移入「牢记」，答错一次重新累计连对次数。
              </p>
              {pending.map(({ type, items }, i) => (
                <button
                  key={type}
                  disabled={!items.length}
                  onClick={() => startRound(i)}
                >
                  <b>{type}</b>
                  <small>剩余 {items.length} 题</small>
                  <strong>
                    {items.length
                      ? "本轮 " + Math.min(batchSizes[i], items.length) + " 题"
                      : "全部牢记"}
                  </strong>
                  <ChevronRight size={16} />
                </button>
              ))}
            </section>
          ) : batch ? (
            <div className="round" key={roundId}>
              <div className="spread">
                <b>
                  {round[0].type} · 已评 {completed} / {round.length}
                </b>
                <button onClick={() => changeMode("choose")}>换题型</button>
              </div>
              {round.map((item) => (
                <SpeedCard
                  key={item.i}
                  item={item}
                  db={db}
                  active={
                    item ===
                    round.find((entry) => ratings[entry.i] === undefined)
                  }
                  judgment={ratings[item.i]}
                  rate={rate}
                />
              ))}
              {completed === round.length && (
                <section className="panel finish">
                  <h2>
                    本轮答对 {Object.values(ratings).filter(Boolean).length} /{" "}
                    {round.length} 题
                  </h2>
                  <div className="actions">
                    {pending[types.indexOf(round[0].type)].items.length ? (
                      <button
                        className="primary"
                        onClick={() => startRound(types.indexOf(round[0].type))}
                      >
                        再刷一轮
                      </button>
                    ) : (
                      <b>本题型已全部牢记</b>
                    )}
                    <button onClick={() => changeMode("choose")}>换题型</button>
                  </div>
                </section>
              )}
            </div>
          ) : (
            <section className="panel">
              <div className="spread">
                <strong>
                  {q.type} · 第 {number} 题
                </strong>
                <div className="tools">
                  <small>
                    当前位置 {index + 1} / {Q.length}
                  </small>
                  <button
                    className="favorite"
                    aria-pressed={saved}
                    aria-label={saved ? "取消收藏" : "收藏本题"}
                    onClick={() => save({ ["s" + index]: !saved })}
                  >
                    <Star size={18} fill={saved ? "#f4b82f" : "none"} />
                    {saved ? "已收藏" : "收藏"}
                  </button>
                </div>
              </div>
              <Stats db={db} item={q} />
              <Card
                grade={gradePractice}
                key={index}
                q={q}
                answer={answers[index] || {}}
                update={update}
              />
              <div className="controls">
                <button disabled={index === 0} onClick={() => go(index - 1)}>
                  <ChevronLeft size={16} />
                  上一题
                </button>
                {[1, -1].map((value) => (
                  <button
                    key={value}
                    className={value === 1 ? "known" : "missed"}
                    aria-pressed={answers[index]?.pass === (value === 1)}
                    disabled={answers[index]?.pass != null}
                    onClick={() => gradePractice(value === 1)}
                  >
                    {value === 1 ? <Check size={17} /> : <X size={17} />}
                    {statusName(value)}
                  </button>
                ))}
                <button
                  disabled={index === Q.length - 1}
                  onClick={() => go(index + 1)}
                >
                  下一题
                  <ChevronRight size={16} />
                </button>
              </div>
            </section>
          )}
          <aside className={expanded ? "expanded" : ""}>
            <div className="spread">
              <h2>答题卡</h2>
              <small>
                已做 {done} / {Q.length}
              </small>
            </div>
            <div className="numbers">
              <div className="spread groupTitle">
                <h3>未做过</h3>
                <small>{unseen.length} 题</small>
              </div>
              <NumberGrid items={unseen} current={q} db={db} go={go} />
              <div className="spread groupTitle">
                <h3>做过</h3>
                <small>{done} 题</small>
              </div>
              {[-5, -4, -3, -2, -1, 1, 2, 3].map((level) => {
                const items = groups.get(level);
                if (!items) return null;
                const label =
                  level === 3
                    ? "连对 3 次及以上 · 牢记"
                    : level === -5
                      ? "连错 5 次及以上"
                      : streakName(level);
                return (
                  <div
                    key={level}
                    className={level === 3 ? "learned" : "block"}
                  >
                    <div
                      className={level < 0 ? "type incorrect" : "type correct"}
                    >
                      {label} <small>{items.length} 题</small>
                    </div>
                    <NumberGrid items={items} current={q} db={db} go={go} />
                  </div>
                );
              })}
              {!done && <p>做过的题按最近连错、连对次数排列。</p>}
            </div>
            <div className="favorites">
              <div className="spread">
                <h2>
                  <Star size={18} fill="#ffcb56" color="#ad690b" />
                  收藏题号
                </h2>
                <small>共 {totalSaved} 题</small>
              </div>
              {!totalSaved && <p>点击题目右上角的星标，收藏重难点。</p>}
              <div className="savedList">
                {favorites.map(({ type, items }) => (
                  <div key={type}>
                    <div className="type">{type}</div>
                    <NumberGrid items={items} current={q} db={db} go={go} />
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
function Card({ q, answer, update, grade }) {
  const { v = q.o || !q.a ? "" : [], show = false, pass = null } = answer;
  const V = (v) => update({ v });
  const norm = (s) => s?.replace(/\s/g, "").toLowerCase();
  function submit() {
    const correct = q.o
      ? q.a === v
      : q.a?.every((a, i) => norm(a) === norm(v[i]));
    if (q.a) grade(correct);
    else update({ show: true });
  }
  return (
    <>
      {!show && q.a && (
        <Countdown onMiss={() => grade(false)} />
      )}
      <h3 className="stem">{q.t}</h3>
      {q.pic && <img className="pic" src={q.pic} />}
      {q.o ? (
        q.o.map((o, i) => (
          <button
            disabled={show}
            className={
              "option " +
              (show && letters[i] === q.a
                ? "good"
                : v === letters[i]
                  ? show
                    ? "bad"
                    : "picked"
                  : "")
            }
            key={i}
            onClick={() => V(letters[i])}
          >
            <b>{letters[i]}</b>
            {o}
          </button>
        ))
      ) : q.a ? (
        q.a.map((a, i) => (
          <input
            key={i}
            disabled={show}
            placeholder={"第 " + (i + 1) + " 空"}
            value={v[i] || ""}
            onChange={(e) => {
              let x = [...v];
              x[i] = e.target.value;
              V(x);
            }}
          />
        ))
      ) : (
        <textarea
          disabled={show}
          placeholder="写下你的答案，画图题请先在纸上作图，再对照参考答案自评。"
          value={v}
          onChange={(e) => V(e.target.value)}
        />
      )}
      {!show ? (
        <div className="actions">
          <button
            className="primary"
            disabled={!!q.a && (q.o ? !v : q.a.some((_, i) => !v[i]?.trim()))}
            onClick={submit}
          >
            {q.a ? "提交答案" : "对照参考答案"}
          </button>
          {q.a && (
            <button onClick={() => update({ show: true })}>查看答案</button>
          )}
        </div>
      ) : (
        <>
          <article>
            <h3>
              {q.a
                ? (pass === null ? "已揭晓" : pass ? "回答正确" : "回答错误") +
                  " · 文档答案 " +
                  (q.o
                    ? q.a + "　" + q.o[letters.indexOf(q.a)]
                    : q.a.join(" / "))
                : "参考答案 · 自评"}
            </h3>
            {q.i < 142 && !Array.isArray(q.a) && <strong>{q.quick}</strong>}
            <br />
            {q.i >= 142 && <Flow i={q.i - 142} />}{" "}
            {q.alt && (
              <p>
                补充辨析（不影响评分）　
                {q.i === 43
                  ? "顺序图能表达用例场景的消息时序，架构通常用结构图描述。从常见用法看 A 更值得质疑。"
                  : "按常见 UML 定义更接近 " +
                    q.alt +
                    "，考试练习仍按文档判分。"}
              </p>
            )}
          </article>
          {pass === null && (
            <div className="rate">
              {[true, false].map((correct) => (
                <button
                  key={String(correct)}
                  className={correct ? "known" : "missed"}
                  onClick={() => grade(correct)}
                >
                  {correct ? "答对了" : "答错了"}
                </button>
              ))}
            </div>
          )}
          <button
            className="retry"
            onClick={() =>
              update({
                show: false,
                pass: null,
                v: Array.isArray(q.a) ? [] : "",
              })
            }
          >
            重新作答
          </button>
        </>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
