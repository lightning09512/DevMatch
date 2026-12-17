'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface DropdownOption<TValue extends string = string> {
  value: TValue;
  label: string;
  hint?: string;
}

interface FilterDropdownProps<TValue extends string> {
  value: TValue;
  options: readonly DropdownOption<TValue>[];
  onChange: (value: TValue) => void;
  defaultValue?: TValue;
  icon?: ReactNode;
  variant?: 'pill' | 'hero';
  align?: 'left' | 'right';
}

export function FilterDropdown<TValue extends string>({
  value,
  options,
  onChange,
  defaultValue,
  icon,
  variant = 'pill',
  align = 'left',
}: FilterDropdownProps<TValue>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];
  const isFiltered = defaultValue !== undefined && value !== defaultValue;

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const triggerClass =
    variant === 'hero'
      ? 'flex h-11 w-full items-center justify-between gap-2 rounded bg-white px-3 text-sm font-medium text-[#121212] transition-colors hover:bg-neutral-50'
      : `inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
          isFiltered
            ? 'border-[#ED1B2F] bg-[#FFF8F8] text-[#ED1B2F]'
            : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400'
        }`;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={triggerClass}
      >
        <span className="flex items-center gap-1.5 truncate">
          {icon}
          <span className="truncate">{selectedOption?.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${variant === 'hero' ? 'text-neutral-500' : ''}`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-1.5 min-w-[210px] rounded-lg border border-neutral-200 bg-white p-1.5 shadow-xl ring-1 ring-black/5 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                  active
                    ? 'bg-[#FFF5F5] font-semibold text-[#ED1B2F]'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <div>
                  <p>{opt.label}</p>
                  {opt.hint && (
                    <p className="mt-0.5 text-[11px] font-normal text-neutral-400">
                      {opt.hint}
                    </p>
                  )}
                </div>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#ED1B2F]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
