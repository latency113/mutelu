'use client';

import * as Select from '@radix-ui/react-select';
import { ChevronDown, ChevronUp, Check } from 'lucide-react';
import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectDropdownProps {
  value: string;
  onValueChange: (val: string) => void;
  placeholder: string;
  options: SelectOption[];
  ariaLabel?: string;
  className?: string;
}

export default function SelectDropdown({
  value,
  onValueChange,
  placeholder,
  options,
  ariaLabel,
  className = '',
}: SelectDropdownProps) {
  return (
    <Select.Root value={value} onValueChange={onValueChange}>
      <Select.Trigger
        aria-label={ariaLabel || placeholder}
        className={`group flex w-full cursor-pointer items-center justify-between rounded-lg border border-line bg-background px-3 py-2.5 text-xs font-medium text-ink transition-colors hover:border-line-strong focus:border-line-strong focus:outline-none focus:ring-1 focus:ring-accent/30 data-[placeholder]:text-faint sm:text-sm ${className}`}
      >
        <span className="flex-1 truncate text-center">
          <Select.Value placeholder={placeholder} />
        </span>
        <Select.Icon asChild>
          <ChevronDown
            className="ml-1 h-4 w-4 shrink-0 text-faint transition-transform duration-200 group-data-[state=open]:rotate-180"
            strokeWidth={1.5}
          />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-w-[95vw] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-line bg-surface text-ink shadow-2xl animate-in fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2"
        >
          <Select.ScrollUpButton className="flex h-6 cursor-default items-center justify-center bg-surface text-faint">
            <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Select.ScrollUpButton>

          <Select.Viewport className="max-h-56 overflow-y-auto p-1">
            {options.map((opt) => (
              <Select.Item
                key={opt.value}
                value={opt.value}
                className="relative flex cursor-pointer select-none items-center justify-between rounded-md px-3 py-2 text-xs font-medium text-muted outline-none transition-colors data-[highlighted]:bg-surface-2 data-[highlighted]:text-ink data-[state=checked]:text-accent sm:text-sm"
              >
                <Select.ItemText>{opt.label}</Select.ItemText>
                <Select.ItemIndicator className="ml-2 inline-flex items-center text-accent">
                  <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>

          <Select.ScrollDownButton className="flex h-6 cursor-default items-center justify-center bg-surface text-faint">
            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
