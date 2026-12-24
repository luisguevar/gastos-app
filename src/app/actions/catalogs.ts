"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CatalogActionState = {
  error?: string;
};

type CatalogTable = "categories" | "tags" | "payment_types" | "payment_accounts" | "people";

function revalidateCatalogs() {
  revalidatePath("/settings");
  revalidatePath("/gastos");
  revalidatePath("/dashboard");
  revalidatePath("/prestamos");
  revalidatePath("/expenses");
}

async function createCatalogItem(
  table: CatalogTable,
  name: string
): Promise<CatalogActionState> {
  const trimmed = name.trim();
  if (!trimmed) {
    return { error: "El nombre no puede estar vacío." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from(table).insert({
    user_id: user.id,
    name: trimmed,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Ya existe un registro con ese nombre." };
    }
    return { error: "No se pudo crear. Intenta de nuevo." };
  }

  revalidateCatalogs();
  return {};
}

async function setCatalogActive(table: CatalogTable, id: string, activa: boolean) {
  const supabase = await createClient();
  await supabase.from(table).update({ activa }).eq("id", id);
  revalidateCatalogs();
}

async function renameCatalogItem(
  table: CatalogTable,
  id: string,
  name: string
): Promise<CatalogActionState> {
  const trimmed = name.trim();
  if (!trimmed) {
    return { error: "El nombre no puede estar vacío." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from(table).update({ name: trimmed }).eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: "Ya existe un elemento con ese nombre." };
    }
    return { error: "No se pudo renombrar. Intenta de nuevo." };
  }

  revalidateCatalogs();
  return {};
}

export async function createCategory(
  _prev: CatalogActionState,
  formData: FormData
): Promise<CatalogActionState> {
  const trimmed = String(formData.get("name") ?? "").trim();
  const icon = String(formData.get("icon") ?? "").trim() || null;
  if (!trimmed) return { error: "El nombre no puede estar vacío." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("categories").insert({
    user_id: user.id,
    name: trimmed,
    icon,
  });
  if (error) {
    if (error.code === "23505") return { error: "Ya existe una categoría con ese nombre." };
    return { error: "No se pudo crear. Intenta de nuevo." };
  }
  revalidateCatalogs();
  return {};
}

export async function setCategoryIcon(id: string, icon: string) {
  const supabase = await createClient();
  await supabase.from("categories").update({ icon }).eq("id", id);
  revalidateCatalogs();
}
export async function setCategoryActive(id: string, activa: boolean) {
  return setCatalogActive("categories", id, activa);
}
export async function renameCategory(id: string, name: string) {
  return renameCatalogItem("categories", id, name);
}

export async function createTag(_prev: CatalogActionState, formData: FormData) {
  return createCatalogItem("tags", String(formData.get("name") ?? ""));
}
export async function setTagActive(id: string, activa: boolean) {
  return setCatalogActive("tags", id, activa);
}
export async function renameTag(id: string, name: string) {
  return renameCatalogItem("tags", id, name);
}

export async function createPaymentType(_prev: CatalogActionState, formData: FormData) {
  return createCatalogItem("payment_types", String(formData.get("name") ?? ""));
}
export async function setPaymentTypeActive(id: string, activa: boolean) {
  return setCatalogActive("payment_types", id, activa);
}
export async function renamePaymentType(id: string, name: string) {
  return renameCatalogItem("payment_types", id, name);
}

export async function createPerson(_prev: CatalogActionState, formData: FormData) {
  return createCatalogItem("people", String(formData.get("name") ?? ""));
}
export async function setPersonActive(id: string, activa: boolean) {
  return setCatalogActive("people", id, activa);
}
export async function renamePerson(id: string, name: string) {
  return renameCatalogItem("people", id, name);
}

export async function createPaymentAccount(
  _prev: CatalogActionState,
  formData: FormData
): Promise<CatalogActionState> {
  const trimmed = String(formData.get("name") ?? "").trim();
  const paymentTypeId = String(formData.get("payment_type_id") ?? "");

  if (!trimmed) return { error: "El nombre no puede estar vacío." };
  if (!paymentTypeId) return { error: "Selecciona a qué tipo de pago pertenece." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("payment_accounts").insert({
    user_id: user.id,
    name: trimmed,
    payment_type_id: paymentTypeId,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "Ya existe una cuenta con ese nombre." };
    }
    return { error: "No se pudo crear. Intenta de nuevo." };
  }

  revalidateCatalogs();
  return {};
}
export async function setPaymentAccountActive(id: string, activa: boolean) {
  return setCatalogActive("payment_accounts", id, activa);
}
export async function renamePaymentAccount(id: string, name: string) {
  return renameCatalogItem("payment_accounts", id, name);
}

export async function setPaymentAccountLast4(id: string, value: string): Promise<CatalogActionState> {
  const last4 = value.trim();
  if (last4 && !/^\d{4}$/.test(last4)) return { error: "Deben ser 4 dígitos." };
  const supabase = await createClient();
  const { error } = await supabase.from("payment_accounts").update({ last4: last4 || null }).eq("id", id);
  if (error) return { error: "No se pudo guardar. Intenta de nuevo." };
  revalidatePath("/settings");
  return {};
}

/** Crea una etiqueta desde el selector inline del formulario y la devuelve ya
 * creada, para agregarla a la selección sin recargar. */
export async function createTagInline(
  name: string
): Promise<{ id: string; name: string } | { error: string }> {
  const trimmed = name.trim();
  if (!trimmed) return { error: "El nombre no puede estar vacío." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("tags")
    .insert({ user_id: user.id, name: trimmed })
    .select("id,name")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: "Ya existe una etiqueta con ese nombre." };
    }
    return { error: "No se pudo crear la etiqueta." };
  }

  revalidatePath("/settings");
  return data;
}

/** Crea una persona (deudor) desde el selector inline del formulario de
 * préstamo y la devuelve creada. */
export async function createPersonInline(
  name: string
): Promise<{ id: string; name: string } | { error: string }> {
  const trimmed = name.trim();
  if (!trimmed) return { error: "El nombre no puede estar vacío." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("people")
    .insert({ user_id: user.id, name: trimmed })
    .select("id,name")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: "Ya existe una persona con ese nombre." };
    }
    return { error: "No se pudo crear la persona." };
  }

  revalidatePath("/settings");
  revalidatePath("/prestamos");
  return data;
}
