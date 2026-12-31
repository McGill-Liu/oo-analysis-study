import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  LayoutDashboard,
  LibraryBig,
  Bookmark,
  BookX,
  ArrowRight,
  ChevronRight,
  Boxes,
  Network,
  Users,
  Waypoints,
  Workflow,
  PenTool,
  GraduationCap,
  Shuffle,
  ChevronLeft,
  Target,
  Flag,
  Layers,
} from "lucide-react";
import { Q, groups, path, types, flows, remarks } from "./data";
import Reader from "./Reader";
import art from "./art.svg";
import "./style.css";
const nav = ["学习首页", "作业题库", "错题本", "我的收藏"],
  icons = [LayoutDashboard, LibraryBig, BookX, Bookmark],
  symbols = [Boxes, Network, Users, Waypoints, Workflow, PenTool],
  letters = "ABCD";
const read = () => {
  try {
    return JSON.parse(localStorage.ooFinal || "{}");
  } catch {
    return {};
  }
};
const num = (n) => String(n).padStart(2, "0");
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
              <path fill="#52469c" d="M0 0L6 3L0 6Z" />
            </marker>
          </defs>
          <circle cx="290" cy="12" r="8" fill="#322769" />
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
          <circle cx="290" cy={y + 44} r="8" fill="#322769" />
        </svg>
      </div>
      {remarks[i]}
    </>
  );
}
function App() {
  const [db, set] = useState(read),
    [tab, T] = useState(0),
    [run, R] = useState(null),
    [group, G] = useState(null),
    [type, F] = useState(""),
    [query, S] = useState(""),
    [failed, E] = useState(false);
  function save(p) {
    const d = { ...db, ...p };
    set(d);
    try {
      localStorage.ooFinal = JSON.stringify(d);
    } catch {
      E(true);
    }
  }
  const ok = (q) => db[q.i] === 1,
    bad = (q) => db[q.i] === -1,
    star = (q) => db["s" + q.i],
    done = Q.filter(ok).length,
    wrong = Q.filter(bad).length,
    pct = Math.round((done / Q.length) * 100);
  const next = path.find((q) => !ok(q)) || path[0];
  function go(t, g = null) {
    T(t);
    G(g);
    R(null);
    F("");
    S("");
    window.scrollTo(0, 0);
  }
  function open(g) {
    go(0, g);
    save({ chapter: groups.indexOf(g) });
  }
  function start(list, j = 0, test = false) {
    R({ list, j, test, answers: {} });
    window.scrollTo(0, 0);
  }
  function move(j) {
    R((r) => ({ ...r, j }));
    window.scrollTo(0, 0);
  }
  function update(patch) {
    R((r) => ({
      ...r,
      answers: { ...r.answers, [q.i]: { ...r.answers[q.i], ...patch } },
    }));
  }
  const answers = Object.values(run?.answers || {});
  const count = answers.filter((a) => a.pass != null).length;
  const score = answers.filter((a) => a.pass).length;
  const list = Q.filter(
    (q) =>
      (!group || q.group === group) &&
      (tab === 2 ? bad(q) : tab === 3 ? star(q) : true) &&
      (!type || q.type === type) &&
      (q.t + q.lesson.title + q.n).toLowerCase().includes(query.toLowerCase()),
  );
  const q = run?.list[run.j];
  function flash(a) {
    start(a, 0, "flash");
  }
  function random() {
    let a = Q.slice(0, 117);
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    start(a.slice(0, 10), 0, true);
  }
  return (
    <>
      <header>
        <div className="bar">
          <button className="brand" onClick={() => go(0)}>
            <span>
              <BookOpen size={24} />
            </span>
            温习室
          </button>
          <nav>
            {nav.map((n, i) => {
              const I = icons[i];
              return (
                <button
                  className={tab === i ? "on" : ""}
                  key={n}
                  onClick={() => go(i)}
                >
                  <I size={18} />
                  {n}
                </button>
              );
            })}
          </nav>
          <span className="profile">
            <GraduationCap size={23} />
          </span>
        </div>
      </header>
      <main>
        {failed && <p>无法保存到本地，关闭页面会丢失本次进度。</p>}
        {run ? (
          <div className="study">
            <div className="spread">
              <button
                onClick={() => {
                  R(null);
                  window.scrollTo(0, 0);
                }}
              >
                <ChevronLeft size={18} />
                返回{!tab && group ? "章节讲义" : nav[tab]}
              </button>
              <small>
                {run.test === "flash"
                  ? "答案速背"
                  : run.test
                    ? "随机测验"
                    : group?.name || "作业练习"}{" "}
                · 已完成 {count}/{run.list.length}
              </small>
            </div>
            {q ? (
              <>
                <div className="pager">
                  <button disabled={!run.j} onClick={() => move(run.j - 1)}>
                    <ChevronLeft size={17} />
                    上一题
                  </button>
                  <select
                    aria-label="跳转题号"
                    value={run.j}
                    onChange={(e) => move(Number(e.target.value))}
                  >
                    {run.list.map((item, j) => (
                      <option key={item.i} value={j}>
                        {j + 1} / {run.list.length}{" "}
                        {run.answers[item.i]?.pass == null
                          ? ""
                          : run.answers[item.i].pass
                            ? "✓"
                            : "×"}
                      </option>
                    ))}
                  </select>
                  {run.j + 1 < run.list.length ? (
                    <button onClick={() => move(run.j + 1)}>
                      下一题
                      <ChevronRight size={17} />
                    </button>
                  ) : (
                    <button onClick={() => move(run.list.length)}>
                      查看结果
                    </button>
                  )}
                </div>
                <Card
                  key={q.i}
                  {...{ q, run, star, save, update }}
                  answer={run.answers[q.i] || {}}
                  advance={() => move(run.j + 1)}
                />
              </>
            ) : (
              <section className="panel">
                <h2>本轮结果</h2>
                <p>
                  共 {run.list.length} 题　
                  {run.test === "flash" ? "记住" : "答对"} {score} 题　未掌握{" "}
                  {count - score} 题　未完成 {run.list.length - count} 题
                </p>
                <div className="actions">
                  {count < run.list.length && (
                    <button
                      className="primary"
                      onClick={() =>
                        move(
                          run.list.findIndex(
                            (item) => run.answers[item.i]?.pass == null,
                          ),
                        )
                      }
                    >
                      继续未完成的题
                    </button>
                  )}
                  <button onClick={() => move(run.list.length - 1)}>
                    返回最后一题
                  </button>
                  <button onClick={() => go(2)}>查看错题本</button>
                  {!tab && group && groups.indexOf(group) < 5 && (
                    <button
                      onClick={() => open(groups[groups.indexOf(group) + 1])}
                    >
                      学习下一章
                    </button>
                  )}
                </div>
              </section>
            )}
          </div>
        ) : !tab && group ? (
          <Reader
            key={group.name}
            group={group}
            open={open}
            home={() => go(0)}
            practice={() => start(group.items)}
          />
        ) : !tab ? (
          <>
            <div className="hero">
              <img src={art} />
              <div>
                <label>
                  <Flag size={14} /> 期末冲刺计划
                </label>
                <h1>面向对象系统分析与设计</h1>
                <p>从零基础到考前复习，跟着作业学透每个考点。</p>
                <div className="heroBtns">
                  <button
                    className="primary"
                    onClick={() => open(groups[db.chapter] || next.group)}
                  >
                    {db.chapter != null || done + wrong
                      ? "继续学习"
                      : "开始学习"}
                    <ArrowRight size={19} />
                  </button>
                  <button
                    className="secondary"
                    onClick={() =>
                      flash(
                        Q.filter((q) => !ok(q)).length
                          ? Q.filter((q) => !ok(q))
                          : Q,
                      )
                    }
                  >
                    <BookOpen size={18} />
                    答案速背
                  </button>
                  <button className="secondary" onClick={random}>
                    <Shuffle size={17} />
                    随机自测
                  </button>
                </div>
              </div>
            </div>
            <div className="columns">
              <div>
                <div className="spread heading">
                  <h2>
                    <Layers />
                    学习路线
                  </h2>
                  <small>6 个章节 · 146 道题</small>
                </div>
                {groups.map((g, i) => {
                  let I = symbols[i],
                    k = g.items.filter(ok).length;
                  return (
                    <button
                      className={"chapter c" + i}
                      key={i}
                      onClick={() => open(g)}
                    >
                      <span className="icon">
                        <I size={26} />
                      </span>
                      <div>
                        <small>第 {num(i + 1)} 章</small>
                        <h3>{g.name}</h3>
                      </div>
                      <div className="meter">
                        <small>
                          {k} / {g.items.length} 题
                        </small>
                        <div>
                          <b
                            style={{ width: (k / g.items.length) * 100 + "%" }}
                          />
                        </div>
                      </div>
                      <ChevronRight size={19} />
                    </button>
                  );
                })}
              </div>
              <aside>
                <section>
                  <h2>
                    <Target />
                    学习进度
                  </h2>
                  <div className="stats">
                    <div className="ring" style={{ "--p": pct + "%" }}>
                      <div>
                        <strong>{pct}%</strong>
                        <small>掌握率</small>
                      </div>
                    </div>
                    <div>
                      {["已掌握", "待复习", "未练习"].map((s, i) => (
                        <div key={i} className={"stat dot" + i}>
                          {s}
                          <b>{[done, wrong, 146 - done - wrong][i]}</b>
                        </div>
                      ))}
                    </div>
                  </div>
                  <footer>进度自动保存在当前浏览器</footer>
                </section>
                <section className="test">
                  <h2>
                    <Shuffle />
                    随机测验
                  </h2>
                  <p>从单选和填空中随机抽取 10 题，检验刚学过的知识。</p>
                  <button onClick={random}>
                    开始测验 <ArrowRight size={17} />
                  </button>
                </section>
                <section>
                  <h3>复习建议</h3>
                  <p>
                    通读一章讲义，再到章末集中练习。考前重点重做错题，并在纸上默画四道活动图。
                  </p>
                </section>
              </aside>
            </div>
          </>
        ) : (
          <>
            <button onClick={() => go(0)}>
              <ChevronLeft size={18} />
              学习首页
            </button>
            <div className="spread filters">
              <h2>
                {group?.name || nav[tab]} · {list.length} 题
              </h2>
              <input
                placeholder="搜索题目、考点或原题号"
                value={query}
                onChange={(e) => S(e.target.value)}
              />
            </div>
            {tab === 1 && (
              <select
                className="filterGroup"
                aria-label="筛选章节"
                value={groups.indexOf(group)}
                onChange={(e) => G(groups[e.target.value] || null)}
              >
                <option value="-1">全部章节</option>
                {groups.map((g, i) => (
                  <option key={i} value={i}>
                    {g.name}
                  </option>
                ))}
              </select>
            )}
            <div className="tabs">
              {["", ...types].map((t) => (
                <button
                  className={type === t ? "active" : ""}
                  key={t}
                  onClick={() => F(t)}
                >
                  {t || "全部"}
                </button>
              ))}
            </div>
            {!!list.length && (
              <div className="actions">
                <button className="primary" onClick={() => start(list)}>
                  开始练习
                </button>
                <button onClick={() => flash(list)}>答案速背</button>
              </div>
            )}
            {!list.length && (
              <section>
                {type || query
                  ? "没有匹配的题目"
                  : tab === 2
                    ? "还没有错题，答错的题会自动收录在这里。"
                    : "点击题目右上角的书签即可收藏。"}
                <button className="primary" onClick={() => go(1)}>
                  查看全部作业
                </button>
              </section>
            )}
            {list.map((q, j) => (
              <button key={q.i} className="row" onClick={() => start(list, j)}>
                <div>
                  <small>
                    {tag(q)}　·　{q.lesson.title}　
                    {ok(q) ? "✓ 已掌握" : bad(q) ? "待复习" : ""}
                  </small>
                  <div>{q.t.split("\n")[0]}</div>
                </div>
                <ChevronRight />
              </button>
            ))}
          </>
        )}
      </main>
    </>
  );
}
const tag = (q) =>
  q.type +
  " " +
  (q.n === "•" ? "（未编号）" : q.n) +
  (q.o ? "　#" + num(q.i + 1) : "");
function Card({ q, run, star, save, answer, update, advance }) {
  const { v = q.o || !q.a ? "" : [], show = false, pass = null } = answer;
  const H = (show) => update({ show }),
    V = (v) => update({ v }),
    P = (pass) => update({ pass });
  if (run.test === "flash")
    return (
      <section className="panel">
        <div className="spread">
          <small>速背 · {tag(q)}</small>
          <button
            aria-label="收藏"
            onClick={() => save({ ["s" + q.i]: !star(q) })}
          >
            <Bookmark fill={star(q) ? "#ffcb59" : "none"} />
          </button>
        </div>
        <h3 className="stem">{q.t}</h3>
        {q.pic && <img className="pic" src={q.pic} />}
        {q.o?.map((o, i) => (
          <div
            className={show && q.a === letters[i] ? "good fast" : "fast"}
            key={i}
          >
            {letters[i]}　{o}
          </div>
        ))}
        {!show ? (
          <button className="primary" onClick={() => H(true)}>
            揭晓答案
          </button>
        ) : (
          <>
            <article>
              <h3>
                {q.o ? "文档答案 · " + q.a : q.a ? "文档答案" : "参考答案"}
              </h3>
              {q.i >= 142 ? <Flow i={q.i - 142} /> : q.quick}
            </article>
            <div className="actions">
              <button
                className="primary"
                onClick={() => {
                  mark(true);
                  advance(true);
                }}
              >
                记住了 <ArrowRight size={16} />
              </button>
              <button
                onClick={() => {
                  mark(false);
                  advance(false);
                }}
              >
                没记住，加入错题本
              </button>
            </div>
            {pass !== null && (
              <small>已标记为{pass ? "记住了" : "没记住"}</small>
            )}
          </>
        )}
      </section>
    );
  const norm = (s) => s?.replace(/\s/g, "").toLowerCase();
  function mark(b) {
    P(b);
    save({ [q.i]: b ? 1 : -1 });
  }
  function submit() {
    H(true);
    if (q.a)
      mark(q.o ? q.a === v : q.a.every((a, i) => norm(a) === norm(v[i])));
  }
  return (
    <section className="panel">
      <div className="spread">
        <small>{tag(q)}</small>
        <button
          aria-label="收藏"
          onClick={() => save({ ["s" + q.i]: !star(q) })}
        >
          <Bookmark fill={star(q) ? "#ffcb59" : "none"} />
        </button>
      </div>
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
        </div>
      ) : (
        <>
          <article>
            <h3>
              {q.a
                ? (pass ? "回答正确" : "再复习一下") +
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
          {pass === null ? (
            <div className="actions">
              <button className="primary" onClick={() => mark(true)}>
                已掌握
              </button>
              <button onClick={() => mark(false)}>加入错题本</button>
            </div>
          ) : (
            <small>{!q.a && (pass ? "已掌握" : "已加入错题本")}</small>
          )}
        </>
      )}
    </section>
  );
}
createRoot(document.getElementById("root")).render(<App />);
