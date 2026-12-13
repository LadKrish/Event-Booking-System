import { useState } from "react";

export interface FilterValues {
  min_price: string;
  max_price: string;
  date_from: string;
  date_to: string;
}

interface Props {
  initial: FilterValues;
  onApply: (values: FilterValues) => void;
  onClose: () => void;
}

export function FilterSheet({ initial, onApply, onClose }: Props) {
  const [values, setValues] = useState<FilterValues>(initial);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center">
      <div className="w-full max-w-md rounded-t-2xl border border-ink/20 bg-cream p-5 sm:rounded-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Filters</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-ink/15 px-2.5 py-1 font-mono text-xs"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="font-mono text-[11px] uppercase text-muted">Min ₹</span>
            <input
              type="number"
              value={values.min_price}
              onChange={(e) => setValues({ ...values, min_price: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/20 bg-cream px-3 py-2 font-mono text-sm"
            />
          </label>
          <label className="block">
            <span className="font-mono text-[11px] uppercase text-muted">Max ₹</span>
            <input
              type="number"
              value={values.max_price}
              onChange={(e) => setValues({ ...values, max_price: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/20 bg-cream px-3 py-2 font-mono text-sm"
            />
          </label>
          <label className="block">
            <span className="font-mono text-[11px] uppercase text-muted">From</span>
            <input
              type="date"
              value={values.date_from}
              onChange={(e) => setValues({ ...values, date_from: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/20 bg-cream px-3 py-2 font-mono text-sm"
            />
          </label>
          <label className="block">
            <span className="font-mono text-[11px] uppercase text-muted">To</span>
            <input
              type="date"
              value={values.date_to}
              onChange={(e) => setValues({ ...values, date_to: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink/20 bg-cream px-3 py-2 font-mono text-sm"
            />
          </label>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={() =>
              onApply({ min_price: "", max_price: "", date_from: "", date_to: "" })
            }
            className="flex-1 rounded-xl border border-ink/20 py-3 text-xs font-bold uppercase"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => onApply(values)}
            className="flex-1 rounded-xl bg-vermilion py-3 text-xs font-bold uppercase text-white"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
