"use client";

import { useState } from "react";
import { useLanguage } from "@/components/site/LanguageProvider";
import { INPUT } from "@/components/ui/fields";
import { fill } from "@/lib/i18n";
import type { ListingDraft } from "@/lib/listing/draft";
import {
  NUMBER_RULES,
  PROPERTY_TYPES,
  TYPE_LABELS,
  editField,
  type FieldId,
  type ListingFields,
} from "@/lib/listing/fields";
import { updateDraft } from "@/lib/listing/store";

const LONG: FieldId[] = ["upgrades", "highlights"];

const shown = (id: FieldId, fields: ListingFields) => {
  const value = fields[id];
  if (value === undefined) return "";
  return id === "askingPrice" || id === "squareFeet"
    ? (value as number).toLocaleString("en-US")
    : String(value);
};

/** One editable detail. It saves when you leave it, so half-typed numbers are never stored. */
export function Field({ id, draft }: { id: FieldId; draft: ListingDraft }) {
  const { t, lang } = useLanguage();
  const [typing, setTyping] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);

  const rule = NUMBER_RULES[id];
  const label = t.checklist[id];
  const unit = id === "squareFeet" || id === "askingPrice" ? t.editor.units[id] : "";
  const hint = id === "lotSize" || id === "hoa" || id === "highlights" ? t.editor.hints[id] : "";

  const store = (raw: string) => {
    const result = editField(id, raw);
    setInvalid(!result.ok);
    if (!result.ok) return;
    setTyping(null);
    if (result.value === draft.fields[id]) return;
    updateDraft(draft.id, ({ fields }) => ({ fields: { ...fields, [id]: result.value } }));
  };

  const common = {
    id: `field-${id}`,
    className: INPUT,
    "aria-describedby": `hint-${id}`,
  };

  const input = {
    ...common,
    value: typing ?? shown(id, draft.fields),
    maxLength: 600,
    "aria-invalid": invalid || undefined,
    onChange: (event: { target: { value: string } }) => setTyping(event.target.value),
    onBlur: () => typing !== null && store(typing),
  };

  return (
    <div className={LONG.includes(id) || id === "address" || id === "askingPrice" ? "sm:col-span-2" : ""}>
      <label htmlFor={`field-${id}`} className="mb-2 flex items-baseline justify-between gap-3">
        <span className="font-bold">{label}</span>
        {unit && <span className="text-base">{unit}</span>}
      </label>
      {id === "propertyType" ? (
        <select
          {...common}
          value={draft.fields.propertyType ?? ""}
          onChange={(event) => store(event.target.value)}
        >
          <option value="">{t.editor.choose}</option>
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>
              {TYPE_LABELS[lang][type]}
            </option>
          ))}
        </select>
      ) : LONG.includes(id) ? (
        <textarea {...input} rows={2} className={`${INPUT} field-sizing-content min-h-21 resize-none`} />
      ) : (
        <input {...input} type="text" inputMode={rule ? "decimal" : undefined} />
      )}
      <p
        id={`hint-${id}`}
        role={invalid ? "alert" : undefined}
        className="mt-1.5 text-base leading-snug empty:hidden"
      >
        {invalid && rule ? (
          <b>
            {fill(t.editor.badNumber, {
              min: rule.min.toLocaleString("en-US", { useGrouping: id !== "yearBuilt" }),
              max: rule.max.toLocaleString("en-US", { useGrouping: id !== "yearBuilt" }),
            })}
          </b>
        ) : (
          hint
        )}
      </p>
    </div>
  );
}
