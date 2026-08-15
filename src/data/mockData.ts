import {
  Customer,
  Project,
  Invoice,
  Quotation,
  Product,
  InventoryItem,
  Payment,
  Expense,
  Employee,
  AuditLog,
  CompanySettings,
  AppNotification,
  StockLog,
} from '../types';
import { DEFAULT_PRODUCTS } from './defaultProducts';

export const COMPANY_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <circle cx="250" cy="250" r="235" fill="#fdfbf7" stroke="#e11d48" stroke-width="18"/>
  <circle cx="250" cy="250" r="222" fill="none" stroke="#e11d48" stroke-width="2"/>
  
  <path id="topArc" d="M 65,250 A 185,185 0 1,1 435,250" fill="none"/>
  <path id="bottomArc" d="M 435,250 A 185,185 0 0,1 65,250" fill="none"/>

  <text font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="33" fill="#291206" letter-spacing="3">
    <textPath href="#topArc" startOffset="50%" text-anchor="middle">UPADHYAY SOLAR WORKS</textPath>
  </text>

  <text font-family="'Arial Black', 'Impact', sans-serif" font-weight="900" font-size="35" fill="#291206" letter-spacing="7">
    <textPath href="#bottomArc" startOffset="50%" text-anchor="middle">JAUNPUR</textPath>
  </text>

  <circle cx="95" cy="250" r="14" fill="#c2410c"/>
  <circle cx="405" cy="250" r="14" fill="#c2410c"/>

  <circle cx="250" cy="250" r="142" fill="#38190c" stroke="#d97706" stroke-width="5"/>
  
  <g fill="#f59e0b">
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(0 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(15 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(30 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(45 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(60 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(75 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(90 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(105 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(120 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(135 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(150 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(165 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(180 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(195 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(210 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(225 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(240 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(255 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(270 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(285 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(300 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(315 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(330 250 250)"/>
    <rect x="245" y="98" width="10" height="12" rx="2" transform="rotate(345 250 250)"/>
  </g>

  <circle cx="250" cy="250" r="128" fill="#2d1307"/>

  <path d="M 185,212 Q 250,155 315,212 C 325,225 315,232 305,232 L 195,232 C 185,232 175,225 185,212 Z" fill="#f59e0b" stroke="#78350f" stroke-width="4"/>
  <rect x="236" y="168" width="28" height="42" rx="5" fill="#fef08a" stroke="#78350f" stroke-width="3"/>
  <path d="M 254,173 L 243,190 L 250,190 L 245,204 L 258,186 L 251,186 Z" fill="#b45309"/>

  <path d="M 200,238 C 200,238 210,282 250,282 C 290,282 300,238 300,238 C 308,268 308,312 250,326 C 192,312 192,268 200,238 Z" fill="#f59e0b"/>
  <path d="M 212,242 C 222,228 245,228 250,242 C 255,228 278,228 288,242 L 283,254 C 273,260 255,260 250,252 C 245,260 227,260 217,254 Z" fill="#1f0a03"/>
  <path d="M 246,252 L 254,252 L 252,270 L 248,270 Z" fill="#d97706"/>
  <path d="M 226,284 Q 250,300 274,284 Q 250,318 226,284 Z" fill="#78350f"/>
</svg>`;

export const COMPANY_LOGO_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(COMPANY_LOGO_SVG)}`;

export const initialCompanySettings: CompanySettings = {
  companyName: 'Upadhyay Brother Solar Works',
  tagline: 'Empowering Jaunpur with Clean Solar EPC Solutions',
  gstNumber: '09AEIPU6555N1Z1',
  address: 'Babhanauli Damrua, Jaunpur',
  phone: '+91 98193 91461',
  email: 'usatyam30-5@okicici',
  website: 'www.upadhyaybrothersolar.com',
  bankName: 'ICICI Bank Ltd.',
  accountNumber: '655509AEIPU1234',
  ifscCode: 'ICIC0006555',
  bankBranch: 'Jaunpur Branch',
  upiId: 'usatyam30-5@okicici',
  upiQrUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=usatyam30-5@okicici&pn=Upadhyay%20Brother%20Solar%20Works',
  logoUrl: COMPANY_LOGO_DATA_URI,
  signatureUrl: 'https://upload.wikimedia.org/wikipedia/commons/3/3a/Jon_Kirsch_Signature.png',
  authorizedSignatoryName: 'Authorized Signatory - Upadhyay Brother Solar Works',
  invoicePrefix: 'UBSW/2026/',
  autoSave: true,
  themeMode: 'light',
  themeAccent: 'amber',
  themeStyle: 'stripe',
};

export const initialCustomers: Customer[] = [];

export const initialProjects: Project[] = [];

export const initialInvoices: Invoice[] = [];

export const initialQuotations: Quotation[] = [];

export const initialProducts: Product[] = DEFAULT_PRODUCTS;
export const initialInventory: InventoryItem[] = DEFAULT_PRODUCTS as unknown as InventoryItem[];

export const initialStockLogs: StockLog[] = [];

export const initialPayments: Payment[] = [];

export const initialExpenses: Expense[] = [];

export const initialEmployees: Employee[] = [];

export const initialAuditLogs: AuditLog[] = [];

export const initialNotifications: AppNotification[] = [];
