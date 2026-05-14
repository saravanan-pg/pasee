import { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { formatCurrency } from '../utils/currencyUtils';
import {
  Package, Grid3X3, Sliders, Percent, Plus, Search, Edit2, Trash2, X,
  Upload, Download, ToggleLeft, ToggleRight, FileSpreadsheet, Eye, EyeOff
} from 'lucide-react';
import * as XLSX from 'xlsx';

type ItemTab = 'list' | 'categories' | 'modifiers' | 'discounts';

export default function Items() {
  const {
    items, categories, modifiers, discounts,
    addItem, updateItem, deleteItem, toggleInventoryEnabled, toggleItemAvailability, importItems,
    addCategory, updateCategory, deleteCategory,
    addModifier, updateModifier, deleteModifier,
    addDiscount, updateDiscount, deleteDiscount,
    settings
  } = useHotel();

  const [activeTab, setActiveTab] = useState<ItemTab>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [showModModal, setShowModModal] = useState(false);
  const [editingMod, setEditingMod] = useState<string | null>(null);
  const [showDiscModal, setShowDiscModal] = useState(false);
  const [editingDisc, setEditingDisc] = useState<string | null>(null);

  const [itemForm, setItemForm] = useState({ name: '', category: 'Breakfast', price: '', minStock: '5', description: '', image: '🍽️', cgst: '2.5', sgst: '2.5', taxLinking: 'item' as 'item' | 'order', discountEnabled: false, discountType: 'percentage' as 'percentage' | 'fixed', discountValue: '', discountLabel: '' });
  const [catForm, setCatForm] = useState({ name: '', icon: '📦', color: '#10b981' });
  const [modForm, setModForm] = useState({ name: '', group: 'Add-ons', price: '' });
  const [discForm, setDiscForm] = useState({ name: '', type: 'percentage' as 'percentage' | 'flat' | 'combo' | 'seasonal' | 'custom', value: '', minOrder: '', description: '', validFrom: '', validTo: '' });

  const visibleBaseItems = items;

  const activeItems = visibleBaseItems.filter(i => i.inventoryEnabled);
  const inactiveItems = visibleBaseItems.filter(i => !i.inventoryEnabled);

  const filteredItems = visibleBaseItems.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || i.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const resetItemForm = () => setItemForm({ name: '', category: 'Breakfast', price: '', minStock: '5', description: '', image: '🍽️', cgst: '2.5', sgst: '2.5', taxLinking: 'item', discountEnabled: false, discountType: 'percentage', discountValue: '', discountLabel: '' });

  const handleToggleInventory = (id: string) => {
    toggleInventoryEnabled(id);
  };

  const handleSaveItem = () => {
    const data = {
      name: itemForm.name,
      category: itemForm.category,
      price: parseFloat(itemForm.price) || 0,
      minStock: parseInt(itemForm.minStock) || 5,
      description: itemForm.description,
      image: itemForm.image,
      modifiers: [],
      isAvailable: true,
      cgst: parseFloat(itemForm.cgst) || 0,
      sgst: parseFloat(itemForm.sgst) || 0,
      taxLinking: itemForm.taxLinking,
      discount: {
        enabled: itemForm.discountEnabled,
        type: itemForm.discountType,
        value: parseFloat(itemForm.discountValue) || 0,
        label: itemForm.discountLabel,
      },
    };
    if (editingItem) {
      updateItem(editingItem, data);
    } else {
      addItem({ ...data, id: `item-${Date.now()}`, status: 'active', inventoryEnabled: true, cost: 0, liveInventory: parseInt(itemForm.minStock) || 5, inventoryStoring: parseInt(itemForm.minStock) || 5 });
    }
    setShowItemModal(false);
    setEditingItem(null);
    resetItemForm();
  };

  const openEditItem = (id: string) => {
    const item = visibleBaseItems.find(i => i.id === id);
    if (!item) return;
    setItemForm({
      name: item.name,
      category: item.category,
      price: item.price.toString(),
      minStock: item.minStock.toString(),
      description: item.description,
      image: item.image,
      cgst: item.cgst?.toString() || '2.5',
      sgst: item.sgst?.toString() || '2.5',
      taxLinking: item.taxLinking || 'item',
      discountEnabled: item.discount?.enabled || false,
      discountType: item.discount?.type || 'percentage',
      discountValue: item.discount?.value?.toString() || '',
      discountLabel: item.discount?.label || '',
    });
    setEditingItem(id);
    setShowItemModal(true);
  };

  const handleExportItems = () => {
    const data = visibleBaseItems.map(i => ({
      Name: i.name, Category: i.category, Price: i.price, Cost: i.cost,
      Description: i.description, Image: i.image, Status: i.inventoryEnabled ? 'Enabled' : 'Disabled'
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Items');
    XLSX.writeFile(wb, 'items_export.xlsx');
  };

  const handleDownloadTemplate = () => {
    const template = [
      { Name: 'Sample Item', Category: 'Breakfast', Price: 9.99, Cost: 4.00, Description: 'A sample food item', Image: '🍽️' }
    ];
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Template');
    XLSX.writeFile(wb, 'items_template.xlsx');
  };

  const handleImportItems = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target?.result as ArrayBuffer);
      const wb = XLSX.read(data, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws);
      const newItems = json.map((row, i) => ({
        id: `item-imp-${Date.now()}-${i}`,
        name: String(row['Name'] || ''),
        category: String(row['Category'] || 'Breakfast'),
        price: Number(row['Price']) || 0,
        cost: Number(row['Cost']) || 0,
        liveInventory: 0,
        inventoryStoring: 0,
        minStock: 5,
        description: String(row['Description'] || ''),
        image: String(row['Image'] || '🍽️'),
        modifiers: [],
        status: 'active' as const,
        inventoryEnabled: true,
      }));
      importItems(newItems);
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleSaveCat = () => {
    if (editingCat) {
      updateCategory(editingCat, { name: catForm.name, icon: catForm.icon, color: catForm.color });
    } else {
      addCategory({ id: `cat-${Date.now()}`, name: catForm.name, icon: catForm.icon, color: catForm.color, itemCount: 0 });
    }
    setShowCatModal(false);
    setEditingCat(null);
    setCatForm({ name: '', icon: '📦', color: '#10b981' });
  };

  const handleSaveMod = () => {
    if (editingMod) {
      updateModifier(editingMod, { name: modForm.name, group: modForm.group, price: parseFloat(modForm.price) || 0 });
    } else {
      addModifier({ id: `mod-${Date.now()}`, name: modForm.name, group: modForm.group, price: parseFloat(modForm.price) || 0, active: true });
    }
    setShowModModal(false);
    setEditingMod(null);
    setModForm({ name: '', group: 'Add-ons', price: '' });
  };

  const handleSaveDisc = () => {
    const data = {
      name: discForm.name, type: discForm.type, value: parseFloat(discForm.value) || 0,
      minOrder: parseFloat(discForm.minOrder) || 0, description: discForm.description,
      validFrom: discForm.validFrom, validTo: discForm.validTo,
    };
    if (editingDisc) {
      updateDiscount(editingDisc, data);
    } else {
      addDiscount({ ...data, id: `disc-${Date.now()}`, active: true });
    }
    setShowDiscModal(false);
    setEditingDisc(null);
    setDiscForm({ name: '', type: 'percentage', value: '', minOrder: '', description: '', validFrom: '', validTo: '' });
  };

  const tabs = [
    { key: 'list' as const, label: 'Item List', icon: Package, count: visibleBaseItems.length },
    { key: 'categories' as const, label: 'Categories', icon: Grid3X3, count: categories.length },
    { key: 'modifiers' as const, label: 'Modifiers', icon: Sliders, count: modifiers.length },
    { key: 'discounts' as const, label: 'Discounts', icon: Percent, count: discounts.length },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Items Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your menu items, categories, modifiers, and discounts</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Items</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{visibleBaseItems.length}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-xl"><Package size={20} className="text-blue-600" /></div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Enabled Items</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{activeItems.length}</p>
            </div>
            <div className="bg-emerald-50 p-3 rounded-xl"><Eye size={20} className="text-emerald-600" /></div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Disabled Items</p>
              <p className="text-2xl font-bold text-red-500 mt-1">{inactiveItems.length}</p>
            </div>
            <div className="bg-red-50 p-3 rounded-xl"><EyeOff size={20} className="text-red-500" /></div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Categories</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{categories.length}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-xl"><Grid3X3 size={20} className="text-purple-600" /></div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <tab.icon size={16} />
            {tab.label}
            <span className={`text-xs rounded-full px-1.5 py-0.5 ${activeTab === tab.key ? 'bg-primary-100 text-primary-700' : 'bg-gray-200 text-gray-500'}`}>{tab.count}</span>
          </button>
        ))}
      </div>

      {/* ITEM LIST TAB */}
      {activeTab === 'list' && (
        <div className="card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input className="input-field pl-9" placeholder="Search items..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <select className="select-field w-auto" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                <option value="All">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleDownloadTemplate} className="btn-secondary text-xs"><Download size={14} /> Template</button>
              <label className="btn-secondary text-xs cursor-pointer"><Upload size={14} /> Import<input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImportItems} /></label>
              <button onClick={handleExportItems} className="btn-secondary text-xs"><FileSpreadsheet size={14} /> Export</button>
              <button onClick={() => { resetItemForm(); setEditingItem(null); setShowItemModal(true); }} className="btn-primary text-xs"><Plus size={14} /> Add Item</button>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 mb-5 flex-wrap">
            <button
              onClick={() => setCategoryFilter('All')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${categoryFilter === 'All' ? 'bg-primary-600 text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              All ({visibleBaseItems.length})
            </button>
            {categories.map(cat => {
              const count = visibleBaseItems.filter(i => i.category === cat.name).length;
              return (
                <button key={cat.id}
                  onClick={() => setCategoryFilter(cat.name)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${categoryFilter === cat.name ? 'text-white shadow-sm' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  style={categoryFilter === cat.name ? { backgroundColor: cat.color } : {}}
                >
                  <span>{cat.icon}</span> {cat.name} ({count})
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="table-header">Item</th>
                  <th className="table-header">Category</th>
                  <th className="table-header text-right">Price</th>
                  <th className="table-header text-right">Threshold</th>
                  <th className="table-header text-center">Item Mgmt</th>
                  <th className="table-header text-center">Status</th>
                  <th className="table-header text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">No items found</td></tr>
                ) : (
                  filteredItems.map(item => (
                    <tr key={item.id} className={`transition-colors ${!item.inventoryEnabled ? 'opacity-50 bg-gray-50' : 'hover:bg-gray-50'}`}>
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-xl flex-shrink-0">{item.image}</div>
                          <div>
                            <p className="font-medium text-sm">{item.name}</p>
                            <p className="text-xs text-gray-400 line-clamp-1 max-w-[200px]">{item.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className="badge badge-info">{item.category}</span>
                      </td>
                      <td className="table-cell text-right font-semibold text-sm">
                        <div className="flex flex-col items-end gap-0.5">
                          {item.discount?.enabled && item.discount.value > 0 ? (
                            <>
                              <span className="text-xs text-gray-400 line-through">{formatCurrency(item.price, settings.currency)}</span>
                              <span className="text-emerald-600 font-black">
                                {formatCurrency(
                                  item.discount.type === 'percentage'
                                    ? item.price * (1 - item.discount.value / 100)
                                    : item.price - item.discount.value,
                                  settings.currency
                                )}
                              </span>
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-600">
                                {item.discount.type === 'percentage' ? `${item.discount.value}% OFF` : `${settings.currency}${item.discount.value} OFF`}
                              </span>
                            </>
                          ) : (
                            <span>{formatCurrency(item.price, settings.currency)}</span>
                          )}
                        </div>
                      </td>
                      <td className="table-cell text-right font-medium text-sm text-gray-500">{item.minStock}</td>

                      <td className="table-cell text-center">
                        <button onClick={() => handleToggleInventory(item.id)} className="transition-colors" title={item.inventoryEnabled ? 'Inventory Tracking Enabled' : 'Inventory Tracking Disabled'}>
                          {item.inventoryEnabled
                            ? <ToggleRight size={28} className="text-blue-600" />
                            : <ToggleLeft size={28} className="text-gray-300" />}
                        </button>
                      </td>
                      <td className="table-cell text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${item.inventoryEnabled
                          ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20'
                          : 'bg-gray-100 text-gray-500 ring-1 ring-gray-300/50'
                          }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${item.inventoryEnabled ? 'bg-blue-500' : 'bg-gray-400'
                            }`}></span>
                          {item.inventoryEnabled ? 'Inv. Enabled' : 'Disabled'}
                        </span>
                      </td>
                      <td className="table-cell text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => openEditItem(item.id)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-blue-600 transition-colors"><Edit2 size={14} /></button>
                          <button onClick={() => deleteItem(item.id)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-red-600 transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {/* Info Banner */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-xs text-blue-700">
              <strong>💡 Tip:</strong> The <strong>Inventory Toggle</strong> controls if an item is active in the system.
              Items with Toggle OFF are hidden from both the Inventory and Dining pages.
            </p>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {activeTab === 'categories' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => { setCatForm({ name: '', icon: '📦', color: '#10b981' }); setEditingCat(null); setShowCatModal(true); }} className="btn-primary text-xs"><Plus size={14} /> Add Category</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map(cat => {
              const catItems = visibleBaseItems.filter(i => i.category === cat.name);
              const activeCount = catItems.filter(i => i.inventoryEnabled).length;
              return (
                <div key={cat.id} className="card p-5 hover:-translate-y-0.5 transition-all cursor-pointer" onClick={() => { setActiveTab('list'); setCategoryFilter(cat.name); }}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ backgroundColor: cat.color + '20' }}>{cat.icon}</div>
                      <div>
                        <h4 className="font-semibold">{cat.name}</h4>
                        <p className="text-sm text-gray-500">{catItems.length} items</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                      <button onClick={() => { setCatForm({ name: cat.name, icon: cat.icon, color: cat.color }); setEditingCat(cat.id); setShowCatModal(true); }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-600"><Edit2 size={14} /></button>
                      <button onClick={() => deleteCategory(cat.id)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1 text-emerald-600"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> {activeCount} Enabled</span>
                    <span className="flex items-center gap-1 text-gray-400"><span className="w-2 h-2 rounded-full bg-gray-300"></span> {catItems.length - activeCount} Disabled</span>
                  </div>
                  {/* Mini item list preview */}
                  <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5">
                    {catItems.slice(0, 3).map(item => (
                      <div key={item.id} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5">
                          <span>{item.image}</span>
                          <span className={`${item.inventoryEnabled ? 'text-gray-700' : 'text-gray-400 line-through'}`}>{item.name}</span>
                        </span>
                        <span className="text-gray-500">{formatCurrency(item.price, settings.currency)}</span>
                      </div>
                    ))}
                    {catItems.length > 3 && <p className="text-xs text-primary-600 font-medium">+{catItems.length - 3} more</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODIFIERS TAB */}
      {activeTab === 'modifiers' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => { setModForm({ name: '', group: 'Add-ons', price: '' }); setEditingMod(null); setShowModModal(true); }} className="btn-primary text-xs"><Plus size={14} /> Add Modifier</button>
          </div>
          <div className="card overflow-x-auto">
            <table className="w-full">
              <thead><tr><th className="table-header">Name</th><th className="table-header">Group</th><th className="table-header text-right">Price</th><th className="table-header text-center">Active</th><th className="table-header text-center">Actions</th></tr></thead>
              <tbody>
                {modifiers.map(mod => (
                  <tr key={mod.id} className="hover:bg-gray-50 transition-colors">
                    <td className="table-cell font-medium">{mod.name}</td>
                    <td className="table-cell"><span className="badge badge-info">{mod.group}</span></td>
                    <td className="table-cell text-right">{mod.price > 0 ? `+${formatCurrency(mod.price, settings.currency)}` : 'Free'}</td>
                    <td className="table-cell text-center">
                      <button onClick={() => updateModifier(mod.id, { active: !mod.active })}>
                        {mod.active ? <ToggleRight size={24} className="text-primary-600" /> : <ToggleLeft size={24} className="text-gray-300" />}
                      </button>
                    </td>
                    <td className="table-cell text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => { setModForm({ name: mod.name, group: mod.group, price: mod.price.toString() }); setEditingMod(mod.id); setShowModModal(true); }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-blue-600"><Edit2 size={14} /></button>
                        <button onClick={() => deleteModifier(mod.id)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-red-600"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DISCOUNTS TAB */}
      {activeTab === 'discounts' && (
        <div>
          <div className="flex justify-end mb-4">
            <button onClick={() => { setDiscForm({ name: '', type: 'percentage', value: '', minOrder: '', description: '', validFrom: '', validTo: '' }); setEditingDisc(null); setShowDiscModal(true); }} className="btn-primary text-xs"><Plus size={14} /> Add Discount</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {discounts.map(disc => (
              <div key={disc.id} className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold">{disc.name}</h4>
                    <p className="text-sm text-gray-500 mt-0.5">{disc.description}</p>
                  </div>
                  <button onClick={() => updateDiscount(disc.id, { active: !disc.active })} className="transition-colors">
                    {disc.active ? <ToggleRight size={24} className="text-primary-600" /> : <ToggleLeft size={24} className="text-gray-300" />}
                  </button>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="badge badge-info capitalize">{disc.type}</span>
                  <span className="text-lg font-bold text-primary-600">
                    {disc.type === 'percentage' ? `${disc.value}%` : formatCurrency(disc.value, settings.currency)}
                  </span>
                </div>
                <div className="text-xs text-gray-500 flex items-center gap-4">
                  <span>Min order: {formatCurrency(disc.minOrder, settings.currency)}</span>
                  <span>Valid: {disc.validFrom} to {disc.validTo}</span>
                </div>
                <div className="flex justify-end gap-1 mt-3">
                  <button onClick={() => { setDiscForm({ name: disc.name, type: disc.type, value: disc.value.toString(), minOrder: disc.minOrder.toString(), description: disc.description, validFrom: disc.validFrom, validTo: disc.validTo }); setEditingDisc(disc.id); setShowDiscModal(true); }} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-blue-600"><Edit2 size={14} /></button>
                  <button onClick={() => deleteDiscount(disc.id)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ITEM MODAL — No stock fields */}
      {showItemModal && (
        <div className="modal-overlay" onClick={() => setShowItemModal(false)}>
          <div className="modal-content w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold">{editingItem ? 'Edit Item' : 'Add New Item'}</h3>
              <button onClick={() => setShowItemModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Item Name</label>
                <input className="input-field" value={itemForm.name} onChange={e => setItemForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g., Grilled Salmon" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Category</label>
                  <select className="select-field" value={itemForm.category} onChange={e => setItemForm(f => ({ ...f, category: e.target.value }))}>
                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Emoji Icon</label>
                  <input className="input-field" value={itemForm.image} onChange={e => setItemForm(f => ({ ...f, image: e.target.value }))} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Selling Price ({settings.currency})</label>
                  <input type="number" className="input-field" value={itemForm.price} onChange={e => setItemForm(f => ({ ...f, price: e.target.value }))} placeholder="0.00" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Stock Threshold</label>
                  <input type="number" className="input-field" value={itemForm.minStock} onChange={e => setItemForm(f => ({ ...f, minStock: e.target.value }))} placeholder="5" />
                </div>
              </div>
              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2 mb-3">
                  <Percent size={16} className="text-gray-400" />
                  <h4 className="text-sm font-semibold text-gray-800">Tax Configuration</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">CGST (%)</label>
                    <input type="number" step="0.1" min="0" max="100" className="input-field" value={itemForm.cgst} onChange={e => setItemForm(f => ({ ...f, cgst: e.target.value }))} placeholder="2.5" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">SGST (%)</label>
                    <input type="number" step="0.1" min="0" max="100" className="input-field" value={itemForm.sgst} onChange={e => setItemForm(f => ({ ...f, sgst: e.target.value }))} placeholder="2.5" />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="text-xs font-medium text-gray-600 block mb-2">Apply Tax To:</label>
                  <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button 
                      type="button"
                      onClick={() => setItemForm(f => ({...f, taxLinking: 'item'}))}
                      className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-colors ${itemForm.taxLinking === 'item' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      Item Tax
                    </button>
                    <button 
                      type="button"
                      onClick={() => setItemForm(f => ({...f, taxLinking: 'order'}))}
                      className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-colors ${itemForm.taxLinking === 'order' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                      Order Tax
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 flex justify-between items-center text-xs">
                  <div className="text-gray-500 space-x-3">
                    <span>CGST: {itemForm.cgst || '0'}%</span>
                    <span>SGST: {itemForm.sgst || '0'}%</span>
                  </div>
                  <span className="font-bold text-gray-700 text-sm">Total GST: {((parseFloat(itemForm.cgst) || 0) + (parseFloat(itemForm.sgst) || 0)).toFixed(1).replace(/\.0$/, '')}%</span>
                </div>
              </div>

              {/* Discount Configuration Section */}
              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🏷️</span>
                    <h4 className="text-sm font-semibold text-gray-800">Discount Configuration</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setItemForm(f => ({ ...f, discountEnabled: !f.discountEnabled }))}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                      itemForm.discountEnabled ? 'bg-emerald-500' : 'bg-gray-200'
                    }`}
                    aria-label="Toggle item discount"
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      itemForm.discountEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                {itemForm.discountEnabled && (
                  <div className="space-y-3 pl-1">
                    {/* Discount Type */}
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1.5">Discount Type</label>
                      <div className="flex bg-gray-100 p-1 rounded-lg gap-1">
                        <button
                          type="button"
                          onClick={() => setItemForm(f => ({ ...f, discountType: 'percentage' }))}
                          className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-colors ${
                            itemForm.discountType === 'percentage' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          Percentage (%)
                        </button>
                        <button
                          type="button"
                          onClick={() => setItemForm(f => ({ ...f, discountType: 'fixed' }))}
                          className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-colors ${
                            itemForm.discountType === 'fixed' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          Fixed Amount (₹)
                        </button>
                      </div>
                    </div>

                    {/* Discount Value */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-gray-600 block mb-1">
                          Discount Value {itemForm.discountType === 'percentage' ? '(%)' : `(${settings.currency})`}
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                            {itemForm.discountType === 'percentage' ? '%' : settings.currency}
                          </span>
                          <input
                            type="number"
                            min="0"
                            max={itemForm.discountType === 'percentage' ? '100' : undefined}
                            step="0.01"
                            className="input-field pl-7"
                            value={itemForm.discountValue}
                            onChange={e => setItemForm(f => ({ ...f, discountValue: e.target.value }))}
                            placeholder={itemForm.discountType === 'percentage' ? '10' : '50'}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 block mb-1">Label (Optional)</label>
                        <input
                          type="text"
                          className="input-field"
                          value={itemForm.discountLabel}
                          onChange={e => setItemForm(f => ({ ...f, discountLabel: e.target.value }))}
                          placeholder="e.g. Festival Offer"
                        />
                      </div>
                    </div>

                    {/* Live Preview */}
                    {itemForm.discountValue && parseFloat(itemForm.discountValue) > 0 && itemForm.price && (
                      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-xl p-3 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest">
                            {itemForm.discountLabel || (itemForm.discountType === 'percentage' ? `${itemForm.discountValue}% OFF` : `${settings.currency}${itemForm.discountValue} OFF`)}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-400 line-through">{settings.currency}{parseFloat(itemForm.price || '0').toFixed(2)}</span>
                            <span className="text-sm font-black text-emerald-600">
                              {settings.currency}{(
                                itemForm.discountType === 'percentage'
                                  ? parseFloat(itemForm.price || '0') * (1 - parseFloat(itemForm.discountValue) / 100)
                                  : parseFloat(itemForm.price || '0') - parseFloat(itemForm.discountValue)
                              ).toFixed(2)}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-black px-2 py-1 rounded-full bg-orange-100 text-orange-600">
                          {itemForm.discountType === 'percentage' ? `${itemForm.discountValue}% OFF` : `${settings.currency}${itemForm.discountValue} OFF`}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
                <textarea className="input-field" rows={2} value={itemForm.description} onChange={e => setItemForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of the item..." />
              </div>

            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowItemModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSaveItem} className="btn-primary" disabled={!itemForm.name || !itemForm.price}>{editingItem ? 'Update' : 'Add'} Item</button>
            </div>
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {showCatModal && (
        <div className="modal-overlay" onClick={() => setShowCatModal(false)}>
          <div className="modal-content w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100"><h3 className="text-lg font-semibold">{editingCat ? 'Edit' : 'Add'} Category</h3></div>
            <div className="p-6 space-y-4">
              <div><label className="text-sm font-medium text-gray-700 block mb-1">Name</label><input className="input-field" value={catForm.name} onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-gray-700 block mb-1">Icon</label><input className="input-field" value={catForm.icon} onChange={e => setCatForm(f => ({ ...f, icon: e.target.value }))} /></div>
                <div><label className="text-sm font-medium text-gray-700 block mb-1">Color</label><input type="color" className="input-field h-10" value={catForm.color} onChange={e => setCatForm(f => ({ ...f, color: e.target.value }))} /></div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowCatModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSaveCat} className="btn-primary">{editingCat ? 'Update' : 'Add'}</button>
            </div>
          </div>
        </div>
      )}

      {/* MODIFIER MODAL */}
      {showModModal && (
        <div className="modal-overlay" onClick={() => setShowModModal(false)}>
          <div className="modal-content w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100"><h3 className="text-lg font-semibold">{editingMod ? 'Edit' : 'Add'} Modifier</h3></div>
            <div className="p-6 space-y-4">
              <div><label className="text-sm font-medium text-gray-700 block mb-1">Name</label><input className="input-field" value={modForm.name} onChange={e => setModForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g., Extra Cheese" /></div>
              <div><label className="text-sm font-medium text-gray-700 block mb-1">Group</label>
                <select className="select-field" value={modForm.group} onChange={e => setModForm(f => ({ ...f, group: e.target.value }))}>
                  {['Add-ons', 'Spice Level', 'Size', 'Combos', 'Dietary', 'Milk Options', 'Customization'].map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div><label className="text-sm font-medium text-gray-700 block mb-1">Extra Price ({settings.currency})</label><input type="number" className="input-field" value={modForm.price} onChange={e => setModForm(f => ({ ...f, price: e.target.value }))} placeholder="0.00" /></div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowModModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSaveMod} className="btn-primary">{editingMod ? 'Update' : 'Add'}</button>
            </div>
          </div>
        </div>
      )}

      {/* DISCOUNT MODAL */}
      {showDiscModal && (
        <div className="modal-overlay" onClick={() => setShowDiscModal(false)}>
          <div className="modal-content w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-100"><h3 className="text-lg font-semibold">{editingDisc ? 'Edit' : 'Add'} Discount</h3></div>
            <div className="p-6 space-y-4">
              <div><label className="text-sm font-medium text-gray-700 block mb-1">Name</label><input className="input-field" value={discForm.name} onChange={e => setDiscForm(f => ({ ...f, name: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-gray-700 block mb-1">Type</label>
                  <select className="select-field" value={discForm.type} onChange={e => setDiscForm(f => ({ ...f, type: e.target.value as any }))}>
                    <option value="percentage">Percentage</option><option value="flat">Flat</option><option value="combo">Combo</option><option value="seasonal">Seasonal</option>
                  </select>
                </div>
                <div><label className="text-sm font-medium text-gray-700 block mb-1">Value</label><input type="number" className="input-field" value={discForm.value} onChange={e => setDiscForm(f => ({ ...f, value: e.target.value }))} /></div>
              </div>
              <div><label className="text-sm font-medium text-gray-700 block mb-1">Min Order ({settings.currency})</label><input type="number" className="input-field" value={discForm.minOrder} onChange={e => setDiscForm(f => ({ ...f, minOrder: e.target.value }))} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-gray-700 block mb-1">Valid From</label><input type="date" className="input-field" value={discForm.validFrom} onChange={e => setDiscForm(f => ({ ...f, validFrom: e.target.value }))} /></div>
                <div><label className="text-sm font-medium text-gray-700 block mb-1">Valid To</label><input type="date" className="input-field" value={discForm.validTo} onChange={e => setDiscForm(f => ({ ...f, validTo: e.target.value }))} /></div>
              </div>
              <div><label className="text-sm font-medium text-gray-700 block mb-1">Description</label><textarea className="input-field" rows={2} value={discForm.description} onChange={e => setDiscForm(f => ({ ...f, description: e.target.value }))} /></div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <button onClick={() => setShowDiscModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSaveDisc} className="btn-primary">{editingDisc ? 'Update' : 'Add'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
