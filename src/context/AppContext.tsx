import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  TabType,
  UserRole,
  Customer,
  Project,
  Invoice,
  PaymentStatus,
  Quotation,
  Product,
  InventoryItem,
  StockLog,
  Payment,
  Expense,
  Employee,
  AuditLog,
  CompanySettings,
  AppNotification,
  PrintData,
  ThemeAccent,
  ThemeStyle,
} from '../types';
import {
  initialCompanySettings,
  initialCustomers,
  initialProjects,
  initialInvoices,
  initialQuotations,
  initialProducts,
  initialInventory,
  initialStockLogs,
  initialPayments,
  initialExpenses,
  initialEmployees,
  initialAuditLogs,
  initialNotifications,
} from '../data/mockData';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';
import {
  auth,
  db,
  onAuthStateChanged,
  signOut as firebaseSignOut,
  User,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from '../lib/firebase';

export const formatINR = (val: number | undefined | null): string => {
  if (val === undefined || val === null || isNaN(val)) return '₹0';
  const hasDecimals = val % 1 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(val);
};

export const calculateSalePrice = (purchasePrice: number, margin: number): number => {
  const p = Number(purchasePrice) || 0;
  const m = Number(margin) || 0;
  const calc = p * (1 + m / 100);
  return Number(calc.toFixed(2));
};

export type SyncStatus = 'connected' | 'syncing' | 'offline';

interface AppContextType {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  companySettings: CompanySettings;
  updateCompanySettings: (settings: Partial<CompanySettings>) => void;

  // Firebase Auth & Cloud Sync
  user: User | null;
  authLoading: boolean;
  logout: () => Promise<void>;
  loginAsDemo: (demoEmail?: string, demoName?: string) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  isCloudSynced: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;

  // Theme
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  themeAccent: ThemeAccent;
  setThemeAccent: (accent: ThemeAccent) => void;
  themeStyle: ThemeStyle;
  setThemeStyle: (style: ThemeStyle) => void;

  // Data Collections
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => Customer;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  projects: Project[];
  addProject: (project: Omit<Project, 'id' | 'projectId'>) => Project;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  invoices: Invoice[];
  addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => Invoice;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;

  quotations: Quotation[];
  addQuotation: (quotation: Omit<Quotation, 'id' | 'quoteNumber' | 'createdAt'>) => Quotation;
  updateQuotation: (id: string, quotation: Partial<Quotation>) => void;
  deleteQuotation: (id: string) => void;
  convertQuotationToInvoice: (quoteId: string) => Invoice | null;

  // Product Master Data & Real-Time Sync
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Product>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  duplicateProduct: (id: string) => Promise<Product>;
  toggleProductStatus: (id: string) => Promise<void>;
  adjustProductStock: (
    id: string,
    quantity: number,
    type: 'Stock In' | 'Stock Out',
    refNo?: string,
    notes?: string
  ) => Promise<void>;
  reseedDefaultProducts: (force?: boolean) => Promise<void>;

  // Inventory compatibility
  inventory: InventoryItem[];
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'lastUpdated'>) => InventoryItem;
  updateInventoryItem: (id: string, item: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;
  recordStockLog: (log: Omit<StockLog, 'id' | 'date'>) => void;
  stockLogs: StockLog[];

  payments: Payment[];
  addPayment: (payment: Omit<Payment, 'id' | 'receiptNo'>) => Payment;

  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => Expense;
  deleteExpense: (id: string) => void;

  employees: Employee[];
  addEmployee: (employee: Omit<Employee, 'id'>) => Employee;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  auditLogs: AuditLog[];
  logAction: (module: string, action: string, details: string) => void;

  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  // Modals & Print
  printData: PrintData | null;
  setPrintData: (data: PrintData | null) => void;
  triggerPrint: (type: PrintData['type'], payload: any) => void;

  globalSearchOpen: boolean;
  setGlobalSearchOpen: (open: boolean) => void;
  auditLogOpen: boolean;
  setAuditLogOpen: (open: boolean) => void;

  // Backup & Import/Export
  exportDatabaseJSON: () => void;
  importDatabaseJSON: (jsonString: string) => boolean;
  bulkImportCustomers: (importedCustomers: Partial<Customer>[]) => void;
  exportToCSV: (filename: string, rows: any[]) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'solarix_erp_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>('Admin');

  // Firebase Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isCloudSynced, setIsCloudSynced] = useState(false);

  // Login as Demo Admin Mode
  const loginAsDemo = (demoEmail?: string, demoName?: string) => {
    const demoUser = {
      uid: 'demo-solarix-admin-01',
      displayName: demoName || 'Solar EPC Admin (Demo)',
      email: demoEmail || 'admin@solarix.com',
      photoURL: null,
      isDemo: true
    };
    setUser(demoUser as any);
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_demo_user`, JSON.stringify(demoUser));
  };

  // Logout Handler
  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      localStorage.removeItem(`${LOCAL_STORAGE_KEY}_demo_user`);
    }
  };

  // Load or Initialize State
  const [companySettings, setCompanySettings] = useState<CompanySettings>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_settings`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.companyName || parsed.companyName.includes('Solarix')) {
          return { ...initialCompanySettings, ...parsed, companyName: 'Upadhyay Brother Solar Works', phone: '+91 98193 91461', gstNumber: '09AEIPU6555N1Z1', address: 'Babhanauli Damrua, Jaunpur', upiId: 'usatyam30-5@okicici', logoUrl: initialCompanySettings.logoUrl };
        }
        return { ...initialCompanySettings, ...parsed };
      } catch (e) {
        return initialCompanySettings;
      }
    }
    return initialCompanySettings;
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return companySettings.themeMode === 'dark';
  });

  const [themeAccent, setThemeAccent] = useState<ThemeAccent>(companySettings.themeAccent || 'blue');
  const [themeStyle, setThemeStyle] = useState<ThemeStyle>(companySettings.themeStyle || 'stripe');

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_customers`);
    return saved ? JSON.parse(saved) : initialCustomers;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_projects`);
    return saved ? JSON.parse(saved) : initialProjects;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_invoices`);
    return saved ? JSON.parse(saved) : initialInvoices;
  });

  const [quotations, setQuotations] = useState<Quotation[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_quotations`);
    return saved ? JSON.parse(saved) : initialQuotations;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_products`);
    return saved ? JSON.parse(saved) : DEFAULT_PRODUCTS;
  });

  const [inventory, setInventory] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_products`) || localStorage.getItem(`${LOCAL_STORAGE_KEY}_inventory`);
    return saved ? JSON.parse(saved) : (DEFAULT_PRODUCTS as unknown as InventoryItem[]);
  });

  const [syncStatus, setSyncStatus] = useState<SyncStatus>('connected');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => new Date().toLocaleTimeString());

  const [stockLogs, setStockLogs] = useState<StockLog[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_stockLogs`);
    return saved ? JSON.parse(saved) : initialStockLogs;
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_payments`);
    return saved ? JSON.parse(saved) : initialPayments;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_expenses`);
    return saved ? JSON.parse(saved) : initialExpenses;
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_employees`);
    return saved ? JSON.parse(saved) : initialEmployees;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_auditLogs`);
    return saved ? JSON.parse(saved) : initialAuditLogs;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_notifications`);
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [printData, setPrintData] = useState<PrintData | null>(null);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [auditLogOpen, setAuditLogOpen] = useState(false);

  // Listen to Auth State
  useEffect(() => {
    const savedDemo = localStorage.getItem(`${LOCAL_STORAGE_KEY}_demo_user`);
    if (savedDemo) {
      try {
        setUser(JSON.parse(savedDemo));
      } catch (e) {
        // ignore
      }
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        const demo = localStorage.getItem(`${LOCAL_STORAGE_KEY}_demo_user`);
        if (demo) {
          try {
            setUser(JSON.parse(demo));
          } catch (e) {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Realtime Firestore Database Listeners & Auto-Sync
  useEffect(() => {
    // Helper to listen or seed collection
    const syncCollection = <T extends { id: string }>(
      colName: string,
      setState: React.Dispatch<React.SetStateAction<T[]>>,
      initialData: T[]
    ) => {
      try {
        const unsub = onSnapshot(
          collection(db, colName),
          (snapshot) => {
            if (!snapshot.empty) {
              const docs: T[] = [];
              snapshot.forEach((d) => docs.push(d.data() as T));
              setState(docs);
              setIsCloudSynced(true);
            } else {
              // Seed initial data if cloud database is empty
              initialData.forEach((item) => {
                setDoc(doc(db, colName, item.id), item).catch(() => {});
              });
            }
          },
          (err) => {
            console.log(`Firestore ${colName} offline or sync note:`, err?.message);
          }
        );
        return unsub;
      } catch (e) {
        return () => {};
      }
    };

    // Realtime Firestore Database Listeners & Auto-Sync
    const syncProducts = () => {
      try {
        setSyncStatus('syncing');
        const unsub = onSnapshot(
          collection(db, 'products'),
          (snapshot) => {
            if (!snapshot.empty) {
              const docs: Product[] = [];
              snapshot.forEach((d) => {
                const data = d.data() as Product;
                const normalized: Product = {
                  ...data,
                  id: d.id || data.id,
                  productId: data.productId || d.id || data.id,
                  productName: data.productName || data.name || 'Unnamed Product',
                  name: data.productName || data.name || 'Unnamed Product',
                  make: data.make || data.brand || 'UBSW',
                  brand: data.make || data.brand || 'UBSW',
                  category: data.category || 'Installation',
                  purchasePrice: Number(data.purchasePrice ?? data.unitPrice ?? 0),
                  unitPrice: Number(data.purchasePrice ?? data.unitPrice ?? 0),
                  margin: Number(data.margin ?? 10),
                  salePrice: Number(
                    data.salePrice ??
                      data.sellingPrice ??
                      calculateSalePrice(Number(data.purchasePrice ?? 0), Number(data.margin ?? 10))
                  ),
                  sellingPrice: Number(
                    data.salePrice ??
                      data.sellingPrice ??
                      calculateSalePrice(Number(data.purchasePrice ?? 0), Number(data.margin ?? 10))
                  ),
                  stock: Number(data.stock ?? data.currentStock ?? 0),
                  currentStock: Number(data.stock ?? data.currentStock ?? 0),
                  minStockAlert: Number(data.minStockAlert ?? 5),
                  unit: data.unit || 'Nos',
                  status: data.status || 'Active',
                  autoCalculateSalePrice: data.autoCalculateSalePrice !== false,
                  isDefaultProduct: data.isDefaultProduct ?? false,
                  specifications: data.specifications || '',
                  location: data.location || 'Warehouse Main',
                  barcode: data.barcode || `890${Date.now().toString().slice(-9)}`,
                  createdAt: data.createdAt || new Date().toISOString(),
                  updatedAt: data.updatedAt || new Date().toISOString(),
                  lastUpdated: data.lastUpdated || new Date().toISOString().split('T')[0],
                };
                docs.push(normalized);
              });
              setProducts(docs);
              setInventory(docs as unknown as InventoryItem[]);
              setIsCloudSynced(true);
              setSyncStatus('connected');
              setLastSyncedAt(new Date().toLocaleTimeString());
            } else {
              // Seed initial 12 default products on first initialization
              DEFAULT_PRODUCTS.forEach((item) => {
                setDoc(doc(db, 'products', item.id), item).catch(() => {});
              });
              setProducts(DEFAULT_PRODUCTS);
              setInventory(DEFAULT_PRODUCTS as unknown as InventoryItem[]);
              setIsCloudSynced(true);
              setSyncStatus('connected');
              setLastSyncedAt(new Date().toLocaleTimeString());
            }
          },
          (err) => {
            console.warn('Firestore products sync listener warning:', err?.message);
            setSyncStatus('offline');
          }
        );
        return unsub;
      } catch (e) {
        setSyncStatus('offline');
        return () => {};
      }
    };

    const unsubProd = syncProducts();
    const unsubCust = syncCollection('customers', setCustomers, initialCustomers);
    const unsubProj = syncCollection('projects', setProjects, initialProjects);
    const unsubInv = syncCollection('invoices', setInvoices, initialInvoices);
    const unsubQuot = syncCollection('quotations', setQuotations, initialQuotations);
    const unsubLogs = syncCollection('stockLogs', setStockLogs, initialStockLogs);
    const unsubPay = syncCollection('payments', setPayments, initialPayments);
    const unsubExp = syncCollection('expenses', setExpenses, initialExpenses);
    const unsubEmp = syncCollection('employees', setEmployees, initialEmployees);

    return () => {
      unsubProd();
      unsubCust();
      unsubProj();
      unsubInv();
      unsubQuot();
      unsubLogs();
      unsubPay();
      unsubExp();
      unsubEmp();
    };
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Persistence handler (local storage backup)
  useEffect(() => {
    if (companySettings.autoSave) {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_settings`, JSON.stringify(companySettings));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_customers`, JSON.stringify(customers));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_projects`, JSON.stringify(projects));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_invoices`, JSON.stringify(invoices));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_quotations`, JSON.stringify(quotations));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_inventory`, JSON.stringify(inventory));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_stockLogs`, JSON.stringify(stockLogs));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_payments`, JSON.stringify(payments));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_expenses`, JSON.stringify(expenses));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_employees`, JSON.stringify(employees));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_auditLogs`, JSON.stringify(auditLogs));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_notifications`, JSON.stringify(notifications));
    }
  }, [
    companySettings,
    customers,
    projects,
    invoices,
    quotations,
    inventory,
    stockLogs,
    payments,
    expenses,
    employees,
    auditLogs,
    notifications,
  ]);

  const toggleDarkMode = () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    updateCompanySettings({ themeMode: nextMode ? 'dark' : 'light' });
  };

  const updateCompanySettings = (partial: Partial<CompanySettings>) => {
    const updated = { ...companySettings, ...partial };
    setCompanySettings(updated);
    setDoc(doc(db, 'settings', 'companyProfile'), updated).catch(() => {});
    logAction('Settings', 'Company Profile Updated', 'Settings modified by user');
  };

  const logAction = (module: string, action: string, details: string) => {
    const newLog: AuditLog = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      userRole,
      action,
      module,
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // CUSTOMER HANDLERS
  const addCustomer = (data: Omit<Customer, 'id' | 'createdAt'>): Customer => {
    const newId = `CUST-${1000 + customers.length + 1}`;
    const newCustomer: Customer = {
      ...data,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0],
      documents: data.documents || [],
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    setDoc(doc(db, 'customers', newId), newCustomer).catch(() => {});
    logAction('Customer', 'Customer Created', `Added customer ${newCustomer.name} (${newId})`);
    return newCustomer;
  };

  const updateCustomer = (id: string, data: Partial<Customer>) => {
    setCustomers((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...data } : c));
      const target = next.find((c) => c.id === id);
      if (target) setDoc(doc(db, 'customers', id), target).catch(() => {});
      return next;
    });
    logAction('Customer', 'Customer Updated', `Updated profile for customer ${id}`);
  };

  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    deleteDoc(doc(db, 'customers', id)).catch(() => {});
    logAction('Customer', 'Customer Deleted', `Deleted customer ${id}`);
  };

  // PROJECT HANDLERS
  const addProject = (data: Omit<Project, 'id' | 'projectId'>): Project => {
    const newSeq = projects.length + 1;
    const formattedId = `PRJ-${new Date().getFullYear()}-${String(newSeq).padStart(3, '0')}`;
    const newProject: Project = {
      ...data,
      id: `PRJ-${Date.now()}`,
      projectId: formattedId,
    };
    setProjects((prev) => [newProject, ...prev]);
    setDoc(doc(db, 'projects', newProject.id), newProject).catch(() => {});
    logAction('Projects', 'Project Created', `Created project ${formattedId} for ${data.customerName}`);
    return newProject;
  };

  const updateProject = (id: string, data: Partial<Project>) => {
    setProjects((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...data } : p));
      const target = next.find((p) => p.id === id);
      if (target) setDoc(doc(db, 'projects', id), target).catch(() => {});
      return next;
    });
    logAction('Projects', 'Project Updated', `Updated project ${id}`);
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    deleteDoc(doc(db, 'projects', id)).catch(() => {});
    logAction('Projects', 'Project Deleted', `Deleted project ${id}`);
  };

  // INVOICE HANDLERS
  const addInvoice = (data: Omit<Invoice, 'id' | 'invoiceNumber'>): Invoice => {
    const invCount = invoices.length + 1;
    const invNumber = `${companySettings.invoicePrefix}${String(invCount).padStart(3, '0')}`;
    const newInvoice: Invoice = {
      ...data,
      id: `INV-${Date.now()}`,
      invoiceNumber: invNumber,
    };
    setInvoices((prev) => [newInvoice, ...prev]);
    setDoc(doc(db, 'invoices', newInvoice.id), newInvoice).catch(() => {});
    logAction('Billing', 'Invoice Generated', `Created Invoice ${invNumber} total ₹${data.grandTotal}`);

    if (data.advancePaid > 0) {
      addPayment({
        invoiceId: newInvoice.id,
        invoiceNumber: invNumber,
        customerId: data.customerId,
        customerName: data.customerName,
        amount: data.advancePaid,
        paymentDate: data.date,
        paymentMode: data.paymentMode,
        transactionRef: `ADV-${Date.now().toString().slice(-6)}`,
        notes: 'Advance Payment received at invoice creation',
      });
    }

    return newInvoice;
  };

  const updateInvoice = (id: string, data: Partial<Invoice>) => {
    setInvoices((prev) => {
      const next = prev.map((inv) => (inv.id === id ? { ...inv, ...data } : inv));
      const target = next.find((inv) => inv.id === id);
      if (target) setDoc(doc(db, 'invoices', id), target).catch(() => {});
      return next;
    });
    logAction('Billing', 'Invoice Updated', `Updated invoice ${id}`);
  };

  const deleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
    deleteDoc(doc(db, 'invoices', id)).catch(() => {});
    logAction('Billing', 'Invoice Deleted', `Deleted invoice ${id}`);
  };

  // QUOTATION HANDLERS
  const addQuotation = (data: Omit<Quotation, 'id' | 'quoteNumber' | 'createdAt'>): Quotation => {
    const count = quotations.length + 1;
    const quoteNumber = `QUO-2026-${String(count).padStart(3, '0')}`;
    const newQuotation: Quotation = {
      ...data,
      id: `QT-${Date.now()}`,
      quoteNumber,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setQuotations((prev) => [newQuotation, ...prev]);
    setDoc(doc(db, 'quotations', newQuotation.id), newQuotation).catch(() => {});
    logAction('Quotation', 'Quotation Created', `Generated quotation ${quoteNumber} for ${data.customerName}`);
    return newQuotation;
  };

  const updateQuotation = (id: string, data: Partial<Quotation>) => {
    setQuotations((prev) => {
      const next = prev.map((q) => (q.id === id ? { ...q, ...data } : q));
      const target = next.find((q) => q.id === id);
      if (target) setDoc(doc(db, 'quotations', id), target).catch(() => {});
      return next;
    });
    logAction('Quotation', 'Quotation Updated', `Updated quotation ${id}`);
  };

  const deleteQuotation = (id: string) => {
    setQuotations((prev) => prev.filter((q) => q.id !== id));
    deleteDoc(doc(db, 'quotations', id)).catch(() => {});
    logAction('Quotation', 'Quotation Deleted', `Deleted quotation ${id}`);
  };

  const convertQuotationToInvoice = (quoteId: string): Invoice | null => {
    const q = quotations.find((item) => item.id === quoteId);
    if (!q) return null;

    const items = q.items.map((it, idx) => ({
      id: `ITEM-${idx + 1}`,
      name: it.description,
      quantity: it.qty,
      unit: it.unit,
      rate: it.rate,
      gstPercent: 12,
      discount: 0,
      subtotal: it.amount,
      tax: Math.round(it.amount * 0.12),
      total: Math.round(it.amount * 1.12),
    }));

    const createdInvoice = addInvoice({
      customerId: q.customerId,
      customerName: q.customerName,
      customerMobile: q.customerMobile,
      customerAddress: `${q.customerName} Address`,
      projectType: q.projectType,
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      items,
      subtotal: q.estimatedCost,
      taxTotal: q.taxAmount,
      discountTotal: 0,
      grandTotal: q.grandTotal,
      advancePaid: 0,
      remainingBalance: q.grandTotal,
      paymentMode: 'Bank Transfer',
      paymentStatus: 'Pending',
      notes: `Converted from Quotation ${q.quoteNumber}`,
    });

    updateQuotation(quoteId, {
      status: 'Converted',
      convertedInvoiceId: createdInvoice.id,
    });

    logAction('Quotation', 'Converted to Invoice', `Converted Quote ${q.quoteNumber} to Invoice ${createdInvoice.invoiceNumber}`);
    return createdInvoice;
  };

  // PRODUCT MASTER & INVENTORY HANDLERS (REAL-TIME FIRESTORE SYNC)
  const addProduct = async (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Product> => {
    const newId =
      data.productId ||
      `PROD-${(data.make || 'GEN').toUpperCase().replace(/[^A-Z0-9]/g, '')}-${Date.now().toString().slice(-6)}`;
    
    const purchasePrice = Number(data.purchasePrice ?? data.unitPrice ?? 0);
    const margin = Number(data.margin ?? 10);
    const autoCalc = data.autoCalculateSalePrice !== false;
    const salePrice = autoCalc
      ? calculateSalePrice(purchasePrice, margin)
      : Number(data.salePrice ?? data.sellingPrice ?? purchasePrice);

    const now = new Date().toISOString();
    const newProduct: Product = {
      ...data,
      id: newId,
      productId: newId,
      productName: data.productName || data.name || 'Unnamed Product',
      name: data.productName || data.name || 'Unnamed Product',
      make: data.make || data.brand || 'UBSW',
      brand: data.make || data.brand || 'UBSW',
      category: data.category || 'Installation',
      purchasePrice,
      unitPrice: purchasePrice,
      margin,
      salePrice,
      sellingPrice: salePrice,
      stock: Number(data.stock ?? data.currentStock ?? 0),
      currentStock: Number(data.stock ?? data.currentStock ?? 0),
      minStockAlert: Number(data.minStockAlert ?? 5),
      unit: data.unit || 'Nos',
      status: data.status || 'Active',
      autoCalculateSalePrice: autoCalc,
      isDefaultProduct: data.isDefaultProduct ?? false,
      specifications: data.specifications || '',
      supplier: data.supplier || data.make || 'UBSW',
      location: data.location || 'Warehouse Main',
      barcode: data.barcode || `890${Date.now().toString().slice(-9)}`,
      createdAt: now,
      updatedAt: now,
      lastUpdated: now.split('T')[0],
    };

    setProducts((prev) => [newProduct, ...prev.filter((p) => p.id !== newId)]);
    setInventory((prev) => [newProduct as unknown as InventoryItem, ...prev.filter((p) => p.id !== newId)]);

    try {
      await setDoc(doc(db, 'products', newId), newProduct);
      logAction('Inventory', 'Product Added', `Added product ${newProduct.productName} (${newProduct.id})`);
    } catch (err) {
      console.warn('Firestore setDoc product error:', err);
    }
    return newProduct;
  };

  const updateProduct = async (id: string, updates: Partial<Product>): Promise<void> => {
    let targetProduct: Product | undefined;

    setProducts((prev) => {
      const next = prev.map((item) => {
        if (item.id === id) {
          const purchasePrice =
            updates.purchasePrice !== undefined
              ? Number(updates.purchasePrice)
              : updates.unitPrice !== undefined
              ? Number(updates.unitPrice)
              : item.purchasePrice;
          
          const margin = updates.margin !== undefined ? Number(updates.margin) : item.margin;
          const autoCalc =
            updates.autoCalculateSalePrice !== undefined
              ? updates.autoCalculateSalePrice
              : item.autoCalculateSalePrice !== false;

          let salePrice = item.salePrice;
          if (autoCalc) {
            salePrice = calculateSalePrice(purchasePrice, margin);
          } else if (updates.salePrice !== undefined) {
            salePrice = Number(updates.salePrice);
          } else if (updates.sellingPrice !== undefined) {
            salePrice = Number(updates.sellingPrice);
          }

          const now = new Date().toISOString();
          const updated: Product = {
            ...item,
            ...updates,
            id,
            productName: updates.productName || updates.name || item.productName,
            name: updates.productName || updates.name || item.productName,
            make: updates.make || updates.brand || item.make,
            brand: updates.make || updates.brand || item.make,
            category: updates.category || item.category,
            purchasePrice,
            unitPrice: purchasePrice,
            margin,
            salePrice,
            sellingPrice: salePrice,
            stock:
              updates.stock !== undefined
                ? Number(updates.stock)
                : updates.currentStock !== undefined
                ? Number(updates.currentStock)
                : item.stock,
            currentStock:
              updates.stock !== undefined
                ? Number(updates.stock)
                : updates.currentStock !== undefined
                ? Number(updates.currentStock)
                : item.stock,
            autoCalculateSalePrice: autoCalc,
            updatedAt: now,
            lastUpdated: now.split('T')[0],
          };
          targetProduct = updated;
          return updated;
        }
        return item;
      });
      return next;
    });

    if (targetProduct) {
      const t = targetProduct as Product;
      setInventory((prev) => prev.map((p) => (p.id === id ? (t as unknown as InventoryItem) : p)));
      try {
        await setDoc(doc(db, 'products', id), t);
        logAction('Inventory', 'Product Updated', `Updated product ${t.productName} (${id})`);
      } catch (err) {
        console.warn('Firestore update product error:', err);
      }
    }
  };

  const deleteProduct = async (id: string): Promise<void> => {
    const toDelete = products.find((p) => p.id === id);
    setProducts((prev) => prev.filter((i) => i.id !== id));
    setInventory((prev) => prev.filter((i) => i.id !== id));
    try {
      await deleteDoc(doc(db, 'products', id));
      logAction('Inventory', 'Product Deleted', `Deleted product ${toDelete?.productName || id}`);
    } catch (err) {
      console.warn('Firestore delete product error:', err);
    }
  };

  const duplicateProduct = async (id: string): Promise<Product> => {
    const original = products.find((p) => p.id === id);
    if (!original) throw new Error('Product not found');

    const newId = `PROD-${(original.make || 'UBSW').toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const duplicated: Product = {
      ...original,
      id: newId,
      productId: newId,
      productName: `${original.productName} (Copy)`,
      name: `${original.productName} (Copy)`,
      isDefaultProduct: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString().split('T')[0],
    };

    setProducts((prev) => [duplicated, ...prev]);
    setInventory((prev) => [duplicated as unknown as InventoryItem, ...prev]);

    try {
      await setDoc(doc(db, 'products', newId), duplicated);
      logAction('Inventory', 'Product Duplicated', `Duplicated product ${original.productName} -> ${duplicated.productName}`);
    } catch (err) {
      console.warn('Firestore duplicate product error:', err);
    }
    return duplicated;
  };

  const toggleProductStatus = async (id: string): Promise<void> => {
    const item = products.find((p) => p.id === id);
    if (!item) return;
    const nextStatus = item.status === 'Active' ? 'Inactive' : 'Active';
    await updateProduct(id, { status: nextStatus });
  };

  const adjustProductStock = async (
    id: string,
    quantity: number,
    type: 'Stock In' | 'Stock Out',
    refNo: string = `ADJ-${Date.now().toString().slice(-6)}`,
    notes: string = 'Stock adjustment'
  ): Promise<void> => {
    const item = products.find((p) => p.id === id);
    if (!item) return;

    const delta = type === 'Stock In' ? quantity : -quantity;
    const nextStock = Math.max(0, item.stock + delta);

    // Record Stock Log
    const newLog: StockLog = {
      id: `SL-${Date.now()}`,
      itemId: id,
      itemName: item.productName,
      type,
      quantity,
      refNo,
      notes,
      date: new Date().toISOString().split('T')[0],
    };

    setStockLogs((prev) => [newLog, ...prev]);
    setDoc(doc(db, 'stockLogs', newLog.id), newLog).catch(() => {});

    await updateProduct(id, { stock: nextStock });
    logAction('Inventory', type, `${type}: ${quantity} ${item.unit} of ${item.productName} (${refNo})`);
  };

  const reseedDefaultProducts = async (force: boolean = false): Promise<void> => {
    for (const item of DEFAULT_PRODUCTS) {
      const exists = products.some((p) => p.id === item.id);
      if (!exists || force) {
        await setDoc(doc(db, 'products', item.id), item).catch(() => {});
      }
    }
    logAction('Inventory', 'Catalog Seeded', 'Default product catalog checked and synchronized');
  };

  // Backwards compatibility inventory handlers
  const addInventoryItem = (data: Omit<InventoryItem, 'id' | 'lastUpdated'>): InventoryItem => {
    const newId = `INV-${String(products.length + 1).padStart(2, '0')}`;
    const newItem: InventoryItem = {
      ...data,
      id: newId,
      productName: data.name,
      make: data.brand || 'UBSW',
      purchasePrice: data.unitPrice,
      margin: 10,
      salePrice: data.sellingPrice || calculateSalePrice(data.unitPrice, 10),
      stock: data.currentStock,
      status: 'Active',
      lastUpdated: new Date().toISOString().split('T')[0],
    };
    addProduct(newItem);
    return newItem;
  };

  const updateInventoryItem = (id: string, data: Partial<InventoryItem>) => {
    updateProduct(id, {
      ...data,
      productName: data.name,
      make: data.brand,
      purchasePrice: data.unitPrice,
      salePrice: data.sellingPrice,
      stock: data.currentStock,
    });
  };

  const deleteInventoryItem = (id: string) => {
    deleteProduct(id);
  };

  const recordStockLog = (logData: Omit<StockLog, 'id' | 'date'>) => {
    adjustProductStock(
      logData.itemId,
      logData.quantity,
      logData.type,
      logData.refNo,
      logData.notes
    );
  };

  // PAYMENT HANDLERS
  const addPayment = (data: Omit<Payment, 'id' | 'receiptNo'>): Payment => {
    const receiptNo = `RCT-2026-${String(payments.length + 1).padStart(3, '0')}`;
    const newPayment: Payment = {
      ...data,
      id: `PAY-${Date.now()}`,
      receiptNo,
    };
    setPayments((prev) => [newPayment, ...prev]);
    setDoc(doc(db, 'payments', newPayment.id), newPayment).catch(() => {});

    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === data.invoiceId) {
          const newPaid = inv.advancePaid + data.amount;
          const newRemaining = Math.max(0, inv.grandTotal - newPaid);
          let newStatus: PaymentStatus = 'Pending';
          if (newRemaining <= 0) newStatus = 'Paid';
          else if (newPaid > 0) newStatus = 'Partial';

          const updatedInv: Invoice = {
            ...inv,
            advancePaid: newPaid,
            remainingBalance: newRemaining,
            paymentStatus: newStatus,
          };
          setDoc(doc(db, 'invoices', inv.id), updatedInv).catch(() => {});
          return updatedInv;
        }
        return inv;
      })
    );

    logAction('Payments', 'Payment Received', `Received ₹${data.amount} for Invoice ${data.invoiceNumber}`);
    return newPayment;
  };

  // EXPENSE HANDLERS
  const addExpense = (data: Omit<Expense, 'id'>): Expense => {
    const newExpense: Expense = {
      ...data,
      id: `EXP-${Date.now()}`,
    };
    setExpenses((prev) => [newExpense, ...prev]);
    setDoc(doc(db, 'expenses', newExpense.id), newExpense).catch(() => {});
    logAction('Expenses', 'Expense Logged', `Logged expense: ${data.title} (₹${data.amount})`);
    return newExpense;
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    deleteDoc(doc(db, 'expenses', id)).catch(() => {});
    logAction('Expenses', 'Expense Deleted', `Deleted expense ${id}`);
  };

  // EMPLOYEE HANDLERS
  const addEmployee = (data: Omit<Employee, 'id'>): Employee => {
    const newEmp: Employee = {
      ...data,
      id: `EMP-${Date.now()}`,
    };
    setEmployees((prev) => [newEmp, ...prev]);
    setDoc(doc(db, 'employees', newEmp.id), newEmp).catch(() => {});
    logAction('Employees', 'Employee Added', `Added employee ${data.name} (${data.code})`);
    return newEmp;
  };

  const updateEmployee = (id: string, data: Partial<Employee>) => {
    setEmployees((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...data } : e));
      const target = next.find((e) => e.id === id);
      if (target) setDoc(doc(db, 'employees', id), target).catch(() => {});
      return next;
    });
    logAction('Employees', 'Employee Updated', `Updated employee ${id}`);
  };

  const deleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    deleteDoc(doc(db, 'employees', id)).catch(() => {});
    logAction('Employees', 'Employee Deleted', `Deleted employee ${id}`);
  };

  // NOTIFICATION HANDLERS
  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const triggerPrint = (type: PrintData['type'], payload: any) => {
    setPrintData({ type, payload });
  };

  // BACKUP & RESTORE
  const exportDatabaseJSON = () => {
    const backupObj = {
      companySettings,
      customers,
      projects,
      invoices,
      quotations,
      inventory,
      stockLogs,
      payments,
      expenses,
      employees,
      auditLogs,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `solarix_erp_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    logAction('Settings', 'Database Exported', 'Downloaded complete system JSON backup');
  };

  const importDatabaseJSON = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.customers) setCustomers(parsed.customers);
      if (parsed.projects) setProjects(parsed.projects);
      if (parsed.invoices) setInvoices(parsed.invoices);
      if (parsed.quotations) setQuotations(parsed.quotations);
      if (parsed.inventory) setInventory(parsed.inventory);
      if (parsed.stockLogs) setStockLogs(parsed.stockLogs);
      if (parsed.payments) setPayments(parsed.payments);
      if (parsed.expenses) setExpenses(parsed.expenses);
      if (parsed.employees) setEmployees(parsed.employees);
      if (parsed.companySettings) setCompanySettings(parsed.companySettings);
      logAction('Settings', 'Database Restored', 'Successfully restored system state from JSON file');
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const bulkImportCustomers = (importedCustomers: Partial<Customer>[]) => {
    const formatted = importedCustomers.map((c, idx) => ({
      id: `CUST-${1000 + customers.length + idx + 1}`,
      name: c.name || 'Unnamed Customer',
      fatherName: c.fatherName || '',
      mobile: c.mobile || '0000000000',
      email: c.email || '',
      address: c.address || '',
      village: c.village || '',
      block: c.block || '',
      district: c.district || '',
      state: c.state || '',
      pincode: c.pincode || '',
      aadharNumber: c.aadharNumber || '',
      gstNumber: c.gstNumber || '',
      projectType: (c.projectType as any) || 'Residential',
      documents: [],
      createdAt: new Date().toISOString().split('T')[0],
    }));

    setCustomers((prev) => [...formatted, ...prev]);
    formatted.forEach((item) => setDoc(doc(db, 'customers', item.id), item).catch(() => {}));
    logAction('Customer', 'Bulk Import', `Imported ${formatted.length} customers via CSV/JSON`);
  };

  const exportToCSV = (filename: string, rows: any[]) => {
    if (!rows || !rows.length) return;
    const keys = Object.keys(rows[0]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        keys.join(','),
        ...rows.map((row) =>
          keys
            .map((k) => {
              const val = row[k] === undefined || row[k] === null ? '' : String(row[k]);
              return `"${val.replace(/"/g, '""')}"`;
            })
            .join(',')
        ),
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        userRole,
        setUserRole,
        companySettings,
        updateCompanySettings,
        user,
        authLoading,
        logout,
        loginAsDemo,
        authModalOpen,
        setAuthModalOpen,
        isCloudSynced,
        syncStatus,
        lastSyncedAt,
        isDarkMode,
        toggleDarkMode,
        themeAccent,
        setThemeAccent,
        themeStyle,
        setThemeStyle,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        projects,
        addProject,
        updateProject,
        deleteProject,
        invoices,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        quotations,
        addQuotation,
        updateQuotation,
        deleteQuotation,
        convertQuotationToInvoice,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        duplicateProduct,
        toggleProductStatus,
        adjustProductStock,
        reseedDefaultProducts,
        inventory,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        recordStockLog,
        stockLogs,
        payments,
        addPayment,
        expenses,
        addExpense,
        deleteExpense,
        employees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        auditLogs,
        logAction,
        notifications,
        markNotificationRead,
        clearAllNotifications,
        printData,
        setPrintData,
        triggerPrint,
        globalSearchOpen,
        setGlobalSearchOpen,
        auditLogOpen,
        setAuditLogOpen,
        exportDatabaseJSON,
        importDatabaseJSON,
        bulkImportCustomers,
        exportToCSV,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
