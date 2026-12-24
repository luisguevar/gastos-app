import { createClient } from "@/lib/supabase/server";
import { getCategories, getDefaultBudget, getPaymentAccounts, getPaymentTypes, getPeople, getTags } from "@/lib/queries";
import {
  createCategory,
  createPaymentType,
  createPerson,
  createTag,
  renameCategory,
  renamePaymentType,
  renamePerson,
  renameTag,
  setCategoryActive,
  setCategoryIcon,
  setPaymentTypeActive,
  setPersonActive,
  setTagActive,
} from "@/app/actions/catalogs";
import { Tabs } from "@/components/settings/tabs";
import { CatalogManager } from "@/components/settings/catalog-manager";
import { CategoryManager } from "@/components/settings/category-manager";
import { PaymentAccountManager } from "@/components/settings/payment-account-manager";
import { BudgetConfig } from "@/components/settings/budget-config";

export const dynamic = "force-dynamic";

export default async function ConfiguracionPage() {
  const supabase = await createClient();

  const [categories, tags, paymentTypes, paymentAccounts, people, defaultBudget] = await Promise.all([
    getCategories(supabase),
    getTags(supabase),
    getPaymentTypes(supabase),
    getPaymentAccounts(supabase),
    getPeople(supabase),
    getDefaultBudget(supabase),
  ]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 1080, margin: "0 auto", width: "100%" }}>
      <div className="vlt-page-head">
        <div>
          <div className="vlt-page-t">Configuración</div>
          <div className="vlt-page-sub">Categorías, etiquetas, personas, medios de pago y presupuesto base</div>
        </div>
      </div>

      <section className="vlt-card">
        <Tabs
          tabs={[
            {
              key: "categorias",
              label: "Categorías",
              content: (
                <CategoryManager
                  items={categories}
                  createAction={createCategory}
                  toggleAction={setCategoryActive}
                  renameAction={renameCategory}
                  setIconAction={setCategoryIcon}
                />
              ),
            },
            {
              key: "etiquetas",
              label: "Etiquetas",
              content: (
                <CatalogManager items={tags} createAction={createTag} toggleAction={setTagActive} renameAction={renameTag} placeholder="Nueva etiqueta…" />
              ),
            },
            {
              key: "personas",
              label: "Personas",
              content: (
                <CatalogManager items={people} createAction={createPerson} toggleAction={setPersonActive} renameAction={renamePerson} placeholder="Nueva persona…" />
              ),
            },
            {
              key: "cuentas",
              label: "Cuentas y tarjetas",
              content: (
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  <div>
                    <div className="vlt-cfg-sub">Tipos de pago</div>
                    <CatalogManager items={paymentTypes} createAction={createPaymentType} toggleAction={setPaymentTypeActive} renameAction={renamePaymentType} placeholder="Nuevo tipo de pago…" />
                  </div>
                  <div>
                    <div className="vlt-cfg-sub">Cuentas y tarjetas</div>
                    <PaymentAccountManager items={paymentAccounts} paymentTypes={paymentTypes} />
                  </div>
                </div>
              ),
            },
            {
              key: "presupuesto",
              label: "Presupuesto",
              content: (
                <BudgetConfig
                  categories={categories.filter((c) => c.activa)}
                  defaultTotal={defaultBudget.total}
                  defaultPercents={Object.fromEntries(defaultBudget.percents)}
                />
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}
