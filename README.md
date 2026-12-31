# 温习室 · 面向对象系统分析与设计

[在线学习](https://mcgill-liu.github.io/oo-analysis-study/)

用首页「答案速背」逐题回忆未掌握的作业。也可以在题库切换题型，选择按顺序学、速背或直接练习。随机自测抽取 10 道不重复的客观题。记不住或答错会进入错题本，重做通过自动移出。浏览器本地保存进度，设备之间不自动同步。

单选和填空采用原作业标答。填空忽略空格和英文大小写。题号保留重号，# 为单选的文档顺序号。无编号题和图片选项已整理，个别文字笔误已修正。简答和活动图为补充参考答案。

## 维护
使用 Node.js 22.12 以上版本，先运行 npm ci，再运行 npm run dev。题目在 src/questions.json，课程在 src/course.txt，数字为题库从零开始的位置。速记和图表数据在 src/data.js。

修改后运行 npm run build 并将 docs 与源码一起提交到 main。GitHub Pages 从 main 的 /docs 发布。docs/index.html 也可直接离线打开。
