import React, { useRef, useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { cn } from '../../utils/cn';
import { toDisplayDate, toIsoDate } from '../../utils/formatters';

export interface DateInputProps {
  label?: string;
  value?: string;
  onChange?: (e: { target: { value: string; name?: string; id?: string } }) => void;
  onDateChange?: (isoDate: string, displayDate: string) => void;
  name?: string;
  id?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export const DateInput: React.FC<DateInputProps> = ({
  label,
  value = '',
  onChange,
  onDateChange,
  name,
  id,
  placeholder = 'DD-MM-YYYY',
  helperText,
  error,
  disabled,
  required,
  className,
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const hiddenDateRef = useRef<HTMLInputElement>(null);

  // Maintain local display value in DD-MM-YYYY format
  const [textValue, setTextValue] = useState<string>(() => toDisplayDate(value));

  useEffect(() => {
    setTextValue(toDisplayDate(value));
  }, [value]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputVal = e.target.value;
    setTextValue(inputVal);

    // If matches DD-MM-YYYY (10 chars), convert to ISO for parent
    if (/^\d{2}-\d{2}-\d{4}$/.test(inputVal)) {
      const iso = toIsoDate(inputVal);
      if (onChange) {
        onChange({ target: { value: iso, name, id: inputId } });
      }
      if (onDateChange) {
        onDateChange(iso, inputVal);
      }
    } else if (inputVal === '') {
      if (onChange) {
        onChange({ target: { value: '', name, id: inputId } });
      }
      if (onDateChange) {
        onDateChange('', '');
      }
    }
  };

  const handlePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pickedIso = e.target.value; // YYYY-MM-DD from browser picker
    if (!pickedIso) return;
    const display = toDisplayDate(pickedIso);
    setTextValue(display);
    if (onChange) {
      onChange({ target: { value: pickedIso, name, id: inputId } });
    }
    if (onDateChange) {
      onDateChange(pickedIso, display);
    }
  };

  const openPicker = () => {
    if (disabled) return;
    if (hiddenDateRef.current) {
      if (typeof hiddenDateRef.current.showPicker === 'function') {
        hiddenDateRef.current.showPicker();
      } else {
        hiddenDateRef.current.focus();
        hiddenDateRef.current.click();
      }
    }
  };

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-slate-700 tracking-tight"
        >
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}
      <div className="relative rounded-xl shadow-xs flex items-center">
        <input
          id={inputId}
          name={name}
          type="text"
          value={textValue}
          onChange={handleTextChange}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={10}
          className={cn(
            'block w-full rounded-xl border text-sm text-slate-900 bg-white placeholder-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-purple-700 focus:border-purple-700',
            'py-2 px-3 pr-10 font-mono',
            error
              ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500'
              : 'border-[#eee7db] hover:border-purple-300',
            disabled && 'bg-slate-50 text-slate-500 cursor-not-allowed',
            className
          )}
        />

        {/* Hidden native date input for calendar picker */}
        <input
          ref={hiddenDateRef}
          type="date"
          tabIndex={-1}
          value={toIsoDate(value)}
          onChange={handlePickerChange}
          className="sr-only pointer-events-none opacity-0 absolute w-0 h-0"
        />

        {/* Calendar Picker Trigger Button */}
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled}
          tabIndex={-1}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-purple-700 transition-colors cursor-pointer disabled:cursor-not-allowed"
          title="Pick date from calendar"
        >
          <Calendar className="w-4 h-4" />
        </button>
      </div>
      {error ? (
        <p className="text-xs text-rose-600 font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-500">{helperText}</p>
      ) : null}
    </div>
  );
};
