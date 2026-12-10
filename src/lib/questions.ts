import type {
  ActivityId,
  CircleOption,
  DietId,
  FocusOption,
  GoalId,
  SleepId,
  StepId,
} from "./types";

export const STEPS: StepId[] = [
  "welcome",
  "goal",
  "age",
  "activity",
  "diet",
  "sleep",
  "result",
];

export const STEP_TITLES: Record<Exclude<StepId, "welcome" | "result">, string> =
  {
    goal: "选择目标",
    age: "你的年龄",
    activity: "活动水平",
    diet: "饮食偏好",
    sleep: "睡眠质量",
  };

export const GOAL_OPTIONS: CircleOption<GoalId>[] = [
  {
    id: "fatloss",
    label: "减脂塑形",
    hint: "控制热量 · 提升代谢",
    gradient: "linear-gradient(145deg, #2f4a3c 0%, #7aa589 55%, #d7e7d2 100%)",
    glyph: "◇",
  },
  {
    id: "muscle",
    label: "增肌力量",
    hint: "蛋白质优先 · 渐进超负荷",
    gradient: "linear-gradient(145deg, #1f2a44 0%, #4d6ea8 55%, #c9d7ef 100%)",
    glyph: "▣",
  },
  {
    id: "shape",
    label: "体态改善",
    hint: "核心稳定 · 姿态矫正",
    gradient: "linear-gradient(145deg, #3d2f28 0%, #b07a5a 55%, #f0d8c4 100%)",
    glyph: "◎",
  },
  {
    id: "health",
    label: "均衡健康",
    hint: "长期可持续 · 温和进阶",
    gradient: "linear-gradient(145deg, #24352a 0%, #5f8f6e 55%, #d9ecd9 100%)",
    glyph: "✦",
  },
  {
    id: "endurance",
    label: "提升耐力",
    hint: "心肺训练 · 节奏恢复",
    gradient: "linear-gradient(145deg, #2a3640 0%, #5d8aa3 55%, #d4e5ef 100%)",
    glyph: "∿",
  },
];

export const ACTIVITY_OPTIONS: FocusOption<ActivityId>[] = [
  {
    id: "sedentary",
    label: "久坐少动",
    detailTitle: "久坐型",
    detailSub: "日常步数偏低 · 以唤醒身体为主",
    detailBadge: "起步",
  },
  {
    id: "light",
    label: "轻度活动",
    detailTitle: "轻度活动",
    detailSub: "每周 1–2 次散步或轻量运动",
    detailBadge: "轻量",
  },
  {
    id: "moderate",
    label: "中度规律",
    detailTitle: "中度规律",
    detailSub: "每周 3 次左右结构化训练",
    detailBadge: "规律",
  },
  {
    id: "active",
    label: "高频运动",
    detailTitle: "高频运动",
    detailSub: "每周 4–5 次训练 · 恢复同样重要",
    detailBadge: "活跃",
  },
  {
    id: "athlete",
    label: "高强度训练",
    detailTitle: "高强度",
    detailSub: "专项训练频繁 · 需要精细营养与睡眠",
    detailBadge: "专项",
  },
];

export const DIET_OPTIONS: FocusOption<DietId>[] = [
  {
    id: "balanced",
    label: "均衡饮食",
    detailTitle: "均衡餐盘",
    detailSub: "主食 · 蛋白 · 蔬果合理配比",
    detailBadge: "推荐",
  },
  {
    id: "highprotein",
    label: "高蛋白",
    detailTitle: "高蛋白",
    detailSub: "每餐保证优质蛋白来源",
    detailBadge: "增肌友好",
  },
  {
    id: "lowcarb",
    label: "低碳控糖",
    detailTitle: "低碳控糖",
    detailSub: "减少精制碳水 · 稳定血糖",
    detailBadge: "减脂友好",
  },
  {
    id: "vegetarian",
    label: "素食友好",
    detailTitle: "素食友好",
    detailSub: "植物蛋白 + 完整氨基酸搭配",
    detailBadge: "植物基",
  },
  {
    id: "light",
    label: "清淡养生",
    detailTitle: "清淡养生",
    detailSub: "少油少盐 · 易消化 · 养脾胃",
    detailBadge: "养胃",
  },
];

export const SLEEP_OPTIONS: FocusOption<SleepId>[] = [
  {
    id: "poor",
    label: "经常失眠",
    detailTitle: "睡眠不足",
    detailSub: "优先修复作息 · 训练强度先保守",
    detailBadge: "需修复",
  },
  {
    id: "fair",
    label: "时好时坏",
    detailTitle: "睡眠波动",
    detailSub: "建立固定入睡窗口会更有效",
    detailBadge: "可优化",
  },
  {
    id: "good",
    label: "大多够用",
    detailTitle: "基本充足",
    detailSub: "可支撑中等强度训练与饮食调整",
    detailBadge: "良好",
  },
  {
    id: "great",
    label: "恢复很好",
    detailTitle: "恢复出色",
    detailSub: "睡眠质量高 · 适合推进训练计划",
    detailBadge: "优秀",
  },
];
