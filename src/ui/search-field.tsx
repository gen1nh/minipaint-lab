import type { ComponentProps, RefObject } from 'react';
import { Search, X } from 'lucide-react';

export function SearchField({
  value,
  onChange,
  onClear,
  clearLabel = 'Limpar busca',
  inputRef,
  type = 'search',
  ...inputProps
}: Omit<
  ComponentProps<'input'>,
  'value' | 'onChange' | 'type' | 'ref'
> & {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  clearLabel?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  type?: 'search' | 'text';
}) {
  return (
    <span className="search-field">
      <Search size={20} aria-hidden="true" />
      <input
        {...inputProps}
        ref={inputRef}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {onClear && value && (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => {
            onClear();
            inputRef?.current?.focus();
          }}
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
