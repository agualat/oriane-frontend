import { api } from "./api";
import type {
  Product, Customer, Supplier, Invoice, InvoiceItem, InvoicePayment, Quote, PurchaseOrder,
  ProductStock, LowStockItem, Warehouse, TaxType, EmissionPoint,
  CRMPipeline, CRMLead, HRDepartment, HREmployee, HRAttendance,
  LeaveRequest, PayrollPeriod, Payslip, ExpenseReport, Account,
  JournalEntry, FiscalYear, CreditNote, CreditNoteApplication, DebitNote, DebitNoteApplication, BankAccount, CashMovement,
  Advance, AdvanceApplication, AccountsPayable, Payment, Pagination, ApiResponse, User,
  TrialBalanceAccount, InventoryAdjustment, WarehouseTransfer, KardexEntry, AuditLogListData,
  DispatchNote, PurchaseRequisition, FixedAsset, AssetDepreciation, BudgetVersion,
  RetentionType, RetentionCertificate, RetentionCertificateItem, Notification,
  CashRegisterClosing,
} from "./types";

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (identity: string, password: string) =>
    api<{ status: string; message: string; data: string }>("/login", {
      method: "POST", body: JSON.stringify({ identity, password }), skipAuth: true,
    }),
  register: (username: string, email: string, password: string) =>
    api<{ status: string; message: string; data: { id: string; username: string; email: string } }>(
      "/register", { method: "POST", body: JSON.stringify({ username, email, password }), skipAuth: true },
    ),
  setupAdmin: (username: string, email: string, password: string, setupKey?: string) =>
    api<{ success: boolean; message: string; data: { id: string; username: string; email: string; role: string } }>(
      "/setup/admin", { method: "POST", body: JSON.stringify({ username, email, password, setup_key: setupKey }), skipAuth: true },
    ),
  setupStatus: () =>
    api<{ success: boolean; data: { setup_complete: boolean; admin_count: number; needs_setup: boolean } }>(
      "/setup/status", { skipAuth: true },
    ),
  me: () => api<{ success: boolean; data: { user: User } }>("/me"),
  logout: () => api<{ success: boolean; message: string }>("/logout", { method: "POST" }),
};

// ─── Products ────────────────────────────────────────────────────────────────
export const productsApi = {
  list: (params?: { page?: number; limit?: number; include_stock?: boolean }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    if (params?.include_stock) q.set("include_stock", "true");
    const query = q.toString();
    return api<{ success: boolean; data: { products: Product[] }; message: string }>(
      `/api/products${query ? "?" + query : ""}`,
    );
  },
  get: (id: number) =>
    api<{ success: boolean; product: Product; message: string }>(`/api/products/${id}`),
  getByBarcode: (barcode: string) =>
    api<{ success: boolean; product: Product; message: string }>(`/api/products/barcode/${barcode}`),
  create: (data: Partial<Product>) =>
    api<{ success: boolean; product: Product; message: string }>("/api/products", {
      method: "POST", body: JSON.stringify(data),
    }),
  update: (id: number, data: Partial<Product>) =>
    api<{ success: boolean; product: Product; message: string }>(`/api/products/${id}`, {
      method: "PUT", body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    api<{ success: boolean; message: string }>(`/api/products/${id}`, { method: "DELETE" }),
};

// ─── Customers ───────────────────────────────────────────────────────────────
export const customersApi = {
  list: () => api<{ customers: Customer[] }>("/api/customers"),
  get: (id: number) => api<{ customer: Customer }>(`/api/customers/${id}`),
  create: (data: { name: string; ruc?: string; email?: string; phone?: string; address?: string; credit_limit?: number }) =>
    api<{ customer: Customer; message: string }>("/api/customers", {
      method: "POST", body: JSON.stringify(data),
    }),
  update: (id: number, data: Partial<Customer>) =>
    api<{ customer: Customer; message: string }>(`/api/customers/${id}`, {
      method: "PUT", body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    api<{ message: string }>(`/api/customers/${id}`, { method: "DELETE" }),
  creditSummary: (id: number) =>
    api<{ credit_summary: { customer_id: number; customer_name: string; credit_limit: number; current_debt: number; available_credit: number; pending_invoices: number; pending_amount: number } }>(
      `/api/customers/${id}/credit-summary`,
    ),
};

// ─── Suppliers ───────────────────────────────────────────────────────────────
export const suppliersApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ suppliers: Supplier[]; pagination: Pagination }>(`/api/suppliers${query ? "?" + query : ""}`);
  },
  get: (id: number) => api<{ supplier: Supplier }>(`/api/suppliers/${id}`),
  create: (data: { name: string; ruc?: string; address?: string; phone?: string; email?: string }) =>
    api<{ message: string; supplier_id: number; name: string }>("/api/suppliers", {
      method: "POST", body: JSON.stringify(data),
    }),
  update: (id: number, data: Partial<Supplier>) =>
    api<{ success: boolean; message: string }>(`/api/suppliers/${id}`, {
      method: "PUT", body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    api<{ message: string }>(`/api/suppliers/${id}`, { method: "DELETE" }),
};

// ─── Invoices ────────────────────────────────────────────────────────────────
export const invoicesApi = {
  list: () => api<{ invoices: Invoice[] }>("/api/invoices"),
  get: (id: number) => api<{ invoice: Invoice }>(`/api/invoices/${id}`),
  create: (data: {
    customer_id?: number; invoice_number: string; date?: string;
    original_emission_point?: number; items: { product_id?: number; quantity: number; unit_price: number; discount_percent?: number; discount_value?: number; tax_rate?: number }[]
  }) =>
    api<{ invoice: Invoice; message: string }>("/api/invoices", {
      method: "POST", body: JSON.stringify(data),
    }),
  update: (id: number, data: { customer_id?: number; original_emission_point?: number; status?: string }) =>
    api<{ invoice: Invoice; message: string }>(`/api/invoices/${id}`, {
      method: "PUT", body: JSON.stringify(data),
    }),
  delete: (id: number) => api<{ message: string }>(`/api/invoices/${id}`, { method: "DELETE" }),
  void: (id: number, data: { void_reason: string; revert_inventory?: boolean }) =>
    api<{ message: string }>(`/api/invoices/${id}/void`, { method: "POST", body: JSON.stringify(data) }),

  // Items
  getItems: (invoiceId: number) => api<{ items: InvoiceItem[] }>(`/api/invoices/${invoiceId}/items`),
  addItem: (invoiceId: number, data: { product_id?: number; quantity: number; unit_price: number }) =>
    api<{ item: InvoiceItem; message: string }>(`/api/invoices/${invoiceId}/items`, {
      method: "POST", body: JSON.stringify(data),
    }),
  updateItem: (invoiceId: number, itemId: number, data: Partial<InvoiceItem>) =>
    api<{ item: InvoiceItem; message: string }>(`/api/invoices/${invoiceId}/items/${itemId}`, {
      method: "PUT", body: JSON.stringify(data),
    }),
  deleteItem: (invoiceId: number, itemId: number) =>
    api<{ message: string }>(`/api/invoices/${invoiceId}/items/${itemId}`, { method: "DELETE" }),

  // Payments
  getPayments: (invoiceId: number) => api<{ payments: InvoicePayment[] }>(`/api/invoices/${invoiceId}/payments`),
  addPayment: (invoiceId: number, data: { payment_date?: string; amount: number; method?: string; note?: string }) =>
    api<{ payment: InvoicePayment; message: string }>(`/api/invoices/${invoiceId}/payments`, {
      method: "POST", body: JSON.stringify(data),
    }),
  deletePayment: (invoiceId: number, paymentId: number) =>
    api<{ message: string }>(`/api/invoices/${invoiceId}/payments/${paymentId}`, { method: "DELETE" }),
};

// ─── Quotes ──────────────────────────────────────────────────────────────────
export const quotesApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<ApiResponse<Quote[]>>(`/api/quotes${query ? "?" + query : ""}`);
  },
  get: (id: number) => api<ApiResponse<Quote>>(`/api/quotes/${id}`),
  create: (data: { customer_id: number; date?: string; valid_until?: string; notes?: string; items: { product_id?: number; description: string; quantity: number; unit_price: number; discount_percent?: number; tax_rate?: number }[] }) =>
    api<ApiResponse<Quote>>("/api/quotes", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: { date?: string; valid_until?: string; notes?: string; items?: any[] }) =>
    api<ApiResponse<Quote>>(`/api/quotes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string }>(`/api/quotes/${id}`, { method: "DELETE" }),
  send: (id: number) => api<{ message: string }>(`/api/quotes/${id}/send`, { method: "PUT" }),
  accept: (id: number) => api<{ message: string }>(`/api/quotes/${id}/accept`, { method: "PUT" }),
  cancel: (id: number) => api<{ message: string }>(`/api/quotes/${id}/cancel`, { method: "PUT" }),
  convertToInvoice: (id: number) => api<{ invoice: Invoice; message: string }>(`/api/quotes/${id}/convert-to-invoice`, { method: "POST" }),
};

// ─── Inventory / Stock ───────────────────────────────────────────────────────
export const inventoryApi = {
  stock: (params?: { warehouse_id?: number; category?: string; search?: string }) => {
    const q = new URLSearchParams();
    if (params?.warehouse_id) q.set("warehouse_id", String(params.warehouse_id));
    if (params?.category) q.set("category", params.category);
    if (params?.search) q.set("search", params.search);
    const query = q.toString();
    return api<ApiResponse<ProductStock[]>>(`/api/inventory/stock${query ? "?" + query : ""}`);
  },
  productStock: (productId: number) =>
    api<ApiResponse<ProductStock[]>>(`/api/inventory/products/${productId}/stock`),
  lowStock: () => api<ApiResponse<LowStockItem[]>>("/api/inventory/low-stock"),
  warehouseStock: (warehouseId: number) =>
    api<ApiResponse<ProductStock[]>>(`/api/inventory/warehouses/${warehouseId}/stock`),
  updateLevels: (id: number, data: { min_stock?: number; max_stock?: number }) =>
    api<{ message: string }>(`/api/inventory/stock/${id}/levels`, { method: "PUT", body: JSON.stringify(data) }),

  // Inventory Adjustments
  adjustments: {
    list: () => api<ApiResponse<InventoryAdjustment[]>>("/api/inventory/adjustments"),
    get: (id: number) => api<ApiResponse<InventoryAdjustment>>(`/api/inventory/adjustments/${id}`),
    create: (data: { warehouse_id: number; adjustment_date?: string; adjustment_type: string; reason: string; notes?: string; items: { product_id: number; current_quantity?: number; physical_quantity: number; notes?: string }[] }) =>
      api<{ adjustment: InventoryAdjustment; message: string }>("/api/inventory/adjustments", { method: "POST", body: JSON.stringify(data) }),
    approve: (id: number) => api<{ message: string }>(`/api/inventory/adjustments/${id}/approve`, { method: "PUT" }),
    cancel: (id: number) => api<{ message: string }>(`/api/inventory/adjustments/${id}/cancel`, { method: "PUT" }),
  },

  // Warehouse Transfers
  transfers: {
    list: () => api<ApiResponse<WarehouseTransfer[]>>("/api/inventory/transfers"),
    get: (id: number) => api<ApiResponse<WarehouseTransfer>>(`/api/inventory/transfers/${id}`),
    create: (data: { from_warehouse_id: number; to_warehouse_id: number; transfer_date?: string; reason?: string; notes?: string; items: { product_id: number; quantity_requested: number; unit_cost?: number; notes?: string }[] }) =>
      api<{ transfer: WarehouseTransfer; message: string }>("/api/inventory/transfers", { method: "POST", body: JSON.stringify(data) }),
    approve: (id: number) => api<{ message: string }>(`/api/inventory/transfers/${id}/approve`, { method: "PUT" }),
    send: (id: number) => api<{ message: string }>(`/api/inventory/transfers/${id}/send`, { method: "PUT" }),
    receive: (id: number) => api<{ message: string }>(`/api/inventory/transfers/${id}/receive`, { method: "PUT" }),
    cancel: (id: number) => api<{ message: string }>(`/api/inventory/transfers/${id}/cancel`, { method: "PUT" }),
  },

  // Kardex
  kardex: {
    list: () => api<ApiResponse<KardexEntry[]>>("/api/kardex"),
    get: (id: number) => api<ApiResponse<KardexEntry>>(`/api/kardex/${id}`),
    product: (productId: number) => api<ApiResponse<KardexEntry[]>>(`/api/kardex/products/${productId}`),
    create: (data: { product_id: number; warehouse_id: number; movement_type: string; movement_reason: string; quantity: number; unit_cost: number; document_type?: string; document_number?: string; notes?: string }) =>
      api<{ entry: KardexEntry; message: string }>("/api/kardex", { method: "POST", body: JSON.stringify(data) }),
  },
};

// ─── Warehouses ──────────────────────────────────────────────────────────────
export const warehousesApi = {
  list: () => api<Warehouse[]>("/api/warehouses"),
  get: (id: number) => api<Warehouse>(`/api/warehouses/${id}`),
  create: (data: { name: string; code: string; address?: string; description?: string }) =>
    api<Warehouse>("/api/warehouses", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Warehouse>) =>
    api<{ warehouse: Warehouse; message: string }>(`/api/warehouses/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string }>(`/api/warehouses/${id}`, { method: "DELETE" }),
};

// ─── Tax Types ───────────────────────────────────────────────────────────────
export const taxTypesApi = {
  list: () => api<{ tax_types: TaxType[] }>("/api/tax-types"),
  byCountry: (country: string) => api<{ tax_types: TaxType[] }>(`/api/tax-types/country/${country}`),
  create: (data: { name: string; code: string; country: string; rate: number; description?: string }) =>
    api<{ tax_type: TaxType; message: string }>("/api/tax-types", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<TaxType>) =>
    api<{ tax_type: TaxType; message: string }>(`/api/tax-types/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string }>(`/api/tax-types/${id}`, { method: "DELETE" }),
};

// ─── CRM ─────────────────────────────────────────────────────────────────────
export const crmApi = {
  pipelines: () => api<ApiResponse<CRMPipeline[]>>("/api/crm/pipelines"),
  pipeline: (id: number) => api<ApiResponse<CRMPipeline>>(`/api/crm/pipelines/${id}`),
  pipelineSummary: () => api<ApiResponse<any>>("/api/crm/pipeline-summary"),
  leads: () => api<ApiResponse<CRMLead[]>>("/api/crm/leads"),
  lead: (id: number) => api<ApiResponse<CRMLead>>(`/api/crm/leads/${id}`),
  createLead: (data: {
    first_name: string; last_name: string; email: string; phone: string;
    company: string; position: string; source: string; estimated_value: number;
    notes: string; stage_id: number; assigned_to: string;
  }) => api<ApiResponse<CRMLead>>("/api/crm/leads", { method: "POST", body: JSON.stringify(data) }),
  updateLead: (id: number, data: Partial<CRMLead>) =>
    api<ApiResponse<CRMLead>>(`/api/crm/leads/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteLead: (id: number) => api<{ message: string }>(`/api/crm/leads/${id}`, { method: "DELETE" }),
  moveLeadStage: (id: number, data: { stage_id: number }) =>
    api<{ message: string }>(`/api/crm/leads/${id}/move`, { method: "PUT", body: JSON.stringify(data) }),
  convertLeadToCustomer: (id: number) =>
    api<{ customer: Customer; message: string }>(`/api/crm/leads/${id}/convert-to-customer`, { method: "POST" }),
};

// ─── Purchase Orders ─────────────────────────────────────────────────────────
export const purchaseOrdersApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ purchase_orders: PurchaseOrder[]; pagination: Pagination }>(`/api/purchase-orders${query ? "?" + query : ""}`);
  },
  get: (id: number) => api<PurchaseOrder>(`/api/purchase-orders/${id}`),
  create: (data: { supplier_id: number; order_date: string; note?: string; items: { product_id: number; quantity: number; unit_price: number; subtotal?: number; tax_rate?: number }[] }) =>
    api<{ purchase_order: PurchaseOrder; message: string }>("/api/purchase-orders", { method: "POST", body: JSON.stringify(data) }),
  receive: (id: number, data: { warehouse_id: number }) =>
    api<{ message: string }>(`/api/purchase-orders/${id}/receive`, { method: "PUT", body: JSON.stringify(data) }),
  pay: (id: number) => api<{ message: string }>(`/api/purchase-orders/${id}/pay`, { method: "POST" }),
  payMultiple: (data: { payments: { purchase_order_id: number; amount: number }[]; payment_date: string; reference?: string; notes?: string }) =>
    api<{ message: string }>("/api/purchase-orders/pay-multiple", { method: "POST", body: JSON.stringify(data) }),
};

// ─── Expenses ────────────────────────────────────────────────────────────────
export const expensesApi = {
  list: () => api<ApiResponse<ExpenseReport[]>>("/api/expenses"),
  get: (id: number) => api<ApiResponse<ExpenseReport>>(`/api/expenses/${id}`),
  create: (data: { employee_id?: number; title: string; description?: string; items?: { category: string; date: string; description: string; amount: number; currency?: string }[] }) =>
    api<{ success: boolean; id: number; message: string }>("/api/expenses", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ExpenseReport>) =>
    api<{ success: boolean; message: string }>(`/api/expenses/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string }>(`/api/expenses/${id}`, { method: "DELETE" }),
  submit: (id: number) => api<{ message: string }>(`/api/expenses/${id}/submit`, { method: "PUT" }),
  updateStatus: (id: number, data: { status: string; approved_by?: string; paid_date?: string }) =>
    api<{ message: string }>(`/api/expenses/${id}/status`, { method: "PUT", body: JSON.stringify(data) }),
};

// ─── Accounting ──────────────────────────────────────────────────────────────
export const accountsApi = {
  list: () => api<{ accounts: Account[] }>("/api/accounts"),
  get: (id: number) => api<{ account: Account }>(`/api/accounts/${id}`),
  create: (data: { code: string; name: string; type: string; parent_code?: string }) =>
    api<{ account: Account; message: string }>("/api/accounts", { method: "POST", body: JSON.stringify(data) }),
};

export const journalApi = {
  list: () => api<{ entries: JournalEntry[] }>("/api/journal"),
  get: (id: number) => api<{ entry: JournalEntry }>(`/api/journal/${id}`),
  create: (data: { date: string; description?: string; reference?: string; created_by: string; lines: { account_id: number; debit: number; credit: number }[] }) =>
    api<{ entry: JournalEntry; message: string }>("/api/journal", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<JournalEntry>) =>
    api<{ entry: JournalEntry; message: string }>(`/api/journal/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string }>(`/api/journal/${id}`, { method: "DELETE" }),
};

export const fiscalYearsApi = {
  list: () => api<{ fiscal_years: FiscalYear[] }>("/api/fiscal-years"),
  current: () => api<{ fiscal_year: FiscalYear }>("/api/fiscal-years/current"),
  get: (id: number) => api<{ fiscal_year: FiscalYear }>(`/api/fiscal-years/${id}`),
  create: (data: { name: string; start_date: string; end_date: string }) =>
    api<{ fiscal_year: FiscalYear; message: string }>("/api/fiscal-years", { method: "POST", body: JSON.stringify(data) }),
  close: (id: number) => api<{ message: string }>(`/api/fiscal-years/${id}/close`, { method: "PUT" }),
  reopen: (id: number) => api<{ message: string }>(`/api/fiscal-years/${id}/reopen`, { method: "PUT" }),
};

// ─── HR ──────────────────────────────────────────────────────────────────────
export const hrApi = {
  departments: {
    list: () => api<ApiResponse<HRDepartment[]>>("/api/hr/departments"),
    get: (id: number) => api<ApiResponse<HRDepartment>>(`/api/hr/departments/${id}`),
    create: (data: { name: string; description?: string }) =>
      api<{ success: boolean; id: number; message: string }>("/api/hr/departments", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<HRDepartment>) =>
      api<{ department: HRDepartment; message: string }>(`/api/hr/departments/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => api<{ message: string }>(`/api/hr/departments/${id}`, { method: "DELETE" }),
  },
  employees: {
    list: () => api<ApiResponse<HREmployee[]>>("/api/hr/employees"),
    get: (id: number) => api<ApiResponse<HREmployee>>(`/api/hr/employees/${id}`),
    create: (data: { first_name: string; last_name: string; email?: string; phone?: string; department_id?: number; position?: string; hire_date?: string; salary?: number; status?: string }) =>
      api<{ success: boolean; id: number; message: string }>("/api/hr/employees", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: Partial<HREmployee>) =>
      api<{ employee: HREmployee; message: string }>(`/api/hr/employees/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) => api<{ message: string }>(`/api/hr/employees/${id}`, { method: "DELETE" }),
  },
  attendance: {
    list: () => api<ApiResponse<HRAttendance[]>>("/api/hr/attendance"),
    create: (data: { employee_id: number; date: string; check_in?: string; check_out?: string; status?: string; notes?: string }) =>
      api<{ attendance: HRAttendance; message: string }>("/api/hr/attendance", { method: "POST", body: JSON.stringify(data) }),
  },
  leave: {
    list: () => api<ApiResponse<LeaveRequest[]>>("/api/hr/leave"),
    create: (data: { employee_id: number; leave_type: string; start_date: string; end_date: string; reason?: string }) =>
      api<{ success: boolean; id: number; message: string }>("/api/hr/leave", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: { status?: string; approved_by?: string }) =>
      api<{ message: string }>(`/api/hr/leave/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  },
  payrollPeriods: {
    list: () => api<ApiResponse<PayrollPeriod[]>>("/api/hr/payroll-periods"),
    create: (data: { name: string; start_date: string; end_date: string }) =>
      api<{ success: boolean; id: number; message: string }>("/api/hr/payroll-periods", { method: "POST", body: JSON.stringify(data) }),
    updateStatus: (id: number, data: { status: string }) =>
      api<{ message: string }>(`/api/hr/payroll-periods/${id}/status`, { method: "PUT", body: JSON.stringify(data) }),
  },
  payslips: {
    list: () => api<ApiResponse<Payslip[]>>("/api/hr/payslips"),
    get: (id: number) => api<{ payslip: Payslip }>(`/api/hr/payslips/${id}`),
    create: (data: { employee_id: number; period_id: number; gross_pay: number; deductions?: number; status?: string; payment_date?: string; notes?: string }) =>
      api<{ success: boolean; id: number; message: string }>("/api/hr/payslips", { method: "POST", body: JSON.stringify(data) }),
    batchCreate: (data: { period_id: number; pay_type: string; pay_value: number }) =>
      api<{ message: string }>("/api/hr/payslips/batch", { method: "POST", body: JSON.stringify(data) }),
  },
};

// ─── Credit Notes ────────────────────────────────────────────────────────────
export const creditNotesApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ credit_notes: CreditNote[]; pagination: Pagination }>(`/api/credit-notes${query ? "?" + query : ""}`);
  },
  get: (id: number) => api<{ credit_note: CreditNote }>(`/api/credit-notes/${id}`),
  create: (data: { customer_id: number; original_invoice_id?: number; original_emission_point?: number; reason: string; items: { product_id: number; quantity: number; unit_price: number; tax_rate?: number }[] }) =>
    api<{ credit_note: CreditNote; message: string }>("/api/credit-notes", { method: "POST", body: JSON.stringify(data) }),
  apply: (id: number, data: { invoice_id: number; amount: number; notes?: string }) =>
    api<{ message: string }>(`/api/credit-notes/${id}/apply`, { method: "POST", body: JSON.stringify(data) }),
  getApplications: (id: number) =>
    api<{ applications: CreditNoteApplication[] }>(`/api/credit-notes/${id}/applications`),
  availableForCustomer: (customerId: number) =>
    api<{ credit_notes: CreditNote[] }>(`/api/customers/${customerId}/credit-notes/available`),
  autoApplyToInvoice: (invoiceId: number) =>
    api<{ message: string }>(`/api/invoices/${invoiceId}/auto-apply-credits`, { method: "POST" }),
};

// ─── Debit Notes ───────────────────────────────────────────────────────────
export const debitNotesApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ debit_notes: DebitNote[]; pagination: Pagination }>(`/api/debit-notes${query ? "?" + query : ""}`);
  },
  get: (id: number) => api<{ debit_note: DebitNote }>(`/api/debit-notes/${id}`),
  create: (data: { customer_id: number; original_invoice_id?: number; original_emission_point?: number; reason: string; items: { product_id: number; quantity: number; unit_price: number; tax_rate?: number }[] }) =>
    api<{ debit_note: DebitNote; message: string }>("/api/debit-notes", { method: "POST", body: JSON.stringify(data) }),
  apply: (id: number, data: { invoice_id: number; amount: number; notes?: string }) =>
    api<{ message: string }>(`/api/debit-notes/${id}/apply`, { method: "POST", body: JSON.stringify(data) }),
  getApplications: (id: number) =>
    api<{ applications: DebitNoteApplication[] }>(`/api/debit-notes/${id}/applications`),
  availableForCustomer: (customerId: number) =>
    api<{ debit_notes: DebitNote[] }>(`/api/customers/${customerId}/debit-notes/available`),
  autoApplyToInvoice: (invoiceId: number) =>
    api<{ message: string }>(`/api/invoices/${invoiceId}/auto-apply-debits`, { method: "POST" }),
};

// ─── Dispatch Notes ────────────────────────────────────────────────────────
export const dispatchNotesApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ data: DispatchNote[]; total: number; page: number; limit: number }>(`/api/dispatch-notes${query ? "?" + query : ""}`);
  },
  get: (id: number) => api<{ data: DispatchNote; success: boolean }>(`/api/dispatch-notes/${id}`),
  create: (data: any) =>
    api<{ data: DispatchNote; message: string; success: boolean }>("/api/dispatch-notes", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: any) =>
    api<{ message: string; success: boolean }>(`/api/dispatch-notes/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updateStatus: (id: number, data: any) =>
    api<{ message: string; success: boolean }>(`/api/dispatch-notes/${id}/status`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string; success: boolean }>(`/api/dispatch-notes/${id}`, { method: "DELETE" }),
};

// ─── Purchase Requisitions ────────────────────────────────────────────────
export const purchaseRequisitionsApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ data: PurchaseRequisition[]; total: number; page: number; limit: number }>(`/api/purchase-requisitions${query ? "?" + query : ""}`);
  },
  get: (id: number) => api<{ data: PurchaseRequisition; success: boolean }>(`/api/purchase-requisitions/${id}`),
  create: (data: any) =>
    api<{ data: PurchaseRequisition; message: string; success: boolean }>("/api/purchase-requisitions", { method: "POST", body: JSON.stringify(data) }),
  updateStatus: (id: number, data: any) =>
    api<{ message: string; success: boolean }>(`/api/purchase-requisitions/${id}/status`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string; success: boolean }>(`/api/purchase-requisitions/${id}`, { method: "DELETE" }),
};

// ─── Fixed Assets ─────────────────────────────────────────────────────────
export const fixedAssetsApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ data: FixedAsset[]; total: number; page: number; limit: number }>(`/api/fixed-assets${query ? "?" + query : ""}`);
  },
  get: (id: number) => api<{ data: FixedAsset; success: boolean }>(`/api/fixed-assets/${id}`),
  create: (data: any) =>
    api<{ success: boolean; id: number; message: string }>("/api/fixed-assets", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: any) =>
    api<{ message: string; success: boolean }>(`/api/fixed-assets/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string; success: boolean }>(`/api/fixed-assets/${id}`, { method: "DELETE" }),
  runDepreciation: (id: number, data: any) =>
    api<{ message: string; success: boolean }>(`/api/fixed-assets/${id}/depreciate`, { method: "POST", body: JSON.stringify(data) }),
  dispose: (id: number, data: any) =>
    api<{ message: string; success: boolean }>(`/api/fixed-assets/${id}/dispose`, { method: "POST", body: JSON.stringify(data) }),
};

// ─── Budget ───────────────────────────────────────────────────────────────
export const budgetApi = {
  listVersions: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ data: BudgetVersion[]; total: number; page: number; limit: number }>(`/api/budget/versions${query ? "?" + query : ""}`);
  },
  getVersion: (id: number) => api<{ data: BudgetVersion; success: boolean }>(`/api/budget/versions/${id}`),
  createVersion: (data: any) =>
    api<{ success: boolean; id: number; message: string }>("/api/budget/versions", { method: "POST", body: JSON.stringify(data) }),
  updateVersionStatus: (id: number, data: any) =>
    api<{ message: string; success: boolean }>(`/api/budget/versions/${id}/status`, { method: "PUT", body: JSON.stringify(data) }),
  deleteVersion: (id: number) => api<{ message: string; success: boolean }>(`/api/budget/versions/${id}`, { method: "DELETE" }),
};

// ─── Retentions ───────────────────────────────────────────────────────────
export const retentionsApi = {
  listTypes: () => api<{ data: RetentionType[]; success: boolean }>("/api/retentions/types"),
  createType: (data: any) =>
    api<{ data: RetentionType; message: string; success: boolean }>("/api/retentions/types", { method: "POST", body: JSON.stringify(data) }),
  listCertificates: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ data: RetentionCertificate[]; total: number; page: number; limit: number }>(`/api/retentions/certificates${query ? "?" + query : ""}`);
  },
  getCertificate: (id: number) => api<{ data: RetentionCertificate; success: boolean }>(`/api/retentions/certificates/${id}`),
  createCertificate: (data: any) =>
    api<{ id: number; certificate_number: string; message: string; success: boolean }>("/api/retentions/certificates", { method: "POST", body: JSON.stringify(data) }),
  deleteCertificate: (id: number) => api<{ message: string; success: boolean }>(`/api/retentions/certificates/${id}`, { method: "DELETE" }),
};

// ─── Notifications ────────────────────────────────────────────────────────
export const notificationsApi = {
  list: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<{ data: Notification[]; total: number; page: number; limit: number }>(`/api/notifications${query ? "?" + query : ""}`);
  },
  unreadCount: () => api<{ success: boolean; data: number }>("/api/notifications/unread-count"),
  markRead: (id: number) => api<{ message: string; success: boolean }>(`/api/notifications/${id}/read`, { method: "PUT" }),
  markAllRead: () => api<{ message: string; success: boolean }>("/api/notifications/read-all", { method: "PUT" }),
  delete: (id: number) => api<{ message: string; success: boolean }>(`/api/notifications/${id}`, { method: "DELETE" }),
};

// ─── Dashboard ────────────────────────────────────────────────────────────
export const dashboardApi = {
  summary: () => api<{ data: any; success: boolean }>("/api/dashboard/summary"),
  salesChart: () => api<{ data: any; success: boolean }>("/api/dashboard/sales-chart"),
  topProducts: () => api<{ data: any; success: boolean }>("/api/dashboard/top-products"),
};

// ─── Tax Reports ──────────────────────────────────────────────────────────
export const taxReportsApi = {
  summary: (dateFrom?: string, dateTo?: string) => {
    const q = new URLSearchParams();
    if (dateFrom) q.set("date_from", dateFrom);
    if (dateTo) q.set("date_to", dateTo);
    const query = q.toString();
    return api<{ data: any; success: boolean }>(`/api/reports/tax/summary${query ? "?" + query : ""}`);
  },
  purchaseLedger: (dateFrom?: string, dateTo?: string) => {
    const q = new URLSearchParams();
    if (dateFrom) q.set("date_from", dateFrom);
    if (dateTo) q.set("date_to", dateTo);
    const query = q.toString();
    return api<{ data: any; success: boolean }>(`/api/reports/tax/purchase-ledger${query ? "?" + query : ""}`);
  },
  salesLedger: (dateFrom?: string, dateTo?: string) => {
    const q = new URLSearchParams();
    if (dateFrom) q.set("date_from", dateFrom);
    if (dateTo) q.set("date_to", dateTo);
    const query = q.toString();
    return api<{ data: any; success: boolean }>(`/api/reports/tax/sales-ledger${query ? "?" + query : ""}`);
  },
};

// ─── Cash Register ──────────────────────────────────────────────────────────
export const cashRegisterApi = {
  status: () => api<ApiResponse<CashRegisterClosing[]>>("/api/cash-register/status"),
  open: (data: { bank_account_id: number; opening_balance: number }) =>
    api<{ success: boolean; id: number; message: string }>("/api/cash-register/open", { method: "POST", body: JSON.stringify(data) }),
  close: (id: number, data: { counted_balance: number; notes?: string }) =>
    api<{ success: boolean; data: { difference: number; expected_balance: number; counted_balance: number }; message: string }>(`/api/cash-register/${id}/close`, { method: "POST", body: JSON.stringify(data) }),
  history: (params?: { bank_account_id?: number; from_date?: string; to_date?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.bank_account_id) q.set("bank_account_id", String(params.bank_account_id));
    if (params?.from_date) q.set("from_date", params.from_date);
    if (params?.to_date) q.set("to_date", params.to_date);
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const qs = q.toString();
    return api<ApiResponse<CashRegisterClosing[]>>(`/api/cash-register/history${qs ? `?${qs}` : ""}`);
  },
};

// ─── Bank Accounts ──────────────────────────────────────────────────────────
export const bankAccountsApi = {
  list: () => api<{ bank_accounts: BankAccount[] }>("/api/bank-accounts"),
  get: (id: number) => api<{ bank_account: BankAccount }>(`/api/bank-accounts/${id}`),
  create: (data: { name: string; account_number?: string; bank_name?: string; type: string; currency?: string; balance?: number }) =>
    api<{ bank_account: BankAccount; message: string }>("/api/bank-accounts", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<BankAccount>) =>
    api<{ bank_account: BankAccount; message: string }>(`/api/bank-accounts/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string }>(`/api/bank-accounts/${id}`, { method: "DELETE" }),
};

// ─── Cash Movements ─────────────────────────────────────────────────────────
export const cashMovementsApi = {
  list: () => api<{ cash_movements: CashMovement[] }>("/api/cash-movements"),
  get: (id: number) => api<{ cash_movement: CashMovement }>(`/api/cash-movements/${id}`),
  create: (data: { bank_account_id: number; movement_date: string; type: string; amount: number; description?: string }) =>
    api<{ cash_movement: CashMovement; message: string }>("/api/cash-movements", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<CashMovement>) =>
    api<{ cash_movement: CashMovement; message: string }>(`/api/cash-movements/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string }>(`/api/cash-movements/${id}`, { method: "DELETE" }),
};

// ─── Advances ────────────────────────────────────────────────────────────────
export const advancesApi = {
  list: () => api<{ advances: Advance[] }>("/api/advances"),
  get: (id: string) => api<{ advance: Advance }>(`/api/advances/${id}`),
  create: (data: { type: string; entity_id: string; amount: number; currency?: string; reference?: string }) =>
    api<{ advance: Advance; message: string }>("/api/advances", { method: "POST", body: JSON.stringify(data) }),
  apply: (id: string, data: { invoice_id: string; applied_amount: number }) =>
    api<{ message: string }>(`/api/advances/${id}/apply`, { method: "POST", body: JSON.stringify(data) }),
  getApplications: (id: string) =>
    api<{ applications: AdvanceApplication[] }>(`/api/advances/${id}/applications`),
};

// ─── Accounts Payable ───────────────────────────────────────────────────────
export const accountsPayableApi = {
  list: () => api<{ accounts_payable: AccountsPayable[] }>("/api/accounts-payable"),
  createPayment: (id: number, data: { payment_date?: string; amount: number; method?: string; note?: string }) =>
    api<{ payment: Payment; message: string }>(`/api/accounts-payable/${id}/payments`, { method: "POST", body: JSON.stringify(data) }),
};

// ─── Reports ─────────────────────────────────────────────────────────────────
export const reportsApi = {
  balanceSheet: (asOfDate?: string) => api<ApiResponse<any>>(`/api/reports/balance-sheet${asOfDate ? `?as_of_date=${asOfDate}` : ""}`),
  incomeStatement: (fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams();
    if (fromDate) params.set("from_date", fromDate);
    if (toDate) params.set("to_date", toDate);
    const qs = params.toString();
    return api<ApiResponse<any>>(`/api/reports/income-statement${qs ? `?${qs}` : ""}`);
  },
  cashFlow: (fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams();
    if (fromDate) params.set("from_date", fromDate);
    if (toDate) params.set("to_date", toDate);
    const qs = params.toString();
    return api<ApiResponse<any>>(`/api/reports/cash-flow${qs ? `?${qs}` : ""}`);
  },
  trialBalance: () => api<ApiResponse<TrialBalanceAccount[]>>("/api/reports/trial-balance"),
  salesSummary: (fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams();
    if (fromDate) params.set("from_date", fromDate);
    if (toDate) params.set("to_date", toDate);
    const qs = params.toString();
    return api<ApiResponse<any>>(`/api/reports/sales/summary${qs ? `?${qs}` : ""}`);
  },
  salesDetailed: (fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams();
    if (fromDate) params.set("from_date", fromDate);
    if (toDate) params.set("to_date", toDate);
    const qs = params.toString();
    return api<ApiResponse<any>>(`/api/reports/sales/detailed${qs ? `?${qs}` : ""}`);
  },
  salesByProduct: (fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams();
    if (fromDate) params.set("from_date", fromDate);
    if (toDate) params.set("to_date", toDate);
    const qs = params.toString();
    return api<ApiResponse<any>>(`/api/reports/sales/by-product${qs ? `?${qs}` : ""}`);
  },
  salesByCustomer: (fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams();
    if (fromDate) params.set("from_date", fromDate);
    if (toDate) params.set("to_date", toDate);
    const qs = params.toString();
    return api<ApiResponse<any>>(`/api/reports/sales/by-customer${qs ? `?${qs}` : ""}`);
  },
  salesBySeller: (fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams();
    if (fromDate) params.set("from_date", fromDate);
    if (toDate) params.set("to_date", toDate);
    const qs = params.toString();
    return api<ApiResponse<any>>(`/api/reports/sales/by-seller${qs ? `?${qs}` : ""}`);
  },
  agedReceivables: () => api<ApiResponse<any>>("/api/reports/aging/ar"),
  agedPayables: () => api<ApiResponse<any>>("/api/reports/aging/ap"),
};

// ─── Users / Admin ──────────────────────────────────────────────────────────
export const usersApi = {
  list: () => api<{ users: User[] }>("/api/users"),
  create: (data: { username: string; email: string; password: string; role?: string }) =>
    api<{ success: boolean; message: string; data: { id: string; username: string; email: string; role: string } }>("/api/users", { method: "POST", body: JSON.stringify(data) }),
  get: (id: string) => api<{ user: User }>(`/api/users/${id}`),
  update: (id: string, data: Partial<User>) =>
    api<{ user: User; message: string }>(`/api/users/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deactivate: (id: string) => api<{ message: string }>(`/api/users/${id}/deactivate`, { method: "POST" }),
  activate: (id: string) => api<{ message: string }>(`/api/users/${id}/activate`, { method: "POST" }),
  changePassword: (id: string, data: { current_password: string; new_password: string }) =>
    api<{ message: string }>(`/api/users/${id}/change-password`, { method: "POST", body: JSON.stringify(data) }),
};

// ─── Emission Points ─────────────────────────────────────────────────────────
export const emissionPointsApi = {
  list: () => api<{ emission_points: EmissionPoint[] }>("/api/emission-points"),
  get: (id: number) => api<{ emission_point: EmissionPoint }>(`/api/emission-points/${id}`),
  create: (data: { name: string; code: string; establishment: string }) =>
    api<{ emission_point: EmissionPoint; message: string }>("/api/emission-points", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<EmissionPoint>) =>
    api<{ emission_point: EmissionPoint; message: string }>(`/api/emission-points/${id}`, { method: "PUT", body: JSON.stringify(data) }),
};

// ─── RBAC ───────────────────────────────────────────────────────────────────
export const rbacApi = {
  roles: () => api<{ roles: any[] }>("/api/rbac/roles"),
  permissions: () => api<{ permissions: any[] }>("/api/rbac/permissions"),
  rolePermissions: (roleId: number) => api<{ permissions: any[] }>(`/api/rbac/roles/${roleId}/permissions`),
  updateRolePermissions: (roleId: number, data: { permission_ids: number[] }) =>
    api<{ message: string }>(`/api/rbac/roles/${roleId}/permissions`, { method: "PUT", body: JSON.stringify(data) }),
  userRole: () => api<{ role: any }>("/api/rbac/user/role"),
};

// ─── Audit ──────────────────────────────────────────────────────────────────
export const auditApi = {
  logs: (params?: { table_name?: string; user_id?: string; page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.table_name) q.set("table_name", params.table_name);
    if (params?.user_id) q.set("user_id", params.user_id);
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const query = q.toString();
    return api<ApiResponse<AuditLogListData>>(`/api/audit/logs${query ? "?" + query : ""}`);
  },
  byRecord: (tableName: string, recordId: string) =>
    api<ApiResponse<AuditLogListData>>(`/api/audit/logs/${tableName}/${recordId}`),
};

// ─── Bank Statements ─────────────────────────────────────────────────────────
export const bankStatementsApi = {
  list: () => api<{ bank_statements: any[] }>("/api/bank-statements"),
  upload: (data: FormData) =>
    api<{ bank_statement: any; message: string }>("/api/bank-statements", { method: "POST", body: data }),
  delete: (id: number) => api<{ message: string }>(`/api/bank-statements/${id}`, { method: "DELETE" }),
  markParsed: (id: number) => api<{ message: string }>(`/api/bank-statements/${id}/parsed`, { method: "PUT" }),
};

// ─── Reconciliations ────────────────────────────────────────────────────────
export const reconciliationsApi = {
  list: () => api<{ reconciliations: any[] }>("/api/reconciliations"),
  get: (id: number) => api<{ reconciliation: any }>(`/api/reconciliations/${id}`),
  create: (data: { bank_account_id: number; period_start: string; period_end: string; opening_balance: number; closing_balance: number; notes?: string; cash_movement_ids?: number[] }) =>
    api<{ reconciliation: any; message: string }>("/api/reconciliations", { method: "POST", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string }>(`/api/reconciliations/${id}`, { method: "DELETE" }),
};

// ─── Mobile Invoices ─────────────────────────────────────────────────────────
export const mobileInvoicesApi = {
  list: () => api<{ mobile_invoices: any[] }>("/api/mobile-invoices"),
  get: (id: number) => api<{ mobile_invoice: any }>(`/api/mobile-invoices/${id}`),
  create: (data: any) =>
    api<{ mobile_invoice: any; message: string }>("/api/mobile-invoices", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: any) =>
    api<{ mobile_invoice: any; message: string }>(`/api/mobile-invoices/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => api<{ message: string }>(`/api/mobile-invoices/${id}`, { method: "DELETE" }),
  validate: (id: number) => api<{ valid: boolean; issues: string[] }>(`/api/mobile-invoices/${id}/validate`),
  creditApprove: (id: number, data?: any) =>
    api<{ message: string }>(`/api/mobile-invoices/${id}/credit-approve`, { method: "PUT", body: JSON.stringify(data || {}) }),
  approve: (id: number, data?: any) =>
    api<{ message: string }>(`/api/mobile-invoices/${id}/approve`, { method: "PUT", body: JSON.stringify(data || {}) }),
  logs: (id: number) => api<{ logs: any[] }>(`/api/mobile-invoices/${id}/logs`),
};

// ─── Payments ────────────────────────────────────────────────────────────────
export const paymentsApi = {
  list: () => api<{ payments: any[] }>("/api/payments"),
};
