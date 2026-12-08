"use client";

import { Icon, ICON_NAMES } from "@/lib/icons";
import { cn } from "@/lib/utils";

export function IconPicker({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap gap-1.5" role="radiogroup">
        {ICON_NAMES.map((name) => (
          <button
            type="button"
            key={name}
            role="radio"
            aria-checked={value === name}
            aria-label={name.replace(/-/g, " ")}
            title={name.replace(/-/g, " ")}
            onClick={() => onChange(name)}
            className={cn(
              "grid h-10 w-10 place-items-center rounded-lg border transition-colors",
              value === name ? "border-hunter bg-hunter text-white" : "border-line bg-white text-hunter hover:border-gold"
            )}
          >
            <Icon name={name} className="h-5 w-5" />
          </button>
        ))}
      </div>
    </fieldset>
  );
}
