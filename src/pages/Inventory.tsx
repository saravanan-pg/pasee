import { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/currencyUtils';
import {
  Package, CheckCircle2, TrendingDown, XCircle, BellOff,
  ShoppingCart, AlertTriangle, RefreshCw, Search, ArrowUpDown,
  Plus, Minus, Info, X, BellRing
} from 'lucide-react';

type StockView = 'all' | 'in' | 'low' | 'out' | 'expired' | 'ignored';

export default function Inventory() {
  const { items, updateItem, addPurchase, purchaseHistory, settings, categories, addNotification } = useHotel();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [stockView, setStockView] = useState<StockView>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [ignoredAlerts, setIgnoredAlerts] = useState<Record<string, { by: string, date: string }>>({});
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [restockItem, setRestockItem] = useState<string | null>(null);
  const [restockForm, setRestockForm] = useState({ quantity: '', cost: '' });
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateStockItem, setUpdateStockItem] = useState<string | null>(null);
  const [updateStockQty, setUpdateStockQty] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'liveInventory'>('liveInventory');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // Filter out Milk and Expired items globally for this page
  const visibleItems = items.filter(i => {
    const isMilk = i.name.toLowerCase().includes('milk');
    const isExpired = i.expiryDate && new Date(i.expiryDate) < new Date();
    return i.inventoryEnabled && !isMilk && !isExpired;
  });

  // Only consider items that have inventory tracking enabled
  const trackedItems = visibleItems;

  const getStockStatus = (item: typeof items[0]): 'in' | 'low' | 'out' => {
    const live = item.liveInventory ?? 0;
    if (live === 0) return 'out';
    if (live <= 20) return 'low';
    return 'in';
  };

  // Classify items by stock status
  const inStockItems = visibleItems.filter(i => getStockStatus(i) === 'in');
  const lowStockItems = visibleItems.filter(i => getStockStatus(i) === 'low');
  const outOfStockItems = visibleItems.filter(i => getStockStatus(i) === 'out');
  const totalStockValue = trackedItems.reduce((s, i) => s + (i.liveInventory * i.cost), 0);
  const ignoredItemsCount = trackedItems.filter(i => !!ignoredAlerts[i.id]).length;

  const getFilteredItems = () => {
    let filtered = trackedItems;
    if (stockView === 'in') filtered = inStockItems;
    else if (stockView === 'low') filtered = lowStockItems.filter(i => !ignoredAlerts[i.id]);
    else if (stockView === 'out') filtered = outOfStockItems.filter(i => !ignoredAlerts[i.id]);
    else if (stockView === 'expired') filtered = trackedItems.filter(i => (getStockStatus(i) as string) === 'expired');
    else if (stockView === 'ignored') filtered = trackedItems.filter(i => !!ignoredAlerts[i.id]);

    if (categoryFilter !== 'All') {
      filtered = filtered.filter(i => i.category === categoryFilter);
    }

    const q = searchQuery.toLowerCase();
    return filtered
      .filter(i => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q))
      .sort((a, b) => {
        const mul = sortDir === 'asc' ? 1 : -1;
        if (sortBy === 'liveInventory') return (a.liveInventory - b.liveInventory) * mul;
        return a.name.localeCompare(b.name) * mul;
      });
  };

  const filteredItems = getFilteredItems();

  const stockStatusConfig = {
    in: { label: 'In Stock', bgColor: 'bg-emerald-50', textColor: 'text-emerald-700', borderColor: 'border-emerald-200', dotColor: 'bg-emerald-500', ringColor: 'ring-emerald-600/20' },
    low: { label: 'Low Stock', bgColor: 'bg-amber-50', textColor: 'text-amber-700', borderColor: 'border-amber-200', dotColor: 'bg-amber-500', ringColor: 'ring-amber-600/20' },
    out: { label: 'Out of Stock', bgColor: 'bg-rose-50', textColor: 'text-rose-700', borderColor: 'border-rose-200', dotColor: 'bg-rose-500', ringColor: 'ring-rose-600/20' },
  };

  const toggleIgnore = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setIgnoredAlerts(prev => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = { by: user?.name || 'Staff', date: new Date().toLocaleDateString() };
      return next;
    });
  };

  // Add stock (restock)
  const handleRestock = () => {
    if (!restockItem) return;
    const item = items.find(i => i.id === restockItem);
    if (!item) return;
    const qty = parseInt(restockForm.quantity) || 0;
    if (qty <= 0) return;

    // Add purchase record
    addPurchase({
      id: `pur-${Date.now()}`,
      itemId: restockItem,
      itemName: item.name,
      quantity: qty,
      cost: parseFloat(restockForm.cost) || 0,
      date: new Date().toISOString(),
      addedBy: user?.name || 'Admin',
    });

    // Update actual item quantities
    updateItem(restockItem, {
      liveInventory: (item.liveInventory ?? 0) + qty,
      inventoryStoring: (item.inventoryStoring ?? 0) + qty
    });

    addNotification({
      type: 'success',
      title: 'Stock Refilled',
      message: `${qty} units added to ${item.name}.`,
      read: false
    });

    setShowRestockModal(false);
    setRestockItem(null);
    setRestockForm({ quantity: '', cost: '' });
  };

  // Quick update stock
  const handleQuickUpdate = () => {
    if (!updateStockItem) return;
    const newQty = parseInt(updateStockQty);
    if (isNaN(newQty) || newQty < 0) return;
    const item = items.find(i => i.id === updateStockItem);
    if (!item) return;

    if (newQty > item.liveInventory) {
      setIgnoredAlerts(prev => {
        const next = { ...prev };
        delete next[updateStockItem];
        return next;
      });
    }

    updateItem(updateStockItem, { liveInventory: newQty });
    setShowUpdateModal(false);
    setUpdateStockItem(null);
    setUpdateStockQty('');
  };

  const handleQuickIncrement = (id: string, delta: number) => {
    const item = items.find(i => i.id === id);
    if (!item) return;

    const currentLive = item.liveInventory ?? 0;
    const currentStore = item.inventoryStoring ?? 0;
    
    let newLive = currentLive + delta;
    let newStore = currentStore;

    if (newLive < 0) newLive = 0;

    // Logic: Plus increases both. Minus only decreases Live.
    if (delta > 0) {
      newStore += delta;
    }

    updateItem(id, { 
      liveInventory: newLive,
      inventoryStoring: newStore
    });

    addNotification({
      type: 'success',
      title: 'Stock Updated Successfully',
      message: `${item.name} inventory has been updated.`,
      read: false
    });
  };

  const toggleSort = (col: 'name' | 'liveInventory') => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Item Management</h1>
        <p className="text-sm text-gray-500 mt-1">Track and manage live available stock and total prepared inventory</p>
      </div>

      {/* Stock Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card animate-slide-up cursor-pointer hover:-translate-y-0.5 transition-all" style={{ animationFillMode: 'both' }} onClick={() => setStockView('in')}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-emerald-600 font-medium">In Stock</p>
              <p className="text-2xl font-bold text-emerald-700 mt-1">{inStockItems.length}</p>
            </div>
            <div className="bg-emerald-50 p-2.5 rounded-xl"><CheckCircle2 size={18} className="text-emerald-600" /></div>
          </div>
        </div>
        <div className="stat-card animate-slide-up stagger-2 cursor-pointer hover:-translate-y-0.5 transition-all" style={{ animationFillMode: 'both' }} onClick={() => setStockView('low')}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-amber-600 font-medium">Low Stock</p>
              <p className="text-2xl font-bold text-amber-700 mt-1">{lowStockItems.length}</p>
            </div>
            <div className="bg-amber-50 p-2.5 rounded-xl"><TrendingDown size={18} className="text-amber-600" /></div>
          </div>
        </div>
        <div className="stat-card animate-slide-up stagger-3 cursor-pointer hover:-translate-y-0.5 transition-all" style={{ animationFillMode: 'both' }} onClick={() => setStockView('out')}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-red-600 font-medium">Out of Stock</p>
              <p className="text-2xl font-bold text-red-700 mt-1">{outOfStockItems.length}</p>
            </div>
            <div className="bg-red-50 p-2.5 rounded-xl"><XCircle size={18} className="text-red-600" /></div>
          </div>
        </div>
        <div className="stat-card animate-slide-up stagger-4 cursor-pointer hover:-translate-y-0.5 transition-all" style={{ animationFillMode: 'both' }} onClick={() => setStockView('ignored')}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-600 font-medium">Ignored</p>
              <p className="text-2xl font-bold text-slate-700 mt-1">{ignoredItemsCount}</p>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl"><BellOff size={18} className="text-slate-500" /></div>
          </div>
        </div>
      </div>

      {/* Urgent Alerts */}
      {outOfStockItems.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-red-600" />
            <h3 className="font-semibold text-sm text-red-800">⚠️ Out of Stock — Immediate Action Required</h3>
            <span className="ml-auto text-xs text-red-600 font-medium bg-red-100 px-2 py-0.5 rounded-full">{outOfStockItems.length} items</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {outOfStockItems.map(item => {
              const isIgnored = !!ignoredAlerts[item.id];
              return (
                <div key={item.id} className={`bg-white rounded-lg px-3 py-2.5 flex items-center justify-between border ${isIgnored ? 'border-gray-200 bg-gray-50/50' : 'border-red-100'}`}>
                  <div className={`flex items-center gap-2 ${isIgnored ? 'opacity-50' : ''}`}>
                    <span className="text-lg">{item.image}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        {item.name}
                        {isIgnored && <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded-md">Ignored</span>}
                      </p>
                      <p className={`text-xs font-medium ${isIgnored ? 'text-gray-500' : 'text-red-600'}`}>Stock: 0 units</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => toggleIgnore(item.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                      title={isIgnored ? "Enable Alert" : "Ignore Alert"}
                    >
                      {isIgnored ? <BellRing size={16} /> : <BellOff size={16} />}
                    </button>
                    <button
                      onClick={() => { setRestockItem(item.id); setRestockForm({ quantity: '', cost: '' }); setShowRestockModal(true); }}
                      className={`px-3 py-1.5 text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${isIgnored ? 'bg-gray-500 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'}`}
                    >
                      <RefreshCw size={12} /> Restock
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown size={18} className="text-amber-600" />
            <h3 className="font-semibold text-sm text-amber-800">⚡ Low Stock Warning</h3>
            <span className="ml-auto text-xs text-amber-600 font-medium bg-amber-100 px-2 py-0.5 rounded-full">{lowStockItems.length} items</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {lowStockItems.map(item => {
              const isIgnored = !!ignoredAlerts[item.id];
              return (
                <div key={item.id} className={`bg-white rounded-lg px-3 py-2.5 flex items-center justify-between border ${isIgnored ? 'border-gray-200 bg-gray-50/50' : 'border-amber-100'}`}>
                  <div className={`flex items-center gap-2 ${isIgnored ? 'opacity-50' : ''}`}>
                    <span className="text-lg">{item.image}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-900 flex items-center gap-2">
                        {item.name}
                        {isIgnored && <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded-md">Ignored</span>}
                      </p>
                      <p className={`text-xs font-medium ${isIgnored ? 'text-gray-500' : 'text-amber-600'}`}>{item.liveInventory} left (min: {item.minStock})</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => toggleIgnore(item.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                      title={isIgnored ? "Enable Alert" : "Ignore Alert"}
                    >
                      {isIgnored ? <BellRing size={16} /> : <BellOff size={16} />}
                    </button>
                    <button
                      onClick={() => { setRestockItem(item.id); setRestockForm({ quantity: '', cost: '' }); setShowRestockModal(true); }}
                      className={`px-3 py-1.5 text-white rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${isIgnored ? 'bg-gray-500 hover:bg-gray-600' : 'bg-amber-500 hover:bg-amber-600'}`}
                    >
                      <RefreshCw size={12} /> Restock
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <button
          onClick={() => setCategoryFilter('All')}
          className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${categoryFilter === 'All' ? 'bg-primary-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
        >
          All ({trackedItems.length})
        </button>
        {categories.map(cat => {
          const count = trackedItems.filter(i => i.category === cat.name).length;
          return (
            <button key={cat.id}
              onClick={() => setCategoryFilter(cat.name)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${categoryFilter === cat.name ? 'text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
              style={categoryFilter === cat.name ? { backgroundColor: cat.color } : {}}
            >
              <span>{cat.icon}</span> {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="Search items..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
        </div>
        <div className="flex items-center gap-2">
          {([
            { key: 'all' as const, label: 'All Items', count: trackedItems.length, color: 'bg-primary-600' },
            { key: 'in' as const, label: 'In Stock', count: inStockItems.length, color: 'bg-emerald-600' },
            { key: 'low' as const, label: 'Low Stock', count: lowStockItems.filter(i => !ignoredAlerts[i.id]).length, color: 'bg-amber-500' },
            { key: 'out' as const, label: 'Out of Stock', count: outOfStockItems.filter(i => !ignoredAlerts[i.id]).length, color: 'bg-red-600' },
            { key: 'ignored' as const, label: 'Ignored', count: ignoredItemsCount, color: 'bg-slate-600' },
          ]).map(f => (
            <button key={f.key} onClick={() => setStockView(f.key)}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${stockView === f.key
                ? `${f.color} text-white shadow-sm`
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}>
              {f.label}
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${stockView === f.key ? 'bg-white/20' : 'bg-gray-100'
                }`}>{f.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stock Table */}
      <div className="card overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm text-gray-900">
            {stockView === 'all' ? 'All Items' : stockView === 'in' ? '✅ In Stock Items' : stockView === 'low' ? '⚡ Low Stock Items' : stockView === 'out' ? '❌ Out of Stock Items' : '🔕 Ignored Alerts'}
            <span className="ml-2 text-gray-400 font-normal">({filteredItems.length})</span>
          </h3>
        </div>
        <table className="w-full">
          <thead>
            <tr>
              <th className="table-header cursor-pointer" onClick={() => toggleSort('name')}>
                <span className="flex items-center gap-1">Item <ArrowUpDown size={12} /></span>
              </th>
              <th className="table-header">Category</th>
              {stockView !== 'ignored' ? (
                <>
                  <th className="table-header text-right">Threshold</th>
                  <th className="table-header text-right">Inventory Storing</th>
                  <th className="table-header text-right cursor-pointer" onClick={() => toggleSort('liveInventory')}>
                    <span className="flex items-center gap-1 justify-end">Live Inventory <ArrowUpDown size={12} /></span>
                  </th>
                  <th className="table-header text-center">Stock Status</th>
                  <th className="table-header text-center">Quick Adjust</th>
                  <th className="table-header text-center">Actions</th>
                </>
              ) : (
                <>
                  <th className="table-header text-center">IGNORED BY</th>
                  <th className="table-header text-center">DATE</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {filteredItems.length === 0 ? (
              <tr><td colSpan={stockView === 'ignored' ? 4 : 8} className="text-center py-12 text-gray-400 text-sm">No items in this category</td></tr>
            ) : (
              filteredItems.map(item => {
                const status = getStockStatus(item);
                const cfg = stockStatusConfig[status];
                return (
                  <tr key={item.id} className={`transition-colors ${status === 'out' ? 'bg-red-50/30' : status === 'low' ? 'bg-amber-50/30' : 'hover:bg-gray-50'}`}>
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${cfg.bgColor}`}>{item.image}</div>
                        <div>
                          <p className="font-medium text-sm">{item.name}</p>
                          <p className="text-xs text-gray-400">{formatCurrency(item.price, settings.currency)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell text-sm text-gray-500">{item.category}</td>
                    {stockView !== 'ignored' ? (
                      <>
                        <td className="table-cell text-right text-sm font-medium text-gray-600">{item.minStock}</td>
                        <td className="table-cell text-right">
                          <span className="font-semibold text-gray-700 text-sm">{item.inventoryStoring ?? 0}</span>
                        </td>
                        <td className="table-cell text-right">
                          <span className={`font-bold text-sm min-w-[40px] text-right ${cfg.textColor}`}>
                            {item.liveInventory ?? 0}
                          </span>
                        </td>
                        <td className="table-cell text-center">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-tight uppercase ring-1 ${cfg.bgColor} ${cfg.textColor} ${cfg.ringColor}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotColor} animate-pulse`}></span>
                            {cfg.label}
                          </span>
                        </td>
                        <td className="table-cell text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleQuickIncrement(item.id, -1)}
                              className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center transition-all disabled:opacity-30 active:scale-90"
                              disabled={item.liveInventory === 0}
                            >
                              <Minus size={14} />
                            </button>
                            <input 
                              type="number"
                              value={item.liveInventory ?? 0}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 0;
                                const diff = val - (item.liveInventory ?? 0);
                                handleQuickIncrement(item.id, diff);
                              }}
                              className="w-14 h-8 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm font-black text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <button
                              onClick={() => handleQuickIncrement(item.id, 1)}
                              className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 hover:bg-emerald-100 hover:text-emerald-600 flex items-center justify-center transition-all active:scale-90"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </td>
                        <td className="table-cell text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => { setRestockItem(item.id); setRestockForm({ quantity: '', cost: '' }); setShowRestockModal(true); }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${status === 'out'
                                ? 'bg-red-600 text-white hover:bg-red-700'
                                : status === 'low'
                                  ? 'bg-amber-500 text-white hover:bg-amber-600'
                                  : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                                }`}
                            >
                              Add Stock
                            </button>
                            {status !== 'in' && (
                              <button
                                onClick={(e) => toggleIgnore(item.id, e)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${!!ignoredAlerts[item.id]
                                  ? 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200'
                                  : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50 hover:text-gray-700'
                                  }`}
                              >
                                {!!ignoredAlerts[item.id] ? 'Un-Ignore' : 'Ignore'}
                              </button>
                            )}
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="table-cell text-center">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-tight ring-1 ring-slate-200">
                            {ignoredAlerts[item.id]?.by || 'System'}
                          </span>
                        </td>
                        <td className="table-cell text-center">
                          <span className="text-sm font-bold text-slate-700">{ignoredAlerts[item.id]?.date}</span>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Connection Info */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Info size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-sm text-blue-800 mb-1">How Items & Inventory Work Together</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• <strong>Items Page</strong> controls the <strong>Inventory Toggle</strong> (Enabled/Disabled)</li>
              <li>• <strong>Inventory Page</strong> controls stock quantities and alerts for enabled items</li>
              <li>• <strong>Live Inventory</strong> decreases automatically when customers order</li>
              <li>• <strong>Inventory Storing</strong> tracks the total quantity added/prepared</li>
              <li>• When live inventory reaches <strong>0</strong>, the item becomes <strong className="text-red-600">Out of Stock</strong></li>
              <li>• Customers only see items that are both <strong className="text-emerald-600">Enabled</strong> and have <strong className="text-emerald-600">Live Stock &gt; 0</strong></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Purchase History */}
      <div className="card">
        <h3 className="section-title mb-4 flex items-center gap-2">
          <ShoppingCart size={18} className="text-primary-600" />
          Recent Stock Additions
        </h3>
        {purchaseHistory.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No stock additions recorded yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Item</th>
                  <th className="table-header text-right">Quantity Added</th>
                  <th className="table-header text-center">Added By</th>
                  <th className="table-header">Date</th>
                </tr>
              </thead>
              <tbody>
                {purchaseHistory.slice(0, 10).map(p => (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-cell font-medium text-sm">{p.itemName}</td>
                    <td className="table-cell text-right"><span className="text-emerald-600 font-semibold">+{p.quantity}</span></td>
                    <td className="table-cell text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                        {p.addedBy || 'System'}
                      </span>
                    </td>
                    <td className="table-cell text-gray-500 text-sm">{new Date(p.date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Restock Modal (Add Stock) */}
      {showRestockModal && restockItem && (
        <div className="modal-overlay" onClick={() => setShowRestockModal(false)}>
          <div className="modal-content w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Add Stock</h3>
              <button onClick={() => setShowRestockModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              {(() => {
                const item = items.find(i => i.id === restockItem);
                if (!item) return null;
                const status = getStockStatus(item);
                const cfg = stockStatusConfig[status];
                return (
                  <div className={`flex items-center gap-3 p-3 rounded-lg ${cfg.bgColor} border ${cfg.borderColor}`}>
                    <span className="text-2xl">{item.image}</span>
                    <div>
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className={`text-xs font-medium ${cfg.textColor}`}>Live stock: {item.liveInventory} units · {cfg.label}</p>
                    </div>
                  </div>
                );
              })()}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Quantity to Add</label>
                <input type="number" className="input-field" value={restockForm.quantity} onChange={e => setRestockForm(f => ({ ...f, quantity: e.target.value }))} placeholder="How many units?" />
                <p className="text-[10px] text-gray-400 mt-1 italic">This increases Live stock and adds to the cumulative Storing total.</p>
              </div>

            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowRestockModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleRestock} className="btn-primary flex items-center gap-1" disabled={!restockForm.quantity || parseInt(restockForm.quantity) <= 0}>
                <Plus size={14} /> Add Stock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Update Stock Modal */}
      {showUpdateModal && updateStockItem && (
        <div className="modal-overlay" onClick={() => setShowUpdateModal(false)}>
          <div className="modal-content w-full max-w-xs" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Update Stock</h3>
              <button onClick={() => setShowUpdateModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-600">
                <strong>{items.find(i => i.id === updateStockItem)?.name}</strong>
              </p>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">New Stock Quantity</label>
                <input type="number" className="input-field text-center text-lg font-bold" value={updateStockQty} onChange={e => setUpdateStockQty(e.target.value)} min="0" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowUpdateModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleQuickUpdate} className="btn-primary">Update</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
