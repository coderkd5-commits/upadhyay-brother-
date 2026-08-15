import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Printer,
  Share2,
  Download,
  Eye,
  X,
  Search,
  DollarSign,
  Calendar,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Invoice, InvoiceItem, PaymentMode } from '../../types';

export const BillingView: React.FC = () => {
  const { invoices, customers, projects, products, companySettings, addInvoice, deleteInvoice, triggerPrint } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  // New Invoice Form state
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]
  );
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Bank Transfer');
  const [advancePaid, setAdvancePaid] = useState<number>(0);
  const [notes, setNotes] = useState('50% Advance received. Balance upon net metering.');

  const [items, setItems] = useState<InvoiceItem[]>([
    {
      id: '1',
      name: 'Adani 540W Mono PERC Solar Panels',
      quantity: 10,
      unit: 'Nos',
      rate: 11800,
      gstPercent: 12,
      discount: 0,
      subtotal: 118000,
      tax: 14160,
      total: 132160,
    },
    {
      id: '2',
      name: 'Luminous 5KVA Hybrid Solar PCU Inverter',
      quantity: 1,
      unit: 'Set',
      rate: 48000,
      gstPercent: 18,
      discount: 2000,
      subtotal: 46000,
      tax: 8280,
      total: 54280,
    },
  ]);

  const handleAddItem = (product?: (typeof products)[0]) => {
    if (product) {
      const rate = product.salePrice || Math.round(product.purchasePrice * (1 + (product.margin ?? 10) / 100));
      const isSolarEquip = ['VFD', 'Solar Panel', 'Solar Panels', 'Inverters', 'Batteries'].includes(product.category);
      const gstP = isSolarEquip ? 12 : 18;
      const sub = rate;
      const tax = Math.round(sub * (gstP / 100));
      const newItem: InvoiceItem = {
        id: String(Date.now()),
        name: `${product.productName || product.name} (${product.make || 'UBSW'})`,
        quantity: 1,
        unit: product.unit || 'Nos',
        rate: rate,
        gstPercent: gstP,
        discount: 0,
        subtotal: sub,
        tax: tax,
        total: sub + tax,
      };
      setItems([...items, newItem]);
    } else {
      const newItem: InvoiceItem = {
        id: String(Date.now()),
        name: '',
        quantity: 1,
        unit: 'Nos',
        rate: 0,
        gstPercent: 18,
        discount: 0,
        subtotal: 0,
        tax: 0,
        total: 0,
      };
      setItems([...items, newItem]);
    }
  };

  const handleSelectProductForItem = (id: string, productId: string) => {
    const p = products.find((prod) => prod.id === productId);
    if (!p) return;
    const rate = p.salePrice || Math.round(p.purchasePrice * (1 + (p.margin ?? 10) / 100));
    const isSolarEquip = ['VFD', 'Solar Panel', 'Solar Panels', 'Inverters', 'Batteries'].includes(p.category);
    const gstP = isSolarEquip ? 12 : 18;

    setItems(
      items.map((it) => {
        if (it.id === id) {
          const qty = Number(it.quantity) || 1;
          const disc = Number(it.discount) || 0;
          const sub = Math.max(0, qty * rate - disc);
          const tax = Math.round(sub * (gstP / 100));
          return {
            ...it,
            name: `${p.productName || p.name} (${p.make || 'UBSW'})`,
            unit: p.unit || 'Nos',
            rate: rate,
            gstPercent: gstP,
            subtotal: sub,
            tax: tax,
            total: sub + tax,
          };
        }
        return it;
      })
    );
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter((it) => it.id !== id));
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(
      items.map((it) => {
        if (it.id === id) {
          const updated = { ...it, [field]: value };

          // If typing product name, auto-detect inventory SKU match
          if (field === 'name') {
            const match = products.find(
              (p) =>
                p.productName?.toLowerCase() === String(value).toLowerCase() ||
                `${p.productName} (${p.make})`.toLowerCase() === String(value).toLowerCase()
            );
            if (match) {
              updated.rate = match.salePrice || Math.round(match.purchasePrice * (1 + (match.margin ?? 10) / 100));
              updated.unit = match.unit || updated.unit || 'Nos';
              const isSolarEquip = ['VFD', 'Solar Panel', 'Solar Panels', 'Inverters', 'Batteries'].includes(match.category);
              updated.gstPercent = isSolarEquip ? 12 : 18;
            }
          }

          const qty = Number(updated.quantity) || 0;
          const rate = Number(updated.rate) || 0;
          const disc = Number(updated.discount) || 0;
          const gstP = Number(updated.gstPercent) || 0;

          const sub = Math.max(0, qty * rate - disc);
          const tax = Math.round(sub * (gstP / 100));
          const tot = sub + tax;

          return {
            ...updated,
            subtotal: sub,
            tax,
            total: tot,
          };
        }
        return it;
      })
    );
  };

  // Calculations
  const subtotal = items.reduce((acc, it) => acc + it.subtotal, 0);
  const taxTotal = items.reduce((acc, it) => acc + it.tax, 0);
  const discountTotal = items.reduce((acc, it) => acc + it.discount, 0);
  const grandTotal = items.reduce((acc, it) => acc + it.total, 0);
  const remainingBalance = Math.max(0, grandTotal - advancePaid);

  const handleCreateInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === selectedCustomerId);
    if (!cust) return;

    addInvoice({
      customerId: cust.id,
      customerName: cust.name,
      customerMobile: cust.mobile,
      customerAddress: `${cust.address}, ${cust.district}`,
      customerGst: cust.gstNumber,
      projectId: selectedProjectId,
      projectType: cust.projectType,
      date: invoiceDate,
      dueDate,
      items,
      subtotal,
      taxTotal,
      discountTotal,
      grandTotal,
      advancePaid,
      remainingBalance,
      paymentMode,
      paymentStatus: remainingBalance <= 0 ? 'Paid' : advancePaid > 0 ? 'Partial' : 'Pending',
      notes,
    });

    setModalOpen(false);
  };

  // 1-Click Excel Export Function for Invoices & Billing
  const handleExportInvoicesExcel = () => {
    if (invoices.length === 0) {
      alert('No invoices available to export.');
      return;
    }

    const headers = [
      'Invoice Number',
      'Customer Name',
      'Mobile',
      'Customer GSTIN',
      'Date',
      'Due Date',
      'Payment Status',
      'Subtotal (₹)',
      'Tax Total (₹)',
      'Discount (₹)',
      'Grand Total (₹)',
      'Advance Paid (₹)',
      'Remaining Balance (₹)',
      'Payment Mode',
      'Notes',
    ];

    const rows = invoices.map((inv) => [
      `"${inv.invoiceNumber || ''}"`,
      `"${inv.customerName || ''}"`,
      `"${inv.customerMobile || ''}"`,
      `"${inv.customerGst || ''}"`,
      `"${inv.date || ''}"`,
      `"${inv.dueDate || ''}"`,
      `"${inv.paymentStatus || ''}"`,
      inv.subtotal || 0,
      inv.taxTotal || 0,
      inv.discountTotal || 0,
      inv.grandTotal || 0,
      inv.advancePaid || 0,
      inv.remainingBalance || 0,
      `"${inv.paymentMode || ''}"`,
      `"${(inv.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `UPSW_Billing_Invoices_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(search.toLowerCase()) ||
      inv.customerMobile.includes(search);

    const matchesStatus = statusFilter === 'ALL' || inv.paymentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Billing & Tax Invoices</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generate A4 GST compliant invoices with company logo, barcode & payment QR code
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportInvoicesExcel}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-md shadow-emerald-600/20"
          >
            <Download className="w-4 h-4" />
            <span>Export Invoices Excel</span>
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-md shadow-blue-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>+ Create GST Invoice</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice #, customer..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'Paid', 'Partial', 'Pending'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Invoices List Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <th className="p-4">Invoice #</th>
                <th className="p-4">Customer Details</th>
                <th className="p-4">Date / Due</th>
                <th className="p-4">Grand Total</th>
                <th className="p-4">Advance Paid</th>
                <th className="p-4">Balance</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Print & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-400">
                    No invoices generated yet.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="p-4">
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-xs">{inv.invoiceNumber}</span>
                    </td>

                    <td className="p-4">
                      <p className="font-bold text-slate-900 dark:text-white">{inv.customerName}</p>
                      <p className="text-[11px] text-slate-400">📱 {inv.customerMobile}</p>
                    </td>

                    <td className="p-4 text-slate-600 dark:text-slate-300">
                      <p>{inv.date}</p>
                      <p className="text-[10px] text-slate-400">Due: {inv.dueDate}</p>
                    </td>

                    <td className="p-4 font-extrabold text-slate-900 dark:text-white">
                      ₹{inv.grandTotal.toLocaleString()}
                    </td>

                    <td className="p-4 font-semibold text-emerald-600 dark:text-emerald-400">
                      ₹{inv.advancePaid.toLocaleString()}
                    </td>

                    <td className="p-4 font-extrabold text-red-600 dark:text-red-400">
                      ₹{inv.remainingBalance.toLocaleString()}
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${
                          inv.paymentStatus === 'Paid'
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : inv.paymentStatus === 'Partial'
                            ? 'bg-amber-500/10 text-amber-500'
                            : 'bg-red-500/10 text-red-500'
                        }`}
                      >
                        {inv.paymentStatus}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => triggerPrint('invoice', inv)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] flex items-center gap-1 transition shadow-xs"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print A4</span>
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete Invoice ${inv.invoiceNumber}?`)) deleteInvoice(inv.id);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE INVOICE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-6">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Create Modern Tax Invoice
                </h3>
                <p className="text-xs text-slate-400">
                  Auto calculates subtotal, GST %, discount & remaining balance
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoiceSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto text-xs">
              {/* Top Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Select Customer *
                  </label>
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.mobile})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Invoice Date
                  </label>
                  <input
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Dynamic Items Table */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    Invoice Line Items
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleAddItem()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 font-bold text-xs transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Line Item</span>
                  </button>
                </div>

                {/* Datalist for autocomplete */}
                <datalist id="billing-inventory-products">
                  {products.map((p) => (
                    <option
                      key={p.id}
                      value={`${p.productName || p.name} (${p.make || 'UBSW'})`}
                    >
                      Rate: ₹{p.salePrice} | Unit: {p.unit || 'Nos'} | Stock: {p.stock}
                    </option>
                  ))}
                </datalist>

                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-2.5 shadow-sm"
                    >
                      {/* SKU Quick Select Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/60 dark:border-slate-700/60">
                        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                            <Layers className="w-3 h-3 text-amber-500" />
                            <span>Select Product:</span>
                          </span>
                          <select
                            className="flex-1 max-w-sm px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                            onChange={(e) => handleSelectProductForItem(item.id, e.target.value)}
                            defaultValue=""
                          >
                            <option value="" disabled>
                              -- Choose Inventory Item (Auto-fills Rate) --
                            </option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                [{p.category}] {p.productName || p.name} ({p.make}) • Sale: ₹{p.salePrice?.toLocaleString()} (Stock: {p.stock})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-12 gap-2 items-center">
                        <div className="col-span-12 sm:col-span-4">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                            Item Description / Model *
                          </label>
                          <input
                            type="text"
                            list="billing-inventory-products"
                            value={item.name}
                            onChange={(e) => handleItemChange(item.id, 'name', e.target.value)}
                            placeholder="Type to search or enter description"
                            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-xs font-medium focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="col-span-4 sm:col-span-2">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                            Qty
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) => handleItemChange(item.id, 'quantity', e.target.value)}
                            className="w-full px-2 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-center text-xs font-bold focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="col-span-4 sm:col-span-1">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                            Unit
                          </label>
                          <input
                            type="text"
                            value={item.unit}
                            onChange={(e) => handleItemChange(item.id, 'unit', e.target.value)}
                            className="w-full px-1.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-center text-xs font-medium focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="col-span-4 sm:col-span-2">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                            Rate (₹) <span className="text-amber-500 font-normal">(Auto)</span>
                          </label>
                          <input
                            type="number"
                            value={item.rate}
                            onChange={(e) => handleItemChange(item.id, 'rate', e.target.value)}
                            className="w-full px-2 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 border border-slate-200 dark:border-slate-700 text-right text-xs font-bold focus:outline-none focus:border-amber-500"
                          />
                        </div>

                        <div className="col-span-4 sm:col-span-1">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                            GST %
                          </label>
                          <select
                            value={item.gstPercent}
                            onChange={(e) => handleItemChange(item.id, 'gstPercent', e.target.value)}
                            className="w-full px-1 py-1.5 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-center text-xs font-bold focus:outline-none focus:border-amber-500"
                          >
                            <option value={0}>0%</option>
                            <option value={5}>5%</option>
                            <option value={12}>12%</option>
                            <option value={18}>18%</option>
                            <option value={28}>28%</option>
                          </select>
                        </div>

                        <div className="col-span-8 sm:col-span-2 text-right">
                          <label className="block text-[10px] text-slate-400 font-semibold mb-0.5">
                            Total (₹)
                          </label>
                          <div className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 font-extrabold text-amber-600 dark:text-amber-400 text-xs text-right">
                            ₹{item.total?.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Summary Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="space-y-3">
                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Payment Mode
                    </label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
                    >
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cheque">Cheque</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Advance Received (₹)
                    </label>
                    <input
                      type="number"
                      value={advancePaid}
                      onChange={(e) => setAdvancePaid(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Invoice Notes / Terms
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal:</span>
                    <span>₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>GST Tax Amount:</span>
                    <span>₹{taxTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-sm text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span>Grand Total:</span>
                    <span className="text-amber-500">₹{grandTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-emerald-500">
                    <span>Advance Received:</span>
                    <span>₹{advancePaid.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-sm text-red-500 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <span>Balance Amount Due:</span>
                    <span>₹{remainingBalance.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition shadow-md shadow-amber-500/20"
                >
                  Generate & Save Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
