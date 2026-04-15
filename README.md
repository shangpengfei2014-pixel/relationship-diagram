# 人物关系图谱生成器

从文档（EPUB/PDF/TXT）中提取人物关系并生成可视化图谱，支持多种配色风格和输出格式。

## 功能特性

- 📖 **多格式支持**：EPUB、PDF、TXT、Markdown 等文档格式
- 🎨 **四种配色风格**：
  - **商务** (business)：深蓝渐变，高端专业
  - **古风** (gufeng)：传统中国色，楷书字体
  - **科技** (tech)：赛博朋克风，霓虹效果
  - **手绘** (handdrawn)：不规则边框，手写字体
- 📐 **三种画布比例**：
  - 9:16 竖版（手机友好，默认）
  - 16:9 横版（PPT/演示）
  - 1:1 方形（社交媒体）
- 📤 **多种输出格式**：HTML交互版、PNG图片、PDF文档
- 👥 **支持200+人物**：自动分层布局，清晰展示复杂关系

## 使用方法

### 方式一：通过Claude使用

当你提供一本电子书或文档时，我会：

1. 提取文档中的人物关系
2. 分类并确定层级位置
3. 生成可视化图谱
4. 输出HTML/PNG/PDF文件

**对话示例：**
```
你：请根据这本《三国演义》生成人物关系图，主角是刘备
我：正在提取人物关系... 已生成刘备关系图谱
输出：liubei-relationship.html, liubei-relationship.png
```

### 方式二：使用生成脚本

```bash
# 准备JSON数据文件（见下方格式）
node ~/.claude/skills/relationship-diagram/scripts/generate.js data.json \
  --aspect 9:16 \
  --style business \
  --formats html,png,pdf \
  --name output-name
```

## 数据结构

生成图谱需要的JSON格式：

```json
{
  "title": "刘备人物关系图谱",
  "subtitle": "三国演义 | 商务版",
  "characters": [
    {
      "name": "刘备",
      "category": "zeng",
      "x": 50,
      "y": 30,
      "relation": "蜀汉昭烈帝"
    },
    {
      "name": "关羽",
      "category": "family",
      "x": 30,
      "y": 45,
      "relation": "义弟"
    }
  ],
  "connections": [
    {
      "from": [50, 30],
      "to": [30, 45],
      "type": "solid"
    }
  ]
}
```

### 人物分类 (category)

- `zeng`: 主角（特殊样式）
- `family`: 家族成员（祖辈、兄弟、子女）
- `female`: 女性人物（妻妾、女儿）
- `descendant`: 后代（孙辈）
- `general`: 将领/下属
- `ally`: 盟友/朋友
- `staff`: 幕僚/下属
- `royal`: 皇帝/上级
- `enemy`: 政敌/对手
- `taiping`: 敌对势力
- `teacher`: 师友/前辈

### 连接类型 (type)

- `solid`: 实线（血缘、直属关系）
- `dashed`: 虚线（敌对、间接关系）

## 目录结构

```
relationship-diagram/
├── skill.json              # Skill 配置
├── prompts/
│   ├── extract.md          # 人物关系提取 Prompt
│   └── layout.md           # 层级布局 Prompt
├── templates/
│   ├── vertical-9-16.html  # 9:16 竖版模板
│   ├── horizontal-16-9.html # 16:9 横版模板
│   └── square-1-1.html     # 1:1 方形模板
├── styles/
│   ├── business.css        # 商务风格
│   ├── gufeng.css          # 古风风格
│   ├── tech.css            # 科技风格
│   └── handdrawn.css       # 手绘风格
└── scripts/
    └── generate.js         # 生成脚本
```

## 示例输出

商务版（9:16竖版）：
- 深蓝渐变主角节点
- 金色家族节点
- 粉色女性节点
- 清晰的关系连线

古风版：
- 传统中国配色
- 楷体字体
- 古朴背景

科技版：
- 霓虹发光效果
- 赛博朋克配色
- 发光连线

手绘版：
- 不规则边框
- Comic Sans 字体
- 手绘质感

## 注意事项

1. **依赖安装**：首次使用需要安装 Playwright
   ```bash
   npm install playwright
   npx playwright install chromium
   ```

2. **人物数量**：
   - 50人以下：宽敞布局
   - 50-100人：标准布局
   - 100-200人：紧凑布局
   - 200+人：启用折叠分组

3. **移动端优化**：9:16竖版最适合手机查看

## License

MIT License
