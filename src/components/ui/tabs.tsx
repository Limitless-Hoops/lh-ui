export interface TabItem {
  id: string;
  label: string;
}

export interface TabsProps {
  items: TabItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  orientation?: "horizontal" | "vertical" | "responsive";
  ariaLabel?: string;
  className?: string;
}

export function Tabs({
  items,
  activeTab,
  onTabChange,
  orientation = "responsive",
  ariaLabel = "Navigation tabs",
  className = "",
}: TabsProps) {
  const layoutClass =
    orientation === "vertical"
      ? "flex flex-col gap-2"
      : orientation === "horizontal"
        ? "flex flex-row gap-2 overflow-x-auto pb-2"
        : "flex lg:flex-col gap-2 overflow-x-auto pb-4 lg:pb-0";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${layoutClass} ${className}`.trim()}
    >
      {items.map((tab) => {
        const isSelected = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onTabChange(tab.id)}
            className={`cursor-pointer whitespace-nowrap rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isSelected
                ? "bg-primary/20 text-white border-primary/50"
                : "text-white/60 hover:bg-white/5 hover:text-white border-transparent"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
