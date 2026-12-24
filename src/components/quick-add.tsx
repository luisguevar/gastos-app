"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconHome, IconPlus, IconDots, IconReceipt2, IconUsers, IconPigMoney, IconTag, IconSettings, IconCreditCard, IconLogout, IconCalendarRepeat, IconInbox } from "@tabler/icons-react";
import { Iv2Modal } from "@/components/modal";
import { ExpenseForm } from "@/components/expense-form";
import { LoanForm } from "@/components/loan-form";
import { signOut } from "@/app/actions/auth";
import type { Category, PaymentAccount, PaymentType, Person, Tag } from "@/lib/types";
import type { NavKey } from "@/components/shell";

export function QuickNav({
  active,
  categories,
  paymentTypes,
  paymentAccounts,
  tags,
  people,
  pendingImports,
}: {
  active: NavKey;
  categories: Category[];
  paymentTypes: PaymentType[];
  paymentAccounts: PaymentAccount[];
  tags: Tag[];
  people: Person[];
  pendingImports: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"gasto" | "prestamo">("gasto");

  const openAdd = () => {
    setTab("gasto");
    setOpen(true);
  };
  const done = () => {
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      {/* nav compacto solo mobile: Inicio · + · Más */}
      <nav className="vlt-mnav">
        <a className={`vlt-mnav-item${active === "inicio" ? " active" : ""}`} href="/home">
          <IconHome size={22} stroke={1.75} />
          <span>Inicio</span>
        </a>
        <button type="button" className="vlt-mnav-fab" onClick={openAdd} aria-label="Agregar">
          <IconPlus size={24} stroke={2} />
        </button>
        <details className="vlt-mnav-more">
          <summary className="vlt-mnav-item">
            <IconDots size={22} stroke={1.75} />
            {pendingImports > 0 ? <span className="vlt-xbadge vlt-xnavbadge">{pendingImports}</span> : null}
            <span>Más</span>
          </summary>
          <div className="vlt-mnav-pop">
            <a href="/inbox"><IconInbox size={20} stroke={1.75} /><span>Por confirmar</span>{pendingImports > 0 ? <span className="vlt-xbadge">{pendingImports}</span> : null}</a>
            <a href="/expenses"><IconReceipt2 size={20} stroke={1.75} /><span>Consumos</span></a>
            <a href="/accounts"><IconUsers size={20} stroke={1.75} /><span>Cuentas</span></a>
            <a href="/recurring"><IconCalendarRepeat size={20} stroke={1.75} /><span>Fijos</span></a>
            <a className="dis"><IconCreditCard size={20} stroke={1.75} /><span>Créditos</span><span className="pronto">Pronto</span></a>
            <a href="/budgets"><IconPigMoney size={20} stroke={1.75} /><span>Presupuestos</span></a>
            <a href="/tags"><IconTag size={20} stroke={1.75} /><span>Etiquetas</span></a>
            <a href="/settings"><IconSettings size={20} stroke={1.75} /><span>Ajustes</span></a>
            <form action={signOut}>
              <button type="submit"><IconLogout size={20} stroke={1.75} /><span>Cerrar sesión</span></button>
            </form>
          </div>
        </details>
      </nav>

      <button type="button" className="vlt-fab" onClick={openAdd} aria-label="Agregar consumo">
        <IconPlus size={26} stroke={2} />
      </button>

      <Iv2Modal open={open} onClose={() => setOpen(false)} title="Nuevo registro">
        <div className="vlt-seg" style={{ marginBottom: 16, width: "fit-content" }}>
          <button type="button" className={tab === "gasto" ? "on" : undefined} onClick={() => setTab("gasto")}>
            Gasto
          </button>
          <button type="button" className={tab === "prestamo" ? "on" : undefined} onClick={() => setTab("prestamo")}>
            Cuenta
          </button>
        </div>
        {tab === "gasto" ? (
          <ExpenseForm mode="create" categories={categories} paymentTypes={paymentTypes} paymentAccounts={paymentAccounts} tags={tags} onSuccess={done} />
        ) : (
          <LoanForm mode="create" categories={categories} paymentTypes={paymentTypes} paymentAccounts={paymentAccounts} tags={tags} people={people} onSuccess={done} />
        )}
      </Iv2Modal>
    </>
  );
}
