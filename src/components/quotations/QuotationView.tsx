import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Plus,
  ArrowRight,
  Printer,
  CheckCircle,
  X,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProjectType, SystemType } from '../../types';

export const QuotationView: React.FC = () => {
  const { quotations, customers, addQuotation, convertQuotationToInvoice, triggerPrint } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [capacityKW, setCapacityKW] = useState(10);
  const [systemType, setSystemType] = useState<SystemType>('On Grid');
  const [terms, setTerms] = useState(
    '1. 50% Advance with PO. 2. 40% on material delivery. 3. 10% post net metering commissioning.'
  );

  const [items, setItems] = useState([
    { description: 'Waaree 540W Mono PERC Solar Panels', qty: 20, unit: 'Nos', rate: 12000, amount: 240000 },
    { description: 'Growatt 10kW On-Grid Inverter', qty: 1, unit: 'Set', rate: 75000, amount: 75000 },
    { description: 'HDG High Structure & Cable Kit', qty: 1, unit: 'Lot', rate: 45000, amount: 45000 },
  ]);

  const estimatedCost = items.reduce((acc, i) => acc + i.amount, 0);
  const taxAmount = Math.round(estimatedCost * 0.12);
  const grandTotal = estimatedCost + taxAmount;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === selectedCustomerId);
    if (!cust) return;

    addQuotation({
      customerId: cust.id,
      customerName: cust.name,
      customerEmail: cust.email || 'customer@gmail.com',
      customerMobile: cust.mobile,
      projectType: cust.projectType,
      systemType,
      capacityKW,
      items: items.map((it, idx) => ({ id: String(idx + 1), ...it })),
      estimatedCost,
      taxAmount,
      grandTotal,
      validityDays: 15,
      validUntil: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      termsAndConditions: terms,
      status: 'Sent',
    });

    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Solar Quotation Generator</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generate professional solar quotes and convert them into official invoices with 1 click
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition shadow-md shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create Professional Quote</span>
        </button>
      </div>

      {/* Quotations List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quotations.length === 0 ? (
          <div className="col-span-2 text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border text-slate-400 text-xs">
            No quotations created yet.
          </div>
        ) : (
          quotations.map((q) => (
            <div
              key={q.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-amber-500">{q.quoteNumber}</span>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base mt-1">
                    {q.customerName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {q.capacityKW} KW {q.systemType} ({q.projectType})
                  </p>
                </div>

                <span
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${
                    q.status === 'Converted'
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : 'bg-amber-500/10 text-amber-500'
                  }`}
                >
                  {q.status}
                </span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Estimated Material:</span>
                  <span>₹{q.estimatedCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-extrabold text-slate-900 dark:text-white text-sm pt-1 border-t">
                  <span>Grand Total (Inc GST):</span>
                  <span className="text-amber-500">₹{q.grandTotal.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2">
                <span className="text-slate-400 text-[10px]">Valid Until: {q.validUntil}</span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => triggerPrint('quotation', q)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Print Quote"
                  >
                    <Printer className="w-4 h-4" />
                  </button>

                  {q.status !== 'Converted' && (
                    <button
                      onClick={() => convertQuotationToInvoice(q.id)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition shadow-xs"
                    >
                      <span>Convert to Invoice</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE QUOTATION MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-6">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Create Solar System Quote
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Select Customer
                  </label>
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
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
                    Plant Capacity (KW)
                  </label>
                  <input
                    type="number"
                    value={capacityKW}
                    onChange={(e) => setCapacityKW(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-2">
                <div className="flex justify-between font-bold text-slate-900 dark:text-white">
                  <span>Estimated Material Total:</span>
                  <span>₹{estimatedCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-extrabold text-amber-500 text-sm pt-1 border-t">
                  <span>Estimated Grand Total (Inc Tax):</span>
                  <span>₹{grandTotal.toLocaleString()}</span>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Terms & Conditions
                </label>
                <textarea
                  rows={3}
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700"
                />
              </div>

              <div className="pt-4 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                >
                  Save Quotation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
