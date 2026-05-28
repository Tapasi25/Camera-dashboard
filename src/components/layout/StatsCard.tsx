interface StatsCardProps {
  label: string;
  value: number | string;
  sub: string;
  color: "blue" | "green" | "orange" | "red" | "purple";
}

const colorMap: Record<StatsCardProps["color"], string> = {
  blue:   "text-blue-600",
  green:  "text-green-600",
  orange: "text-orange-600",
  red:    "text-red-600",
  purple: "text-violet-600",
};

const StatsCard = ({ label, value, sub, color }: StatsCardProps) => {
  return (
    <div className="
      flex flex-col justify-center items-start
      min-h-[96px] sm:h-[110px] w-full px-4 sm:px-6
      border-b sm:border-r border-gray-100 dark:border-dark-border last:border-b-0 xl:last:border-r-0
      rounded-lg transition-all duration-200
      hover:bg-[#f3f5ff] dark:hover:bg-dark-hover
    ">
      {/* Label */}
      <p className="text-[12.5px] font-medium mb-1 tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>

      {/* Value */}
      <p className={`text-[32px] font-semibold leading-tight mb-0.5 ${colorMap[color]}`}>
        {value}
      </p>

      {/* Sub */}
      <p className="text-[11.5px] text-gray-400 dark:text-gray-500">
        {sub}
      </p>
    </div>
  );
};

export default StatsCard;
