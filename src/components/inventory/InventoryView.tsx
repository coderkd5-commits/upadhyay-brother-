import React, { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
  Barcode,
  Layers,
  Edit2,
  X,
  History,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { InventoryCategory, InventoryItem } from '../../types';

export const InventoryView: React.FC = () => {
  const { inventory, addInventoryItem, updateInventoryItem, recordStockLog, stockLogs } = useApp();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [selectedItemForStock, setSelectedItemForStock] = useState<InventoryItem | null>(null);

  // Form State for new Item
  const [newItemData, setNewItemData] = useState({
    name: 'Adani 540W Mono PERC Panel',
    category: 'Solar Panels' as InventoryCategory,
    brand: 'Adani Solar',
    specifications: '540W Mono PERC Half Cut',
    currentStock: 45,
    minStockAlert: 10,
    unitPrice: 11800,
    unit: 'Nos',
    location: 'Main Warehouse A1',
    barcode: '890123456789',
  });

  // Stock Log State
  const [stockLogType, setStockLogType] = useState<'Stock In' | 'Stock Out'>('Stock In');
  const [stockQuantity, setStockQuantity] = useState(10);
  const [stockRefNo, setStockRefNo] = useState('PO-2026-889');
  const [stockNotes, setStockNotes] = useState('Received fresh batch from manufacturer');

  const handleCreateItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInventoryItem(newItemData);
    setAddModalOpen(false);
  };

  const handleStockAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForStock) return;

    recordStockLog({
      itemId: selectedItemForStock.id,
      itemName: selectedItemForStock.name,
      type: stockLogType,
      quantity: stockQuantity,
      notes: stockNotes,
      refNo: stockRefNo,
    });

    setStockModalOpen(false);
  };

  const categories: InventoryCategory[] = [
    'Solar Panels',
    'Inverters',
    'Batteries',
    'Wires',
    'MCB',
    'Structure',
    'Tools',
  ];

  const filteredItems = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.brand.toLowerCase().includes(search.toLowerCase()) ||
      item.barcode.includes(search);

    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockCount = inventory.filter((i) => i.currentStock <= i.minStockAlert).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Solar Inventory & Stock Warehouse</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time stock tracking with low-stock warnings, barcode logs & Stock-In / Stock-Out history
          </p>
        </div>

        <button
          onClick={() => setAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition shadow-md shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Stock Material</span>
        </button>
      </div>

      {/* Low Stock Alert Header if any */}
      {lowStockCount > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3 text-amber-800 dark:text-amber-300 text-xs font-semibold">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <span>
            Notice: <strong className="font-extrabold">{lowStockCount} items</strong> are currently below minimum safety stock threshold! Re-order materials soon.
          </span>
        </div>
      )}

      {/* Search & Categories Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search material name, brand, barcode..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          <button
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
              categoryFilter === 'ALL'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const isLowStock = item.currentStock <= item.minStockAlert;
          return (
            <div
              key={item.id}
              className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border shadow-sm transition space-y-4 ${
                isLowStock
                  ? 'border-red-500/40 bg-red-500/5'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {item.category}
                  </span>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base mt-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.brand} • {item.specifications}</p>
                </div>

                {isLowStock && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-red-500/10 text-red-500 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Low Stock
                  </span>
                )}
              </div>

              {/* Stock Bar */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Available Quantity</span>
                  <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                    {item.currentStock} {item.unit}
                  </span>
                </div>

                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Unit Rate: ₹{item.unitPrice.toLocaleString()}</span>
                  <span>Location: {item.location}</span>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Barcode: {item.barcode}</span>
                  <span>Updated: {item.lastUpdated}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => {
                    setSelectedItemForStock(item);
                    setStockModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 font-bold text-xs flex items-center gap-1.5 transition"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Adjust Stock</span>
                </button>

                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <span>Min Alert: {item.minStockAlert}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stock Logs Table */}
      <div className="space-y-3 pt-6">
        <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
          <History className="w-5 h-5 text-amber-500" />
          <span>Recent Stock Movement Audit Logs</span>
        </h3>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b">
                  <th className="p-4">Log ID</th>
                  <th className="p-4">Material Name</th>
                  <th className="p-4">Movement Type</th>
                  <th className="p-4">Quantity</th>
                  <th className="p-4">Ref / PO #</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {stockLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="p-4 font-mono font-bold text-slate-400">{log.id}</td>
                    <td className="p-4 font-bold text-slate-900 dark:text-white">{log.itemName}</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-lg flex items-center gap-1 w-fit ${
                          log.type === 'Stock In'
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : 'bg-red-500/10 text-red-500'
                        }`}
                      >
                        {log.type === 'Stock In' ? (
                          <ArrowDownLeft className="w-3 h-3" />
                        ) : (
                          <ArrowUpRight className="w-3 h-3" />
                        )}
                        {log.type}
                      </span>
                    </td>
                    <td className="p-4 font-extrabold text-slate-900 dark:text-white">{log.quantity}</td>
                    <td className="p-4 font-mono text-slate-500">{log.refNo}</td>
                    <td className="p-4 text-slate-400">{log.date}</td>
                    <td className="p-4 text-slate-500">{log.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ADD NEW INVENTORY MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-6">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">Add New Stock Item</h3>
              <button onClick={() => setAddModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateItemSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Item / Component Name *
                </label>
                <input
                  type="text"
                  required
                  value={newItemData.name}
                  onChange={(e) => setNewItemData({ ...newItemData, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={newItemData.category}
                    onChange={(e) =>
                      setNewItemData({ ...newItemData, category: e.target.value as InventoryCategory })
                    }
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    value={newItemData.brand}
                    onChange={(e) => setNewItemData({ ...newItemData, brand: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Initial Stock
                  </label>
                  <input
                    type="number"
                    value={newItemData.currentStock}
                    onChange={(e) => setNewItemData({ ...newItemData, currentStock: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Min Alert Limit
                  </label>
                  <input
                    type="number"
                    value={newItemData.minStockAlert}
                    onChange={(e) => setNewItemData({ ...newItemData, minStockAlert: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Unit Price (₹)
                  </label>
                  <input
                    type="number"
                    value={newItemData.unitPrice}
                    onChange={(e) => setNewItemData({ ...newItemData, unitPrice: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 font-bold text-amber-500"
                  />
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  Save Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADJUST STOCK MODAL */}
      {stockModalOpen && selectedItemForStock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Adjust Stock Level</h3>
                <p className="text-xs text-slate-400">{selectedItemForStock.name}</p>
              </div>
              <button onClick={() => setStockModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStockAdjustSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Movement Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setStockLogType('Stock In')}
                    className={`py-2 rounded-xl font-bold transition flex items-center justify-center gap-1 ${
                      stockLogType === 'Stock In'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    <ArrowDownLeft className="w-4 h-4" />
                    <span>Stock In (+)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStockLogType('Stock Out')}
                    className={`py-2 rounded-xl font-bold transition flex items-center justify-center gap-1 ${
                      stockLogType === 'Stock Out'
                        ? 'bg-red-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4" />
                    <span>Stock Out (-)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Quantity ({selectedItemForStock.unit})
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 font-extrabold text-amber-500 text-base"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Reference # / Project ID
                </label>
                <input
                  type="text"
                  value={stockRefNo}
                  onChange={(e) => setStockRefNo(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Log Notes
                </label>
                <input
                  type="text"
                  value={stockNotes}
                  onChange={(e) => setStockNotes(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700"
                />
              </div>

              <div className="pt-4 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setStockModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  Confirm Movement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
