import React from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { groups } from "./data";

const chapters = [
  [
    "从图书馆借书说起。先把人和书看成对象，再观察每个对象保存什么、能做什么、怎样与别人合作。学完这一章，你就可以用面向对象的语言描述一次借书。",
    "把概念串起来",
    "小周向系统发出借书请求。读者对象检查可借数量，图书对象检查库存，借阅记录保存到期日。每个对象只管理自己那部分数据。以后加一种教师读者，只需为它提供新的借阅规则，借书入口可以沿用。",
    "先找对象，再列属性和操作，最后连关系、说清消息。",
  ],
  [
    "上一章已经找到了读者、图书和借阅记录。怎样把这些文字变成别人能读懂的图？先认识 UML 的用途，再学会根据两件事物的关系选择线条。",
    "画类图的顺序",
    "先用直角矩形写类名，中间一格填属性，下面一格填操作。再逐对判断关系，最后补上方向和数量。比如一位读者可以有零到多条借阅记录，而每条记录只属于一位读者，就在读者端写 1，记录端写 0..*。",
    "先问“是一种吗”，再问“是部分吗”。剩下的情况，看是长期联系还是临时使用。",
  ],
  [
    "换到读者的视角。读者在乎能否借书、续借和还书。用例图把这些目标、使用者和系统边界放在一起，具体步骤则写进用例叙述里。",
    "从目标到一张用例图",
    "画一个标有“借阅系统”的大框，在框外画读者，在框内画“借书”和“续借”两个椭圆。把读者分别连到两个椭圆。两个操作都要核验读者资格，就再画一个“核验资格”，从两个操作分别画包含箭头指向它。",
    "先定系统边界，再找外部角色与目标。必做用包含，附加用扩展，特殊化用泛化。",
  ],
  [
    "同一次借书可以从两个角度看。想知道谁先给谁发消息，就沿时间看交互。想知道某本书从在馆到借出、再到归还的变化，就跟踪这一本书。",
    "把同一件事画成两种图",
    "顺序图中，读者向终端发起借书，终端向馆藏服务查询，馆藏服务返回可借，终端登记借阅。状态机图中，只看这本书，从“在馆”经“借书 [审核通过] / 登记借阅”进入“借出”，经“归还 / 注销借阅”回到“在馆”。",
    "顺序图沿生命线向下读，状态机图沿箭头读。把每个转换拆成事件、条件、动作。",
  ],
  [
    "这一章把视角拉到整个业务流程。先看工作怎样推进，再看数据怎样流动，最后理解如何把系统划分成便于维护、能够相互替换的模块。",
    "看懂选择和并发",
    "借书时，可借与不可借只能选一个结果，用菱形分支。借书成功后，若“发送到期提醒”和“更新统计”可以同时进行，用粗横线分叉。如果两项都完成后才允许结束，再用一条粗横线汇合。互斥路线只需菱形合并，不能等待两条路线都到达。",
    "先分清择一还是同时做。再看边上传递的是执行许可还是业务数据。设计模块时记住高内聚、低耦合。",
  ],
  [
    "这一章用一套教务系统从头演示怎样读需求、拆步骤、画活动图。掌握方法以后，再独立完成四道综合设计题。",
    "交卷前的检查",
    "从起点开始用手指逐条走。选课成功、选课失败、查询成绩和退出都要能走通。每次判断的条件要覆盖全部情况。同一操作不要重复画，返回菜单的路线必须留有出口。",
    "圈模块、划动作、写条件、连分支、查遗漏。画完对照需求逐行验收。",
  ],
];
const design = [
  [
    "提取模块和动作",
    "假设教务系统允许学生选课、查成绩或退出。选课时要检查余位，有余位就登记，否则提示已满。查成绩时需要先选择学期。",
    "圈出两个业务模块“选课、成绩查询”，把“检查余位、登记选课、提示已满、选择学期、显示成绩”列在草稿纸上。模块表示可选的入口，动作才是要执行的步骤。",
  ],
  [
    "先画主菜单，再补判断",
    "从实心圆连到“显示菜单”，再连一个菱形。用 [选课]、[查成绩]、[退出] 标注三条出边。退出通向靶心，另两条各画自己的流程。",
    "沿 [选课] 画“检查余位”，接第二个菱形。[有余位] 通向“登记选课”，[无余位] 通向“提示已满”。两条线合并后回到菜单。",
  ],
  [
    "检查动作的先后顺序",
    "有些动作每次都要做，就用箭头按顺序连起来。只有满足特定条件才执行的步骤才画成条件分支。",
    "沿 [查成绩] 先画“选择学期”，再画“显示成绩”，最后回到菜单。不要把选择学期和显示成绩画成两条任选路线，否则会出现没有学期就查成绩的情况。",
  ],
];
const relations = [
  "学生 ───▷ 人｜泛化，实线空心三角指父类",
  "打印机类 ┄┄▷ 打印接口｜实现，虚线空心三角指接口",
  "球队 ◇── 队员｜聚合，空心菱形靠整体",
  "订单 ◆── 明细｜组合，实心菱形靠整体",
  "报表 ┄┄→ 打印机｜依赖，虚线箭头指被使用者",
  "学生 ─── 课程｜关联，实线两端可标数量",
];
export default function Reader({ group, open, home, practice }) {
  const i = groups.indexOf(group),
    [intro, end, wrap, key] = chapters[i];
  const parts = group.lessons.map((l) => [l.title, l.body, l.example, l.tip]);
  if (i === 5) parts.push(...design);
  return (
    <div className="study reader">
      <div className="spread">
        <button onClick={home}>
          <ChevronLeft size={18} />
          学习首页
        </button>
        <small>章节讲义　{1 + i} / 6</small>
      </div>
      <section className="panel">
        <small>第 {i + 1} 章</small>
        <h1>{group.name}</h1>
        <p>{intro}</p>
        <details>
          <summary>本章目录 · {parts.length} 节</summary>
          {parts.map(([title], j) => (
            <button
              key={title}
              onClick={() =>
                document.getElementById("part" + j).scrollIntoView()
              }
            >
              {j + 1}. {title}
            </button>
          ))}
        </details>
        {parts.map(([title, body, example, tip], j) => (
          <div className="part" id={"part" + j} key={title}>
            <h2>
              <span>
                {i + 1}.{j + 1}
              </span>
              {title}
            </h2>
            <p>{body}</p>
            <div className="example">
              <b>例子</b>　{example}
            </div>
            {tip && <p>{tip}</p>}
          </div>
        ))}
        <div className="part">
          <h2>{end}</h2>
          <p>{wrap}</p>
          {i === 1 &&
            relations.map((r) => (
              <div className="relation" key={r}>
                {r.split("｜").map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            ))}
          <article>
            <b>本章速记</b>　{key}
          </article>
        </div>
        <button className="primary" onClick={practice}>
          开始本章练习 · {group.items.length} 题<ArrowRight size={18} />
        </button>
      </section>
      <div className="spread">
        <button disabled={!i} onClick={() => open(groups[i - 1])}>
          <ChevronLeft size={16} />
          上一章
        </button>
        <button disabled={i === 5} onClick={() => open(groups[i + 1])}>
          下一章
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
