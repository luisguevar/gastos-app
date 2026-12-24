import { IconShieldLock, IconHome, IconReceipt2, IconUsers, IconPigMoney, IconTag, IconSettings, IconCreditCard, IconLogout, IconCalendarRepeat, IconInbox } from "@tabler/icons-react";
import { Nunito } from "next/font/google";
import { createClient } from "@/lib/supabase/server";
import { getCategories, getPaymentAccounts, getPaymentTypes, getPeople, getPendingImportsCount, getTags } from "@/lib/queries";
import { styles } from "@/app/home/styles";
import { QuickNav } from "@/components/quick-add";
import { OutsideClose } from "@/components/ui/outside-close";
import { signOut } from "@/app/actions/auth";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

export type NavKey = "inicio" | "porconfirmar" | "consumos" | "cuentas" | "fijos" | "creditos" | "presupuestos" | "etiquetas" | "ajustes";

const RAIL: { key: NavKey; href: string; label: string; Icon: typeof IconHome; disabled?: boolean }[] = [
  { key: "inicio", href: "/home", label: "Inicio", Icon: IconHome },
  { key: "porconfirmar", href: "/inbox", label: "Confirmar", Icon: IconInbox },
  { key: "consumos", href: "/expenses", label: "Consumos", Icon: IconReceipt2 },
  { key: "cuentas", href: "/accounts", label: "Cuentas", Icon: IconUsers },
  { key: "fijos", href: "/recurring", label: "Fijos", Icon: IconCalendarRepeat },
  { key: "creditos", href: "#", label: "Créditos", Icon: IconCreditCard, disabled: true },
  { key: "presupuestos", href: "/budgets", label: "Presup.", Icon: IconPigMoney },
  { key: "etiquetas", href: "/tags", label: "Etiquetas", Icon: IconTag },
  { key: "ajustes", href: "/settings", label: "Ajustes", Icon: IconSettings },
];

export async function Iv2Shell({
  initial,
  active = "inicio",
  children,
}: {
  initial: string;
  active?: NavKey;
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const [categories, paymentTypes, paymentAccounts, tags, people, pendingImports] = await Promise.all([
    getCategories(supabase, { activeOnly: true }),
    getPaymentTypes(supabase, { activeOnly: true }),
    getPaymentAccounts(supabase, { activeOnly: true }),
    getTags(supabase, { activeOnly: true }),
    getPeople(supabase, { activeOnly: true }),
    getPendingImportsCount(supabase),
  ]);

  return (
    <div className={`${nunito.variable} vlt-shell`}>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <OutsideClose />

      <nav className="vlt-nav">
        <div className="logo">
          <IconShieldLock size={22} stroke={1.75} />
        </div>
        <div className="brandname">Mi Bóveda</div>
        {RAIL.map(({ key, href, label, Icon, disabled }) =>
          disabled ? (
            <a key={key} className="vlt-nav-dis" title="Próximamente">
              <Icon size={23} stroke={1.5} />
              <span className="lblx">{label}</span>
            </a>
          ) : (
            <a key={key} className={active === key ? "active" : undefined} href={href}>
              <Icon size={23} stroke={1.5} />
              {key === "porconfirmar" && pendingImports > 0 ? <span className="vlt-xbadge vlt-xnavbadge">{pendingImports}</span> : null}
              <span className="lblx">{label}</span>
            </a>
          )
        )}
        <details className="vlt-usermenu">
          <summary className="me">{initial}</summary>
          <div className="vlt-usermenu-pop">
            <div className="vlt-usermenu-head">Sesión</div>
            <form action={signOut}>
              <button type="submit" className="vlt-usermenu-btn">
                <IconLogout size={18} stroke={1.75} /> Cerrar sesión
              </button>
            </form>
          </div>
        </details>
      </nav>

      <header className="vlt-topbar">
        <div className="brand">
          <span className="logo"><IconShieldLock size={18} stroke={1.9} /></span>
          <span className="name">Mi <b>Bóveda</b></span>
        </div>
        <details className="vlt-usermenu vlt-usermenu-top">
          <summary className="av">{initial}</summary>
          <div className="vlt-usermenu-pop">
            <div className="vlt-usermenu-head">Sesión</div>
            <form action={signOut}>
              <button type="submit" className="vlt-usermenu-btn">
                <IconLogout size={18} stroke={1.75} /> Cerrar sesión
              </button>
            </form>
          </div>
        </details>
      </header>

      <main className="vlt-main">{children}</main>

      <QuickNav
        active={active}
        categories={categories}
        paymentTypes={paymentTypes}
        paymentAccounts={paymentAccounts}
        tags={tags}
        people={people}
        pendingImports={pendingImports}
      />
    </div>
  );
}
