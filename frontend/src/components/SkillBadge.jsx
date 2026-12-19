import { getSkillCategoryColor } from "../lib/utils";

export default function SkillBadge({ skill, size = "sm", showCategory = false, missing = false }) {
  const colorClass = missing
    ? "bg-rose-500/10 text-rose-400 border-rose-500/20 line-through opacity-60"
    : getSkillCategoryColor(skill.category);

  const sizeClass = size === "xs"
    ? "text-xs px-2 py-0.5"
    : "text-xs px-2.5 py-1";

  return (
    <span className={`skill-tag inline-flex items-center gap-1 rounded-lg border font-medium ${colorClass} ${sizeClass}`}>
      {skill.skill_name}
      {showCategory && (
        <span className="opacity-60 text-[10px]">·{skill.category}</span>
      )}
    </span>
  );
}
