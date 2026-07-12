import { cn } from "@/lib/utils";
import { getXPProgress, getLevelColor } from "@/lib/utils";

interface XPBarProps {
  xp: number;
  xpToNext: number;
  level: number;
  name: string;
  icon?: React.ReactNode;
  className?: string;
  compact?: boolean;
}

export default function XPBar({
  xp,
  xpToNext,
  level,
  name,
  icon,
  className,
  compact = false,
}: XPBarProps) {
  const progress = getXPProgress(xp, xpToNext);
  const color = getLevelColor(level);

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon && <span className="text-lg">{icon}</span>}
          <span className={cn("font-medium text-white", compact ? "text-sm" : "text-base")}>
            {name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#a1a1a1]">
            {xp}/{xpToNext} XP
          </span>
          <span
            className="level-badge text-[10px]"
            style={{ background: `linear-gradient(135deg, ${color}, #9c27b0)` }}
          >
            Lv.{level}
          </span>
        </div>
      </div>
      <div className="h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
        <div
          className="xp-bar-fill h-full rounded-full"
          style={{
            width: `${progress}%`,
            background: `linear-gradient(90deg, ${color} 0%, #f472b6 100%)`,
          }}
        />
      </div>
    </div>
  );
}
