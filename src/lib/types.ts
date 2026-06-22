// ── Auth ──
export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
}

// ── Products ──
export interface Product {
  id: number;
  name: string;
  code?: string;
  barcode: string;
  category: string;
  quantity: number;
  price?: number;
  tax_type_id?: number;
  tax_rate?: number;
  provider: string;
  provider_id: number;
  tax_type?: TaxType;
  warehouse_stock?: ProductWarehouseStock[];
  total_stock?: number;
}

export interface ProductWarehouseStock {
  warehouse_id: number;
  warehouse_name: string;
  warehouse_code: string;
  quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  min_stock: number;
  max_stock?: number;
  unit_cost: number;
  last_movement_at?: string;
  updated_at: string;
}

// ── Customers ──
export interface Customer {
  id: number;
  name: string;
  ruc?: string;
  email?: string;
  phone?: string;
  address?: string;
  credit_limit: number;
  current_debt: number;
  created_at: string;
}

// ── Suppliers ──
export interface Supplier {
  id: number;
  name: string;
  ruc?: string;
  address?: string;
  phone?: string;
  email?: string;
  created_at: string;
}

// ── Invoices ──
export interface Invoice {
  id: number;
  customer_id?: number;
  customer?: Customer;
  invoice_number: number;
  date: string;
  original_emission_point?: number;
  emission_point?: EmissionPoint;
  subtotal: number;
  tax_total: number;
  total: number;
  status: string;
  created_at: string;
  items?: InvoiceItem[];
  payments?: InvoicePayment[];
}

export interface InvoiceItem {
  id: number;
  invoice_id: number;
  product_id?: number;
  product?: Product;
  quantity: number;
  unit_price: number;
  discount_percent: number;
  discount_value: number;
  tax_rate: number;
  tax_type_id?: number;
  total: number;
  applied_taxes?: AppliedTax[];
}

export interface InvoicePayment {
  id: number;
  invoice_id: number;
  payment_date: string;
  amount: number;
  method?: string;
  note?: string;
}

// ── Quotes ──
export interface Quote {
  id: number;
  quote_number: number;
  customer_id: number;
  date: string;
  valid_until?: string;
  subtotal: number;
  tax_total: number;
  total: number;
  status: string;
  notes?: string;
  invoice_id?: number;
  created_by?: string;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  items?: QuoteItem[];
}

export interface QuoteItem {
  id: number;
  quote_id: number;
  product_id?: number;
  description: string;
  quantity: number;
  unit_price: number;
  discount_percent: number;
  discount_value: number;
  tax_rate: number;
  total: number;
}

// ── Purchase Orders ──
export interface PurchaseOrder {
  id: number;
  supplier_id: number;
  order_date: string;
  status: string;
  total: number;
  note?: string;
  created_at: string;
  items?: PurchaseOrderItem[];
}

export interface PurchaseOrderItem {
  id: number;
  purchase_order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  tax_rate: number;
}

// ── Inventory / Stock ──
export interface ProductStock {
  id: number;
  product_id: number;
  product_name: string;
  product_code: string;
  product_barcode: string;
  warehouse_id: number;
  warehouse_name: string;
  warehouse_code: string;
  quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  min_stock: number | null;
  max_stock: number | null;
  unit_cost: number;
  total_value: number;
  last_movement_at?: string;
  updated_at: string;
}

export interface LowStockItem {
  product_id: number;
  product_name: string;
  product_code: string;
  warehouse_id: number;
  warehouse_name: string;
  current_stock: number;
  minimum_stock: number;
  stock_difference: number;
  unit_cost: number;
}

// ── Warehouses ──
export interface Warehouse {
  id: number;
  name: string;
  code: string;
  address?: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ── Taxes ──
export interface TaxType {
  id: number;
  name: string;
  code: string;
  country: string;
  rate: number;
  is_active: boolean;
  description?: string;
}

export interface AppliedTax {
  id: number;
  name: string;
  rate: number;
  amount: number;
}

// ── CRM ──
export interface CRMPipeline {
  id: number;
  name: string;
  description?: string;
  sort_order: number;
  is_default: boolean;
  created_at: string;
  stages?: CRMStage[];
}

export interface CRMStage {
  id: number;
  pipeline_id: number;
  name: string;
  description?: string;
  sort_order: number;
  color: string;
  probability: number;
}

export interface CRMLead {
  id: number;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  company?: string;
  position?: string;
  source?: string;
  estimated_value: number;
  notes?: string;
  stage_id: number;
  assigned_to?: string;
  converted_to_customer_id?: number;
  converted_at?: string;
  created_at: string;
  updated_at: string;
  stage?: CRMStage;
}

// ── HR ──
export interface HRDepartment {
  id: number;
  name: string;
  description?: string;
  created_at: string;
}

export interface HREmployee {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  department_id?: number;
  position?: string;
  hire_date?: string;
  salary: number;
  status: string;
  created_at: string;
  updated_at: string;
  department?: HRDepartment;
}

export interface HRAttendance {
  id: number;
  employee_id: number;
  date: string;
  check_in?: string;
  check_out?: string;
  status: string;
  notes?: string;
  employee?: HREmployee;
}

export interface LeaveRequest {
  id: number;
  employee_id: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason?: string;
  status: string;
  approved_by?: string;
  created_at: string;
  employee?: HREmployee;
}

export interface PayrollPeriod {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  status: string;
  created_at: string;
}

export interface Payslip {
  id: number;
  employee_id: number;
  period_id: number;
  gross_pay: number;
  deductions: number;
  net_pay: number;
  status: string;
  payment_date?: string;
  notes?: string;
  created_at: string;
  employee?: HREmployee;
  period?: PayrollPeriod;
}

// ── Expenses ──
export interface ExpenseReport {
  id: number;
  employee_id?: number;
  employee_name?: string;
  title: string;
  description?: string;
  total_amount: number;
  status: string;
  approved_by?: string;
  paid_date?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  items?: ExpenseItem[];
}

export interface ExpenseItem {
  id: number;
  expense_report_id: number;
  category: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  receipt_url?: string;
  notes?: string;
}

// ── Debit Notes ──
export interface DebitNote {
  id: number;
  customer_id: number;
  original_invoice_id?: number;
  reason: string;
  total_amount: number;
  applied_amount: number;
  available_amount: number;
  status: string;
  date: string;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  items?: DebitNoteItem[];
  applications?: DebitNoteApplication[];
}

export interface DebitNoteItem {
  id: number;
  debit_note_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  tax_rate: number;
}

export interface DebitNoteApplication {
  id: number;
  debit_note_id: number;
  invoice_id?: number;
  amount: number;
  applied_at: string;
  created_by: string;
  notes?: string;
}

// ── Dispatch Notes ──
export interface DispatchNote {
  id: number;
  dispatch_number: string;
  emission_point?: number;
  dispatch_date: string;
  carrier_name: string;
  carrier_ruc: string;
  carrier_phone: string;
  license_plate: string;
  origin_address: string;
  destination_address: string;
  recipient_name: string;
  recipient_ruc: string;
  reason_for_transfer: string;
  status: string;
  notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  items?: DispatchNoteItem[];
}

export interface DispatchNoteItem {
  id: number;
  dispatch_note_id: number;
  product_id: number;
  quantity: number;
  description?: string;
  notes?: string;
  product?: { name?: string; code?: string };
}

// ── Purchase Requisitions ──
export interface PurchaseRequisition {
  id: number;
  requisition_number: string;
  requested_by: string;
  department?: string;
  requisition_date: string;
  required_date?: string;
  priority: string;
  status: string;
  notes?: string;
  approved_by?: string;
  approved_at?: string;
  purchase_order_id?: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  items?: PurchaseRequisitionItem[];
}

export interface PurchaseRequisitionItem {
  id: number;
  requisition_id: number;
  product_id?: number;
  description?: string;
  quantity: number;
  estimated_unit_price: number;
  estimated_total: number;
  notes?: string;
}

// ── Fixed Assets ──
export interface FixedAsset {
  id: number;
  code: string;
  name: string;
  description?: string;
  category: string;
  purchase_date: string;
  purchase_cost: number;
  useful_life_months: number;
  depreciation_method: string;
  salvage_value: number;
  current_value: number;
  accumulated_depreciation: number;
  location?: string;
  assigned_to?: string;
  status: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  depreciations?: AssetDepreciation[];
  disposals?: AssetDisposal[];
}

export interface AssetDepreciation {
  id: number;
  asset_id: number;
  period_date: string;
  amount: number;
  running_balance: number;
  created_at: string;
}

export interface AssetDisposal {
  id: number;
  asset_id: number;
  disposal_date: string;
  disposal_type: string;
  sale_price: number;
  gain_loss: number;
  notes?: string;
  created_at: string;
}

// ── Budget ──
export interface BudgetVersion {
  id: number;
  name: string;
  fiscal_year: number;
  description?: string;
  status: string;
  approved_by?: string;
  created_at: string;
  updated_at: string;
  items?: BudgetItem[];
}

export interface BudgetItem {
  id: number;
  budget_version_id: number;
  account_id: number;
  january: number;
  february: number;
  march: number;
  april: number;
  may: number;
  june: number;
  july: number;
  august: number;
  september: number;
  october: number;
  november: number;
  december: number;
  annual_total: number;
  notes?: string;
}

// ── Retentions ──
export interface RetentionType {
  id: number;
  name: string;
  description: string;
  percentage: number;
  country: string;
  category: string;
  is_active: boolean;
}

export interface RetentionCertificate {
  id: number;
  certificate_number: string;
  supplier_id?: number;
  supplier_name?: string;
  invoice_id?: number;
  emission_point?: number;
  retention_date: string;
  total_amount: number;
  status: string;
  notes?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  items?: RetentionCertificateItem[];
}

export interface RetentionCertificateItem {
  id: number;
  retention_id: number;
  retention_type_id: number;
  base_amount: number;
  percentage: number;
  tax_amount: number;
  fiscal_period: string;
  notes?: string;
  retention_type_name?: string;
}

// ── Notifications ──
export interface Notification {
  id: number;
  user_id: string;
  type: string;
  title: string;
  message?: string;
  related_entity_type?: string;
  related_entity_id?: number;
  is_read: boolean;
  read_at?: string;
  created_at: string;
}

// ── Accounting ──
export interface Account {
  id: number;
  code: string;
  name: string;
  type: string;
  parent_code?: string;
}

export interface JournalEntry {
  id: number;
  date: string;
  description: string;
  reference: string;
  created_by: string;
  created_at: string;
  lines?: JournalLine[];
}

export interface JournalLine {
  id: number;
  entry_id: number;
  account_id: number;
  debit: number;
  credit: number;
}

export interface FiscalYear {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  closed: boolean;
  closed_at?: string;
  closed_by?: number;
  created_at: string;
}

// ── Credit Notes ──
export interface CreditNote {
  id: number;
  customer_id: number;
  original_invoice_id?: number;
  original_emission_point?: number;
  reason: string;
  total_amount: number;
  applied_amount: number;
  available_amount: number;
  status: string;
  date: string;
  created_at: string;
  updated_at: string;
  customer?: Customer;
  original_invoice?: Invoice;
  emission_point?: EmissionPoint;
  items?: CreditNoteItem[];
  applications?: CreditNoteApplication[];
}

export interface CreditNoteItem {
  id: number;
  credit_note_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  tax_rate: number;
}

export interface CreditNoteApplication {
  id: number;
  credit_note_id: number;
  invoice_id?: number;
  amount: number;
  applied_at: string;
  created_by: string;
  notes?: string;
}

// ── Cash Register ──
export interface CashRegisterClosing {
  id: number;
  bank_account_id: number;
  bank_account_name?: string;
  opened_at: string;
  closed_at?: string;
  opening_balance: number;
  cash_sales: number;
  cash_expenses: number;
  cash_transfers: number;
  total_in: number;
  total_out: number;
  expected_balance: number;
  counted_balance: number;
  difference: number;
  status: string;
  closed_by_username?: string;
  notes?: string;
}

// ── Bank Accounts ──
export interface BankAccount {
  id: number;
  name: string;
  account_number?: string;
  bank_name?: string;
  type: string;
  currency: string;
  balance: number;
}

export interface CashMovement {
  id: number;
  bank_account_id: number;
  bank_account_name?: string;
  movement_date: string;
  type: string;
  amount: number;
  description?: string;
  related_payment_id?: number;
  is_reconciled: boolean;
  created_at: string;
}

// ── Advances ──
export interface Advance {
  id: string;
  type: string;
  entity_id: string;
  amount: number;
  currency: string;
  reference?: string;
  created_at: string;
  remaining_amount: number;
  customer?: Customer;
  supplier?: Supplier;
  applications?: AdvanceApplication[];
}

export interface AdvanceApplication {
  id: string;
  advance_id: string;
  invoice_id: string;
  applied_amount: number;
  applied_at: string;
  invoice?: Invoice;
}

// ── Accounts Payable ──
export interface AccountsPayable {
  id: number;
  supplier_id: number;
  supplier_name?: string;
  purchase_order_id?: number;
  due_date: string;
  total: number;
  balance: number;
  status: string;
  created_at: string;
}

// ── Inventory Adjustments ──
export interface InventoryAdjustment {
  id: number;
  adjustment_number: string;
  warehouse_id: number;
  adjustment_date: string;
  adjustment_type: string;
  reason: string;
  status: string;
  total_value?: number;
  notes?: string;
  created_by?: string;
  created_at?: string;
  items?: InventoryAdjustmentItem[];
  warehouse_name?: string;
}

export interface InventoryAdjustmentItem {
  id: number;
  adjustment_id?: number;
  product_id: number;
  current_quantity: number;
  physical_quantity: number;
  difference_quantity: number;
  unit_cost?: number;
  total_cost?: number;
  notes?: string;
  product_name?: string;
  product_code?: string;
}

// ── Warehouse Transfers ──
export interface WarehouseTransfer {
  id: number;
  transfer_number: string;
  from_warehouse_id: number;
  to_warehouse_id: number;
  transfer_date: string;
  status: string;
  reason?: string;
  notes?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
  items?: WarehouseTransferItem[];
  from_warehouse?: string;
  to_warehouse?: string;
}

export interface WarehouseTransferItem {
  id: number;
  transfer_id?: number;
  product_id: number;
  quantity_requested: number;
  quantity_sent?: number;
  quantity_received?: number;
  unit_cost?: number;
  notes?: string;
  product_name?: string;
  product_code?: string;
}

// ── Kardex ──
export interface KardexEntry {
  id: number;
  product_id: number;
  product_name: string;
  product_code: string;
  warehouse_id: number;
  warehouse_name: string;
  warehouse_code: string;
  movement_type: string;
  movement_reason: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  balance_after: number;
  document_type?: string;
  document_number?: string;
  notes?: string;
  created_by: string;
  created_at: string;
}

export interface KardexSummary {
  product_id: number;
  product_name: string;
  product_code: string;
  warehouse_id: number;
  warehouse_name: string;
  current_balance: number;
  total_entries: number;
  total_exits: number;
  total_value: number;
  last_movement_at?: string;
  entries: KardexEntry[];
}

// ── Audit ──
export interface AuditLog {
  id: number;
  user_id: string;
  username: string;
  table_name: string;
  record_id: string;
  action: string;
  old_values: string;
  new_values: string;
  timestamp: string;
  ip_address: string;
  user_agent: string;
}

export interface AuditLogListData {
  logs: AuditLog[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// ── Emission Points ──
export interface EmissionPoint {
  id: number;
  name: string;
  code: string;
  establishment: string;
  is_active: boolean;
}

// ── Reports ──
export interface TrialBalanceAccount {
  code: string;
  name: string;
  type: string;
  debit: number;
  credit: number;
}

// ── Payment ──
export interface Payment {
  id: number;
  accounts_payable_id: number;
  payment_date: string;
  amount: number;
  method?: string;
  note?: string;
}

// ── Common ──
export interface Pagination {
  page: number;
  limit: number;
  total: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
