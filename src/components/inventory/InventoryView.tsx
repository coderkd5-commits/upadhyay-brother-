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
  Trash2,
  Eye,
  CheckCircle2,
  Download,
  ChevronLeft,
  ChevronRight,
  Box,
  DollarSign,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { InventoryCategory, InventoryItem } from '../../types';

export const InventoryView: React.FC = () => {
  const {
    inventory,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    recordStockLog,
    stockLogs,
    exportToCSV,
  } = useApp();

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    name: '',
    category: 'Solar Panels' as InventoryCategory,
    brand: '',
    specifications: '',
    currentStock: 10,
    minStockAlert: 5,
    unitPrice: 10000,
    sellingPrice: 12500,
    supplier: '',
    unit: 'Nos',
    location: 'Warehouse A',
    barcode: '',
  });

  // Stock Adjustment Form State
  const [stockLogType, setStockLogType] = useState<'Stock In' | 'Stock Out'>('Stock In');
  const [stockQuantity, setStockQuantity] = useState(10);
  const [stockRefNo, setStockRefNo] = useState('PO-2026-001');
  const [stockNotes, setStockNotes] = useState('Stock shipment updated');

  const categories: InventoryCategory[] = [
    'Solar Panels',
    'Inverters',
    'Batteries',
    'Wires',
    'MCB',
    'Structure',
    'Tools',
  ];

  // Open Add Modal
  const openAddModal = () => {
    setFormData({
      name: 'Waaree 540W Mono PERC Panel',
      category: 'Solar Panels',
      brand: 'Waaree Solar',
      specifications: '540W Mono PERC Half Cut',
      currentStock: 50,
      minStockAlert: 10,
      unitPrice: 11500,
      sellingPrice: 13500,
      supplier: 'Waaree Energies Ltd',
      unit: 'Nos',
      location: 'Main Warehouse A1',
      barcode: `890${Math.floor(100000000 + Math.random() * 900000000)}`,
    });
    setAddModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      brand: item.brand,
      specifications: item.specifications,
      currentStock: item.currentStock,
      minStockAlert: item.minStockAlert,
      unitPrice: item.unitPrice,
      sellingPrice: item.sellingPrice || Math.round(item.unitPrice * 1.2),
      supplier: item.supplier || item.brand,
      unit: item.unit,
      location: item.location,
      barcode: item.barcode,
    });
    setEditModalOpen(true);
  };

  // Open Adjust Stock Modal
  const openStockModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setStockLogType('Stock In');
    setStockQuantity(10);
    setStockRefNo(`PO-${Date.now().toString().slice(-6)}`);
    setStockNotes(`Updated inventory quantity for ${item.name}`);
    setStockModalOpen(true);
  };

  // Submit Add
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addInventoryItem(formData);
    setAddModalOpen(false);
    showToast(`Added ${created.name} to inventory!`, 'success');
  };

  // Submit Edit
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    updateInventoryItem(selectedItem.id, formData);
    setEditModalOpen(false);
    showToast(`Updated stock item ${selectedItem.name}!`, 'success');
  };

  // Submit Delete
  const handleDeleteConfirm = () => {
    if (!selectedItem) return;
    deleteInventoryItem(selectedItem.id);
    setDeleteModalOpen(false);
    showToast(`Deleted stock item ${selectedItem.name}.`, 'info');
  };

  // Submit Stock Adjustment
  const handleStockAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    recordStockLog({
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      type: stockLogType,
      quantity: stockQuantity,
      notes: stockNotes,
      refNo: stockRefNo,
    });

    setStockModalOpen(false);
    showToast(
      `Recorded ${stockLogType} of ${stockQuantity} units for ${selectedItem.name}`,
      'success'
    );
  };

  // CSV Export
  const handleExportCSV = () => {
    const rows = inventory.map((item) => ({
      'Stock ID': item.id,
      'Material Name': item.name,
      'Category': item.category,
      'Quantity': item.currentStock,
      'Unit': item.unit,
      'Purchase Price (₹)': item.unitPrice,
      'Selling Price (₹)': item.sellingPrice || Math.round(item.unitPrice * 1.2),
      'Supplier': item.supplier || item.brand,
      'Location': item.location,
      'Min Stock Alert': item.minStockAlert,
      'Status': item.currentStock === 0 ? 'Out of Stock' : item.currentStock <= item.minStockAlert ? 'Low Stock' : 'In Stock',
      'Last Updated': item.lastUpdated,
    }));
    exportToCSV('Solar_Inventory_Stock_Report', rows);
    showToast('Exported inventory dataset to CSV', 'success');
  };

  // Filtering
  const filteredItems = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.supplier && item.supplier.toLowerCase().includes(searchTerm.toLowerCase())) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.barcode.includes(searchTerm);

    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Pagination Math
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1;
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Summary Metrics
  const totalItemsCount = inventory.length;
  const lowStockCount = inventory.filter((i) => i.currentStock > 0 && i.currentStock <= i.minStockAlert).length;
  const outOfStockCount = inventory.filter((i) => i.currentStock === 0).length;
  const totalStockValuation = inventory.reduce(
    (acc, i) => acc + i.currentStock * i.unitPrice,
    0
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border font-medium text-xs text-white animate-in slide-in-from-bottom-5 ${
            toastType === 'success'
              ? 'bg-emerald-600 border-emerald-500'
              : toastType === 'error'
              ? 'bg-red-600 border-red-500'
              : 'bg-slate-800 border-slate-700'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Solar Inventory & Stock Warehouse</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time material stock management, low-stock warnings, purchase pricing & movement logging
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition shadow-md shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add New Stock</span>
          </button>
        </div>
      </div>

      {/* Low Stock Banner if Any */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3 text-amber-800 dark:text-amber-300 text-xs font-semibold">
          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <span>
            Inventory Alert: <strong className="font-extrabold">{lowStockCount} items</strong> are low on stock and{' '}
            <strong className="font-extrabold text-red-500">{outOfStockCount} items</strong> are completely out of stock!
          </span>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Stock Items</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{totalItemsCount}</h3>
            <Box className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-[10px] text-slate-400">Tracked SKU components</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Low Stock Warnings</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-black text-amber-500">{lowStockCount}</h3>
            <AlertTriangle className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-[10px] text-slate-400">Below threshold limit</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Out of Stock</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-black text-red-500">{outOfStockCount}</h3>
            <X className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-[10px] text-slate-400">Needs immediate reorder</p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-1">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Inventory Value</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">₹{totalStockValuation.toLocaleString()}</h3>
            <DollarSign className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="text-[10px] text-slate-400">At current purchase rates</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search material name, ID, brand, barcode..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
          <button
            onClick={() => {
              setCategoryFilter('ALL');
              setCurrentPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
              categoryFilter === 'ALL'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategoryFilter(cat);
                setCurrentPage(1);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Inventory Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <th className="p-4">Stock ID</th>
                <th className="p-4">Material Name</th>
                <th className="p-4">Category</th>
                <th className="p-4 text-center">Quantity</th>
                <th className="p-4 text-right">Purchase Price</th>
                <th className="p-4 text-right">Selling Price</th>
                <th className="p-4">Supplier / Brand</th>
                <th className="p-4 text-center">Stock Status</th>
                <th className="p-4 text-center">Last Updated</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-slate-400">
                    No materials found matching criteria.
                  </td>
                </tr>
              ) : (
                paginatedItems.map((item) => {
                  const isLow = item.currentStock > 0 && item.currentStock <= item.minStockAlert;
                  const isOut = item.currentStock === 0;
                  const sellPrice = item.sellingPrice || Math.round(item.unitPrice * 1.25);

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition ${
                        isOut ? 'bg-red-500/5' : isLow ? 'bg-amber-500/5' : ''
                      }`}
                    >
                      <td className="p-4 font-mono font-bold text-amber-500">{item.id}</td>
                      <td className="p-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {item.name}
                        <p className="text-[10px] text-slate-400 font-normal">{item.specifications}</p>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                          {item.category}
                        </span>
                      </td>
                      <td className="p-4 text-center font-extrabold text-slate-900 dark:text-white whitespace-nowrap">
                        {item.currentStock} {item.unit}
                      </td>
                      <td className="p-4 text-right font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        ₹{item.unitPrice.toLocaleString()}
                      </td>
                      <td className="p-4 text-right font-bold text-emerald-500 whitespace-nowrap">
                        ₹{sellPrice.toLocaleString()}
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {item.supplier || item.brand}
                      </td>
                      <td className="p-4 text-center whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full ${
                            isOut
                              ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                              : isLow
                              ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                          }`}
                        >
                          {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td className="p-4 text-center text-slate-400 font-mono text-[11px] whitespace-nowrap">
                        {item.lastUpdated}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openStockModal(item)}
                            className="px-2 py-1 rounded-lg bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 font-bold text-[11px] transition flex items-center gap-1"
                            title="Adjust Quantity"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            <span>Stock</span>
                          </button>

                          <button
                            onClick={() => {
                              setSelectedItem(item);
                              setViewModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => openEditModal(item)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Edit Material"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              setSelectedItem(item);
                              setDeleteModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Delete Material"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
              {Math.min(currentPage * itemsPerPage, filteredItems.length)} of {filteredItems.length} inventory items
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-slate-900 dark:text-white">
                Page {currentPage} of {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Recent Movement Logs Table */}
      <div className="space-y-3 pt-4">
        <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
          <History className="w-5 h-5 text-amber-500" />
          <span>Stock Movement Audit Logs</span>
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

      {/* VIEW MATERIAL DETAILS MODAL */}
      {viewModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <span className="font-mono text-xs font-bold text-amber-500">{selectedItem.id}</span>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">{selectedItem.name}</h3>
              </div>
              <button onClick={() => setViewModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
                <div>
                  <p className="text-slate-400">Category:</p>
                  <p className="font-bold text-slate-900 dark:text-white">{selectedItem.category}</p>
                  <p className="text-slate-400 mt-2">Brand / Manufacturer:</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedItem.brand}</p>
                </div>
                <div>
                  <p className="text-slate-400">Supplier Name:</p>
                  <p className="font-bold text-slate-900 dark:text-white">{selectedItem.supplier || selectedItem.brand}</p>
                  <p className="text-slate-400 mt-2">Warehouse Location:</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedItem.location}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 p-3 bg-slate-100 dark:bg-slate-800/80 rounded-xl text-center">
                <div>
                  <p className="text-slate-400 text-[10px]">Current Quantity</p>
                  <p className="text-lg font-black text-amber-500">{selectedItem.currentStock} {selectedItem.unit}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px]">Purchase Unit Rate</p>
                  <p className="text-base font-bold text-slate-900 dark:text-white">₹{selectedItem.unitPrice.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-[10px]">Selling Rate</p>
                  <p className="text-base font-bold text-emerald-500">
                    ₹{(selectedItem.sellingPrice || Math.round(selectedItem.unitPrice * 1.25)).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-1 font-mono text-[11px] text-slate-500">
                <p>Specifications: {selectedItem.specifications}</p>
                <p>Barcode: {selectedItem.barcode}</p>
                <p>Min Safety Stock Alert Threshold: {selectedItem.minStockAlert} {selectedItem.unit}</p>
                <p>Last Stock Updated: {selectedItem.lastUpdated}</p>
              </div>

              <div className="pt-4 border-t flex justify-end">
                <button
                  type="button"
                  onClick={() => setViewModalOpen(false)}
                  className="px-5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT MATERIAL MODAL */}
      {(addModalOpen || editModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-6">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                {addModalOpen ? 'Add New Stock Material' : `Edit Stock Material ${selectedItem?.id}`}
              </h3>
              <button
                onClick={() => {
                  setAddModalOpen(false);
                  setEditModalOpen(false);
                }}
                className="p-1 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={addModalOpen ? handleAddSubmit : handleEditSubmit}
              className="p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto"
            >
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Material / Component Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as InventoryCategory })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 text-slate-900 dark:text-white"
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
                    required
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Supplier Name
                  </label>
                  <input
                    type="text"
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Warehouse Location
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={formData.currentStock}
                    onChange={(e) => setFormData({ ...formData, currentStock: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 font-bold text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Min Alert Threshold
                  </label>
                  <input
                    type="number"
                    value={formData.minStockAlert}
                    onChange={(e) => setFormData({ ...formData, minStockAlert: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Purchase Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.unitPrice}
                    onChange={(e) => setFormData({ ...formData, unitPrice: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 font-bold text-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Selling Price (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 font-bold text-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Specifications
                </label>
                <input
                  type="text"
                  value={formData.specifications}
                  onChange={(e) => setFormData({ ...formData, specifications: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-4 border-t flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAddModalOpen(false);
                    setEditModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  {addModalOpen ? 'Save Material' : 'Update Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADJUST STOCK MODAL */}
      {stockModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Adjust Quantity</h3>
                <p className="text-xs text-amber-500 font-mono">{selectedItem.name}</p>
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
                  Quantity ({selectedItem.unit})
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
                  Reference / PO Number
                </label>
                <input
                  type="text"
                  value={stockRefNo}
                  onChange={(e) => setStockRefNo(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 font-mono text-slate-900 dark:text-white"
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
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 text-slate-900 dark:text-white"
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

      {/* CONFIRMATION DELETE DIALOG */}
      {deleteModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-500">
              <div className="p-3 rounded-full bg-red-500/10">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">Delete Stock Material</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              Are you sure you want to delete material <strong className="text-slate-900 dark:text-white">{selectedItem.name}</strong> ({selectedItem.id}) from the inventory records?
            </p>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
