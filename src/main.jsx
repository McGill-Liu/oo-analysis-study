import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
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
    return JSON.parse(localStorage.ooFinal || "{}");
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
const statusName = (value) =>
  value === 1 ? "记住了" : value === -1 ? "不会" : "未标记";
function NumberGrid({ items, current, db, go }) {
  return (
    <div className="grid">
      {items.map((item) => {
        const value = db[item.i];
        const saved = db["s" + item.i];
        const label =
          item.type +
          "第" +
          item.number +
          "题，" +
          statusName(value) +
          (saved ? "，已收藏" : "");
        return (
          <button
            key={item.i}
            className={value === 1 ? "known" : value === -1 ? "missed" : ""}
            aria-current={item.i === current.i ? "true" : undefined}
            aria-label={label}
            title={label}
            onClick={() => go(item.i)}
          >
            {item.number}
            {saved && <Star size={10} fill="currentColor" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
function App() {
  const [db, setDb] = useState(read);
  const [index, setIndex] = useState(() => (Q[db.current] ? db.current : 0));
  const [answers, setAnswers] = useState({});
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const sidebar = useRef(null);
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
  const known = Q.filter((item) => db[item.i] === 1).length;
  const missed = Q.filter((item) => db[item.i] === -1).length;
  function save(patch) {
    const next = { ...db, ...patch };
    setDb(next);
    try {
      localStorage.ooFinal = JSON.stringify(next);
    } catch {
      setFailed(true);
    }
  }
  function go(i) {
    setExpanded(false);
    setIndex(i);
    save({ current: i });
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const panel = sidebar.current;
    const active = panel.querySelector("[aria-current]");
    if (
      active.getBoundingClientRect().top < panel.getBoundingClientRect().top ||
      active.getBoundingClientRect().bottom >
        panel.getBoundingClientRect().bottom
    ) {
      panel.scrollTop +=
        active.getBoundingClientRect().top -
        panel.getBoundingClientRect().top -
        panel.clientHeight / 2;
    }
  }, [index, expanded]);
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
            温习室
          </div>
          <strong>面向对象系统分析与设计</strong>
        </div>
      </header>
      <main>
        <div className="spread heading">
          <h1>题库练习</h1>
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
            <Card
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
                  aria-pressed={db[index] === value}
                  onClick={() =>
                    save({ [index]: db[index] === value ? 0 : value })
                  }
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
          <aside className={expanded ? "expanded" : ""}>
            <div className="spread">
              <h2>答题卡</h2>
              <small>
                已标记 {known + missed} / {Q.length}
              </small>
            </div>
            <div className="legend">
              <span>记住了 {known}</span>
              <span>不会 {missed}</span>
              <span>未标记 {Q.length - known - missed}</span>
            </div>
            <div ref={sidebar} className="numbers">
              {sections.map(({ type, items }) => (
                <div className="block" key={type}>
                  <div className="type">
                    {type} <small>{items.length} 题</small>
                  </div>
                  <NumberGrid items={items} current={q} db={db} go={go} />
                </div>
              ))}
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
function Card({ q, answer, update }) {
  const { v = q.o || !q.a ? "" : [], show = false, pass = null } = answer;
  const V = (v) => update({ v });
  const norm = (s) => s?.replace(/\s/g, "").toLowerCase();
  function submit() {
    const correct = q.o
      ? q.a === v
      : q.a?.every((a, i) => norm(a) === norm(v[i]));
    update({ show: true, pass: correct });
  }
  return (
    <>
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
