"use client";

import { useMemo, useState, useTransition } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import { iconByKey } from "@/lib/category-icons";
import { paymentTypeRequiresAccount } from "@/lib/payment-icons";
import { createTagInline, createPersonInline } from "@/app/actions/catalogs";
import type { Category, PaymentAccount, PaymentType, Person, Tag } from "@/lib/types";

export function CategoryChips({ categories, defaultId, onChange }: { categories: Category[]; defaultId?: string; onChange?: (id: string) => void }) {
  const [sel, setSel] = useState(defaultId ?? "");
  return (
    <div className="vlt-fld">
      <span className="vlt-flabel">Categoría</span>
      <div className="vlt-chips">
        {categories.map((c) => {
          const Icon = iconByKey(c.icon);
          const on = sel === c.id;
          return (
            <button type="button" key={c.id} className={`vlt-chip${on ? " on" : ""}`} aria-pressed={on} onClick={() => { setSel(c.id); onChange?.(c.id); }}>
              <span className="ic"><Icon size={15} stroke={1.9} /></span>
              {c.name}
            </button>
          );
        })}
      </div>
      <input type="hidden" name="category_id" value={sel} />
    </div>
  );
}

export function PaymentFields({
  paymentTypes,
  paymentAccounts,
  defaultTypeId,
  defaultAccountId,
}: {
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  defaultTypeId?: string;
  defaultAccountId?: string | null;
}) {
  const [typeId, setTypeId] = useState(defaultTypeId ?? "");
  const [accountId, setAccountId] = useState(defaultAccountId ?? "");
  const type = paymentTypes.find((t) => t.id === typeId);
  const requiresAccount = type ? paymentTypeRequiresAccount(type.name) : false;
  const accounts = paymentAccounts.filter((a) => a.payment_type_id === typeId);
  return (
    <div className="vlt-fld">
      <span className="vlt-flabel">Medio de pago</span>
      <div className="vlt-xf-select">
        <select
          name="payment_type_id"
          value={typeId}
          onChange={(e) => {
            setTypeId(e.target.value);
            setAccountId("");
          }}
          required
        >
          <option value="" disabled>
            Elige un medio
          </option>
          {paymentTypes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <IconChevronDown className="chev" size={16} stroke={2} />
      </div>
      {requiresAccount && accounts.length > 0 ? (
        <div className="vlt-xf-select">
          <select name="payment_account_id" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            <option value="">Sin cuenta / tarjeta</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <IconChevronDown className="chev" size={16} stroke={2} />
        </div>
      ) : null}
    </div>
  );
}

export function TagChips({ allTags, defaultIds }: { allTags: Tag[]; defaultIds?: string[] }) {
  const [tags, setTags] = useState<Tag[]>(allTags);
  const [sel, setSel] = useState<Set<string>>(new Set(defaultIds ?? []));
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const trimmed = draft.trim();
  const exists = useMemo(() => tags.some((t) => t.name.toLowerCase() === trimmed.toLowerCase()), [tags, trimmed]);

  function toggle(id: string) {
    setSel((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }
  function create() {
    if (!trimmed || exists) return;
    setErr(null);
    start(async () => {
      const r = await createTagInline(trimmed);
      if ("error" in r) {
        setErr(r.error);
        return;
      }
      setTags((p) => [...p, { ...r, activa: true }]);
      setSel((p) => new Set(p).add(r.id));
      setDraft("");
    });
  }

  return (
    <div className="vlt-fld">
      <span className="vlt-flabel">Etiquetas</span>
      {tags.length > 0 ? (
        <div className="vlt-chips">
          {tags.map((t) => {
            const on = sel.has(t.id);
            return (
              <button type="button" key={t.id} className={`vlt-chip${on ? " on" : ""}`} aria-pressed={on} onClick={() => toggle(t.id)}>
                {t.name}
              </button>
            );
          })}
        </div>
      ) : null}
      {Array.from(sel).map((id) => (
        <input key={id} type="hidden" name="tag_ids" value={id} />
      ))}
      <div className="vlt-addrow">
        <input
          className="vlt-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              create();
            }
          }}
          placeholder="Nueva etiqueta…"
        />
        <button type="button" className="vlt-addbtn" onClick={create} disabled={!trimmed || exists || pending}>
          {pending ? "Creando…" : "+ Crear"}
        </button>
      </div>
      {err ? <p className="vlt-ferr">{err}</p> : null}
    </div>
  );
}

export function PersonChips({ allPeople, defaultId }: { allPeople: Person[]; defaultId?: string | null }) {
  const [people, setPeople] = useState<Person[]>(allPeople);
  const [sel, setSel] = useState<string | null>(defaultId ?? null);
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const trimmed = draft.trim();
  const exists = useMemo(() => people.some((p) => p.name.toLowerCase() === trimmed.toLowerCase()), [people, trimmed]);

  function create() {
    if (!trimmed || exists) return;
    setErr(null);
    start(async () => {
      const r = await createPersonInline(trimmed);
      if ("error" in r) {
        setErr(r.error);
        return;
      }
      setPeople((p) => [...p, { ...r, activa: true }]);
      setSel(r.id);
      setDraft("");
    });
  }

  return (
    <div className="vlt-fld">
      <span className="vlt-flabel">A quién le prestaste</span>
      {people.length > 0 ? (
        <div className="vlt-chips">
          {people.map((p) => {
            const on = sel === p.id;
            return (
              <button type="button" key={p.id} className={`vlt-chip${on ? " on" : ""}`} aria-pressed={on} onClick={() => setSel(on ? null : p.id)}>
                {p.name}
              </button>
            );
          })}
        </div>
      ) : null}
      <input type="hidden" name="loan_person_id" value={sel ?? ""} />
      <div className="vlt-addrow">
        <input
          className="vlt-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              create();
            }
          }}
          placeholder="Nueva persona…"
        />
        <button type="button" className="vlt-addbtn" onClick={create} disabled={!trimmed || exists || pending}>
          {pending ? "Creando…" : "+ Crear"}
        </button>
      </div>
      {err ? <p className="vlt-ferr">{err}</p> : null}
    </div>
  );
}
