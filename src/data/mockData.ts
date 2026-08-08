import {
  Customer,
  Project,
  Invoice,
  Quotation,
  InventoryItem,
  Payment,
  Expense,
  Employee,
  AuditLog,
  CompanySettings,
  AppNotification,
  StockLog,
} from '../types';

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

export const initialCustomers: Customer[] = [
  {
    id: 'CUST-1001',
    name: 'Rajesh Sharma',
    fatherName: 'Ram Avatar Sharma',
    mobile: '9810123456',
    altMobile: '9810198765',
    email: 'rajesh.sharma@gmail.com',
    address: 'H-42, Park View Enclave',
    village: 'Sector 15',
    block: 'Block A',
    district: 'Gautam Buddha Nagar',
    state: 'Uttar Pradesh',
    pincode: '201301',
    aadharNumber: '4532 8901 2345',
    gstNumber: '09ABCP1234F1Z2',
    projectType: 'Residential',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    documents: [
      { id: 'DOC-1', title: 'Aadhar Card Front & Back', fileType: 'PDF', uploadDate: '2026-07-10', size: '1.2 MB' },
      { id: 'DOC-2', title: 'Electricity Bill (Latest)', fileType: 'PDF', uploadDate: '2026-07-10', size: '2.4 MB' },
      { id: 'DOC-3', title: 'Property Ownership Proof', fileType: 'JPG', uploadDate: '2026-07-11', size: '3.1 MB' },
    ],
    createdAt: '2026-07-10',
  },
  {
    id: 'CUST-1002',
    name: 'Vikas Cotton Industries',
    fatherName: 'Vikas Chandra',
    mobile: '9871122334',
    altMobile: '9871155667',
    email: 'info@vikascotton.com',
    address: 'Industrial Plot 18, MIDC Phase 2',
    village: 'MIDC',
    block: 'Zone 3',
    district: 'Nagpur',
    state: 'Maharashtra',
    pincode: '440016',
    aadharNumber: '8912 3456 7890',
    gstNumber: '27AAACV9876A1Z9',
    projectType: 'Industrial',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    documents: [
      { id: 'DOC-10', title: 'GST Registration Certificate', fileType: 'PDF', uploadDate: '2026-06-15', size: '850 KB' },
      { id: 'DOC-11', title: 'Sanction Load Letter DISCOM', fileType: 'PDF', uploadDate: '2026-06-16', size: '1.8 MB' },
    ],
    createdAt: '2026-06-15',
  },
  {
    id: 'CUST-1003',
    name: 'Dr. Anita Verma',
    fatherName: 'Suresh Verma',
    mobile: '9955443322',
    email: 'anita.hospital@yahoo.in',
    address: 'City Healthcare Hospital, Civil Lines',
    village: 'Civil Lines',
    block: 'Central',
    district: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302006',
    aadharNumber: '6745 1290 8834',
    gstNumber: '08AAACV4321B1Z4',
    projectType: 'Commercial',
    photoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    documents: [
      { id: 'DOC-20', title: 'Aadhar Card', fileType: 'PDF', uploadDate: '2026-07-20', size: '900 KB' },
    ],
    createdAt: '2026-07-20',
  },
  {
    id: 'CUST-1004',
    name: 'Gram Panchayat Devgaon',
    fatherName: 'Panchayat Samiti',
    mobile: '9412300099',
    email: 'sarpanch.devgaon@gov.in',
    address: 'Gram Panchayat Bhavan, Main Road',
    village: 'Devgaon',
    block: 'Khurja',
    district: 'Bulandshahr',
    state: 'Uttar Pradesh',
    pincode: '203131',
    aadharNumber: '1122 3344 5566',
    projectType: 'Government',
    documents: [
      { id: 'DOC-30', title: 'Tender Sanction Order', fileType: 'PDF', uploadDate: '2026-08-01', size: '4.2 MB' },
    ],
    createdAt: '2026-08-01',
  },
];

export const initialProjects: Project[] = [
  {
    id: 'PRJ-001',
    projectId: 'PRJ-2026-001',
    customerId: 'CUST-1001',
    customerName: 'Rajesh Sharma',
    customerMobile: '9810123456',
    projectType: 'Residential',
    systemType: 'Hybrid',
    capacityKW: 5,
    panelsCount: 10,
    panelModel: 'Adani 540W Mono PERC Half-Cut',
    inverterModel: 'Luminous 5KVA Hybrid MPPT',
    batteryCount: 4,
    batteryModel: 'Luminous Solar 150Ah C10 Tubular',
    structureType: 'Super High Structure (HDG 8ft)',
    installationDate: '2026-08-10',
    completionDate: '2026-08-14',
    warrantyYears: 5,
    technicianAssigned: 'Amit Kumar (Sr Technician)',
    status: 'Running',
    progressPercent: 65,
    location: 'Sector 15 Noida',
    notes: 'Structure erection completed. Wiring in progress.',
  },
  {
    id: 'PRJ-002',
    projectId: 'PRJ-2026-002',
    customerId: 'CUST-1002',
    customerName: 'Vikas Cotton Industries',
    customerMobile: '9871122334',
    projectType: 'Industrial',
    systemType: 'On Grid',
    capacityKW: 50,
    panelsCount: 92,
    panelModel: 'Tata Power Solar 545W Bifacial',
    inverterModel: 'Sungrow 50kW On-Grid String Inverter',
    structureType: 'Tin Shade Mounting Structure (Aluminum Rail)',
    installationDate: '2026-07-01',
    completionDate: '2026-07-20',
    warrantyYears: 10,
    technicianAssigned: 'Rahul Verma (Lead Engineer)',
    status: 'Completed',
    progressPercent: 100,
    location: 'MIDC Nagpur',
    notes: 'Net metering installed by MSEDCL. Plant fully operational.',
  },
  {
    id: 'PRJ-003',
    projectId: 'PRJ-2026-003',
    customerId: 'CUST-1003',
    customerName: 'Dr. Anita Verma',
    customerMobile: '9955443322',
    projectType: 'Commercial',
    systemType: 'On Grid',
    capacityKW: 15,
    panelsCount: 28,
    panelModel: 'Waaree 540W Mono PERC',
    inverterModel: 'Growatt 15kW On-Grid 3-Phase',
    structureType: 'Elevated HDG Rooftop Structure',
    installationDate: '2026-08-15',
    warrantyYears: 5,
    technicianAssigned: 'Suresh Patel',
    status: 'Pending',
    progressPercent: 15,
    location: 'Civil Lines Jaipur',
    notes: 'Discom net metering approval in process.',
  },
  {
    id: 'PRJ-004',
    projectId: 'PRJ-2026-004',
    customerId: 'CUST-1004',
    customerName: 'Gram Panchayat Devgaon',
    customerMobile: '9412300099',
    projectType: 'Government',
    systemType: 'Off Grid',
    capacityKW: 10,
    panelsCount: 18,
    panelModel: 'Vikram Solar 550W Mono PERC',
    inverterModel: 'Microtek 10kVA Solar PCU',
    batteryCount: 8,
    batteryModel: 'Exide Solar 200Ah C10',
    structureType: 'Ground Mounted HDG Structure',
    installationDate: '2026-08-08',
    warrantyYears: 5,
    technicianAssigned: 'Amit Kumar (Sr Technician)',
    status: 'Running',
    progressPercent: 40,
    location: 'Devgaon Bulandshahr',
    notes: 'Civil work foundation completed.',
  },
];

export const initialInvoices: Invoice[] = [
  {
    id: 'INV-101',
    invoiceNumber: 'SLR/2026/001',
    customerId: 'CUST-1002',
    customerName: 'Vikas Cotton Industries',
    customerMobile: '9871122334',
    customerAddress: 'Industrial Plot 18, MIDC Phase 2, Nagpur, Maharashtra',
    customerGst: '27AAACV9876A1Z9',
    projectId: 'PRJ-002',
    projectType: 'Industrial',
    date: '2026-07-21',
    dueDate: '2026-08-05',
    items: [
      { id: '1', name: 'Tata Power 545W Bifacial Solar Panels', quantity: 92, unit: 'Nos', rate: 12500, gstPercent: 12, discount: 0, subtotal: 1150000, tax: 138000, total: 1288000 },
      { id: '2', name: 'Sungrow 50kW On-Grid 3-Phase Solar Inverter', quantity: 1, unit: 'Set', rate: 220000, gstPercent: 18, discount: 5000, subtotal: 215000, tax: 38700, total: 253700 },
      { id: '3', name: 'Aluminum Tin Roof Structure & Fasteners', quantity: 1, unit: 'Lot', rate: 140000, gstPercent: 18, discount: 0, subtotal: 140000, tax: 25200, total: 165200 },
      { id: '4', name: 'DC/AC Cables, Earthing Kits & SPD Installation', quantity: 1, unit: 'Lot', rate: 95000, gstPercent: 18, discount: 0, subtotal: 95000, tax: 17100, total: 112100 },
    ],
    subtotal: 1600000,
    taxTotal: 219000,
    discountTotal: 5000,
    grandTotal: 1819000,
    advancePaid: 1000000,
    remainingBalance: 819000,
    paymentMode: 'Bank Transfer',
    paymentStatus: 'Partial',
    notes: '50kW Solar EPC Turnkey Installation. 5 Years AMC Included.',
  },
  {
    id: 'INV-102',
    invoiceNumber: 'SLR/2026/002',
    customerId: 'CUST-1001',
    customerName: 'Rajesh Sharma',
    customerMobile: '9810123456',
    customerAddress: 'H-42, Park View Enclave, Sector 15 Noida, UP',
    customerGst: '09ABCP1234F1Z2',
    projectId: 'PRJ-001',
    projectType: 'Residential',
    date: '2026-08-05',
    dueDate: '2026-08-20',
    items: [
      { id: '1', name: '5KW Hybrid Solar Power System (Complete Set)', quantity: 1, unit: 'Set', rate: 260000, gstPercent: 12, discount: 10000, subtotal: 250000, tax: 30000, total: 280000 },
      { id: '2', name: 'High Erection HDG Rooftop Structure', quantity: 1, unit: 'Set', rate: 25000, gstPercent: 18, discount: 0, subtotal: 25000, tax: 4500, total: 29500 },
    ],
    subtotal: 275000,
    taxTotal: 34500,
    discountTotal: 10000,
    grandTotal: 309500,
    advancePaid: 150000,
    remainingBalance: 159500,
    paymentMode: 'UPI',
    paymentStatus: 'Partial',
    notes: 'Subsidy assistance documents submitted to PM Surya Ghar portal.',
  },
];

export const initialQuotations: Quotation[] = [
  {
    id: 'QT-201',
    quoteNumber: 'QUO-2026-088',
    customerId: 'CUST-1003',
    customerName: 'Dr. Anita Verma',
    customerEmail: 'anita.hospital@yahoo.in',
    customerMobile: '9955443322',
    projectType: 'Commercial',
    systemType: 'On Grid',
    capacityKW: 15,
    items: [
      { id: '1', description: 'Waaree 540W Mono PERC Solar Panels (28 Nos)', qty: 28, unit: 'Nos', rate: 12000, amount: 336000 },
      { id: '2', description: 'Growatt 15kW 3-Phase Grid-Tied Inverter', qty: 1, unit: 'Set', rate: 95000, amount: 95000 },
      { id: '3', description: 'HDG Mounting Structure, Cables & Lightning Arrester', qty: 1, unit: 'Lot', rate: 85000, amount: 85000 },
      { id: '4', description: 'Net Metering Approval & DISCOM Liaisoning', qty: 1, unit: 'Job', rate: 20000, amount: 20000 },
    ],
    estimatedCost: 536000,
    taxAmount: 64320,
    grandTotal: 600320,
    validityDays: 15,
    validUntil: '2026-08-22',
    termsAndConditions: '1. 50% Advance along with Purchase Order. 2. 40% on material delivery. 3. 10% post commissioning.',
    status: 'Sent',
    createdAt: '2026-08-07',
  },
];

export const initialInventory: InventoryItem[] = [
  {
    id: 'INV-01',
    name: 'Adani 540W Mono PERC Half-Cut Module',
    category: 'Solar Panels',
    brand: 'Adani Solar',
    specifications: '540W Mono PERC, 24V, 144 Half-Cells',
    currentStock: 145,
    minStockAlert: 30,
    unitPrice: 11800,
    unit: 'Nos',
    location: 'Warehouse A - Bay 1',
    barcode: '890123456701',
    lastUpdated: '2026-08-06',
  },
  {
    id: 'INV-02',
    name: 'Tata Power 545W Bifacial Dual Glass Panel',
    category: 'Solar Panels',
    brand: 'Tata Power',
    specifications: '545W Bifacial, Multi-Busbar',
    currentStock: 18,
    minStockAlert: 25, // LOW STOCK ALERT
    unitPrice: 12500,
    unit: 'Nos',
    location: 'Warehouse A - Bay 2',
    barcode: '890123456702',
    lastUpdated: '2026-08-05',
  },
  {
    id: 'INV-03',
    name: 'Luminous 5KVA Hybrid Solar PCU',
    category: 'Inverters',
    brand: 'Luminous',
    specifications: '5KVA / 48V, MPPT Charge Controller',
    currentStock: 12,
    minStockAlert: 5,
    unitPrice: 48000,
    unit: 'Nos',
    location: 'Warehouse B - Rack 4',
    barcode: '890123456703',
    lastUpdated: '2026-08-04',
  },
  {
    id: 'INV-04',
    name: 'Sungrow 50kW On-Grid String Inverter',
    category: 'Inverters',
    brand: 'Sungrow',
    specifications: '50kW 3-Phase 415V, Multi-MPPT',
    currentStock: 3,
    minStockAlert: 2,
    unitPrice: 210000,
    unit: 'Nos',
    location: 'Warehouse B - Rack 1',
    barcode: '890123456704',
    lastUpdated: '2026-08-02',
  },
  {
    id: 'INV-05',
    name: 'Exide Solar 150Ah C10 Tubular Battery',
    category: 'Batteries',
    brand: 'Exide',
    specifications: '12V 150Ah C10 Low Maintenance',
    currentStock: 34,
    minStockAlert: 10,
    unitPrice: 13500,
    unit: 'Nos',
    location: 'Warehouse C - Battery Bay',
    barcode: '890123456705',
    lastUpdated: '2026-08-01',
  },
  {
    id: 'INV-06',
    name: '4 Sqmm DC Solar Cable Red/Black (100m Roll)',
    category: 'Wires',
    brand: 'Polycab',
    specifications: 'Cross-linked Polyolefin UV Resistant',
    currentStock: 8,
    minStockAlert: 15, // LOW STOCK ALERT
    unitPrice: 4200,
    unit: 'Roll',
    location: 'Electrical Rack 2',
    barcode: '890123456706',
    lastUpdated: '2026-08-06',
  },
  {
    id: 'INV-07',
    name: 'MC4 Connector Pair (Male + Female)',
    category: 'MCB',
    brand: 'Elmex',
    specifications: '1000V DC 30A IP67 Rated',
    currentStock: 450,
    minStockAlert: 100,
    unitPrice: 45,
    unit: 'Pairs',
    location: 'Small Parts Bin 12',
    barcode: '890123456707',
    lastUpdated: '2026-08-07',
  },
  {
    id: 'INV-08',
    name: 'HDG High Structure Roof Rail Kit (2 Panel)',
    category: 'Structure',
    brand: 'Solarix Struct',
    specifications: 'Hot Dip Galvanized 80 Micron, Wind 150km/h',
    currentStock: 25,
    minStockAlert: 10,
    unitPrice: 3200,
    unit: 'Set',
    location: 'Yard - Section A',
    barcode: '890123456708',
    lastUpdated: '2026-08-03',
  },
];

export const initialStockLogs: StockLog[] = [
  { id: 'SL-1', itemId: 'INV-01', itemName: 'Adani 540W Mono PERC', type: 'Stock In', quantity: 50, date: '2026-08-01', notes: 'PO #4029 received from distributor', refNo: 'PO-4029' },
  { id: 'SL-2', itemId: 'INV-02', itemName: 'Tata Power 545W Panel', type: 'Stock Out', quantity: 92, date: '2026-07-05', notes: 'Dispatched for PRJ-2026-002 Vikas Cotton', refNo: 'DISP-881' },
];

export const initialPayments: Payment[] = [
  {
    id: 'PAY-301',
    receiptNo: 'RCT-2026-001',
    invoiceId: 'INV-101',
    invoiceNumber: 'SLR/2026/001',
    customerId: 'CUST-1002',
    customerName: 'Vikas Cotton Industries',
    amount: 1000000,
    paymentDate: '2026-07-15',
    paymentMode: 'Bank Transfer',
    transactionRef: 'NEFT/HDFC/20260715998',
    notes: 'Advance 50% for 50kW Industrial Solar Plant',
  },
  {
    id: 'PAY-302',
    receiptNo: 'RCT-2026-002',
    invoiceId: 'INV-102',
    invoiceNumber: 'SLR/2026/002',
    customerId: 'CUST-1001',
    customerName: 'Rajesh Sharma',
    amount: 150000,
    paymentDate: '2026-08-05',
    paymentMode: 'UPI',
    transactionRef: 'UPI/6219803120/Rajesh',
    notes: 'Advance for 5kW Residential Hybrid Solar System',
  },
];

export const initialExpenses: Expense[] = [
  {
    id: 'EXP-401',
    title: 'Diesel for Site Vehicle (UP16-AB-8821)',
    category: 'Fuel',
    amount: 4500,
    date: '2026-08-06',
    paidTo: 'Indian Oil Petrol Pump Sector 63',
    paymentMethod: 'UPI',
    notes: 'Transport for Devgaon government project site visit',
  },
  {
    id: 'EXP-402',
    title: 'Crane & Rigging Charges (50kW Lift)',
    category: 'Labour',
    amount: 18000,
    date: '2026-07-08',
    paidTo: 'Shree Ram Crane Services Nagpur',
    paymentMethod: 'Bank Transfer',
    notes: 'Lifting 92 solar panels to industrial shed roof',
  },
  {
    id: 'EXP-403',
    title: 'Office Electricity Bill - July 2026',
    category: 'Electricity',
    amount: 12400,
    date: '2026-08-02',
    paidTo: 'PVVNL Discom',
    paymentMethod: 'Bank Transfer',
    notes: 'Noida HQ Electricity',
  },
  {
    id: 'EXP-404',
    title: 'Earthing Rods & Chemical Compound Purchase',
    category: 'Material Purchase',
    amount: 32000,
    date: '2026-08-04',
    paidTo: 'Shakti Electrical Wholesalers',
    paymentMethod: 'UPI',
    notes: '10 Sets Chemical Earthing for August Installations',
  },
];

export const initialEmployees: Employee[] = [
  {
    id: 'EMP-01',
    code: 'EMP-101',
    name: 'Amit Kumar',
    designation: 'Senior Solar Installation Technician',
    phone: '9811223344',
    email: 'amit.solar@solarixenergy.in',
    joiningDate: '2023-04-15',
    salary: 45000,
    status: 'Active',
    attendanceToday: 'Present',
    assignedProjects: ['PRJ-001', 'PRJ-004'],
  },
  {
    id: 'EMP-02',
    code: 'EMP-102',
    name: 'Rahul Verma',
    designation: 'Lead Solar Electrical Engineer',
    phone: '9822334455',
    email: 'rahul.eng@solarixenergy.in',
    joiningDate: '2022-01-10',
    salary: 65000,
    status: 'Active',
    attendanceToday: 'Present',
    assignedProjects: ['PRJ-002'],
  },
  {
    id: 'EMP-03',
    code: 'EMP-103',
    name: 'Suresh Patel',
    designation: 'Site Assistant & Fitter',
    phone: '9833445566',
    email: 'suresh.patel@solarixenergy.in',
    joiningDate: '2024-02-01',
    salary: 28000,
    status: 'Active',
    attendanceToday: 'Present',
    assignedProjects: ['PRJ-003'],
  },
  {
    id: 'EMP-04',
    code: 'EMP-104',
    name: 'Priya Sharma',
    designation: 'Accounts & Billing Specialist',
    phone: '9844556677',
    email: 'priya.accounts@solarixenergy.in',
    joiningDate: '2023-09-01',
    salary: 40000,
    status: 'Active',
    attendanceToday: 'Present',
    assignedProjects: [],
  },
];

export const initialAuditLogs: AuditLog[] = [
  { id: 'LOG-1', timestamp: '2026-08-07 09:15:20', userRole: 'Admin', action: 'System Loaded', module: 'System', details: 'SolarFlow ERP session initialized smoothly' },
  { id: 'LOG-2', timestamp: '2026-08-06 16:40:12', userRole: 'Accountant', action: 'Invoice Generated', module: 'Billing', details: 'Created Invoice SLR/2026/002 for Rajesh Sharma' },
  { id: 'LOG-3', timestamp: '2026-08-05 11:20:05', userRole: 'Technician', action: 'Project Status Updated', module: 'Projects', details: 'PRJ-2026-001 moved to Running status (65%)' },
];

export const initialNotifications: AppNotification[] = [
  { id: 'NOTIF-1', type: 'installation', title: "Today's Installation Scheduled", message: "5KW Hybrid Solar installation at Sector 15 Noida (Rajesh Sharma)", date: 'Today, 10:00 AM', read: false, linkTab: 'projects' },
  { id: 'NOTIF-2', type: 'stock', title: 'Low Stock Alert!', message: 'Tata Power 545W Panels (18 left) & 4 Sqmm Cable (8 rolls left)', date: 'Today, 08:30 AM', read: false, linkTab: 'inventory' },
  { id: 'NOTIF-3', type: 'payment', title: 'Payment Due Warning', message: 'Vikas Cotton Industries remaining balance Rs 8,19,000 due', date: 'Yesterday', read: true, linkTab: 'payments' },
];
