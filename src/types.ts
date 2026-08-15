export type TabType =
  | 'dashboard'
  | 'customers'
  | 'projects'
  | 'billing'
  | 'quotation'
  | 'payments'
  | 'inventory'
  | 'expenses'
  | 'employees'
  | 'reports'
  | 'settings';

export type UserRole = 'Admin' | 'Manager' | 'Technician' | 'Accountant';

export type SystemType = 'On Grid' | 'Off Grid' | 'Hybrid';

export type ProjectType = 'Residential' | 'Commercial' | 'Industrial' | 'Government';

export type ProjectStatus = 'Pending' | 'Running' | 'Completed' | 'Cancelled';

export type InventoryCategory =
  | 'VFD'
  | 'Solar Panel'
  | 'Installation'
  | 'Solar Panels'
  | 'Inverters'
  | 'Batteries'
  | 'Wires'
  | 'MCB'
  | 'Structure'
  | 'Tools'
  | string;

export type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer' | 'Cheque';

export type PaymentStatus = 'Paid' | 'Partial' | 'Pending';

export type ExpenseCategory =
  | 'Fuel'
  | 'Transport'
  | 'Labour'
  | 'Material Purchase'
  | 'Office Expense'
  | 'Electricity'
  | 'Salary'
  | 'Miscellaneous';

export type ThemeAccent = 'blue' | 'amber' | 'indigo' | 'purple' | 'emerald' | 'cyan';

export type ThemeStyle = 'google' | 'stripe' | 'linear' | 'notion' | 'vercel';

export interface CustomerDocument {
  id: string;
  title: string;
  fileType: string;
  uploadDate: string;
  size: string;
}

export interface Customer {
  id: string;
  name: string;
  fatherName: string;
  mobile: string;
  altMobile?: string;
  email: string;
  address: string;
  village: string;
  block: string;
  district: string;
  state: string;
  pincode: string;
  aadharNumber: string;
  gstNumber?: string;
  projectType: ProjectType;
  photoUrl?: string;
  documents: CustomerDocument[];
  createdAt: string;
}

export interface Project {
  id: string;
  projectId: string; // e.g. PRJ-2026-001
  customerId: string;
  customerName: string;
  customerMobile: string;
  projectType: ProjectType;
  systemType: SystemType;
  capacityKW: number;
  panelsCount: number;
  panelModel: string;
  inverterModel: string;
  batteryCount?: number;
  batteryModel?: string;
  structureType: string;
  installationDate: string;
  completionDate?: string;
  warrantyYears: number;
  technicianAssigned: string;
  status: ProjectStatus;
  progressPercent: number;
  location: string;
  notes?: string;
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  rate: number;
  gstPercent: number;
  discount: number;
  subtotal: number;
  tax: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerMobile: string;
  customerAddress: string;
  customerGst?: string;
  projectId?: string;
  projectType?: ProjectType;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  grandTotal: number;
  advancePaid: number;
  remainingBalance: number;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  notes?: string;
}

export interface QuotationItem {
  id: string;
  description: string;
  qty: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  projectType: ProjectType;
  systemType: SystemType;
  capacityKW: number;
  items: QuotationItem[];
  estimatedCost: number;
  taxAmount: number;
  grandTotal: number;
  validityDays: number;
  validUntil: string;
  termsAndConditions: string;
  status: 'Draft' | 'Sent' | 'Approved' | 'Converted';
  convertedInvoiceId?: string;
  createdAt: string;
}

export interface Product {
  id: string; // unique product ID (e.g. 'PROD-INVT-25HP')
  productId?: string;
  category: InventoryCategory;
  productName: string;
  model?: string;
  make: string; // e.g. 'INVT', 'UTL', 'UBSW'
  purchasePrice: number;
  margin: number; // percentage (e.g. 10 for 10%)
  salePrice: number;
  stock: number;
  minStockAlert?: number;
  unit: string;
  status: 'Active' | 'Inactive';
  isDefaultProduct?: boolean;
  autoCalculateSalePrice?: boolean;
  specifications?: string;
  supplier?: string;
  location?: string;
  barcode?: string;
  createdAt?: string;
  updatedAt?: string;
  // Compatibility helpers
  name?: string;
  brand?: string;
  currentStock?: number;
  unitPrice?: number;
  sellingPrice?: number;
  lastUpdated?: string;
}

export interface InventoryItem extends Product {
  name: string;
  brand: string;
  currentStock: number;
  minStockAlert: number;
  unitPrice: number;
  sellingPrice?: number;
  lastUpdated: string;
}

export interface StockLog {
  id: string;
  itemId: string;
  itemName: string;
  type: 'Stock In' | 'Stock Out';
  quantity: number;
  date: string;
  notes: string;
  refNo: string;
}

export interface Payment {
  id: string;
  receiptNo: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  paymentDate: string;
  paymentMode: PaymentMode;
  transactionRef: string;
  notes?: string;
}

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  paidTo: string;
  paymentMethod: PaymentMode;
  notes?: string;
  receiptUrl?: string;
}

export interface Employee {
  id: string;
  code: string;
  name: string;
  designation: string;
  department?: string;
  phone: string;
  email: string;
  joiningDate: string;
  salary: number;
  status: 'Active' | 'On Leave' | 'Inactive';
  attendanceToday: 'Present' | 'Absent' | 'Leave' | 'Half Day';
  photoUrl?: string;
  assignedProjects: string[]; // project IDs
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userRole: UserRole;
  action: string;
  module: string;
  details: string;
}

export interface CompanySettings {
  companyName: string;
  tagline: string;
  gstNumber: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  bankBranch: string;
  upiId: string;
  upiQrUrl: string;
  logoUrl: string;
  signatureUrl?: string;
  authorizedSignatoryName?: string;
  invoicePrefix: string;
  autoSave: boolean;
  themeMode: 'dark' | 'light';
  themeAccent: ThemeAccent;
  themeStyle: ThemeStyle;
}

export interface AppNotification {
  id: string;
  type: 'payment' | 'project' | 'stock' | 'installation';
  title: string;
  message: string;
  date: string;
  read: boolean;
  linkTab?: TabType;
}

export interface PrintData {
  type: 'invoice' | 'quotation' | 'customer_card' | 'receipt';
  payload: any;
}
