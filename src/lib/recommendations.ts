import type { Answers, Recommendation } from "./types";

const goalCopy: Record<
  NonNullable<Answers["goal"]>,
  { title: string; focus: string }
> = {
  fatloss: { title: "温和减脂计划", focus: "热量缺口与代谢训练" },
  muscle: { title: "增肌力量计划", focus: "蛋白摄入与渐进超负荷" },
  shape: { title: "体态塑形计划", focus: "核心稳定与姿态纠正" },
  health: { title: "均衡健康计划", focus: "可持续饮食与日常活动" },
  endurance: { title: "耐力提升计划", focus: "心肺节奏与恢复管理" },
};

export function buildRecommendation(answers: Answers): Recommendation {
  const goal = answers.goal ?? "health";
  const activity = answers.activity ?? "moderate";
  const diet = answers.diet ?? "balanced";
  const sleep = answers.sleep ?? "good";
  const age = answers.age;
  const copy = goalCopy[goal];

  const dietPoints: string[] = [];
  const sampleDay: string[] = [];

  if (diet === "highprotein" || goal === "muscle") {
    dietPoints.push("每餐安排掌心大小优质蛋白（鸡胸、鱼虾、豆腐、鸡蛋）");
    dietPoints.push("训练后 60 分钟内补充蛋白 + 适量碳水");
    sampleDay.push("早餐：鸡蛋 2 个 + 全麦面包 + 牛奶");
    sampleDay.push("午餐：糙米饭 + 清蒸鱼 + 绿叶菜");
    sampleDay.push("加餐：希腊酸奶 / 无糖豆浆");
    sampleDay.push("晚餐：鸡胸肉沙拉 + 红薯");
  } else if (diet === "lowcarb" || goal === "fatloss") {
    dietPoints.push("减少精制糖与含糖饮料，主食优先粗粮与薯类");
    dietPoints.push("用蔬菜体积感替代部分碳水，保持饱腹");
    sampleDay.push("早餐：燕麦粥 + 水煮蛋 + 蓝莓");
    sampleDay.push("午餐：杂粮饭半碗 + 牛肉蔬菜煲");
    sampleDay.push("加餐：原味坚果一小把");
    sampleDay.push("晚餐：豆腐蔬菜汤 + 清炒时蔬");
  } else if (diet === "vegetarian") {
    dietPoints.push("搭配豆类、豆腐、坚果，保证完整氨基酸");
    dietPoints.push("关注铁、维生素 B12 与钙的补充来源");
    sampleDay.push("早餐：豆浆 + 全麦馒头 + 花生酱少许");
    sampleDay.push("午餐：杂豆饭 + 麻婆豆腐（少油）+ 凉拌黄瓜");
    sampleDay.push("加餐：水果 + 杏仁");
    sampleDay.push("晚餐：蔬菜意面（全麦）+ 番茄酱");
  } else if (diet === "light") {
    dietPoints.push("少油少盐，烹饪以蒸煮炖为主");
    dietPoints.push("晚餐提前，避免过饱影响睡眠");
    sampleDay.push("早餐：小米粥 + 鸡蛋 + 凉拌菠菜");
    sampleDay.push("午餐：软烂杂粮粥 + 清蒸鲈鱼 + 时蔬");
    sampleDay.push("加餐：蒸苹果 / 酸奶");
    sampleDay.push("晚餐：蔬菜汤面（少油）");
  } else {
    dietPoints.push("每餐遵循：一半蔬菜、四分之一蛋白、四分之一主食");
    dietPoints.push("固定三餐节奏，减少无意识零食");
    sampleDay.push("早餐：全麦吐司 + 鸡蛋 + 牛奶");
    sampleDay.push("午餐：米饭 + 番茄炒蛋 + 青菜");
    sampleDay.push("加餐：水果或酸奶");
    sampleDay.push("晚餐：杂粮饭 + 虾仁时蔬");
  }

  if (age >= 45) {
    dietPoints.push("注意钙与优质蛋白，训练前后补充水分");
  } else if (age <= 25) {
    dietPoints.push("生长发育期可适当提高总热量，避免极端节食");
  }

  const workoutPoints: string[] = [];
  const weekly: string[] = [];

  if (activity === "sedentary" || activity === "light") {
    workoutPoints.push("从每周 3 次、每次 25–35 分钟开始，强调完成率");
    workoutPoints.push("优先步行、关节友好力量动作与呼吸核心");
    weekly.push("周一：快走 30 分钟 + 徒手深蹲 3×12");
    weekly.push("周三：弹力带推拉 20 分钟 + 平板支撑");
    weekly.push("周五：拉伸与髋部激活 25 分钟");
    weekly.push("周末：户外散步 40 分钟（可选）");
  } else if (activity === "moderate") {
    workoutPoints.push("维持每周 3–4 次结构化训练，保留 1 天主动恢复");
    workoutPoints.push("力量与有氧交替，避免连续两天高强度");
    weekly.push("周一：全身力量 40 分钟");
    weekly.push("周三：间歇快走/骑行 30 分钟");
    weekly.push("周五：上肢 + 核心 35 分钟");
    weekly.push("周日：轻松有氧或瑜伽 30 分钟");
  } else {
    workoutPoints.push("高强度日与恢复日明确分开，关注睡眠与 soreness");
    workoutPoints.push("力量主项 + 专项有氧，每周至少 1 次完整休息");
    weekly.push("周一：下肢力量 + 冲刺间歇");
    weekly.push("周二：有氧节奏跑/骑行 40 分钟");
    weekly.push("周四：上肢力量 + 核心");
    weekly.push("周六：长距离有氧或专项技术");
    weekly.push("周日：完全休息或轻度步行");
  }

  if (goal === "shape") {
    workoutPoints.push("加入肩胛稳定、髋铰链与呼吸训练，改善体态");
  }
  if (goal === "endurance") {
    workoutPoints.push("采用 80/20：大部分轻松有氧，少量高强度");
  }

  const lifestylePoints: string[] = [];
  if (sleep === "poor" || sleep === "fair") {
    lifestylePoints.push("固定入睡与起床时间，睡前 1 小时减少屏幕蓝光");
    lifestylePoints.push("咖啡因尽量放在午后 2 点前，晚间改喝温水或无糖花草茶");
    lifestylePoints.push("训练安排偏白天，避免临睡前高强度");
  } else {
    lifestylePoints.push("保持现有睡眠优势，训练日可略微提前入睡 15–30 分钟");
    lifestylePoints.push("每日饮水约 30–35 ml/kg 体重，训练日再补充");
  }
  lifestylePoints.push("每周称重或围度记录不超过 2 次，关注趋势而非单日波动");
  lifestylePoints.push("连续执行 2 周后，根据精力与恢复再微调强度");

  const tags = [
    copy.focus,
    diet === "balanced" ? "均衡餐盘" : DIET_TAG[diet],
    ACTIVITY_TAG[activity],
    sleep === "great" || sleep === "good" ? "睡眠支撑好" : "优先修复睡眠",
  ];

  return {
    title: copy.title,
    summary: `基于你的目标「${GOAL_LABEL[goal]}」、约 ${age} 岁、当前活动水平与饮食偏好，为你生成一套可立即执行的 2 周启动方案。`,
    diet: {
      title: "饮食建议",
      points: dietPoints,
      sampleDay,
    },
    workout: {
      title: "运动安排",
      points: workoutPoints,
      weekly,
    },
    lifestyle: {
      title: "作息与恢复",
      points: lifestylePoints,
    },
    tags,
  };
}

const GOAL_LABEL: Record<NonNullable<Answers["goal"]>, string> = {
  fatloss: "减脂塑形",
  muscle: "增肌力量",
  shape: "体态改善",
  health: "均衡健康",
  endurance: "提升耐力",
};

const DIET_TAG: Record<NonNullable<Answers["diet"]>, string> = {
  balanced: "均衡饮食",
  highprotein: "高蛋白",
  lowcarb: "低碳控糖",
  vegetarian: "素食友好",
  light: "清淡养生",
};

const ACTIVITY_TAG: Record<NonNullable<Answers["activity"]>, string> = {
  sedentary: "久坐起步",
  light: "轻度活动",
  moderate: "中度规律",
  active: "高频运动",
  athlete: "高强度",
};
