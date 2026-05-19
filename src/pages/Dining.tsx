import { useState, useMemo } from 'react';
import { useHotel } from '../context/HotelContext';
import { formatCurrency, calculateItemizedTaxes } from '../utils/currencyUtils';
import {
  CalendarDays, UtensilsCrossed, Plus, Check,
  ShoppingBag, ArrowRight, Search, 
  Minus, ArrowLeft,
  Users, Trash2,
  Printer, X, FileText, Zap, Percent,
  Snowflake, Fan,
  CreditCard, Smartphone, Banknote, CheckCircle2
} from 'lucide-react';
import { format } from 'date-fns';

import { ServiceStage, AppliedDiscount } from '../data/seedData';

type DiningView = 'tables' | 'booking' | 'ordering' | 'config';

interface BookingFormData {
  customerName: string;
  phone: string;
  email: string;
  date: string;
  time: string;
  guests: number;
  specialRequest: string;
}

interface CartItem {
  id: string;
  name: string;
  category: string;
  price: number;           // original unit price
  discountedPrice: number; // price after item discount
  discountAmount: number;  // per-unit discount amount
  discountLabel: string;   // e.g. "10% OFF"
  gstPercent: number;      // total GST % for this item (e.g. 5)
  gstAmount: number;       // GST amount per unit on discounted price
  finalAmount: number;     // discountedPrice + gstAmount (per unit)
  image: string;
  quantity: number;
  status: 'placed' | 'new';
}

export default function Dining() {
  const { 
    tables, items, employees, orders, addOrUpdateCustomer, 
    addOrder, updateOrder, updateTable, settings, updateSettings,
    completeOrder, addTable, deleteTable, discounts, generateToken
  } = useHotel();
  
  // Navigation State
  const [activeView, setActiveView] = useState<DiningView>('tables');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [serviceStage, setServiceStage] = useState<ServiceStage | null>(null);
  const [assignedServer, setAssignedServer] = useState<any>(null);
  
  // Booking Form State
  const [bookingForm, setBookingForm] = useState<BookingFormData>({
    customerName: '',
    phone: '',
    email: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '19:00',
    guests: 2,
    specialRequest: ''
  });

  // Ordering State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Receipt Modal State
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [receiptMode, setReceiptMode] = useState<'bill' | 'kot'>('bill');
  const [kotData, setKotData] = useState<CartItem[]>([]);
  const [currentToken, setCurrentToken] = useState<string>('');

  // Payment Workflow State (extends existing billing, does not replace it)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'Cash' | 'Card' | 'UPI' | null>(null);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [upiPaid, setUpiPaid] = useState(false);
  const [cardPaid, setCardPaid] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [cardHolderName, setCardHolderName] = useState('');
  const [cardLastFour, setCardLastFour] = useState('');

  // AC Confirmation Modal State
  const [isAcConfirmationModalOpen, setIsAcConfirmationModalOpen] = useState(false);

  // Config State
  const [editingTable, setEditingTable] = useState<any>(null);
  const [sections, setSections] = useState<string[]>(() => {
    const saved = localStorage.getItem('restaurant_sections');
    return saved ? JSON.parse(saved) : ['Indoor', 'Outdoor', 'Private'];
  });
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');

  const handleAddSection = () => {
    if (newSectionName.trim() && !sections.includes(newSectionName.trim())) {
      const updated = [...sections, newSectionName.trim()];
      setSections(updated);
      localStorage.setItem('restaurant_sections', JSON.stringify(updated));
      setTableForm((prev: any) => ({ ...prev, section: newSectionName.trim() }));
    }
    setNewSectionName('');
    setShowSectionModal(false);
  };

  const handleDeleteSection = (sectionName: string) => {
    const updated = sections.filter(sec => sec !== sectionName);
    setSections(updated);
    localStorage.setItem('restaurant_sections', JSON.stringify(updated));
    setTableForm((prev: any) => ({
      ...prev,
      section: prev.section === sectionName ? '' : prev.section
    }));
  };

  const [tableForm, setTableForm] = useState<any>({
    number: '',
    capacity: 4,
    section: sections[0] || 'Indoor',
    environment: 'Non-AC',
    status: 'available'
  });

  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null);
  const [manualRefund, setManualRefund] = useState<number>(0);


  const selectedTable = useMemo(() => 
    tables.find(t => t.id === selectedTableId), 
    [tables, selectedTableId]
  );

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch = (item.name || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      // Filter out expired items
      let isExpired = false;
      if (item.expiryDate) {
        const expiry = new Date(item.expiryDate);
        expiry.setHours(0, 0, 0, 0);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        isExpired = expiry < today;
      }

      // Hide if inventory tracking is disabled or if out of stock
      const isVisible = item.inventoryEnabled && item.liveInventory > 0;

      return matchesCategory && matchesSearch && !isExpired && isVisible;
    });
  }, [items, activeCategory, searchQuery]);

  const categories = useMemo(() => {
    const cats = items.map(item => item.category);
    return ['All', ...Array.from(new Set(cats))];
  }, [items]);


  // AC Ambience Charge: â‚¹100 flat for AC tables
  const AC_AMBIENCE_CHARGE = 100;

  const totals = useMemo(() => {
    // Per-item calculations are already stored in cart items
    const originalSubtotal  = cart.reduce((acc, item) => acc + (item.price           * item.quantity), 0);
    const totalItemDiscounts = cart.reduce((acc, item) => acc + (item.discountAmount  * item.quantity), 0);
    const taxableAmount     = cart.reduce((acc, item) => acc + (item.discountedPrice * item.quantity), 0);
    const totalGstOnItems   = cart.reduce((acc, item) => acc + (item.gstAmount       * item.quantity), 0);
    const itemsFinalTotal   = cart.reduce((acc, item) => acc + (item.finalAmount     * item.quantity), 0);

    // AC charge is added flat — not taxed separately
    const isAcTable = selectedTable?.environment === 'AC';
    const acCharge  = isAcTable ? AC_AMBIENCE_CHARGE : 0;

    // Total GST split 50/50 into CGST + SGST
    const totalCgst = Math.round((totalGstOnItems / 2) * 100) / 100;
    const totalSgst = Math.round((totalGstOnItems / 2) * 100) / 100;
    const totalGst  = Math.round((totalCgst + totalSgst) * 100) / 100;

    // Grand total = item final amounts + AC charge (GST already baked into finalAmount)
    const grandTotal = Math.max(0, Math.round((itemsFinalTotal + acCharge) * 100) / 100);

    // Legacy taxItems shape — kept so other code that reads taxItems still works
    const taxItems = [
      { label: 'CGST', rate: 0, amount: totalCgst },
      { label: 'SGST', rate: 0, amount: totalSgst },
    ];

    return {
      originalSubtotal,
      subtotal: taxableAmount,          // = sum of discounted prices
      totalItemDiscounts,
      taxableAmount,
      totalCgst,
      totalSgst,
      totalGst,
      acCharge,
      isAcTable,
      taxItems,
      totalTax: totalGst,
      discount: 0,
      appliedDiscount: null,
      refund: 0,
      grandTotal
    };
  }, [cart, selectedTable]);

  // Handlers
  const handleTableSelect = (tableId: string) => {
    const table = tables.find(t => t.id === tableId);
    setSelectedTableId(tableId);
    
    if (table?.status === 'occupied' || table?.status === 'reserved') {
      setServiceStage(table.serviceStage || 'Booking Confirmed');
      
      // Load existing order items if table has a saved order
      if (table.currentOrder) {
        const existingOrder = orders.find(o => o.id === table.currentOrder);
        if (existingOrder) {
          const loadedCart: CartItem[] = existingOrder.items.map(oi => {
            const itemInfo = items.find(i => i.id === oi.itemId);
            const disc = itemInfo?.discount;
            let discountedPrice = oi.price;
            let discountAmount = 0;
            let discountLabel = '';
            if (disc?.enabled && disc.value > 0) {
              if (disc.type === 'percentage') {
                discountAmount = Math.round(oi.price * (disc.value / 100) * 100) / 100;
                discountLabel = disc.label || `${disc.value}% OFF`;
              } else {
                discountAmount = Math.min(disc.value, oi.price);
                discountLabel = disc.label || `${disc.value} OFF`;
              }
              discountedPrice = oi.price - discountAmount;
            }
            const rawGst = itemInfo?.gst ?? ((itemInfo?.cgst ?? 0) + (itemInfo?.sgst ?? 0));
            const gstPercent = (itemInfo?.taxLinking === 'item' || !itemInfo?.taxLinking) ? rawGst : 0;
            const gstAmount  = Math.round(discountedPrice * (gstPercent / 100) * 100) / 100;
            const finalAmount = Math.round((discountedPrice + gstAmount) * 100) / 100;
            return {
              id: oi.itemId,
              name: oi.itemName,
              category: itemInfo?.category || 'Menu',
              price: oi.price,
              discountedPrice,
              discountAmount,
              discountLabel,
              gstPercent,
              gstAmount,
              finalAmount,
              image: itemInfo?.image || '🍽️',
              quantity: oi.quantity,
              status: 'placed' as const
            };
          });
          setCart(loadedCart);
          setAppliedDiscount(existingOrder.appliedDiscount || null);
          setManualRefund(existingOrder.refundAmount || 0);
          // Restore token for this order
          setCurrentToken(existingOrder.tokenNumber || '');
          setBookingForm(prev => ({
            ...prev,
            customerName: existingOrder.customerName
          }));
        } else {
          // Order ID in table doesn't match any order â€” treat as fresh
          setCart([]);
        }
      } else {
        setCart([]);
      }
      
      setActiveView('ordering');
    } else {
      setCart([]);
      setActiveView('booking');
    }
  };

  const updateStage = (stage: ServiceStage) => {
    setServiceStage(stage);
    if (selectedTableId) {
      updateTable(selectedTableId, { serviceStage: stage });
    }
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    addOrUpdateCustomer({
      name: bookingForm.customerName,
      phone: bookingForm.phone,
      email: bookingForm.email,
    });

    
    // Server selection with fallback
    const servers = employees.filter(e => e.role === 'Server');
    const defaultServer = employees.find(e => e.role === 'Server') || employees[0];
    setAssignedServer(servers.length > 0 
      ? servers[Math.floor(Math.random() * servers.length)] 
      : defaultServer
    );
    
    if (selectedTableId) {
      // Mark table as occupied. Do NOT set currentOrder here â€”
      // it will be set correctly by addOrder() when the first item is placed.
      updateTable(selectedTableId, { 
        status: 'occupied', 
        serviceStage: 'Booking Confirmed',
      });
      setServiceStage('Booking Confirmed');
    }

    
    setActiveView('ordering');
  };

  const addToCart = (item: any) => {
    const activeStages: ServiceStage[] = ['Booking Confirmed', 'Order Placed', 'Customer Arrived', 'Food Served'];
    if (!serviceStage || !activeStages.includes(serviceStage)) return;

    // Compute per-unit discount
    const disc = item.discount;
    let discountedPrice = item.price;
    let discountAmount = 0;
    let discountLabel = '';
    if (disc?.enabled && disc.value > 0) {
      if (disc.type === 'percentage') {
        discountAmount = Math.round(item.price * (disc.value / 100) * 100) / 100;
        discountLabel = disc.label || `${disc.value}% OFF`;
      } else {
        discountAmount = Math.min(disc.value, item.price);
        discountLabel = disc.label || `${settings.currency}${disc.value} OFF`;
      }
      discountedPrice = item.price - discountAmount;
    }

    // Per-item GST: applied on discounted price, ONLY when taxLinking = 'item'
    // gst field = total GST %; if not set, fall back to cgst+sgst
    const rawGst = item.gst ?? ((item.cgst ?? 0) + (item.sgst ?? 0));
    const gstPercent = (item.taxLinking === 'item' || !item.taxLinking) ? rawGst : 0;
    const gstAmount  = Math.round(discountedPrice * (gstPercent / 100) * 100) / 100;
    const finalAmount = Math.round((discountedPrice + gstAmount) * 100) / 100;

    setCart(prev => {
      // Look for existing 'new' item to merge quantity
      const existingNew = prev.find(i => i.id === item.id && i.status === 'new');
      if (existingNew) {
        return prev.map(i => (i.id === item.id && i.status === 'new') ? { ...i, quantity: i.quantity + 1 } : i);
      }

      // If it exists but is 'placed', we still add it as 'new' for KOT tracking
      return [...prev, {
        id: item.id,
        name: item.name,
        category: item.category,
        price: item.price,
        discountedPrice,
        discountAmount,
        discountLabel,
        gstPercent,
        gstAmount,
        finalAmount,
        image: item.image,
        quantity: 1,
        status: 'new'
      }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    const activeStages: ServiceStage[] = ['Booking Confirmed', 'Order Placed', 'Customer Arrived', 'Food Served'];
    if (!serviceStage || !activeStages.includes(serviceStage)) return;
    setCart(prev => prev.map(item => {
      if (item.id === id && item.status === 'new') {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0 || item.status === 'placed'));
  };

  const removeItem = (id: string) => {
    setCart(prev => prev.filter(item => !(item.id === id && item.status === 'new')));
  };


  const handlePlaceOrder = (andPrint = false) => {
    const newItems = cart.filter(i => i.status === 'new');
    
    if (andPrint) {
      setKotData([...cart]);
    }

    // If we're just printing KOT without new items, just show it
    if (newItems.length === 0 && andPrint) {
      showReceipt('kot');
      return;
    }
    
    if (newItems.length === 0) return;

    if (selectedTable?.currentOrder) {
      // Update existing order
      const order = orders.find(o => o.id === selectedTable?.currentOrder);
      if (order) {
        const mergedItems = [...order.items];
        newItems.forEach(ni => {
          const idx = mergedItems.findIndex(mi => mi.itemId === ni.id);
          if (idx > -1) {
             mergedItems[idx].quantity += ni.quantity;
             mergedItems[idx].total = mergedItems[idx].quantity * mergedItems[idx].price;
          } else {
            mergedItems.push({
              itemId: ni.id,
              itemName: ni.name,
              quantity: ni.quantity,
              price: ni.price,
              modifiers: [],
              total: ni.price * ni.quantity,
              status: 'placed'
            });
          }
        });

        const subtotal = mergedItems.reduce((acc, i) => acc + i.total, 0);
        // Recalculate everything based on the full merged items
        const taxItems = calculateItemizedTaxes(subtotal, settings.taxes);
        const totalTax = taxItems.reduce((acc, t) => acc + t.amount, 0);

        updateOrder(order.id, {
          items: mergedItems,
          subtotal,
          tax: totalTax,
          itemizedTaxes: taxItems,
          discount: totals.discount,
          appliedDiscount: totals.appliedDiscount || undefined,
          refundAmount: totals.refund,
          total: totals.grandTotal
        });
      }
    } else {
      // Create new order â€” generate token first
      const token = generateToken();
      const subtotal = newItems.reduce((acc, i) => acc + (i.price * i.quantity), 0);
      const orderId = `ord-${Date.now()}`;

      addOrder({
        id: orderId,
        tokenNumber: token,
        items: newItems.map(i => ({
          itemId: i.id,
          itemName: i.name,
          quantity: i.quantity,
          price: i.price,
          modifiers: [],
          total: i.price * i.quantity,
          status: 'placed'
        })),
        customerName: bookingForm.customerName || 'Walk-in Guest',
        employeeId: assignedServer?.id || 'emp-4',
        employeeName: assignedServer?.name || 'Lisa Chen',
        status: 'preparing',
        paymentStatus: 'unpaid',
        paymentMethod: '',
        subtotal,
        tax: totals.totalTax,
        itemizedTaxes: totals.taxItems,
        discount: totals.discount,
        appliedDiscount: totals.appliedDiscount || undefined,
        refundAmount: totals.refund,
        total: totals.grandTotal,
        createdAt: new Date().toISOString(),
        type: 'dine-in',
        tableId: selectedTableId || undefined
      });

      if (selectedTableId) {
        updateTable(selectedTableId, { currentOrder: orderId });
      }
      // Track token in local state for display
      setCurrentToken(token);
    }

    // CRITICAL: Merge new items into placed items in local cart to clean up UI
    setCart(prev => {
      const result: CartItem[] = [];
      const tempMap = new Map<string, CartItem>();

      prev.forEach(item => {
        const existing = tempMap.get(item.id);
        if (existing) {
          tempMap.set(item.id, { ...existing, quantity: existing.quantity + item.quantity });
        } else {
          tempMap.set(item.id, { ...item, status: 'placed' });
        }
      });

      return Array.from(tempMap.values());
    });

    updateStage('Order Placed');
    if (andPrint) showReceipt('kot');
  };

  const showReceipt = (mode: 'bill' | 'kot') => {
    setReceiptMode(mode);
    setIsReceiptModalOpen(true);
  };

  const handleAcConfirmation = (isAc: boolean) => {
    if (selectedTableId) {
      updateTable(selectedTableId, { environment: isAc ? 'AC' : 'Non-AC' });
    }
    setIsAcConfirmationModalOpen(false);
    showReceipt('bill');
  };

  const handleSaveAndExit = () => {
    const newItems = cart.filter(i => i.status === 'new');
    if (newItems.length > 0) {
      handlePlaceOrder(false);
    }
    // Go back to tables WITHOUT clearing state â€” order is saved in context
    setActiveView('tables');
    setSelectedTableId(null);
    setCart([]);
    setServiceStage(null);
  };

  const handleFinalizeSession = () => {
    if (cart.some(i => i.status === 'new')) {
      handlePlaceOrder(false);
    }
    const orderId = selectedTable?.currentOrder;
    if (orderId) {
      const method = selectedPaymentMethod || 'Cash';
      const txn = transactionId || `TXN-${Date.now()}`;
      updateOrder(orderId, {
        paymentMethod: method,
        paymentStatus: 'paid',
      });
      completeOrder(orderId, method);
    }
    resetFlow();
  };

  const handleClearBill = () => {
    if (window.confirm('Are you sure you want to clear this bill? This will cancel any unsaved items and mark the table as available.')) {
      resetFlow();
      if (selectedTableId) {
        updateTable(selectedTableId, { 
          status: 'available', 
          currentOrder: undefined,
          serviceStage: null 
        });
      }
    }
  };

  const handleAddOrUpdateTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTable) {
      updateTable(editingTable.id, {
        number: parseInt(tableForm.number),
        capacity: tableForm.capacity,
        section: tableForm.section,
        environment: tableForm.environment
      });
      setEditingTable(null);
    } else {
      addTable({
        id: `table-${Date.now()}`,
        number: parseInt(tableForm.number),
        capacity: tableForm.capacity,
        section: tableForm.section,
        environment: tableForm.environment,
        status: 'available'
      });
    }
    setTableForm({ number: '', capacity: 4, section: sections[0] || 'Indoor', environment: 'Non-AC', status: 'available' });
  };

  const resetFlow = () => {
    setActiveView('tables');
    setSelectedTableId(null);
    setCart([]);
    setManualRefund(0);
    setCurrentToken('');
    // Reset payment workflow state
    setSelectedPaymentMethod(null);
    setPaymentCompleted(false);
    setIsProcessingPayment(false);
    setUpiPaid(false);
    setCardPaid(false);
    setTransactionId('');
    setCardHolderName('');
    setCardLastFour('');
    setBookingForm({
      customerName: '',
      phone: '',
      email: '',
      date: format(new Date(), 'yyyy-MM-dd'),
      time: '19:00',
      guests: 2,
      specialRequest: ''
    });
  };

  // UI Components
  const StatusBadge = ({ status, stage }: { status: string; stage?: ServiceStage | null }) => {
    const colors: any = {
      available: 'bg-green-100 text-green-700 border-green-200',
      reserved: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      occupied: 'bg-blue-100 text-blue-700 border-blue-200',
      maintenance: 'bg-slate-100 text-slate-500 border-slate-200',
    };

    const stageColors: Record<ServiceStage, string> = {
      'Booking Confirmed': 'bg-blue-100 text-blue-700 border-blue-200',
      'Order Placed': 'bg-orange-100 text-orange-700 border-orange-200',
      'Customer Arrived': 'bg-purple-100 text-purple-700 border-purple-200',
      'Food Served': 'bg-emerald-100 text-emerald-700 border-emerald-200',
      'Dining Completed': 'bg-green-100 text-green-900 border-green-300',
      'Customer Left': 'bg-slate-100 text-slate-600 border-slate-300',
    };

    if (status === 'occupied' && stage) {
      return (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${stageColors[stage]}`}>
          {stage}
        </span>
      );
    }

    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${colors[status] || colors.available}`}>
        {status}
      </span>
    );
  };

  const getStatusColors = (status: string, stage?: ServiceStage | null) => {
    if (status === 'occupied' && stage) {
      switch (stage) {
        case 'Booking Confirmed': return { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', hover: 'hover:border-blue-400' };
        case 'Order Placed': return { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100', hover: 'hover:border-orange-400' };
        case 'Customer Arrived': return { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100', hover: 'hover:border-purple-400' };
        case 'Food Served': return { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100', hover: 'hover:border-emerald-400' };
        case 'Dining Completed': return { bg: 'bg-green-50', text: 'text-green-800', border: 'border-green-200', hover: 'hover:border-green-500' };
        case 'Customer Left': return { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200', hover: 'hover:border-slate-400' };
      }
    }
    switch (status) {
      case 'available': return { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-100', hover: 'hover:border-green-400' };
      case 'reserved': return { bg: 'bg-yellow-50', text: 'text-yellow-600', border: 'border-yellow-100', hover: 'hover:border-yellow-400' };
      case 'occupied': return { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100', hover: 'hover:border-blue-400' };
      default: return { bg: 'bg-slate-50', text: 'text-slate-400', border: 'border-slate-100', hover: '' };
    }
  };


  return (
    <div className="min-h-screen bg-slate-50/50 -m-6 p-6">
      {/* Header Info */}
      <div className="mb-10 flex justify-between items-start px-2 min-h-[70px]">
        
        {/* Left Side: Brand Heading */}
        <div className="flex flex-col items-start">
          <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent tracking-[0.2em] uppercase drop-shadow-sm">
            PASEE
          </h1>
          <p className="text-slate-500 text-sm mt-2 font-medium tracking-wide">
            {activeView === 'tables' && "Monitor tables and active guest sessions"}
            {activeView === 'booking' && `Initializing Table ${selectedTable?.number}`}
            {activeView === 'ordering' && `Tracking Stage: ${serviceStage}`}
            {activeView === 'config' && "Configure restaurant layout and seating"}
          </p>
        </div>
        
        {/* Right Side: Action Buttons */}
        <div className="flex gap-4 relative z-10 pointer-events-auto mt-2">
          {activeView === 'tables' && (
            <button 
              onClick={() => setActiveView('config')}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors text-sm font-bold bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100"
            >
              <Users size={18} /> Table Config
            </button>
          )}
          {activeView !== 'tables' && (
            <button 
              onClick={resetFlow}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors text-sm font-bold bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100"
            >
              <ArrowLeft size={18} /> Back to Grid
            </button>
          )}
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto">
        
        {activeView === 'tables' && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {tables.map((table) => {
              const theme = getStatusColors(table.status, table.serviceStage);
              return (
                <div 
                  key={table.id}
                  onClick={() => handleTableSelect(table.id)}
                  className={`group relative bg-white rounded-3xl p-6 shadow-sm border ${theme.border} transition-all duration-300 ${
                    table.status === 'available' 
                      ? `cursor-pointer hover:shadow-xl hover:-translate-y-2 ${theme.hover} ring-green-500/10 hover:ring-8` 
                      : `cursor-pointer hover:shadow-lg hover:border-slate-300`
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-2xl ${theme.bg} ${theme.text}`}>
                      <UtensilsCrossed size={24} />
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <StatusBadge status={table.status} stage={table.serviceStage} />
                      {table.environment && (
                        <div className={`px-2 py-0.5 text-[9px] font-black uppercase tracking-widest rounded-full border flex items-center gap-1 shadow-sm ${table.environment === 'AC' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-orange-50 text-orange-600 border-orange-200'}`}>
                          {table.environment === 'AC' ? <Snowflake size={10} /> : <Fan size={10} />}
                          {table.environment === 'AC' ? 'AC' : 'NON-AC'}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <h2 className={`text-xl font-black ${theme.text}`}>Table {table.number}</h2>
                  <div className="flex items-center gap-2 mt-1 text-slate-500 text-[11px] font-bold uppercase tracking-wider opacity-60">
                    <Users size={12} />
                    <span>{table.capacity} Seater</span>
                    <span>â€¢</span>
                    <span>{table.section}</span>
                  </div>

                  {/* Token badge for occupied tables */}
                  {table.status !== 'available' && table.currentOrder && (() => {
                    const orderToken = orders.find(o => o.id === table.currentOrder)?.tokenNumber;
                    return orderToken ? (
                      <div className="mt-2">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-widest ${theme.bg} ${theme.text} border-current opacity-80`}>
                          # {orderToken}
                        </span>
                      </div>
                    ) : null;
                  })()}

                  <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                      {table.status === 'available' ? 'Open' : table.serviceStage || 'Occupied'}
                    </span>
                    <button className={`${theme.text} font-black text-sm flex items-center gap-1 group-hover:gap-2 transition-all`}>
                      {table.status === 'available' ? 'Book' : 'View'} <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeView === 'booking' && (
          <div className="max-w-lg mx-auto animate-in fade-in zoom-in-95 duration-400">
            <div className="bg-white rounded-[40px] shadow-2xl border border-slate-100 overflow-hidden">
              <div className="p-10 bg-slate-900 text-white flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 blur-[100px] -z-0 rounded-full" />
                <div className="relative z-10">
                  <h2 className="text-3xl font-black tracking-tight">Table {selectedTable?.number}</h2>
                  <p className="opacity-60 font-medium">Set the number of guests to begin service</p>
                </div>
                <div className="h-20 w-20 bg-white/10 backdrop-blur-md rounded-[28px] flex items-center justify-center relative z-10 border border-white/20 shadow-xl">
                  <CalendarDays size={36} />
                </div>
              </div>

              <form onSubmit={handleConfirmBooking} className="p-10 space-y-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Seating For</label>
                  <div className="flex items-center gap-4 bg-slate-50 rounded-2xl p-2 px-6">
                    <button type="button" onClick={() => setBookingForm(f => ({...f, guests: Math.max(1, f.guests - 1)}))} className="h-14 w-14 bg-white shadow-sm rounded-xl flex items-center justify-center text-slate-600 hover:text-rose-500 transition-colors"><Minus size={22} /></button>
                    <input type="number" className="bg-transparent border-none text-center font-black text-3xl w-full focus:ring-0" value={bookingForm.guests} readOnly />
                    <button type="button" onClick={() => setBookingForm(f => ({...f, guests: Math.min(20, f.guests + 1)}))} className="h-14 w-14 bg-white shadow-sm rounded-xl flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-colors"><Plus size={22} /></button>
                  </div>
                  <p className="text-xs text-slate-400 text-center font-medium">{bookingForm.guests} {bookingForm.guests === 1 ? 'Guest' : 'Guests'} Â· Table {selectedTable?.number} Â· {selectedTable?.section}</p>
                </div>

                <div className="flex gap-4 pt-2">
                  <button type="button" onClick={resetFlow} className="flex-1 py-5 rounded-2xl border-2 border-slate-100 font-black text-slate-400 uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all">Cancel</button>
                  <button type="submit" className="flex-[2] py-5 rounded-2xl bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] hover:bg-black shadow-xl shadow-slate-200 transition-all">Open Table</button>
                </div>
              </form>
            </div>
          </div>
        )}


        {activeView === 'config' && (
          <div className="max-w-6xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {/* Table Form */}
              <div className="bg-white rounded-[40px] shadow-2xl border border-slate-100 overflow-hidden h-fit">
                <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">{editingTable ? 'Edit Table' : 'Add Table'}</h2>
                    <p className="opacity-60 text-xs font-medium">Define your restaurant layout</p>
                  </div>
                </div>
                <form onSubmit={handleAddOrUpdateTable} className="p-8 space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Table Number</label>
                    <input required type="number" placeholder="5" className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 focus:ring-2 focus:ring-emerald-500 transition-all font-bold text-slate-900" value={tableForm.number} onChange={e => setTableForm({...tableForm, number: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Capacity (Seating Size)</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[2, 4, 6, 8, 12, 16].map(num => (
                        <button 
                          key={num} 
                          type="button" 
                          onClick={() => setTableForm({...tableForm, capacity: num})} 
                          className={`py-3 rounded-xl text-xs font-black transition-all ${tableForm.capacity === num ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                        >
                          {num === 12 ? 'Family' : num === 16 ? 'VIP' : `${num} Pax`}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center ml-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Restaurant Section</label>
                      <button type="button" onClick={() => setShowSectionModal(true)} className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-lg transition-colors flex items-center gap-1">
                        <Plus size={10} /> Add Section
                      </button>
                    </div>
                    <div className="space-y-3">
                      {sections.map(sec => {
                        const isSelected = tableForm.section === sec;
                        return (
                          <div key={sec} className={`w-full rounded-3xl border px-5 py-4 flex items-center justify-between transition-all ${isSelected ? 'border-emerald-500 bg-emerald-50 shadow-sm' : 'border-slate-200 bg-slate-50 hover:border-emerald-200 hover:bg-white'}`}>
                            <button
                              type="button"
                              onClick={() => setTableForm({ ...tableForm, section: sec })}
                              className="flex-1 text-left"
                            >
                              <div className="flex items-center justify-between gap-4">
                                <span className={`font-black text-sm ${isSelected ? 'text-slate-900' : 'text-slate-600'}`}>{sec}</span>
                                <span className={`text-[10px] font-black uppercase tracking-widest ${isSelected ? 'text-emerald-600' : 'text-slate-400'}`}>
                                  {isSelected ? 'Selected' : 'Select'}
                                </span>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSection(sec);
                              }}
                              className="ml-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-rose-100 hover:text-rose-600 transition-colors"
                              aria-label={`Delete section ${sec}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        );
                      })}
                      {sections.length === 0 && (
                        <p className="text-xs text-slate-400">No sections available. Add a section to continue.</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Table Environment</label>
                    <div className="flex bg-slate-50 p-1 rounded-2xl">
                      <button 
                        type="button"
                        onClick={() => setTableForm({...tableForm, environment: 'AC'})}
                        className={`flex-1 text-sm font-bold py-3 rounded-xl transition-all ${tableForm.environment === 'AC' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        AC
                      </button>
                      <button 
                        type="button"
                        onClick={() => setTableForm({...tableForm, environment: 'Non-AC'})}
                        className={`flex-1 text-sm font-bold py-3 rounded-xl transition-all ${tableForm.environment === 'Non-AC' ? 'bg-white text-orange-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        Non-AC
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-4 pt-4">
                    {editingTable && <button type="button" onClick={() => { setEditingTable(null); setTableForm({number: '', capacity: 4, section: 'Indoor'}); }} className="flex-1 py-4 rounded-2xl border-2 border-slate-100 font-black text-slate-400 uppercase tracking-widest text-[10px]">Cancel</button>}
                    <button type="submit" className="flex-[2] py-4 rounded-2xl bg-slate-900 text-white font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-black transition-all">{editingTable ? 'Update Table' : 'Confirm & Add'}</button>
                  </div>
                </form>
              </div>

              {/* Table List */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black text-slate-900">Current Layout <span className="text-slate-300 font-light ml-2">{tables.length} Tables</span></h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tables.map(t => (
                      <div key={t.id} className="group p-5 rounded-[24px] bg-slate-50 border border-slate-100 hover:border-emerald-500 hover:bg-white transition-all flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-xl border border-slate-100 group-hover:scale-110 transition-transform">ðŸª‘</div>
                          <div>
                            <p className="font-black text-slate-900">Table {t.number}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.capacity} Seater â€¢ {t.section}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => { setEditingTable(t); setTableForm({number: t.number.toString(), capacity: t.capacity, section: t.section, environment: t.environment || 'Non-AC'}); }} className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-emerald-600 transition-colors">Edit</button>
                          <button onClick={() => deleteTable(t.id)} className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-rose-600 transition-colors">Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeView === 'ordering' && (
          <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-right-8 duration-500 h-[calc(100vh-80px)]">


            <div className="grid grid-cols-12 gap-8 flex-1 min-h-0">
                {/* LEFT SIDE: STICKY COMPACT BILL */}
              <div className="col-span-12 lg:col-span-4 flex flex-col h-full space-y-4 lg:sticky lg:top-0 overflow-y-auto min-h-0 order-1">
                <div className="flex flex-col flex-1 bg-white rounded-[24px] shadow-xl border border-slate-100 overflow-hidden min-h-0">
                  {/* Bill Header */}
                  <div className="px-4 py-3 bg-slate-900 text-white">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="bg-emerald-500 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest text-white inline-block mb-1">
                          Table {selectedTable?.number}
                        </div>
                        <p className="font-black text-sm">{bookingForm.customerName || 'Walk-in Guest'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-0.5">Server</p>
                        <p className="font-bold text-xs">{assignedServer?.name || 'Staff'}</p>
                      </div>
                    </div>
                    {/* Token Badge in bill panel */}
                    {currentToken && (
                      <div className="mt-2 flex items-center justify-center">
                        <span className="px-3 py-0.5 bg-white/15 border border-white/30 rounded-full text-[10px] font-black uppercase tracking-widest text-white">
                          TOKEN # {currentToken}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Compact Item List */}
                  <div className="flex-1 overflow-y-auto p-3 space-y-1.5 min-h-0">
                    {cart.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-300 py-8">
                        <ShoppingBag size={32} strokeWidth={1} className="mb-3 opacity-20" />
                        <p className="font-black uppercase tracking-widest text-[10px] opacity-60">Ready for Order</p>
                      </div>
                    ) : (
                      <>
                        {cart.filter(i => i.status === 'new').length > 0 && (
                          <div className="px-1 py-1">
                            <span className="text-[9px] font-black text-orange-500 uppercase tracking-widest">â–¸ New Items</span>
                          </div>
                        )}
                        {cart.filter(i => i.status === 'new').map((item) => (
                          <div key={item.id} className="flex items-center gap-2 px-2 py-2 rounded-xl bg-orange-50/60 border border-orange-100">
                            <span className="text-lg">{item.image}</span>
                            <div className="flex-1 min-w-0">
                              <p className="font-black text-slate-900 text-[11px] leading-tight truncate">{item.name}</p>
                              {item.discountAmount > 0 ? (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[9px] text-slate-400 line-through">{formatCurrency(item.price, settings.currency)}</span>
                                  <span className="text-emerald-600 font-black text-[10px]">{formatCurrency(item.discountedPrice, settings.currency)}</span>
                                  <span className="text-[8px] font-black px-1 py-0.5 rounded-full bg-orange-100 text-orange-600">{item.discountLabel}</span>
                                </div>
                              ) : (
                                <p className="text-orange-500 font-bold text-[10px]">{formatCurrency(item.price, settings.currency)}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <div className="flex items-center bg-white rounded-lg border border-slate-100 p-0.5">
                                <button onClick={() => updateQuantity(item.id, -1)} className="h-5 w-5 flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors"><Minus size={10} /></button>
                                <span className="w-5 text-center font-black text-[10px]">{item.quantity}</span>
                                <button onClick={() => addToCart(item)} className="h-5 w-5 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"><Plus size={10} /></button>
                              </div>
                              <button 
                                onClick={() => removeItem(item.id)}
                                className="h-6 w-6 flex items-center justify-center rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 transition-colors"
                                title="Remove item"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                        {cart.filter(i => i.status === 'placed').length > 0 && (
                          <div className="px-1 py-1 mt-1">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">â–¸ Placed</span>
                          </div>
                        )}
                        {cart.filter(i => i.status === 'placed').map((item) => (
                          <div key={item.id} className="flex items-center gap-2 px-2 py-1.5 rounded-xl bg-slate-50/60 border border-slate-100">
                            <span className="text-base grayscale-[0.3]">{item.image}</span>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-slate-600 text-[11px] leading-tight truncate">{item.name}</p>
                              {item.discountAmount > 0 ? (
                                <div className="flex items-center gap-1 flex-wrap">
                                  <span className="text-[9px] text-slate-400 line-through">{item.quantity} Ã— {formatCurrency(item.price, settings.currency)}</span>
                                  <span className="text-[9px] font-black text-emerald-600">{formatCurrency(item.discountedPrice * item.quantity, settings.currency)}</span>
                                  <span className="text-[8px] font-black px-1 py-0.5 rounded-full bg-orange-100 text-orange-600">{item.discountLabel}</span>
                                </div>
                              ) : (
                                <p className="text-slate-400 text-[10px]">{item.quantity} Ã— {formatCurrency(item.price, settings.currency)}</p>
                              )}
                            </div>
                            <p className="font-black text-slate-700 text-[11px]">{formatCurrency(item.discountedPrice * item.quantity, settings.currency)}</p>
                          </div>
                        ))}
                      </>
                    )}
                  </div>

                  {/* Summary & Operations */}
                  <div className="px-3 py-3 bg-white border-t border-slate-100 space-y-2 shadow-[0_-6px_12px_-6px_rgba(0,0,0,0.05)]">
                    <div className="space-y-1">
                      {totals.totalItemDiscounts > 0 && (
                        <div className="flex justify-between items-center text-[10px] text-emerald-600 font-black">
                          <span className="uppercase tracking-widest">Item Discounts Saved</span>
                          <span>-{formatCurrency(totals.totalItemDiscounts, settings.currency)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center text-slate-900 text-[11px] font-black uppercase tracking-widest pt-2 border-t border-slate-100">
                        <span>Subtotal</span>
                        <span className="text-lg">{formatCurrency(totals.subtotal, settings.currency)}</span>
                      </div>
                      {totals.isAcTable && (
                        <div className="flex justify-between items-center text-[10px] text-blue-600 font-black">
                          <span className="flex items-center gap-1 uppercase tracking-widest"><Snowflake size={9} /> AC Charge</span>
                          <span>+{formatCurrency(totals.acCharge, settings.currency)}</span>
                        </div>
                      )}
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight text-center mt-2 italic">Taxes and total generated on Bill</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => handlePlaceOrder(true)} className="col-span-2 py-3 rounded-xl bg-orange-500 text-white font-black uppercase tracking-widest text-[9px] hover:bg-orange-600 shadow-md transition-all flex items-center justify-center gap-1.5">
                        <Printer size={12} /> Print KOT
                      </button>
                      <button onClick={handleSaveAndExit} className="py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest text-[9px] hover:bg-slate-50 transition-all flex items-center justify-center gap-1.5">
                        <Check size={12} /> Save Order
                      </button>
                      <button onClick={() => setIsAcConfirmationModalOpen(true)} className="py-3 rounded-xl bg-slate-900 text-white font-black uppercase tracking-widest text-[9px] hover:bg-black shadow-md transition-all flex items-center justify-center gap-1.5">
                        <FileText size={12} /> Bill
                      </button>
                      <button onClick={handleClearBill} className="col-span-2 py-3 rounded-xl bg-rose-50 text-rose-600 font-black uppercase tracking-widest text-[9px] hover:bg-rose-100 transition-all flex items-center justify-center gap-1.5">
                        <X size={12} /> Clear Bill
                      </button>
                    </div>

                  </div>
                </div>
              </div>

              {/* RIGHT SIDE: MENU GRID */}
              <div className="col-span-12 lg:col-span-8 flex flex-col h-full bg-white rounded-[32px] shadow-xl border border-slate-100 overflow-hidden min-h-0 order-2">
                <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
                    {categories.map(cat => (
                      <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeCategory === cat ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>{cat}</button>
                    ))}
                  </div>
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input type="text" placeholder="Find food item..." className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-emerald-500" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredItems.map(item => {
                    const activeStages: ServiceStage[] = ['Booking Confirmed', 'Order Placed', 'Customer Arrived', 'Food Served'];
                    const isOrderingDisabled = !serviceStage || !activeStages.includes(serviceStage);
                    const disc = item.discount;
                    const hasDiscount = disc?.enabled && disc.value > 0;
                    const discountedPrice = hasDiscount
                      ? (disc!.type === 'percentage'
                          ? item.price * (1 - disc!.value / 100)
                          : item.price - disc!.value)
                      : item.price;
                    const discountBadgeText = hasDiscount
                      ? (disc!.label || (disc!.type === 'percentage' ? `${disc!.value}% OFF` : `${settings.currency}${disc!.value} OFF`))
                      : '';
                    return (
                      <button key={item.id} onClick={() => addToCart(item)} disabled={isOrderingDisabled} className="group relative bg-slate-50/50 rounded-[32px] p-6 border border-slate-100 hover:border-emerald-500 hover:bg-white hover:shadow-xl hover:-translate-y-1.5 transition-all text-left disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:border-slate-100">
                        {hasDiscount && (
                          <span className="absolute top-3 right-3 text-[9px] font-black px-2 py-1 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md">
                            {discountBadgeText}
                          </span>
                        )}
                        <div className="h-20 w-20 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm mb-5 group-hover:scale-110 transition-transform">{item.image}</div>
                        <h3 className="font-black text-slate-900 text-[15px] leading-tight mb-1.5">{item.name}</h3>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-3">{item.category}</p>
                        <div className="flex flex-col gap-0.5">
                          {hasDiscount ? (
                            <>
                              <span className="text-[11px] text-slate-400 line-through">{formatCurrency(item.price, settings.currency)}</span>
                              <span className="text-emerald-600 font-black text-lg">{formatCurrency(discountedPrice, settings.currency)}</span>
                            </>
                          ) : (
                            <span className="text-emerald-600 font-black text-lg">{formatCurrency(item.price, settings.currency)}</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* RECEIPT / KOT MODAL */}

      {isReceiptModalOpen && selectedTable?.currentOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:backdrop-blur-none">
          <div className="relative w-full max-w-[340px] bg-white rounded-[40px] shadow-2xl overflow-hidden print:shadow-none print:rounded-none flex flex-col max-h-[90vh] print:max-h-none">
            {/* Close Button (Hidden in Print) */}
            <button 
              onClick={() => setIsReceiptModalOpen(false)}
              className="absolute top-6 right-6 h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-all print:hidden"
            >
              <X size={20} />
            </button>

            {/* Receipt Content */}
            <div id="receipt-content" className="p-4 space-y-3 bg-white text-slate-900 font-mono text-xs leading-relaxed overflow-y-auto custom-scrollbar flex-1 print:overflow-visible print:max-h-none">
              {/* BRANDING HEADER â€” Restaurant name only, no platform logos */}
              <div className="flex flex-col items-center text-center pt-2 pb-1">
                {/* Custom logo only if explicitly uploaded by the restaurant */}
                {settings.hotelLogo && (
                  <img src={settings.hotelLogo} alt="Restaurant Logo" className="h-14 w-auto object-contain mb-3" />
                )}

                {/* Restaurant Name â€” primary visual anchor */}
                <h1 className="text-base font-black uppercase tracking-[0.12em] text-slate-900 leading-tight">
                  {settings.hotelName || 'RESTAURANT'}
                </h1>

                {/* Contact Details */}
                {settings.hotelAddress && (
                  <p className="text-[9px] text-slate-500 leading-snug px-3 mt-1.5 max-w-[220px]">
                    {settings.hotelAddress}
                  </p>
                )}
                {settings.hotelPhone && (
                  <p className="text-[9px] text-slate-500 font-semibold mt-0.5">
                    Tel: {settings.hotelPhone}
                  </p>
                )}
                {settings.gstNumber && (
                  <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mt-0.5">
                    GSTIN: {settings.gstNumber}
                  </p>
                )}

                {/* Divider */}
                <div className="w-full border-b-2 border-dashed border-slate-200 my-3" />

                {/* TOKEN NUMBER â€” small minimal inline */}
                {currentToken && (
                  <p className="text-[9px] font-black uppercase tracking-[0.18em] text-slate-500 mt-0.5">
                    Token No: <span className="text-slate-800">{currentToken}</span>
                  </p>
                )}

                {/* Optional Receipt Header Message */}
                {receiptMode === 'bill' && settings.receiptHeader && (
                  <p className="text-[9px] text-slate-400 whitespace-pre-line leading-relaxed italic px-2 pb-1">
                    {settings.receiptHeader}
                  </p>
                )}

                {/* Receipt Type Badge */}
                <p className="inline-block px-3 py-0.5 bg-slate-900 text-white text-[8px] font-black uppercase tracking-widest rounded-full mt-1">
                  {receiptMode === 'kot' ? 'Kitchen Order Ticket' : 'Tax Invoice'}
                </p>
              </div>

              {/* SESSION INFO */}
              <div className="grid grid-cols-2 gap-y-2 py-3 border-b border-dashed border-slate-200">
                <div>
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Table No</p>
                  <p className="text-base font-black">#{selectedTable?.number}</p>
                </div>
                <div className="text-right">
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Bill Number</p>
                  <p className="text-xs font-black">#{selectedTable?.currentOrder?.slice(-8).toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Server</p>
                  <p className="text-[10px] font-bold">{assignedServer?.name || 'Staff'}</p>
                </div>
                <div className="text-right">
                  <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">Date/Time</p>
                  <p className="text-[10px] font-bold">{format(new Date(), 'dd/MM/yy hh:mm a')}</p>
                </div>
              </div>

              {/* ITEM LIST */}
              <div className="space-y-4">
                {receiptMode === 'kot' ? (
                  // KOT MODE: Group by New vs Previous from Snapshot
                  <div className="space-y-6">
                    {kotData.some(i => i.status === 'new') && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-1">
                           <span className="text-[10px] font-black uppercase tracking-widest bg-slate-900 text-white px-1.5 py-0.5 rounded">NEW ITEMS</span>
                        </div>
                        {kotData.filter(i => i.status === 'new').map((item, idx) => (
                          <div key={`new-${idx}`} className="flex justify-between items-start pt-1">
                            <div className="flex items-start gap-2">
                              <span className="font-black text-lg">{item.quantity}x</span>
                              <span className="font-bold text-sm uppercase">{item.name}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {kotData.some(i => i.status === 'placed') && (
                      <div className="space-y-2 opacity-40">
                        <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
                           <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Previous Items</span>
                        </div>
                        {kotData.filter(i => i.status === 'placed').map((item, idx) => (
                          <div key={`prev-${idx}`} className="flex justify-between items-start">
                            <div className="flex items-start gap-2">
                              <span className="font-bold text-xs">{item.quantity}x</span>
                              <span className="text-xs uppercase">{item.name}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                   /* ── BILL ITEMS ── */
                  <div className="space-y-3">
                    {/* Column header */}
                    <div className="grid grid-cols-12 gap-1 text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">
                       <span className="col-span-7">Description</span>
                       <span className="col-span-2 text-center">Qty</span>
                       <span className="col-span-3 text-right">Amount</span>
                    </div>

                    {/* Item rows — merge duplicates */}
                    {Array.from(cart.reduce((acc, item) => {
                      const existing = acc.get(item.id);
                      if (existing) {
                        existing.quantity += item.quantity;
                      } else {
                        acc.set(item.id, { ...item });
                      }
                      return acc;
                    }, new Map<string, CartItem>()).values()).map((item, idx) => {
                      const qty = item.quantity;
                      const linePrice = item.price * qty;
                      const lineDiscount = item.discountAmount * qty;
                      const lineDiscounted = item.discountedPrice * qty;
                      const lineGst = item.gstAmount * qty;
                      const lineFinal = item.finalAmount * qty;
                      return (
                        <div key={idx} className="space-y-0.5 pb-2 border-b border-dotted border-slate-100 last:border-none">
                          {/* Name + qty + original price */}
                          <div className="grid grid-cols-12 gap-1">
                            <span className="col-span-7 text-[11px] font-black uppercase text-slate-800">{item.name}</span>
                            <span className="col-span-2 text-center text-[10px] font-bold text-slate-500">{qty}</span>
                            <span className="col-span-3 text-right text-[10px] font-bold text-slate-600">
                              {item.discountAmount > 0
                                ? <span className="line-through text-slate-400">{formatCurrency(linePrice, settings.currency)}</span>
                                : formatCurrency(linePrice, settings.currency)
                              }
                            </span>
                          </div>
                          {/* Qty × unit price sub-line */}
                          <div className="grid grid-cols-12 gap-1">
                            <span className="col-span-7 text-[9px] text-slate-400 pl-1">
                              {qty} × {formatCurrency(item.price, settings.currency)}
                            </span>
                          </div>
                          {/* Discount line */}
                          {lineDiscount > 0 && (
                            <div className="grid grid-cols-12 gap-1">
                              <span className="col-span-7 text-[9px] text-orange-500 pl-1">
                                └ Discount ({item.discountLabel})
                              </span>
                              <span className="col-span-2"></span>
                              <span className="col-span-3 text-right text-[9px] text-rose-500 font-bold">
                                -{formatCurrency(lineDiscount, settings.currency)}
                              </span>
                            </div>
                          )}
                          {/* GST line — only if gst is configured */}
                          {item.gstPercent > 0 && (
                            <div className="grid grid-cols-12 gap-1">
                              <span className="col-span-7 text-[9px] text-blue-500 pl-1">
                                └ GST ({item.gstPercent}%)
                              </span>
                              <span className="col-span-2"></span>
                              <span className="col-span-3 text-right text-[9px] text-blue-500 font-bold">
                                +{formatCurrency(lineGst, settings.currency)}
                              </span>
                            </div>
                          )}
                          {/* Final line per item */}
                          <div className="grid grid-cols-12 gap-1">
                            <span className="col-span-7 text-[9px] font-black text-slate-700 pl-1">└ Final</span>
                            <span className="col-span-2"></span>
                            <span className="col-span-3 text-right text-[10px] font-black text-slate-900">
                              {formatCurrency(lineFinal, settings.currency)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {receiptMode === 'bill' && (() => {
                // Read live rates from settings — user can edit in Settings → Taxes
                const cgstRate = settings.taxes.find(t => t.label === 'CGST')?.rate ?? 2.5;
                const sgstRate = settings.taxes.find(t => t.label === 'SGST')?.rate ?? 2.5;
                return (
                  <div className="pt-3 border-t border-dashed border-slate-300 space-y-1.5 mt-3">

                    {/* Subtotal before discount */}
                    {totals.totalItemDiscounts > 0 && (
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                        <span className="uppercase tracking-widest">Subtotal Before Discount</span>
                        <span>{formatCurrency(totals.originalSubtotal, settings.currency)}</span>
                      </div>
                    )}

                    {/* Item Discounts */}
                    {totals.totalItemDiscounts > 0 && (
                      <div className="flex justify-between items-center text-[10px] text-rose-500 font-bold">
                        <span className="uppercase tracking-widest">Item Discounts</span>
                        <span>-{formatCurrency(totals.totalItemDiscounts, settings.currency)}</span>
                      </div>
                    )}

                    {/* Taxable Amount (after discounts) */}
                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold">
                      <span className="uppercase tracking-widest">Subtotal Before Tax</span>
                      <span>{formatCurrency(totals.taxableAmount, settings.currency)}</span>
                    </div>

                    {/* CGST — label uses live settings rate */}
                    {totals.totalCgst > 0 && (
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold">
                        <span className="uppercase tracking-widest">CGST ({cgstRate}%)</span>
                        <span>+{formatCurrency(totals.totalCgst, settings.currency)}</span>
                      </div>
                    )}

                    {/* SGST — label uses live settings rate */}
                    {totals.totalSgst > 0 && (
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold">
                        <span className="uppercase tracking-widest">SGST ({sgstRate}%)</span>
                        <span>+{formatCurrency(totals.totalSgst, settings.currency)}</span>
                      </div>
                    )}

                    {/* AC Ambience Charge */}
                    {totals.isAcTable && (
                      <div className="flex justify-between items-center text-[10px] text-blue-600 font-black">
                        <span className="uppercase tracking-widest flex items-center gap-1"><Snowflake size={10} /> AC Ambience Charge</span>
                        <span>+{formatCurrency(totals.acCharge, settings.currency)}</span>
                      </div>
                    )}

                    {/* Grand Total */}
                    <div className="flex justify-between items-center pt-3 border-t border-dashed border-slate-200 mt-2">
                      <span className="text-sm font-black uppercase tracking-tighter bg-slate-900 text-white px-2 py-1 rounded">Grand Total</span>
                      <span className="text-2xl font-black text-slate-900">{formatCurrency(totals.grandTotal, settings.currency)}</span>
                    </div>
                  </div>
                );
              })()}



              {/* FOOTER */}
              <div className="pt-4 text-center space-y-2">
                <div className="h-6 w-full flex justify-center items-center">
                  <div className="flex gap-1">
                    {[...Array(20)].map((_, i) => (
                      <div key={i} className="w-[3px] h-1 bg-slate-100" />
                    ))}
                  </div>
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest max-w-[200px] mx-auto leading-relaxed">
                  Thank you for dining at {settings.hotelName || 'our restaurant'}!
                </p>
                {settings.hotelAddress && (
                  <div className="text-[8px] text-slate-300 font-bold uppercase tracking-widest">
                    {settings.hotelAddress}
                  </div>
                )}
              </div>
            </div>

            {/* Print Trigger / Payment Footer (Hidden in Print) */}
            <div className="print:hidden">
              {receiptMode === 'kot' ? (
                /* KOT mode — unchanged original behaviour */
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                  <button
                    onClick={() => setIsReceiptModalOpen(false)}
                    className="flex-[1] py-3 rounded-2xl border-2 border-slate-200 text-slate-400 font-black uppercase tracking-widest text-[9px] hover:bg-white transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => { window.print(); setIsReceiptModalOpen(false); }}
                    className="flex-[2] py-3 rounded-2xl bg-emerald-600 text-white font-black uppercase tracking-widest text-[9px] hover:bg-emerald-700 shadow-xl transition-all flex items-center justify-center gap-2"
                  >
                    <Printer size={14} /> Print KOT
                  </button>
                </div>
              ) : (
                /* BILL mode — payment workflow */
                <div className="bg-slate-50 border-t border-slate-100">

                  {/* ── PAYMENT METHOD SELECTOR ── */}
                  <div className="px-5 pt-4 pb-2">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Payment Method</p>
                    <div className="grid grid-cols-3 gap-2">
                      {/* CASH */}
                      <button
                        onClick={() => {
                          setSelectedPaymentMethod('Cash');
                          setPaymentCompleted(true);
                          setCardPaid(false);
                          setUpiPaid(false);
                        }}
                        className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl border-2 transition-all ${selectedPaymentMethod === 'Cash' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white hover:border-emerald-200'}`}
                      >
                        <div className={`p-2 rounded-xl ${selectedPaymentMethod === 'Cash' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <Banknote size={16} />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-700">Cash</span>
                      </button>

                      {/* CARD */}
                      <button
                        onClick={() => {
                          setSelectedPaymentMethod('Card');
                          setPaymentCompleted(false);
                          setCardPaid(false);
                          setUpiPaid(false);
                        }}
                        className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl border-2 transition-all ${selectedPaymentMethod === 'Card' ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-blue-200'}`}
                      >
                        <div className={`p-2 rounded-xl ${selectedPaymentMethod === 'Card' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <CreditCard size={16} />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-700">Card</span>
                      </button>

                      {/* UPI */}
                      <button
                        onClick={() => {
                          setSelectedPaymentMethod('UPI');
                          setPaymentCompleted(false);
                          setCardPaid(false);
                          setUpiPaid(false);
                        }}
                        className={`flex flex-col items-center gap-1.5 py-3 rounded-2xl border-2 transition-all ${selectedPaymentMethod === 'UPI' ? 'border-violet-500 bg-violet-50' : 'border-slate-200 bg-white hover:border-violet-200'}`}
                      >
                        <div className={`p-2 rounded-xl ${selectedPaymentMethod === 'UPI' ? 'bg-violet-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <Smartphone size={16} />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-700">UPI</span>
                      </button>
                    </div>
                  </div>

                  {/* ── CASH: ready banner ── */}
                  {selectedPaymentMethod === 'Cash' && (
                    <div className="mx-5 mb-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                      <p className="text-[10px] font-black text-emerald-700">
                        Collect {formatCurrency(totals.grandTotal, settings.currency)} — ready to print
                      </p>
                    </div>
                  )}

                  {/* ── CARD: details form ── */}
                  {selectedPaymentMethod === 'Card' && !cardPaid && (
                    <div className="mx-5 mb-3 space-y-2">
                      <input
                        type="text"
                        placeholder="Card Holder Name"
                        value={cardHolderName}
                        onChange={e => setCardHolderName(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-bold focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          maxLength={4}
                          placeholder="Last 4 Digits"
                          value={cardLastFour}
                          onChange={e => setCardLastFour(e.target.value.replace(/\D/g, ''))}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-black tracking-[0.25em] focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all"
                        />
                        <input
                          type="text"
                          placeholder="Transaction ID"
                          value={transactionId}
                          onChange={e => setTransactionId(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-bold focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition-all"
                        />
                      </div>
                      <button
                        disabled={isProcessingPayment || !cardHolderName.trim() || cardLastFour.length !== 4 || !transactionId.trim()}
                        onClick={() => {
                          setIsProcessingPayment(true);
                          setTimeout(() => {
                            setCardPaid(true);
                            setPaymentCompleted(true);
                            setIsProcessingPayment(false);
                          }, 1500);
                        }}
                        className="w-full py-2.5 bg-blue-600 text-white font-black uppercase tracking-widest text-[9px] rounded-xl hover:bg-blue-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                      >
                        {isProcessingPayment ? (
                          <span className="animate-pulse">Processing…</span>
                        ) : (
                          <><CreditCard size={12} /> Process Card Payment</>
                        )}
                      </button>
                    </div>
                  )}
                  {selectedPaymentMethod === 'Card' && cardPaid && (
                    <div className="mx-5 mb-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-[10px] font-black text-emerald-700">Card Payment Confirmed</p>
                        {transactionId && <p className="text-[9px] text-emerald-600 font-mono">{transactionId}</p>}
                      </div>
                    </div>
                  )}

                  {/* ── UPI: QR + auto-detect ── */}
                  {selectedPaymentMethod === 'UPI' && !upiPaid && (
                    <div className="mx-5 mb-3 bg-violet-50 border border-violet-200 rounded-xl p-3 flex flex-col items-center gap-2">
                      {/* Minimal QR placeholder */}
                      <div className="w-24 h-24 bg-white border-2 border-violet-300 rounded-xl flex items-center justify-center">
                        <div className="grid grid-cols-3 gap-0.5 opacity-70">
                          {[...Array(9)].map((_, i) => (
                            <div key={i} className={`rounded-sm bg-violet-800 ${i === 4 ? 'w-3 h-3' : 'w-2 h-2'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-[10px] font-black text-violet-800">upi@pasee</p>
                      <p className="text-sm font-black text-violet-900">{formatCurrency(totals.grandTotal, settings.currency)}</p>
                      <div className="flex items-center gap-1.5 text-violet-600">
                        <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
                        <span className="text-[9px] font-bold">Awaiting payment…</span>
                      </div>
                      <button
                        onClick={() => {
                          const txn = `UPI${Math.random().toString(36).slice(2,10).toUpperCase()}`;
                          setTransactionId(txn);
                          setTimeout(() => {
                            setUpiPaid(true);
                            setPaymentCompleted(true);
                          }, 3000);
                        }}
                        className="text-[8px] font-bold text-violet-400 underline"
                      >
                        Simulate payment received
                      </button>
                    </div>
                  )}
                  {selectedPaymentMethod === 'UPI' && upiPaid && (
                    <div className="mx-5 mb-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-[10px] font-black text-emerald-700">UPI Payment Successful!</p>
                        {transactionId && <p className="text-[9px] text-emerald-600 font-mono">{transactionId}</p>}
                      </div>
                    </div>
                  )}

                  {/* ── ACTION BUTTONS ── */}
                  <div className="p-4 pt-2 flex gap-3">
                    <button
                      onClick={() => {
                        setIsReceiptModalOpen(false);
                        setSelectedPaymentMethod(null);
                        setPaymentCompleted(false);
                        setCardPaid(false);
                        setUpiPaid(false);
                        setTransactionId('');
                        setCardHolderName('');
                        setCardLastFour('');
                      }}
                      className="flex-[1] py-3 rounded-2xl border-2 border-slate-200 text-slate-400 font-black uppercase tracking-widest text-[9px] hover:bg-white transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={!selectedPaymentMethod || !paymentCompleted}
                      onClick={() => {
                        window.print();
                        handleFinalizeSession();
                        setIsReceiptModalOpen(false);
                      }}
                      className="flex-[2] py-3 rounded-2xl bg-emerald-600 text-white font-black uppercase tracking-widest text-[9px] hover:bg-emerald-700 shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Printer size={14} /> Print Bill
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
        {isDiscountModalOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
            <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-300">
              <div className="p-8 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-black text-slate-900">Apply Discount</h2>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Select a promotion for this table</p>
                </div>
                <button onClick={() => setIsDiscountModalOpen(false)} className="h-12 w-12 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-slate-400 hover:text-rose-500 transition-all">
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 space-y-4">
                {discounts.filter(d => d.active).map(discount => {
                  const subtotal = totals.subtotal;
                  const isMinOrderMet = subtotal >= discount.minOrder;
                  
                  return (
                    <button 
                      key={discount.id}
                      disabled={!isMinOrderMet}
                      onClick={() => {
                        const amount = discount.type === 'percentage' 
                          ? Math.round(subtotal * (discount.value / 100) * 100) / 100
                          : discount.value;

                        setAppliedDiscount({
                          id: discount.id,
                          label: discount.name,
                          type: discount.type === 'percentage' || discount.type === 'flat' ? discount.type : 'custom',
                          value: discount.value,
                          amount: Math.min(amount, subtotal)
                        });
                        setIsDiscountModalOpen(false);
                      }}
                      className={`w-full p-5 rounded-3xl border-2 transition-all text-left flex items-center justify-between group ${
                        appliedDiscount?.id === discount.id 
                          ? 'border-emerald-500 bg-emerald-50' 
                          : isMinOrderMet 
                            ? 'border-slate-50 bg-slate-50 hover:border-emerald-200 hover:bg-white' 
                            : 'border-slate-50 bg-slate-50 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-2xl ${appliedDiscount?.id === discount.id ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 group-hover:text-emerald-500 shadow-sm'}`}>
                          <Percent size={20} />
                        </div>
                        <div>
                          <p className="font-black text-slate-900">{discount.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {discount.type === 'percentage' ? `${discount.value}% OFF` : `â‚¹${discount.value} OFF`}
                            {discount.minOrder > 0 && ` Â· Min â‚¹${discount.minOrder}`}
                          </p>
                        </div>
                      </div>
                      {appliedDiscount?.id === discount.id && (
                        <div className="h-6 w-6 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check size={14} />
                        </div>
                      )}
                    </button>
                  );
                })}

                {appliedDiscount && (
                  <button 
                    onClick={() => {
                      setAppliedDiscount(null);
                      setIsDiscountModalOpen(false);
                    }}
                    className="w-full py-4 rounded-2xl bg-rose-50 text-rose-600 font-black uppercase tracking-widest text-[10px] hover:bg-rose-100 transition-all border border-rose-100"
                  >
                    Remove Applied Discount
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

      {/* SECTION MODAL */}
      {showSectionModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-lg">Add Restaurant Section</h3>
              <button onClick={() => setShowSectionModal(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                <X size={16} />
              </button>
            </div>
            <div className="p-6">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Section Name</label>
              <input 
                type="text"
                autoFocus
                maxLength={30}
                placeholder="e.g. Family Hall"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                value={newSectionName}
                onChange={e => setNewSectionName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleAddSection();
                }}
              />
            </div>
            <div className="px-6 py-4 bg-slate-50 rounded-b-2xl border-t border-slate-100 flex justify-end gap-3">
              <button 
                onClick={() => setShowSectionModal(false)}
                className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddSection}
                disabled={!newSectionName.trim()}
                className="px-6 py-2 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-sm"
              >
                Add Section
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AC CONFIRMATION MODAL */}
      {isAcConfirmationModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-black text-slate-900 text-lg tracking-tight">AC Room Confirmation</h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">Confirm dining environment for billing</p>
              </div>
              <button onClick={() => setIsAcConfirmationModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600 font-medium">
                Is the customer dining in an AC room? This will add â‚¹100 to the bill if yes.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleAcConfirmation(true)}
                  className="py-4 px-4 bg-emerald-50 border-2 border-emerald-200 text-emerald-700 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-emerald-100 hover:border-emerald-300 transition-all flex items-center justify-center gap-2"
                >
                  <Snowflake size={12} />
                  Yes- AC Room
                </button>
                <button
                  onClick={() => handleAcConfirmation(false)}
                  className="py-4 px-4 bg-slate-50 border-2 border-slate-200 text-slate-600 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-slate-100 hover:border-slate-300 transition-all flex items-center justify-center gap-2"
                >
                  <Fan size={12} />
                  No- Non-AC
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
