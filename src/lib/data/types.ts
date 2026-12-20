import type { Plan } from "@/lib/entitlements/plans";

export type Mode = "fnb" | "retail";
export type Role = "owner" | "manager" | "cashier" | "staff" | "custom";
export type PayMethod = "cash" | "qris" | "card" | "ewallet" | "transfer";
export type OrderType = "dine_in" | "takeaway" | "delivery";
export type OrderStatus = "open" | "paid" | "void" | "refunded";
export type KitchenStatus = "new" | "cooking" | "ready" | "served";

type Base = { id: string; business_id: string; created_at: string };

export type Business = { id: string; name: string; mode: Mode; owner_id: string | null; created_at: string; is_dummy?: boolean };
export type Subscription = Base & {
  plan: Plan;
  status: "active" | "expired";
  trial_ends_at: string | null;
  current_period_end: string | null;
};
export type Outlet = Base & {
  name: string;
  mode: Mode;
  address: string | null;
  is_warehouse: boolean;
  tax_bps: number; // PB1 (F&B) atau PPN (retail), satu jenis per outlet
  tax_inclusive: boolean;
  service_charge_bps: number;
  rounding_step: number; // 0 = tanpa pembulatan
  receipt_width: 58 | 80;
};
export type UserRole = Base & {
  user_id: string | null;
  outlet_id: string | null;
  name: string;
  role: Role;
  permissions: string[];
  pin_hash: string | null;
  commission_bps: number;
};
export type Category = Base & { name: string; sort_order: number };
export type Product = Base & {
  category_id: string | null;
  name: string;
  image: string | null;
  track_stock: boolean;
  is_active: boolean;
};
export type WholesaleTier = { min_qty: number; price: number };
export type Variant = Base & {
  product_id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  price: number;
  cost: number;
  min_stock: number;
  wholesale_tiers: WholesaleTier[];
};
export type Modifier = Base & {
  product_id: string | null; // null = berlaku untuk semua produk
  group_name: string;
  name: string;
  price: number;
  is_required: boolean;
};
export type Ingredient = Base & { name: string; unit: string; min_stock: number; cost_per_unit: number };
export type Recipe = Base & { variant_id: string; ingredient_id: string; qty: number };
export type DiningTable = Base & { outlet_id: string; name: string; capacity: number };
export type Shift = Base & {
  outlet_id: string;
  cashier_id: string | null;
  opened_at: string;
  closed_at: string | null;
  opening_cash: number;
  cash_in: number;
  cash_out: number;
  expected_cash: number | null;
  actual_cash: number | null;
  difference: number | null;
};
export type CashMovement = Base & { shift_id: string; outlet_id: string; type: "in" | "out"; amount: number; note: string };
export type Order = Base & {
  outlet_id: string;
  shift_id: string | null;
  client_tx_id: string;
  order_type: OrderType;
  table_id: string | null;
  customer_id: string | null;
  cashier_id: string | null;
  promo_id: string | null;
  status: OrderStatus;
  kitchen_status: KitchenStatus;
  subtotal: number;
  discount_total: number;
  service_charge: number;
  tax_total: number;
  rounding: number;
  total: number;
  cogs: number;
  points_earned: number;
  points_redeemed: number;
  note: string | null;
  paid_at: string | null;
};
export type SelectedModifier = { id: string; name: string; price: number };
export type OrderItem = Base & {
  order_id: string;
  variant_id: string;
  name: string;
  qty: number;
  unit_price: number;
  modifiers: SelectedModifier[];
  discount: number;
  line_total: number;
  cost: number;
  note: string | null;
};
export type OrderPayment = Base & {
  order_id: string;
  method: PayMethod;
  amount: number;
  tendered: number | null;
  change: number | null;
  provider: string | null; // bank tujuan / penyedia e-wallet / EDC
  reference: string | null; // no. referensi transfer / kode approval
};
export type PaymentSettings = Base & { methods: PayMethod[]; qris_merchant: string | null; qris_image: string | null };
export type BankAccount = Base & { bank: string; account_no: string; account_name: string; is_active: boolean };
export type MovementType = "sale" | "purchase" | "adjust" | "transfer_in" | "transfer_out" | "opname" | "return";
export type StockMovement = Base & {
  outlet_id: string;
  variant_id: string | null;
  ingredient_id: string | null;
  type: MovementType;
  qty: number; // + masuk, − keluar
  ref_id: string | null;
  note: string | null;
};
export type PoItem = { variant_id: string; qty: number; cost: number };
export type PurchaseOrder = Base & {
  outlet_id: string;
  supplier_name: string;
  status: "draft" | "ordered" | "received" | "cancelled";
  items: PoItem[];
  total: number;
  received_at: string | null;
};
export type Customer = Base & { name: string; phone: string | null; points: number; total_spent: number };
export type PromoType = "percent" | "nominal" | "bundle" | "happy_hour";
export type PromoRules = {
  bps?: number;
  amount?: number;
  min_subtotal?: number;
  variant_ids?: string[];
  start_hour?: number;
  end_hour?: number;
  days?: number[];
  quota?: number | null;
};
export type Promo = Base & {
  name: string;
  type: PromoType;
  code: string | null;
  rules: PromoRules;
  used_count: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
};
export type AttendanceLog = Base & { user_role_id: string; outlet_id: string | null; clock_in: string; clock_out: string | null };
export type AuditLog = Base & {
  actor: string;
  action: string;
  entity: string;
  entity_id: string | null;
  before: unknown;
  after: unknown;
};
export type ApiKey = Base & { name: string; key_prefix: string; key_hash: string; webhook_url: string | null; webhook_secret: string };

export type Tables = {
  subscriptions: Subscription;
  outlets: Outlet;
  users_roles: UserRole;
  categories: Category;
  products: Product;
  product_variants: Variant;
  modifiers: Modifier;
  ingredients: Ingredient;
  recipes: Recipe;
  tables: DiningTable;
  shifts: Shift;
  cash_movements: CashMovement;
  orders: Order;
  order_items: OrderItem;
  order_payments: OrderPayment;
  stock_movements: StockMovement;
  purchase_orders: PurchaseOrder;
  customers: Customer;
  promos: Promo;
  attendance_logs: AttendanceLog;
  audit_logs: AuditLog;
  api_keys: ApiKey;
  payment_settings: PaymentSettings;
  bank_accounts: BankAccount;
};
export type TableName = keyof Tables;
