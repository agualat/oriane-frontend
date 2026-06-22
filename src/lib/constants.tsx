export const COUNTRY_NAMES: Record<string, string> = {
  PE: "Perú",
  MX: "México",
  CO: "Colombia",
  EC: "Ecuador",
};

export const PRIORITY_CONFIG: Record<string, { label: string; variant: "neutral" | "info" | "warning" | "error" }> = {
  low: { label: "Baja", variant: "neutral" },
  medium: { label: "Media", variant: "info" },
  high: { label: "Alta", variant: "warning" },
  urgent: { label: "Urgente", variant: "error" },
};

export const DISPATCH_STATUS: Record<string, { label: string; variant: "neutral" | "warning" | "success" | "error" }> = {
  draft: { label: "Borrador", variant: "neutral" },
  sent: { label: "Enviada", variant: "warning" },
  received: { label: "Recibida", variant: "success" },
  cancelled: { label: "Anulada", variant: "error" },
};

export const REQUISITION_STATUS: Record<string, { label: string; variant: "neutral" | "success" | "error" | "info" }> = {
  draft: { label: "Borrador", variant: "neutral" },
  approved: { label: "Aprobada", variant: "success" },
  rejected: { label: "Rechazada", variant: "error" },
  cancelled: { label: "Anulada", variant: "error" },
  converted: { label: "Convertida", variant: "info" },
};

export const ASSET_STATUS: Record<string, { label: string; variant: "success" | "neutral" | "error" | "warning" }> = {
  active: { label: "Activo", variant: "success" },
  depreciated: { label: "Depreciado", variant: "neutral" },
  disposed: { label: "Dado de Baja", variant: "error" },
  sold: { label: "Vendido", variant: "warning" },
};

export const CATEGORY_LABELS: Record<string, string> = {
  equipment: "Equipo",
  vehicle: "Vehículo",
  furniture: "Mueble",
  computer: "Computación",
  building: "Inmueble",
  other: "Otro",
};

export const CATEGORY_COLORS: Record<string, string> = {
  equipment: "bg-blue-100 text-blue-700",
  vehicle: "bg-amber-100 text-amber-700",
  furniture: "bg-green-100 text-green-700",
  computer: "bg-purple-100 text-purple-700",
  building: "bg-cyan-100 text-cyan-700",
  other: "bg-gray-100 text-gray-700",
};

export const DEBIT_NOTE_STATUS: Record<string, { label: string; variant: "neutral" | "success" | "warning" | "info" | "error" }> = {
  draft: { label: "Borrador", variant: "neutral" },
  applied: { label: "Aplicada", variant: "success" },
  partially_applied: { label: "Parcial", variant: "warning" },
  available: { label: "Disponible", variant: "info" },
  voided: { label: "Anulada", variant: "error" },
};

export const BUDGET_STATUS: Record<string, { label: string; variant: "neutral" | "success" | "warning" }> = {
  draft: { label: "Borrador", variant: "neutral" },
  approved: { label: "Aprobado", variant: "success" },
  closed: { label: "Cerrado", variant: "warning" },
};

export const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

export const MONTH_KEYS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"] as const;

export const NOTIFICATION_TYPE_LABELS: Record<string, string> = {
  invoice_created: "Facturación",
  invoice_paid: "Pagos",
  credit_note_applied: "Notas de Crédito",
  payment_received: "Pagos",
  expense_approved: "Gastos",
  purchase_order_received: "Compras",
  low_stock: "Inventario",
  system: "Sistema",
  general: "General",
};

export const NOTIFICATION_TYPE_ICONS: Record<string, string> = {
  invoice_created: "receipt",
  invoice_paid: "payments",
  credit_note_applied: "currency_exchange",
  payment_received: "account_balance",
  expense_approved: "fact_check",
  purchase_order_received: "inventory",
  low_stock: "warning",
  system: "settings",
  general: "notifications",
};

export const NOTIFICATION_TYPE_VARIANTS: Record<string, "success" | "error" | "warning" | "info" | "neutral"> = {
  invoice_created: "success",
  invoice_paid: "success",
  credit_note_applied: "info",
  payment_received: "success",
  expense_approved: "warning",
  purchase_order_received: "info",
  low_stock: "error",
  system: "neutral",
  general: "neutral",
};
