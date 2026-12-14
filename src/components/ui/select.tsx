import * as React from "react";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";

const useSafeLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { cn } from "../../utils/index.js";
import { useAnimatedPresence } from "./motion-utils.js";
import {
  resolveFontClass,
  resolveMotionClass,
  resolveOverrideStyle,
  resolveRadiusClass,
  type LhFont,
  type LhMotion,
  type LhRadius,
  type SlotClasses,
  type SlotStyles,
} from "./style-props.js";

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: string;
  disabled?: boolean;
}

export type SelectOption = DropdownOption;
export type SelectVariant = "default" | "filled" | "ghost" | "glass" | "outline";
export type DropdownVariant = SelectVariant;
export type DropdownMenuVariant = "default" | "glass" | "solid";
export type SelectSize = "sm" | "default" | "lg";
export type DropdownSize = SelectSize;

export interface DropdownProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options?: readonly DropdownOption[];
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  autoFocus?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
  maxMenuHeight?: number;
  align?: "stretch" | "start" | "end";
  error?: string;
  variant?: SelectVariant;
  menuVariant?: DropdownMenuVariant;
  selectSize?: SelectSize;
  size?: SelectSize;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  onValueChange?: (value: string, option: DropdownOption) => void;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  classNames?: SlotClasses<
    | "root"
    | "wrapper"
    | "control"
    | "trigger"
    | "value"
    | "placeholder"
    | "chevron"
    | "menu"
    | "search"
    | "option"
    | "optionSelected"
    | "optionLabel"
    | "optionDescription"
    | "check"
    | "empty"
    | "error"
  >;
  styles?: SlotStyles<"root" | "wrapper" | "control" | "trigger" | "menu" | "option">;
}

export type SelectProps = DropdownProps;

const TRIGGER_VARIANT_CLASSES: Record<SelectVariant, string> = {
  default:
    "border border-white/[0.09] bg-surface hover:border-white/[0.16] hover:bg-surface-elevated",
  filled:
    "border border-transparent bg-white/[0.06] hover:bg-white/[0.09]",
  ghost:
    "border border-transparent bg-transparent hover:bg-white/[0.05]",
  glass:
    "border border-white/[0.1] bg-black/45 backdrop-blur-md hover:border-white/[0.18]",
  outline:
    "border border-white/[0.15] bg-transparent hover:border-white/[0.26] hover:bg-white/[0.03]",
};

const MENU_VARIANT_CLASSES: Record<DropdownMenuVariant, string> = {
  default:
    "border border-white/[0.1] bg-[#121216]/95 text-zinc-100 backdrop-blur-xl shadow-(--shadow-elevated)",
  glass:
    "border border-white/[0.12] bg-black/80 text-zinc-100 backdrop-blur-2xl shadow-(--shadow-elevated)",
  solid:
    "border border-white/[0.1] bg-[#141418] text-zinc-100 shadow-(--shadow-elevated)",
};

const SIZE_CLASSES: Record<SelectSize, string> = {
  sm: "min-h-8 py-1 pl-2.5 pr-7 text-xs rounded-md",
  default: "min-h-9 py-1.5 pl-3 pr-8 text-sm rounded-lg",
  lg: "min-h-10 py-2 pl-3.5 pr-9 text-sm rounded-lg",
};

const MENU_SIZE_CLASSES: Record<SelectSize, string> = {
  sm: "p-1 rounded-lg text-xs",
  default: "p-1.5 rounded-xl text-sm",
  lg: "p-1.5 rounded-xl text-sm",
};

const OPTION_SIZE_CLASSES: Record<SelectSize, string> = {
  sm: "px-2 py-1.5 text-xs rounded-md",
  default: "px-2.5 py-2 text-sm rounded-lg",
  lg: "px-3 py-2.5 text-sm rounded-lg",
};

function parseOptionsFromChildren(children: React.ReactNode): DropdownOption[] {
  const result: DropdownOption[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    if (child.type === "option") {
      const props = child.props as {
        value?: string;
        disabled?: boolean;
        children?: React.ReactNode;
      };
      const label =
        typeof props.children === "string" || typeof props.children === "number"
          ? String(props.children)
          : String(props.value ?? "");
      result.push({
        value: String(props.value ?? label),
        label,
        disabled: Boolean(props.disabled),
      });
    }
  });
  return result;
}

const Dropdown = React.forwardRef<HTMLButtonElement, DropdownProps>(
  (
    {
      className,
      classNames,
      styles,
      style,
      options,
      value,
      defaultValue = "",
      placeholder,
      name,
      id,
      disabled = false,
      required = false,
      autoFocus = false,
      searchable = false,
      searchPlaceholder = "Search...",
      emptyMessage = "No matching options.",
      maxMenuHeight = 260,
      align = "stretch",
      error,
      variant = "default",
      menuVariant = "default",
      selectSize,
      size,
      font,
      motion = "snappy",
      radius,
      accentColor,
      onValueChange,
      onChange,
      children,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      tabIndex,
      ...restProps
    },
    ref,
  ) => {
    const resolvedSize: SelectSize = size ?? selectSize ?? "default";
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const currentValue = isControlled ? value : internalValue;

    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [highlightedIndex, setHighlightedIndex] = useState(-1);

    const wrapperRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const listboxId = useId();
    const generatedTriggerId = useId();
    const triggerId = id ?? generatedTriggerId;

    const { shouldRender, isVisible } = useAnimatedPresence(
      open,
      motion === "none" ? 0 : 150,
    );

    const setTriggerRef = useCallback(
      (node: HTMLButtonElement | null) => {
        triggerRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    // Normalize options and extract any disabled empty placeholder option cleanly.
    const { menuOptions, resolvedPlaceholder } = useMemo(() => {
      const raw = options ? [...options] : parseOptionsFromChildren(children);
      let inferredPlaceholder = placeholder ?? "Select...";
      const filtered: DropdownOption[] = [];
      for (const opt of raw) {
        if (opt.value === "" && opt.disabled) {
          if (!placeholder && opt.label) {
            inferredPlaceholder = opt.label;
          }
          continue;
        }
        filtered.push(opt);
      }
      return { menuOptions: filtered, resolvedPlaceholder: inferredPlaceholder };
    }, [options, children, placeholder]);

    const visibleOptions = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      if (!searchable || !q) return menuOptions;
      return menuOptions.filter(
        (opt) =>
          opt.label.toLowerCase().includes(q) ||
          opt.description?.toLowerCase().includes(q),
      );
    }, [menuOptions, searchable, searchQuery]);

    const selectedOption = useMemo(
      () => menuOptions.find((opt) => opt.value === currentValue),
      [menuOptions, currentValue],
    );

    const closeMenu = useCallback((restoreFocus = false) => {
      setOpen(false);
      setSearchQuery("");
      setHighlightedIndex(-1);
      if (restoreFocus) {
        triggerRef.current?.focus();
      }
    }, []);

    const openMenu = useCallback(() => {
      if (disabled) return;
      const selectedIdx = menuOptions.findIndex(
        (o) => o.value === currentValue && !o.disabled,
      );
      const firstEnabledIdx = menuOptions.findIndex((o) => !o.disabled);
      setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : firstEnabledIdx);
      setOpen(true);
    }, [disabled, menuOptions, currentValue]);

    const selectOption = useCallback(
      (opt: DropdownOption) => {
        if (opt.disabled) return;
        if (!isControlled) {
          setInternalValue(opt.value);
        }
        onValueChange?.(opt.value, opt);
        if (onChange) {
          const target = {
            value: opt.value,
            name: name ?? "",
          } as unknown as EventTarget & HTMLSelectElement;
          onChange({
            target,
            currentTarget: target,
          } as React.ChangeEvent<HTMLSelectElement>);
        }
        closeMenu(true);
      },
      [isControlled, onValueChange, onChange, name, closeMenu],
    );

    const updatePosition = useCallback(() => {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if (!trigger || !menu) return;

      const rect = trigger.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const gap = 6;

      const spaceBelow = vh - rect.bottom - gap - 8;
      const spaceAbove = rect.top - gap - 8;
      const openUp = spaceBelow < Math.min(200, maxMenuHeight) && spaceAbove > spaceBelow;

      const width = Math.min(Math.max(rect.width, align === "stretch" ? rect.width : 180), vw - 16);
      let left = align === "end" ? rect.right - width : rect.left;
      if (left + width > vw - 8) left = vw - width - 8;
      if (left < 8) left = 8;

      const availHeight = Math.max(120, Math.min(maxMenuHeight, openUp ? spaceAbove : spaceBelow));

      menu.style.position = "fixed";
      menu.style.width = align === "stretch" ? `${rect.width}px` : "auto";
      menu.style.minWidth = `${rect.width}px`;
      menu.style.maxWidth = `${vw - 16}px`;
      menu.style.left = `${left}px`;
      menu.style.maxHeight = `${availHeight}px`;

      if (openUp) {
        menu.style.top = "auto";
        menu.style.bottom = `${vh - rect.top + gap}px`;
        menu.style.transformOrigin = "bottom center";
        menu.dataset.side = "top";
      } else {
        menu.style.bottom = "auto";
        menu.style.top = `${rect.bottom + gap}px`;
        menu.style.transformOrigin = "top center";
        menu.dataset.side = "bottom";
      }
    }, [align, maxMenuHeight]);

    // Sync top-layer popover visibility + viewport geometry before paint without calling setState.
    useSafeLayoutEffect(() => {
      const menu = menuRef.current;
      if (!shouldRender || !menu) return;

      if (typeof menu.showPopover === "function") {
        try {
          if (!menu.matches(":popover-open")) {
            menu.showPopover();
          }
        } catch {
          // Safe fallback to fixed z-index positioning if popover is unsupported.
        }
      }

      updatePosition();

      if (open && searchable) {
        requestAnimationFrame(() => searchInputRef.current?.focus());
      }

      const handleReposition = () => updatePosition();
      window.addEventListener("resize", handleReposition, { passive: true });
      window.addEventListener("scroll", handleReposition, { capture: true, passive: true });

      return () => {
        window.removeEventListener("resize", handleReposition);
        window.removeEventListener("scroll", handleReposition, { capture: true });
      };
    }, [shouldRender, open, searchable, updatePosition]);

    useEffect(() => {
      const menu = menuRef.current;
      if (shouldRender || !menu) return;
      if (typeof menu.hidePopover === "function") {
        try {
          if (menu.matches(":popover-open")) {
            menu.hidePopover();
          }
        } catch {
          // Ignore already hidden popover.
        }
      }
    }, [shouldRender]);

    useEffect(() => {
      if (!open) return;

      const handlePointerDown = (e: PointerEvent) => {
        const target = e.target as Node;
        if (
          wrapperRef.current &&
          !wrapperRef.current.contains(target) &&
          menuRef.current &&
          !menuRef.current.contains(target)
        ) {
          closeMenu(false);
        }
      };

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          closeMenu(true);
        }
      };

      document.addEventListener("pointerdown", handlePointerDown);
      window.addEventListener("keydown", handleEscape, { capture: true });
      return () => {
        document.removeEventListener("pointerdown", handlePointerDown);
        window.removeEventListener("keydown", handleEscape, { capture: true });
      };
    }, [open, closeMenu]);

    const moveHighlight = (step: 1 | -1) => {
      if (visibleOptions.length === 0) return;
      let idx = highlightedIndex;
      for (let i = 0; i < visibleOptions.length; i++) {
        idx =
          idx < 0
            ? step > 0
              ? 0
              : visibleOptions.length - 1
            : (idx + step + visibleOptions.length) % visibleOptions.length;
        if (!visibleOptions[idx].disabled) {
          setHighlightedIndex(idx);
          return;
        }
      }
    };

    const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (disabled) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!open) openMenu();
        else moveHighlight(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!open) openMenu();
        else moveHighlight(-1);
      } else if (e.key === "Home" && open) {
        e.preventDefault();
        const first = visibleOptions.findIndex((o) => !o.disabled);
        if (first >= 0) setHighlightedIndex(first);
      } else if (e.key === "End" && open) {
        e.preventDefault();
        for (let i = visibleOptions.length - 1; i >= 0; i--) {
          if (!visibleOptions[i].disabled) {
            setHighlightedIndex(i);
            break;
          }
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!open) {
          openMenu();
        } else if (highlightedIndex >= 0 && visibleOptions[highlightedIndex]) {
          selectOption(visibleOptions[highlightedIndex]);
        }
      } else if (e.key === "Tab" && open) {
        closeMenu(false);
      }
    };

    const stateClasses = error
      ? "border-destructive/80 focus-visible:border-destructive focus-visible:ring-2 focus-visible:ring-destructive/30"
      : open
      ? "border-(--lh-accent)/80 ring-2 ring-(--lh-accent)/25"
      : "focus-visible:border-(--lh-accent)/80 focus-visible:ring-2 focus-visible:ring-(--lh-accent)/25";

    const rootStyle = resolveOverrideStyle({ accentColor, font, style: styles?.root });
    const activeDescendantId =
      open && highlightedIndex >= 0 && visibleOptions[highlightedIndex]
        ? `${listboxId}-opt-${highlightedIndex}`
        : undefined;

    return (
      <div
        ref={wrapperRef}
        style={rootStyle}
        className={cn("w-full flex flex-col gap-1.5", classNames?.root)}
        {...restProps}
      >
        <div
          style={styles?.wrapper}
          className={cn("relative w-full", classNames?.wrapper)}
        >
          {(name || required) && (
            <input
              type="text"
              tabIndex={-1}
              aria-hidden="true"
              name={name}
              required={required}
              value={currentValue}
              onChange={() => {}}
              className="pointer-events-none absolute inset-0 h-0 w-0 opacity-0"
            />
          )}

          <button
            ref={setTriggerRef}
            id={triggerId}
            type="button"
            role="combobox"
            disabled={disabled}
            autoFocus={autoFocus}
            tabIndex={tabIndex}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-activedescendant={activeDescendantId}
            aria-invalid={Boolean(error) || undefined}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            onClick={() => (open ? closeMenu(false) : openMenu())}
            onKeyDown={handleTriggerKeyDown}
            style={{
              ...(styles?.control ?? {}),
              ...(styles?.trigger ?? {}),
              ...(style ?? {}),
            }}
            className={cn(
              "w-full relative flex items-center justify-between gap-2 text-left font-medium text-zinc-100 shadow-xs outline-none cursor-pointer",
              "disabled:cursor-not-allowed disabled:opacity-45",
              resolveMotionClass(motion),
              TRIGGER_VARIANT_CLASSES[variant],
              SIZE_CLASSES[resolvedSize],
              stateClasses,
              resolveFontClass(font),
              resolveRadiusClass(radius),
              classNames?.control,
              classNames?.trigger,
              className,
            )}
          >
            <span
              className={cn(
                "flex items-center gap-2 min-w-0 truncate",
                selectedOption ? classNames?.value : cn("text-zinc-500 font-normal", classNames?.placeholder),
              )}
            >
              {selectedOption?.icon && (
                <span className="shrink-0 text-zinc-400" aria-hidden="true">
                  {selectedOption.icon}
                </span>
              )}
              <span className="truncate">
                {selectedOption ? selectedOption.label : resolvedPlaceholder}
              </span>
            </span>

            <svg
              className={cn(
                "pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 transition-transform duration-200",
                open && "rotate-180 text-zinc-200",
                classNames?.chevron,
              )}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {shouldRender && (
            <div
              ref={menuRef}
              popover="manual"
              role="listbox"
              id={listboxId}
              style={{
                ...(styles?.menu ?? {}),
                ...resolveOverrideStyle({ accentColor, font }),
              }}
              className={cn(
                "lh-dropdown-menu z-50 flex flex-col overflow-hidden transition-all duration-150 ease-(--ease-snappy)",
                isVisible
                  ? "opacity-100 scale-100 translate-y-0"
                  : "opacity-0 scale-95 -translate-y-1 pointer-events-none",
                MENU_VARIANT_CLASSES[menuVariant],
                MENU_SIZE_CLASSES[resolvedSize],
                resolveFontClass(font),
                resolveRadiusClass(radius),
                classNames?.menu,
              )}
            >
              {searchable && (
                <div className="p-1 pb-1.5 border-b border-white/[0.08] mb-1">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    placeholder={searchPlaceholder}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setHighlightedIndex(0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        moveHighlight(1);
                      } else if (e.key === "ArrowUp") {
                        e.preventDefault();
                        moveHighlight(-1);
                      } else if (e.key === "Enter" && highlightedIndex >= 0 && visibleOptions[highlightedIndex]) {
                        e.preventDefault();
                        selectOption(visibleOptions[highlightedIndex]);
                      }
                    }}
                    className={cn(
                      "w-full rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-(--lh-accent)/70",
                      classNames?.search,
                    )}
                  />
                </div>
              )}

              <div className="overflow-y-auto flex-1 space-y-0.5">
                {visibleOptions.length === 0 ? (
                  <div
                    className={cn(
                      "px-2.5 py-3 text-center text-xs text-zinc-500",
                      classNames?.empty,
                    )}
                  >
                    {emptyMessage}
                  </div>
                ) : (
                  visibleOptions.map((opt, idx) => {
                    const isSelected = opt.value === currentValue;
                    const isHighlighted = idx === highlightedIndex;

                    return (
                      <button
                        key={opt.value}
                        id={`${listboxId}-opt-${idx}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={opt.disabled}
                        style={styles?.option}
                        onMouseEnter={() => !opt.disabled && setHighlightedIndex(idx)}
                        onClick={() => selectOption(opt)}
                        className={cn(
                          "w-full flex items-center justify-between gap-2 text-left transition-colors cursor-pointer",
                          "disabled:opacity-40 disabled:cursor-not-allowed",
                          OPTION_SIZE_CLASSES[resolvedSize],
                          isSelected
                            ? cn("bg-(--lh-accent)/15 text-white font-medium", classNames?.optionSelected)
                            : isHighlighted
                            ? "bg-white/[0.08] text-white"
                            : "text-zinc-300 hover:bg-white/[0.06] hover:text-zinc-100",
                          classNames?.option,
                        )}
                      >
                        <span className="flex items-center gap-2 min-w-0 flex-1">
                          {opt.icon && (
                            <span className="shrink-0 text-zinc-400" aria-hidden="true">
                              {opt.icon}
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className={cn("block truncate", classNames?.optionLabel)}>
                              {opt.label}
                            </span>
                            {opt.description && (
                              <span
                                className={cn(
                                  "block truncate text-[11px] text-zinc-500",
                                  classNames?.optionDescription,
                                )}
                              >
                                {opt.description}
                              </span>
                            )}
                          </span>
                        </span>

                        <span className="flex items-center gap-1.5 shrink-0">
                          {opt.badge && (
                            <span className="rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
                              {opt.badge}
                            </span>
                          )}
                          {isSelected && (
                            <svg
                              viewBox="0 0 16 16"
                              fill="none"
                              aria-hidden="true"
                              className={cn("h-3.5 w-3.5 text-(--lh-accent)", classNames?.check)}
                            >
                              <path
                                d="M3.5 8.5l3 3 6-6.5"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {error && (
          <p className={cn("text-xs font-medium text-red-400 lh-enter-up", classNames?.error)}>
            {error}
          </p>
        )}
      </div>
    );
  },
);
Dropdown.displayName = "Dropdown";

const Select = Dropdown;

export interface DropdownFieldProps extends DropdownProps {
  label?: string;
  labelExtra?: React.ReactNode;
  hint?: string;
  inline?: boolean;
  layout?: "stacked" | "inline";
  containerClassName?: string;
  classNames?: DropdownProps["classNames"] &
    SlotClasses<"field" | "header" | "label" | "labelExtra" | "hint">;
}

export type SelectFieldProps = DropdownFieldProps;

const DropdownField = React.forwardRef<HTMLButtonElement, DropdownFieldProps>(
  (
    {
      label = "",
      labelExtra,
      hint,
      inline = false,
      layout,
      id,
      containerClassName,
      classNames,
      font,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const fieldId = id ?? `${slug || "field"}-${generatedId}`;
    const isInline = layout ? layout === "inline" : inline;

    if (isInline) {
      return (
        <div
          className={cn(
            "flex items-center gap-2.5",
            resolveFontClass(font),
            classNames?.field,
            containerClassName,
          )}
        >
          {label && (
            <label
              htmlFor={fieldId}
              className={cn("shrink-0 text-xs font-medium text-zinc-400", classNames?.label)}
            >
              {label}
            </label>
          )}
          <Dropdown id={fieldId} ref={ref} font={font} classNames={classNames} {...props} />
        </div>
      );
    }

    return (
      <div
        className={cn(
          "space-y-1.5",
          resolveFontClass(font),
          classNames?.field,
          containerClassName,
        )}
      >
        {(label || labelExtra) && (
          <div className={cn("flex items-center justify-between gap-2", classNames?.header)}>
            {label && (
              <label
                htmlFor={fieldId}
                className={cn("block text-xs font-medium text-zinc-300", classNames?.label)}
              >
                {label}
              </label>
            )}
            {labelExtra && <span className={classNames?.labelExtra}>{labelExtra}</span>}
          </div>
        )}
        <Dropdown id={fieldId} ref={ref} font={font} classNames={classNames} {...props} />
        {hint && <p className={cn("text-[11px] text-zinc-500", classNames?.hint)}>{hint}</p>}
      </div>
    );
  },
);
DropdownField.displayName = "DropdownField";

const SelectField = DropdownField;

export { Dropdown, DropdownField, Select, SelectField };
