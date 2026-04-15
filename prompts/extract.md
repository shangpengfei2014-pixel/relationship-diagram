# 人物关系提取 Prompt

你是专业的人物关系分析师。从提供的文档中提取以【主角】为中心的所有人物关系。

## 输出格式

返回JSON格式：

```json
{
  "protagonist": "主角姓名",
  "relationships": [
    {
      "name": "人物姓名",
      "category": "家族|政治|军事|敌对|师友|其他",
      "subcategory": "具体分类如父亲/上司/将领/敌人",
      "relation": "与主角的关系描述",
      "description": "人物身份/职位",
      "birth_year": 1811,
      "death_year": 1872,
      "level": 1
    }
  ],
  "groups": [
    {
      "name": "分组名称如湘军将领",
      "members": ["人物1", "人物2"],
      "level": 3
    }
  ]
}
```

## 分类说明

### 家族 (category: family)
- 祖辈、父母、兄弟、妻妾、子女、孙辈
- level: 1-5（按代际）

### 政治 (category: political)
- 皇帝、权臣、上级、盟友、政敌
- level: 1-3（按权力距离）

### 军事 (category: military)
- 将领、幕僚、下属
- level: 2-4

### 敌对 (category: enemy)
- 政敌、军事对手
- level: 5（底层）

### 师友 (category: mentor)
- 老师、前辈、挚友
- level: 1-2

## 提取规则

1. **人物姓名优先提取全名**，如有字号/别号也记录
2. **关系必须双向标注**：如"九弟"而非仅"弟弟"
3. **提取时间线**：生卒年份、重要事件年份
4. **识别关系强度**：直接关系用实线，间接/敌对用虚线
5. **分组归类**：如"湘军将领群"、"政敌群"

## 示例

文档片段："曾国荃，字沅甫，曾国藩九弟，湘军吉字营统帅..."

输出：
```json
{
  "name": "曾国荃",
  "category": "family",
  "subcategory": "兄弟",
  "relation": "九弟",
  "description": "湘军吉字营统帅",
  "level": 2
}
```
