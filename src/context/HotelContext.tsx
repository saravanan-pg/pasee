import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import {
  FoodItem, Category, Modifier, Discount, TableInfo, Order,
  Customer, Employee, Booking, PurchaseHistory, Settings,
  seedItems, seedCategories, seedModifiers, seedDiscounts, seedTables,
  seedOrders, seedCustomers, seedEmployees, seedBookings, seedPurchaseHistory, seedSettings
} from '../data/seedData';

interface HotelContextType {
  // Data
  items: FoodItem[];
  categories: Category[];
  modifiers: Modifier[];
  discounts: Discount[];
  tables: TableInfo[];
  orders: Order[];
  customers: Customer[];
  employees: Employee[];
  bookings: Booking[];
  purchaseHistory: PurchaseHistory[];
  settings: Settings;

  // Item actions
  addItem: (item: FoodItem) => void;
  updateItem: (id: string, item: Partial<FoodItem>) => void;
  deleteItem: (id: string) => void;
  toggleInventoryEnabled: (id: string) => void;
  toggleItemAvailability: (id: string) => void;
  importItems: (items: FoodItem[]) => void;

  // Category actions
  addCategory: (category: Category) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Modifier actions
  addModifier: (modifier: Modifier) => void;
  updateModifier: (id: string, modifier: Partial<Modifier>) => void;
  deleteModifier: (id: string) => void;

  // Discount actions
  addDiscount: (discount: Discount) => void;
  updateDiscount: (id: string, discount: Partial<Discount>) => void;
  deleteDiscount: (id: string) => void;

  // Order actions
  addOrder: (order: Order) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  completeOrder: (id: string, paymentMethod: string) => void;

  // Table actions
  addTable: (table: TableInfo) => void;
  updateTable: (id: string, table: Partial<TableInfo>) => void;
  deleteTable: (id: string) => void;

  // Customer actions
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  importCustomers: (customers: Customer[]) => void;

  // Employee actions
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: string, employee: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  // Booking actions
  addBooking: (booking: Booking) => void;
  updateBooking: (id: string, booking: Partial<Booking>) => void;

  // Reward actions
  rewardEmployee: (id: string, points: number) => void;
  addOrUpdateCustomer: (customer: Partial<Customer>) => string;

  // Purchase history
  addPurchase: (purchase: PurchaseHistory) => void;

  // Settings
  updateSettings: (settings: Partial<Settings>) => void;

  // Token system
  generateToken: () => string;

  // Notifications
  notifications: AppNotification[];
  addNotification: (n: Omit<AppNotification, 'id' | 'timestamp'>) => void;
  dismissNotification: (id: string) => void;
}

export interface AppNotification {
  id: string;
  type: 'info' | 'warning' | 'success' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const HotelContext = createContext<HotelContextType | undefined>(undefined);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (!stored || stored === 'undefined' || stored === 'null') return fallback;
    const parsed = JSON.parse(stored);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key: string, data: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch { /* ignore storage errors */ }
}

const genId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function HotelProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FoodItem[]>(() => loadFromStorage('hotel_items_v2', seedItems));
  const [categories, setCategories] = useState<Category[]>(() => loadFromStorage('hotel_categories', seedCategories));
  const [modifiers, setModifiers] = useState<Modifier[]>(() => loadFromStorage('hotel_modifiers', seedModifiers));
  const [discounts, setDiscounts] = useState<Discount[]>(() => loadFromStorage('hotel_discounts', seedDiscounts));
  const [tables, setTables] = useState<TableInfo[]>(() => loadFromStorage('hotel_tables', seedTables));
  const [orders, setOrders] = useState<Order[]>(() => loadFromStorage('hotel_orders', seedOrders));
  const [customers, setCustomers] = useState<Customer[]>(() => loadFromStorage('hotel_customers', seedCustomers));
  const [employees, setEmployees] = useState<Employee[]>(() => loadFromStorage('hotel_employees', seedEmployees));
  const [bookings, setBookings] = useState<Booking[]>(() => loadFromStorage('hotel_bookings', seedBookings));
  const [purchaseHistory, setPurchaseHistory] = useState<PurchaseHistory[]>(() => loadFromStorage('hotel_purchases', seedPurchaseHistory));
  const [settings, setSettings] = useState<Settings>(() => loadFromStorage('hotel_settings', seedSettings));
  const [notifications, setNotifications] = useState<AppNotification[]>(() => loadFromStorage('hotel_notifications_v2', []));

  // ── Token counter state: { date: 'YYYY-MM-DD', counter: number } ──
  const [tokenState, setTokenState] = useState<{ date: string; counter: number }>(() => {
    const today = new Date().toISOString().split('T')[0];
    const stored = loadFromStorage<{ date: string; counter: number }>('hotel_token_counter', { date: today, counter: 0 });
    // Reset if it's a new day
    return stored.date === today ? stored : { date: today, counter: 0 };
  });

  useEffect(() => { saveToStorage('hotel_token_counter', tokenState); }, [tokenState]);

  // Persist to localStorage
  useEffect(() => { saveToStorage('hotel_items_v2', items); }, [items]);
  useEffect(() => { saveToStorage('hotel_categories', categories); }, [categories]);
  useEffect(() => { saveToStorage('hotel_modifiers', modifiers); }, [modifiers]);
  useEffect(() => { saveToStorage('hotel_discounts', discounts); }, [discounts]);
  useEffect(() => { saveToStorage('hotel_tables', tables); }, [tables]);
  useEffect(() => { saveToStorage('hotel_orders', orders); }, [orders]);
  useEffect(() => { saveToStorage('hotel_customers', customers); }, [customers]);
  useEffect(() => { saveToStorage('hotel_employees', employees); }, [employees]);
  useEffect(() => { saveToStorage('hotel_bookings', bookings); }, [bookings]);
  useEffect(() => { saveToStorage('hotel_purchases', purchaseHistory); }, [purchaseHistory]);
  useEffect(() => { saveToStorage('hotel_settings', settings); }, [settings]);
  useEffect(() => { saveToStorage('hotel_notifications_v2', notifications); }, [notifications]);

  // One-time migration: Force update currency from $ to ₹ for existing users
  useEffect(() => {
    // Basic settings check
    if (!settings) {
      setSettings(seedSettings);
      return;
    }

    if (settings.currency === '$') {
      updateSettings({ currency: '₹' });
    }
    // Migration for missing fields (printerSettings, hotelLogo, todayOffer, hotelAddress, hotelPhone, gstNumber)
    const needsMigration = !settings.printerSettings || settings.hotelLogo === undefined || !settings.todayOffer || !settings.hotelAddress || !settings.hotelPhone || !settings.gstNumber;
    
    if (needsMigration) {
      setSettings(prev => ({
        ...seedSettings,
        ...prev,
        printerSettings: prev.printerSettings || seedSettings.printerSettings,
        hotelLogo: prev.hotelLogo !== undefined ? prev.hotelLogo : seedSettings.hotelLogo,
        todayOffer: prev.todayOffer || seedSettings.todayOffer,
        hotelAddress: prev.hotelAddress || seedSettings.hotelAddress,
        hotelPhone: prev.hotelPhone || seedSettings.hotelPhone,
        gstNumber: prev.gstNumber || seedSettings.gstNumber,
        paymentTypes: prev.paymentTypes || seedSettings.paymentTypes,
      }));
    }

    // Migration for purging "Milk" and Expired items from existing users' state
    // Migration for purging "Milk" and Expired items from existing users' state
    let processedItems = items.filter(i => {
      const isMilk = i.name.toLowerCase().includes('milk');
      const isExpired = i.expiryDate && new Date(i.expiryDate) < new Date();
      return !isMilk && !isExpired;
    });

    // Migration for missing inventory fields in existing items
    processedItems = processedItems.map(i => {
      const seedItem = seedItems.find(s => s.id === i.id);
      let live = i.liveInventory;
      let storing = i.inventoryStoring;

      if (live === 0 || live === undefined) {
        live = seedItem ? seedItem.liveInventory : 50;
      }
      if (storing === 0 || storing === undefined) {
        storing = seedItem ? seedItem.inventoryStoring : 50;
      }

      return {
        ...i,
        liveInventory: live,
        inventoryStoring: storing,
        minStock: i.minStock ?? seedItem?.minStock ?? 5,
      };
    });

    if (JSON.stringify(processedItems) !== JSON.stringify(items)) {
      setItems(processedItems);
    }

    // Migration for itemized taxes
    if (!settings.taxes || settings.taxes.length === 0) {
      updateSettings({
        taxes: [
          { id: 'tax-1', label: 'CGST', rate: 9 },
          { id: 'tax-2', label: 'SGST', rate: 9 },
        ]
      });
    }
  }, []);

  // Check for operational alerts (Stock & Expiry)
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    items.forEach(item => {
      if (!item.inventoryEnabled) return;

      // 1. Stock Alerts
      if (item.liveInventory === 0) {
        addNotification({
          type: 'error',
          title: 'Out of Stock',
          message: `${item.name} is out of stock`,
          read: false,
        });
      } else if (item.liveInventory <= item.minStock) {
        addNotification({
          type: 'warning',
          title: 'Low Stock Alert',
          message: `${item.name} is low stock (${item.liveInventory} left)`,
          read: false,
        });
      }

      // 2. Expiry Alerts (Disabled per user request to remove expired items from view)
      /*
      if (item.expiryDate) {
        const expiry = new Date(item.expiryDate);
        expiry.setHours(0, 0, 0, 0);

        if (expiry < today) {
          addNotification({
            type: 'error',
            title: 'Food Expired',
            message: `${item.name} has expired`,
            read: false,
          });
        } else if (expiry.getTime() === today.getTime()) {
          addNotification({
            type: 'warning',
            title: 'Expiring Today',
            message: `${item.name} will expire today`,
            read: false,
          });
        }
      }
      */
    });
  }, []); // Run once on mount

  const addNotification = useCallback((n: Omit<AppNotification, 'id' | 'timestamp'>) => {
    // Filter: Only allow stock and expiry related notifications
    const allowedKeywords = ['stock', 'low', 'out', 'expired', 'expiry'];
    const isAllowed = allowedKeywords.some(k => 
      n.title.toLowerCase().includes(k) || 
      n.message.toLowerCase().includes(k)
    );

    if (!isAllowed) return;

    const newNotification: AppNotification = {
      ...n,
      id: genId('notif'),
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  // Item actions
  const addItem = useCallback((item: FoodItem) => setItems(prev => [...prev, item]), []);
  const updateItem = useCallback((id: string, updates: Partial<FoodItem>) => setItems(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i)), []);
  const deleteItem = useCallback((id: string) => setItems(prev => prev.filter(i => i.id !== id)), []);
  const toggleInventoryEnabled = useCallback((id: string) => setItems(prev => prev.map(i => i.id === id ? { ...i, inventoryEnabled: !i.inventoryEnabled } : i)), []);
  const toggleItemAvailability = useCallback((id: string) => setItems(prev => prev.map(i => i.id === id ? { ...i, isAvailable: !i.isAvailable } : i)), []);


  const importItems = useCallback((newItems: FoodItem[]) => setItems(prev => [...prev, ...newItems]), []);

  // Category actions
  const addCategory = useCallback((cat: Category) => setCategories(prev => [...prev, cat]), []);
  const updateCategory = useCallback((id: string, updates: Partial<Category>) => setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c)), []);
  const deleteCategory = useCallback((id: string) => setCategories(prev => prev.filter(c => c.id !== id)), []);

  // Modifier actions
  const addModifier = useCallback((mod: Modifier) => setModifiers(prev => [...prev, mod]), []);
  const updateModifier = useCallback((id: string, updates: Partial<Modifier>) => setModifiers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m)), []);
  const deleteModifier = useCallback((id: string) => setModifiers(prev => prev.filter(m => m.id !== id)), []);

  // Discount actions
  const addDiscount = useCallback((disc: Discount) => setDiscounts(prev => [...prev, disc]), []);
  const updateDiscount = useCallback((id: string, updates: Partial<Discount>) => setDiscounts(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d)), []);
  const deleteDiscount = useCallback((id: string) => setDiscounts(prev => prev.filter(d => d.id !== id)), []);

  // Token generator — daily reset, 3-digit zero-padded
  // Use a ref so the returned token is always the correct incremented value (setState is async).
  const tokenCounterRef = useRef<number>(tokenState.counter);
  const tokenDateRef = useRef<string>(tokenState.date);

  const generateToken = useCallback((): string => {
    const today = new Date().toISOString().split('T')[0];
    if (tokenDateRef.current !== today) {
      tokenDateRef.current = today;
      tokenCounterRef.current = 0;
    }
    tokenCounterRef.current += 1;
    const token = String(tokenCounterRef.current).padStart(3, '0');
    setTokenState({ date: today, counter: tokenCounterRef.current });
    return token;
  }, []);

  // Order actions
  const addOrder = useCallback((order: Order) => {
    setOrders(prev => [order, ...prev]);
    // Decrement live inventory
    order.items.forEach(oi => {
      setItems(prevItems => prevItems.map(item =>
        item.id === oi.itemId ? { ...item, liveInventory: Math.max(0, item.liveInventory - oi.quantity) } : item
      ));
    });
    // Update table status
    if (order.tableId) {
      setTables(prev => prev.map(t => t.id === order.tableId ? { ...t, status: 'occupied' as const, currentOrder: order.id } : t));
    }
    addNotification({ type: 'info', title: 'New Order', message: `Order #${order.id.slice(-4)} placed by ${order.customerName}`, read: false });
  }, [addNotification]);

  const updateOrder = useCallback((id: string, updates: Partial<Order>) => setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o)), []);

  const completeOrder = useCallback((id: string, paymentMethod: string) => {
    setOrders(prev => prev.map(o => o.id === id ? {
      ...o,
      status: 'completed' as const,
      paymentStatus: 'paid' as const,
      paymentMethod,
      completedAt: new Date().toISOString()
    } : o));
    const order = orders.find(o => o.id === id);
    if (order?.tableId) {
      setTables(prev => prev.map(t => t.id === order.tableId ? { ...t, status: 'available' as const, currentOrder: undefined } : t));
    }
    if (order?.customerId) {
      setCustomers(prev => prev.map(c => c.id === order.customerId ? {
        ...c,
        totalOrders: c.totalOrders + 1,
        totalSpent: c.totalSpent + order.total,
        loyaltyPoints: c.loyaltyPoints + Math.floor(order.total),
        lastVisit: new Date().toISOString(),
      } : c));
    }
  }, [orders]);

  // Table actions
  const addTable = useCallback((table: TableInfo) => setTables(prev => [...prev, table]), []);
  const updateTable = useCallback((id: string, updates: Partial<TableInfo>) => setTables(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t)), []);
  const deleteTable = useCallback((id: string) => setTables(prev => prev.filter(t => t.id !== id)), []);

  // Customer actions
  const addCustomer = useCallback((customer: Customer) => setCustomers(prev => [...prev, customer]), []);
  const updateCustomer = useCallback((id: string, updates: Partial<Customer>) => setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c)), []);
  const deleteCustomer = useCallback((id: string) => setCustomers(prev => prev.filter(c => c.id !== id)), []);
  const importCustomers = useCallback((newCustomers: Customer[]) => setCustomers(prev => [...prev, ...newCustomers]), []);

  // Employee actions
  const addEmployee = useCallback((employee: Employee) => setEmployees(prev => [...prev, employee]), []);
  const updateEmployee = useCallback((id: string, updates: Partial<Employee>) => setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e)), []);
  const deleteEmployee = useCallback((id: string) => setEmployees(prev => prev.filter(e => e.id !== id)), []);

  // Booking actions
  const addBooking = useCallback((booking: Booking) => {
    setBookings(prev => [booking, ...prev]);
    addNotification({ type: 'info', title: 'New Booking', message: `${booking.customerName} booked for ${booking.date} at ${booking.time}`, read: false });
  }, [addNotification]);
  const updateBooking = useCallback((id: string, updates: Partial<Booking>) => setBookings(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b)), []);

  const rewardEmployee = useCallback((id: string, points: number) => {
    setEmployees(prev => prev.map(e => {
      if (e.id !== id) return e;
      
      const currentPerf = e.performance || {};
      const safeScore = typeof currentPerf.efficiencyScore === 'number' ? currentPerf.efficiencyScore : 85;
      const safeSales = typeof currentPerf.salesProcessed === 'number' ? currentPerf.salesProcessed : 0;

      return {
        ...e,
        performance: {
          ...currentPerf,
          efficiencyScore: Math.min(100, safeScore + (points / 10)),
          salesProcessed: safeSales + points
        }
      };
    }));
    addNotification({ type: 'success', title: 'Reward Points Added', message: `Server received ${points} points!`, read: false });
  }, [addNotification]);

  const addOrUpdateCustomer = useCallback((data: Partial<Customer>) => {
    // Determine target ID upfront
    let targetId = '';
    const existing = customers.find(c => (data.phone && c.phone === data.phone) || (data.email && c.email === data.email));
    
    if (existing) {
      targetId = existing.id;
    } else {
      targetId = genId('cust');
    }

    setCustomers(prev => {
      const isExisting = prev.some(c => c.id === targetId);
      if (isExisting) {
        return prev.map(c => c.id === targetId ? { 
          ...c, 
          ...data, 
          totalOrders: c.totalOrders + (data.totalOrders || 0),
          totalSpent: c.totalSpent + (data.totalSpent || 0),
          loyaltyPoints: c.loyaltyPoints + (data.loyaltyPoints || 0),
          lastVisit: new Date().toISOString()
        } : c);
      } else {
        const newCustomer: Customer = {
          id: targetId,
          name: data.name || 'Anonymous',
          phone: data.phone || '',
          email: data.email || '',
          address: data.address || '',
          loyaltyPoints: data.loyaltyPoints || 0,
          totalOrders: data.totalOrders || 1,
          totalSpent: data.totalSpent || 0,
          lastVisit: new Date().toISOString(),
          joinedDate: new Date().toISOString().split('T')[0],
        };
        return [...prev, newCustomer];
      }
    });

    return targetId;
  }, [customers]);

  // Purchase history
  const addPurchase = useCallback((purchase: PurchaseHistory) => {
    setPurchaseHistory(prev => [purchase, ...prev]);
    setItems(prev => prev.map(i => i.id === purchase.itemId ? { ...i, liveInventory: i.liveInventory + purchase.quantity, inventoryStoring: i.inventoryStoring + purchase.quantity } : i));
  }, []);

  // Settings
  const updateSettings = useCallback((updates: Partial<Settings>) => setSettings(prev => ({ ...prev, ...updates })), []);

  return (
    <HotelContext.Provider value={{
      items, categories, modifiers, discounts, tables, orders, customers, employees, bookings, purchaseHistory, settings,
      addItem, updateItem, deleteItem, toggleInventoryEnabled, toggleItemAvailability, importItems,
      addCategory, updateCategory, deleteCategory,
      addModifier, updateModifier, deleteModifier,
      addDiscount, updateDiscount, deleteDiscount,
      addOrder, updateOrder, completeOrder,
      addTable, updateTable, deleteTable,
      addCustomer, updateCustomer, deleteCustomer, importCustomers,
      addEmployee, updateEmployee, deleteEmployee,
      addBooking, updateBooking,
      rewardEmployee, addOrUpdateCustomer,
      addPurchase,
      updateSettings,
      generateToken,
      notifications, addNotification, dismissNotification,
    }}>
      {children}
    </HotelContext.Provider>
  );
}

export function useHotel() {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error('useHotel must be used within HotelProvider');
  return ctx;
}
