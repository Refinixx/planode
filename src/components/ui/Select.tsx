"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectOption = {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
};

type RawOption = string | SelectOption;

interface SelectProps {
  /** Kept on the hidden native select for labels, forms and tests. */
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: RawOption[];
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  variant?: "field" | "pill" | "compact";
  className?: string;
  panelClassName?: string;
  leadingIcon?: ReactNode;
  align?: "left" | "right";
  minPanelWidth?: number;
  maxPanelWidth?: number;
}

/**
 * Modern accessible select: a styled trigger with an anchored, keyboard-friendly
 * listbox rendered in a portal (so it never clips inside modals or tables).
 * A visually-hidden native <select> preserves the original id/value/onChange.
 */
export function Select({
  id,
  value,
  onChange,
  options,
  placeholder = "Select…",
  disabled = false,
  ariaLabel,
  variant = "field",
  className,
  panelClassName,
  leadingIcon,
  align = "left",
  minPanelWidth = 220,
  maxPanelWidth = 440,
}: SelectProps) {
  const opts = useMemo<SelectOption[]>(
    () =>
      options.map((option) =>
        typeof option === "string" ? { value: option, label: option } : option,
      ),
    [options],
  );
  const optionsRef = useRef(opts);
  optionsRef.current = opts;

  const uid = useId();
  const listboxId = `${uid}-listbox`;
  const optionId = (index: number) => `${uid}-option-${index}`;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const setActive = useCallback((index: number) => {
    activeIndexRef.current = index;
    setActiveIndex(index);
  }, []);
  const [coords, setCoords] = useState<{ left: number; top: number; width: number; maxHeight: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typeaheadRef = useRef({ buffer: "", timer: 0 as number | ReturnType<typeof setTimeout> });

  const selectedIndex = opts.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? opts[selectedIndex] : undefined;
  const firstEnabled = opts.findIndex((option) => !option.disabled);
  const lastEnabled = (() => {
    for (let i = opts.length - 1; i >= 0; i--) if (!opts[i].disabled) return i;
    return -1;
  })();

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw < 640;

    let width = Math.min(Math.max(rect.width, minPanelWidth), maxPanelWidth, vw - 24);
    if (mobile) width = vw - 24;
    let left = align === "right" ? rect.right - width : rect.left;
    if (mobile) left = 12;
    left = Math.min(Math.max(12, left), vw - width - 12);

    const gap = 8;
    const count = optionsRef.current.length;
    const hasDescriptions = optionsRef.current.some((o) => Boolean(o.description));
    const estimatedHeight = Math.min(320, count * (hasDescriptions ? 58 : 44) + 16);
    const spaceBelow = vh - rect.bottom - gap - 12;
    const spaceAbove = rect.top - gap - 12;
    const openUp = spaceBelow < Math.min(estimatedHeight, 190) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(320, openUp ? spaceAbove : spaceBelow));
    const top = openUp
      ? Math.max(12, rect.top - gap - Math.min(estimatedHeight, maxHeight))
      : Math.min(rect.bottom + gap, vh - 12 - maxHeight);
    setCoords({ left, top, width, maxHeight });
  }, [align, maxPanelWidth, minPanelWidth]);

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open, updatePosition]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  const openMenu = useCallback(
    (index?: number) => {
      if (disabled) return;
      const selectedIdx = optionsRef.current.findIndex((option) => option.value === value);
      const start = index ?? (selectedIdx >= 0 ? selectedIdx : firstEnabled);
      setActive(start >= 0 ? start : 0);
      setOpen(true);
    },
    [disabled, firstEnabled, setActive, value],
  );

  const choose = useCallback(
    (index: number) => {
      const option = optionsRef.current[index];
      if (!option || option.disabled) return;
      onChange(option.value);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [onChange],
  );

  const moveActive = useCallback(
    (direction: 1 | -1) => {
      const list = optionsRef.current;
      if (list.length === 0) return;
      let index = activeIndexRef.current;
      for (let step = 0; step < list.length; step++) {
        index = (index + direction + list.length) % list.length;
        if (!list[index].disabled) {
          setActive(index);
          return;
        }
      }
    },
    [setActive],
  );

  // While open: close on outside press, keep anchored on scroll/resize.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        // Close only the dropdown and keep an enclosing modal open.
        event.preventDefault();
        event.stopPropagation();
        closeMenu(document.activeElement === triggerRef.current || panelRef.current?.contains(document.activeElement));
      }
    };
    const handleScroll = (event: Event) => {
      const target = event.target as Node | null;
      if (target && panelRef.current?.contains(target)) return;
      updatePosition();
    };
    const handleResize = () => updatePosition();

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [open, closeMenu, updatePosition]);

  // Keep the highlighted option visible.
  useEffect(() => {
    if (!open) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-option-index="${activeIndex}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  const handleTypeahead = (key: string) => {
    const state = typeaheadRef.current;
    clearTimeout(state.timer);
    state.buffer += key.toLowerCase();
    state.timer = setTimeout(() => {
      state.buffer = "";
    }, 650);
    const list = optionsRef.current;
    const prev = activeIndexRef.current;
    const start = (prev + (state.buffer.length > 1 ? 0 : 1)) % Math.max(list.length, 1);
    for (let step = 0; step < list.length; step++) {
      const index = (start + step) % list.length;
      const option = list[index];
      if (!option.disabled && option.label.toLowerCase().startsWith(state.buffer)) {
        setActive(index);
        break;
      }
    }
  };

  const onTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMenu();
      }
      return;
    }
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Home":
        event.preventDefault();
        if (firstEnabled >= 0) setActive(firstEnabled);
        break;
      case "End":
        event.preventDefault();
        if (lastEnabled >= 0) setActive(lastEnabled);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(activeIndexRef.current);
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          handleTypeahead(event.key);
        }
    }
  };

  const triggerClasses = cn(
    "group inline-flex items-center gap-2.5 text-left transition outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:border-line disabled:bg-canvas/70 disabled:text-muted disabled:shadow-none",
    variant === "field" &&
      "w-full justify-between rounded-2xl border border-line bg-white px-4 py-3 text-sm font-semibold text-ink shadow-[0_1px_0_rgba(20,20,43,0.02)] hover:border-primary/40",
    variant === "pill" &&
      "w-full justify-between rounded-full border border-line bg-white px-4 py-2.5 text-sm font-bold text-ink shadow-[0_1px_2px_rgba(20,20,43,0.04)] hover:border-primary/40",
    variant === "compact" &&
      "max-w-full justify-between rounded-full border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink-soft shadow-[0_1px_2px_rgba(20,20,43,0.04)] hover:border-primary/40 hover:text-ink",
    open && "border-primary/50 ring-4 ring-primary/10",
  );

  return (
    <div
      className={cn(
        "relative",
        variant === "field" ? "block w-full" : "inline-flex max-w-full",
        className,
      )}
      data-select-root
    >
      {/* Native control kept for label htmlFor, form semantics and automation. */}
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        data-select-native
        onFocus={() => {
          if (document.activeElement !== triggerRef.current) triggerRef.current?.focus();
        }}
      >
        {opts.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>

      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={onTriggerKeyDown}
        className={triggerClasses}
        data-select-trigger={id ?? ariaLabel ?? ""}
      >
        {leadingIcon && (
          <span className="shrink-0 text-muted transition group-hover:text-primary">{leadingIcon}</span>
        )}
        <span className={cn("min-w-0 flex-1 truncate", selected ? "text-current" : "text-muted")}>
          {selected ? selected.label : placeholder}
        </span>
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full bg-canvas text-muted transition duration-200 group-hover:bg-[#F1EEFF] group-hover:text-primary",
            variant === "compact" ? "size-5" : "size-6",
            open && "bg-[#F1EEFF] text-primary",
          )}
        >
          <ChevronDown
            className={cn(
              "transition-transform duration-200",
              variant === "compact" ? "size-3" : "size-3.5",
              open && "rotate-180",
            )}
            strokeWidth={2.4}
          />
        </span>
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={panelRef}
            className={cn(
              "dropdown-panel fixed z-[130] overflow-hidden rounded-[20px] border border-line bg-white p-1.5 shadow-[0_26px_64px_-26px_rgba(20,20,43,0.42)]",
              panelClassName,
            )}
            style={{ left: coords.left, top: coords.top, width: coords.width }}
            data-select-panel={id ?? ariaLabel ?? ""}
          >
            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              tabIndex={-1}
              data-lenis-prevent
              className="overscroll-contain overflow-y-auto p-0.5 outline-none"
              style={{ maxHeight: coords.maxHeight - 14 }}
            >
              {opts.length === 0 ? (
                <p className="px-3 py-3 text-sm font-medium text-muted">No options available</p>
              ) : (
                opts.map((option, index) => {
                  const isSelected = option.value === value;
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={option.value}
                      id={optionId(index)}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={option.disabled || undefined}
                      disabled={option.disabled}
                      tabIndex={-1}
                      data-select-option={option.value}
                      data-option-index={index}
                      onMouseEnter={() => !option.disabled && setActive(index)}
                      onClick={() => choose(index)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-left text-sm transition-colors",
                        isSelected
                          ? "bg-[#F3F0FF] font-bold text-primary-deep"
                          : isActive
                            ? "bg-canvas font-semibold text-ink"
                            : "font-semibold text-ink-soft",
                        option.disabled && "cursor-not-allowed opacity-45",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{option.label}</span>
                        {option.description && (
                          <span className="mt-0.5 block truncate text-[11px] font-medium text-muted">
                            {option.description}
                          </span>
                        )}
                      </span>
                      {isSelected && <Check className="size-4 shrink-0 text-primary" strokeWidth={2.6} />}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
