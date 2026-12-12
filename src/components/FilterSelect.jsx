import { ChevronDown } from 'lucide-react';

/** Styled native <select>: accessible and mobile-friendly. options: [{ value, label }] */
export default function FilterSelect({ label, value, onChange, options, allLabel = 'All', icon: Icon }) {
  return (
    <label className="relative block min-w-0 flex-1 sm:flex-none">
      <span className="sr-only">{label}</span>
      {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden />}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full cursor-pointer appearance-none rounded-xl border border-line bg-panel py-2.5 pr-9 text-sm text-white transition hover:border-primary/50 focus:border-primary focus:outline-none sm:w-48 ${Icon ? 'pl-9' : 'pl-3.5'}`}
      >
        <option value="">{`${label}: ${allLabel}`}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" aria-hidden />
    </label>
  );
}
