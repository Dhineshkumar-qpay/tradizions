"use client";

import React from "react";
import { SlidersHorizontal, ChevronDown, Check } from "lucide-react";

interface FilterHeaderProps {
  title?: string;
  resetLabel?: string;
  onReset: () => void;
}

/** Minimalist filter header with sliders icon and underlined RESET action. */
export function FilterHeader({
  title = "Filter",
  resetLabel = "RESET",
  onReset,
}: FilterHeaderProps) {
  return (
    <div className="flex items-center justify-between pb-3.5 border-b border-stone-200">
      <div className="flex items-center gap-2 text-stone-900">
        <span className="text-[15px] font-medium tracking-tight">{title}</span>
        <SlidersHorizontal className="w-4 h-4 text-stone-800" />
      </div>
      <button
        type="button"
        onClick={onReset}
        className="text-[11px] font-semibold uppercase tracking-wider text-stone-800 underline underline-offset-4 hover:text-[var(--olive)] transition-colors cursor-pointer"
      >
        {resetLabel}
      </button>
    </div>
  );
}

interface FilterAccordionProps {
  title: string;
  activeSummary?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/** Thin bottom-bordered accordion filter section with optional active value hint. */
export function FilterAccordion({
  title,
  activeSummary,
  defaultOpen = false,
  children,
}: FilterAccordionProps) {
  return (
    <details className="group border-b border-stone-200" open={defaultOpen}>
      <summary className="flex items-center justify-between py-4 cursor-pointer list-none select-none hover:text-[var(--olive)] transition-colors">
        <span className="text-[15px] font-normal text-stone-900 group-hover:text-[var(--olive)]">
          {title}
        </span>
        <div className="flex items-center gap-2.5 min-w-0">
          {activeSummary ? (
            <span className="text-xs text-stone-400 truncate max-w-[115px]">
              {activeSummary}
            </span>
          ) : null}
          <ChevronDown className="w-4 h-4 text-stone-800 shrink-0 transition-transform duration-200 group-open:rotate-180" />
        </div>
      </summary>
      <div className="pb-4 pt-1 space-y-2.5">{children}</div>
    </details>
  );
}

interface FilterOptionRowProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  rightText?: string;
}

/** Rounded-square checkbox row styled after the minimalist Filter sidebar reference. */
export function FilterOptionRow({
  label,
  selected,
  onClick,
  rightText,
}: FilterOptionRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center justify-between gap-3 py-0.5 text-left group/opt cursor-pointer"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={`w-5 h-5 rounded-[5px] flex items-center justify-center shrink-0 transition-all ${
            selected
              ? "bg-[var(--orange)] border border-[var(--orange)] text-white shadow-xs"
              : "bg-white border border-stone-200 group-hover/opt:border-stone-400"
          }`}
        >
          {selected ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : null}
        </span>
        <span
          className={`text-[13.5px] truncate transition-colors ${
            selected
              ? "font-medium text-stone-950"
              : "font-normal text-stone-700 group-hover/opt:text-stone-950"
          }`}
        >
          {label}
        </span>
      </div>
      {rightText ? (
        <span className="text-xs text-stone-400 tabular-nums shrink-0">
          {rightText}
        </span>
      ) : null}
    </button>
  );
}

const SORT_OPTIONS = [
  { id: "", label: "Default" },
  { id: "lowToHigh", label: "Price: Low to High" },
  { id: "highToLow", label: "Price: High to Low" },
];

const PRICE_OPTIONS = [
  { id: "", label: "All Prices" },
  { id: "under500", label: "Under ₹500" },
  { id: "500to1000", label: "₹500 to ₹1000" },
  { id: "1000to1500", label: "₹1000 to ₹1500" },
  { id: "above1500", label: "Above ₹1500" },
];

interface SortPriceFilterPanelProps {
  sortBy: string;
  priceRange: string;
  onSortChange: (value: string) => void;
  onPriceChange: (value: string) => void;
  onReset: () => void;
}

/** Shared Sort By & Price Range accordion panel for catalog pages. */
export function SortPriceFilterPanel({
  sortBy,
  priceRange,
  onSortChange,
  onPriceChange,
  onReset,
}: SortPriceFilterPanelProps) {
  const activeSortLabel = sortBy
    ? SORT_OPTIONS.find((item) => item.id === sortBy)?.label
    : undefined;
  const activePriceLabel = priceRange
    ? PRICE_OPTIONS.find((item) => item.id === priceRange)?.label
    : undefined;

  return (
    <div>
      <FilterHeader title="Filter" resetLabel="RESET" onReset={onReset} />

      <FilterAccordion
        title="Sort By"
        activeSummary={activeSortLabel}
        defaultOpen
      >
        {SORT_OPTIONS.map((item) => (
          <FilterOptionRow
            key={item.id || "default"}
            label={item.label}
            selected={sortBy === item.id}
            onClick={() => onSortChange(item.id)}
          />
        ))}
      </FilterAccordion>

      <FilterAccordion
        title="Price Range"
        activeSummary={activePriceLabel}
        defaultOpen
      >
        {PRICE_OPTIONS.map((item) => (
          <FilterOptionRow
            key={item.id || "all-prices"}
            label={item.label}
            selected={priceRange === item.id}
            onClick={() => onPriceChange(item.id)}
          />
        ))}
      </FilterAccordion>
    </div>
  );
}
