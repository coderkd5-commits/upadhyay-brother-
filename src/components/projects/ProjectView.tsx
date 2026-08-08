import React, { useState } from 'react';
import {
  Sun,
  Plus,
  Search,
  SlidersHorizontal,
  CheckCircle2,
  Clock,
  XCircle,
  Zap,
  Shield,
  UserCheck,
  Edit2,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Project, SystemType, ProjectStatus, ProjectType } from '../../types';

export const ProjectView: React.FC = () => {
  const { projects, customers, employees, addProject, updateProject, deleteProject } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const [formData, setFormData] = useState({
    customerId: '',
    customerName: '',
    customerMobile: '',
    projectType: 'Residential' as ProjectType,
    systemType: 'Hybrid' as SystemType,
    capacityKW: 5,
    panelsCount: 10,
    panelModel: 'Adani 540W Mono PERC',
    inverterModel: 'Luminous 5KVA Hybrid',
    batteryCount: 4,
    batteryModel: 'Luminous 150Ah Tubular',
    structureType: 'HDG High Structure',
    installationDate: new Date().toISOString().split('T')[0],
    completionDate: '',
    warrantyYears: 5,
    technicianAssigned: employees[0]?.name || 'Amit Kumar',
    status: 'Pending' as ProjectStatus,
    progressPercent: 10,
    location: '',
    notes: '',
  });

  const handleOpenAdd = () => {
    setEditingProject(null);
    const firstCust = customers[0];
    setFormData({
      customerId: firstCust?.id || '',
      customerName: firstCust?.name || '',
      customerMobile: firstCust?.mobile || '',
      projectType: firstCust?.projectType || 'Residential',
      systemType: 'Hybrid',
      capacityKW: 5,
      panelsCount: 10,
      panelModel: 'Waaree 540W Mono PERC',
      inverterModel: 'Growatt 5kW Hybrid',
      batteryCount: 4,
      batteryModel: 'Exide 150Ah Tubular',
      structureType: 'Super High Structure HDG',
      installationDate: new Date().toISOString().split('T')[0],
      completionDate: '',
      warrantyYears: 5,
      technicianAssigned: employees[0]?.name || 'Amit Kumar',
      status: 'Pending',
      progressPercent: 10,
      location: firstCust ? `${firstCust.district}, ${firstCust.state}` : 'Local Site',
      notes: '',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (p: Project) => {
    setEditingProject(p);
    setFormData({
      customerId: p.customerId,
      customerName: p.customerName,
      customerMobile: p.customerMobile,
      projectType: p.projectType,
      systemType: p.systemType,
      capacityKW: p.capacityKW,
      panelsCount: p.panelsCount,
      panelModel: p.panelModel,
      inverterModel: p.inverterModel,
      batteryCount: p.batteryCount || 0,
      batteryModel: p.batteryModel || '',
      structureType: p.structureType,
      installationDate: p.installationDate,
      completionDate: p.completionDate || '',
      warrantyYears: p.warrantyYears,
      technicianAssigned: p.technicianAssigned,
      status: p.status,
      progressPercent: p.progressPercent,
      location: p.location,
      notes: p.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      updateProject(editingProject.id, formData);
    } else {
      addProject(formData);
    }
    setModalOpen(false);
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.projectId.toLowerCase().includes(search.toLowerCase()) ||
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Solar Project Management</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track solar system installations, system capacity (KW), and technician status
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition shadow-md shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create Solar Project</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Project ID, Customer, Location..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'Pending', 'Running', 'Completed', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredProjects.length === 0 ? (
          <div className="col-span-2 text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border text-slate-400 text-xs">
            No projects found matching search filter.
          </div>
        ) : (
          filteredProjects.map((p) => (
            <div
              key={p.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                      {p.projectId}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                        p.systemType === 'On Grid'
                          ? 'bg-amber-100 text-amber-800'
                          : p.systemType === 'Off Grid'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {p.systemType}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 dark:text-white text-base mt-2">
                    {p.customerName}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">📍 {p.location}</p>
                </div>

                <span
                  className={`px-3 py-1 text-xs font-bold rounded-xl ${
                    p.status === 'Completed'
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : p.status === 'Running'
                      ? 'bg-amber-500/10 text-amber-500'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {p.status}
                </span>
              </div>

              {/* Specs Badge */}
              <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-center text-xs">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Capacity</p>
                  <p className="font-extrabold text-amber-500">{p.capacityKW} KW</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Panels</p>
                  <p className="font-bold text-slate-900 dark:text-white">{p.panelsCount} Nos</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Warranty</p>
                  <p className="font-bold text-slate-900 dark:text-white">{p.warrantyYears} Yrs</p>
                </div>
              </div>

              {/* Detailed Specs */}
              <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300">
                <p>⚡ <span className="font-semibold">Panel Model:</span> {p.panelModel}</p>
                <p>🔌 <span className="font-semibold">Inverter:</span> {p.inverterModel}</p>
                {p.batteryModel && (
                  <p>🔋 <span className="font-semibold">Battery:</span> {p.batteryCount}x {p.batteryModel}</p>
                )}
                <p>🏗️ <span className="font-semibold">Structure:</span> {p.structureType}</p>
                <p>👨‍🔧 <span className="font-semibold">Technician:</span> {p.technicianAssigned}</p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-500">Installation Progress</span>
                  <span className="font-bold text-amber-500">{p.progressPercent}%</span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
                    style={{ width: `${p.progressPercent}%` }}
                  ></div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-[10px] text-slate-400 font-mono">Date: {p.installationDate}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(p)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete project ${p.projectId}?`)) deleteProject(p.id);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE / EDIT PROJECT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-6">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {editingProject ? 'Edit Solar Project' : 'Create Solar Installation Project'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Select Customer *
                  </label>
                  <select
                    required
                    value={formData.customerId}
                    onChange={(e) => {
                      const cust = customers.find((c) => c.id === e.target.value);
                      if (cust) {
                        setFormData({
                          ...formData,
                          customerId: cust.id,
                          customerName: cust.name,
                          customerMobile: cust.mobile,
                          projectType: cust.projectType,
                          location: `${cust.district}, ${cust.state}`,
                        });
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.id} - {c.district})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    System Configuration
                  </label>
                  <select
                    value={formData.systemType}
                    onChange={(e) => setFormData({ ...formData, systemType: e.target.value as SystemType })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  >
                    <option value="On Grid">On Grid</option>
                    <option value="Off Grid">Off Grid</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Plant Capacity (KW)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.capacityKW}
                    onChange={(e) => setFormData({ ...formData, capacityKW: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Panels Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.panelsCount}
                    onChange={(e) => setFormData({ ...formData, panelsCount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Solar Panel Model
                  </label>
                  <input
                    type="text"
                    value={formData.panelModel}
                    onChange={(e) => setFormData({ ...formData, panelModel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Inverter Model
                  </label>
                  <input
                    type="text"
                    value={formData.inverterModel}
                    onChange={(e) => setFormData({ ...formData, inverterModel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Assigned Technician
                  </label>
                  <select
                    value={formData.technicianAssigned}
                    onChange={(e) => setFormData({ ...formData, technicianAssigned: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.name}>
                        {emp.name} ({emp.designation})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Project Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ProjectStatus })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Running">Running</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Completion Progress ({formData.progressPercent}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={formData.progressPercent}
                    onChange={(e) => setFormData({ ...formData, progressPercent: Number(e.target.value) })}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Installation Date
                  </label>
                  <input
                    type="date"
                    value={formData.installationDate}
                    onChange={(e) => setFormData({ ...formData, installationDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500"
                  />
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
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition shadow-md shadow-amber-500/20"
                >
                  Save Solar Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
