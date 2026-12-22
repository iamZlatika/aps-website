import { Check, ChevronDown } from "lucide-react";
import { type Ref } from "react";

import { useListbox } from "@/shared/hooks/useListbox";
import { cn } from "@/shared/lib/utils";

type SelectOption = {
  value: number;
  label: string;
};

interface SelectFieldProps {
  id: string;
  /** Id of the visible label element. */
  labelId: string;
  value: number | null;
  options: SelectOption[];
  placeholder: string;
  onChange: (value: number) => void;
  onBlur?: () => void;
  invalid?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/** Dropdown drawn by us: the browser's own list can't be positioned or styled. */
export const SelectField = ({
  id,
  labelId,
  value,
  options,
  placeholder,
  onChange,
  onBlur,
  invalid = false,
  className,
  ref,
}: SelectFieldProps) => {
  const selectedIndex = options.findIndex((option) => option.value === value);
  const listbox = useListbox({
    count: options.length,
    selectedIndex,
    onSelect: (index) => onChange(options[index].value),
  });
  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;

  return (
    <div className="relative">
      <button
        ref={ref}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={listbox.isOpen}
        aria-controls={listId}
        aria-labelledby={`${labelId} ${id}`}
        aria-invalid={invalid}
        aria-activedescendant={
          listbox.isOpen ? optionId(listbox.activeIndex) : undefined
        }
        onClick={listbox.toggle}
        onKeyDown={listbox.handleKeyDown}
        onBlur={() => {
          listbox.close();
          onBlur?.();
        }}
        className={cn(
          className,
          "flex items-center justify-between gap-3 text-left",
        )}
      >
        <span
          className={cn(
            "min-w-0",
            selectedIndex < 0 && "font-normal text-ws-ink-mute",
          )}
        >
          {options[selectedIndex]?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cn(
            "size-[18px] shrink-0 text-ws-ink-soft transition-transform duration-200",
            listbox.isOpen && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {listbox.isOpen && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          // Keep the focus on the button, so that its blur closes the list.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-[12px] border border-ws-line bg-ws-bg-2 p-1.5 shadow-lg"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={index === selectedIndex}
              onMouseEnter={() => listbox.setActiveIndex(index)}
              onClick={() => listbox.select(index)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 rounded-[8px] px-3 py-2.5 text-[15px] text-ws-ink",
                index === listbox.activeIndex && "bg-ws-bg-3",
                index === selectedIndex && "font-semibold",
              )}
            >
              {option.label}
              {index === selectedIndex && (
                <Check
                  className="size-4 shrink-0 text-ws-ember-bright"
                  aria-hidden="true"
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
