# PPG Cuffless BP Research Tracker

PPG、无袖带血压与可穿戴心血管研究的结构化论文数据库和泄露审计网站。

## 当前数据

- 133 篇论文
- 133 篇已完成重点审核
- 45 期日报归档

每篇记录覆盖论文来源、数据集、输入信号、模型、主要结果、校准、subject split、external validation、部署判断、推理输入和 ABP/BP 泄露审查。

## 目录

- `data/papers.json`：网站主数据库
- `data/papers.csv`：表格版本
- `daily/`：每日科研简报
- `app/`：交互式网站
- `pages/`：GitHub Pages 构建入口
- `site/`：可直接发布的静态网站
- `.github/workflows/pages.yml`：自动构建与发布

## 本地运行

```bash
npm ci
npm run build:pages
```

静态产物生成在 `pages-dist/`，同步到 `site/` 后即可发布。推送到 `main` 后，GitHub Actions 会自动发布 GitHub Pages。

## 日报归档与日期

每日把检索日报保存在 `daily/YYYY-MM-DD.md`（零新增也保留一份）。运行 `npm run build:pages` 会生成并发布 `site/daily/reports.json`，网页从归档读取最近检索日期，并从论文记录独立读取最近收录日期。

仅更新零新增日报时，不需重建前端：运行以下命令生成并同步归档，然后与日报和 README 归档数一起提交。

```bash
node --input-type=module -e 'import { syncDaily } from "./scripts/sync-daily.mjs"; await syncDaily()'
cp public/daily/reports.json site/daily/reports.json
```
