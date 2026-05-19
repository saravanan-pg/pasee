export interface ItemDiscount {
  enabled: boolean;
  type: 'percentage' | 'fixed';
  value: number;
  label: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  liveInventory: number;
  inventoryStoring: number;
  minStock: number;
  status: 'active' | 'inactive';
  inventoryEnabled: boolean;
  image: string;
  description: string;
  modifiers: string[];

  isAvailable?: boolean;
  expiryDate?: string; // ISO format
  cgst?: number;   // kept for legacy compat — prefer gst field
  sgst?: number;   // kept for legacy compat — prefer gst field
  gst?: number;    // total GST % (CGST = gst/2, SGST = gst/2)
  taxLinking?: 'item' | 'order';
  discount?: ItemDiscount;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  itemCount: number;
}

export interface Modifier {
  id: string;
  name: string;
  group: string;
  price: number;
  active: boolean;
}

export interface Discount {
  id: string;
  name: string;
  type: 'percentage' | 'flat' | 'combo' | 'seasonal' | 'custom';

  value: number;
  minOrder: number;
  active: boolean;
  validFrom: string;
  validTo: string;
  description: string;
}

export interface AppliedDiscount {
  id: string;
  label: string;
  type: 'percentage' | 'flat' | 'custom';
  value: number;
  amount: number;
}

export type ServiceStage = 
  | 'Booking Confirmed' 
  | 'Order Placed' 
  | 'Customer Arrived' 
  | 'Food Served' 
  | 'Dining Completed' 
  | 'Customer Left';

export interface TableInfo {
  id: string;
  number: number;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'maintenance';
  currentOrder?: string;
  section: string;
  environment?: 'AC' | 'Non-AC';
  serviceStage?: ServiceStage | null;
}

export interface Order {
  id: string;
  tokenNumber?: string;   // e.g. "001" — daily-reset 3-digit token
  items: OrderItem[];
  tableId?: string;
  customerId?: string;
  customerName: string;
  employeeId: string;
  employeeName: string;
  status: 'pending' | 'preparing' | 'served' | 'completed' | 'cancelled';
  paymentStatus: 'unpaid' | 'paid' | 'partial';
  paymentMethod: string;
  subtotal: number;
  tax: number;
  itemizedTaxes?: OrderTaxItem[];
  discount: number;
  appliedDiscount?: AppliedDiscount;

  total: number;
  refundAmount?: number;
  refundReason?: string;
  createdAt: string;
  completedAt?: string;
  type: 'dine-in' | 'takeaway';
}

export interface OrderItem {
  itemId: string;
  itemName: string;
  quantity: number;
  price: number;
  modifiers: string[];
  total: number;
  status?: 'new' | 'placed' | 'served';
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  loyaltyPoints: number;
  totalOrders: number;
  totalSpent: number;
  lastVisit: string;
  joinedDate: string;
  address: string;
}

export interface Shift {
  type: 'Morning' | 'Afternoon' | 'Night';
  startTime: string;
  endTime: string;
  status: 'active' | 'scheduled' | 'ended';
}

export interface AttendanceRecord {
  date: string;
  clockIn?: string;
  clockOut?: string;
  workingHours: number;
  breakTime: number;
  status: 'Present' | 'Absent' | 'Late' | 'Half Day' | 'Leave';
}

export interface PerformanceMetrics {
  ordersHandled?: number;
  salesProcessed?: number;
  tablesManaged?: number;
  inventoryActions?: number;
  paymentAccuracy?: number;
  supervisionScore?: number;
  efficiencyScore: number;
}

export interface Employee {
  id: string;
  name: string;
  role: 'Owner' | 'Administrator' | 'Manager' | 'Cashier' | 'Server';
  email: string;
  phone: string;
  status: 'active' | 'inactive';
  joinedDate: string;
  avatar: string;
  gender?: 'Male' | 'Female' | 'Other' | '';
  maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed' | '';
  place?: string;
  permissions: Record<string, boolean>;
  assignedShift: Shift;
  attendance: AttendanceRecord;
  performance: PerformanceMetrics;
  attendanceHistory: AttendanceRecord[];
  // Verification
  proofType?: 'Aadhaar' | 'PAN' | 'Voter ID' | 'Driving License' | 'Other';
  proofNumber?: string;
  proofDocument?: string; // Base64 or URL
  verificationStatus?: 'Verified' | 'Pending' | 'Rejected';
  // Temporary Assignment
  temporaryAssignment?: {
    role: string;
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    reason: string;
  };
}

export interface Booking {
  id: string;
  customerName: string;
  phone: string;
  date: string;
  time: string;
  partySize: number;
  tableId?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  specialRequests: string;
  createdAt: string;
}

export interface PurchaseHistory {
  id: string;
  itemId: string;
  itemName: string;
  quantity: number;
  cost: number;
  date: string;
  addedBy?: string;
}

export interface TaxConfig {
  id: string;
  label: string;
  rate: number;
}

export interface OrderTaxItem {
  label: string;
  rate: number;
  amount: number;
}

export interface PrinterSettings {
  name: string;
  type: 'Thermal' | 'Laser' | 'Inkjet';
  receiptPrinter: string;
  kotPrinter: string;
  size: '58mm' | '80mm';
  autoPrint: boolean;
  preview: boolean;
}

export interface ManagedPrinter {
  id: string;
  name: string;
  model: string;
  interface: 'Bluetooth' | 'Ethernet' | 'WiFi' | 'USB';
  pageSize: '58MM' | '80MM';
  autoPrint?: boolean;
  defaultPrinter?: boolean;
}

export interface Settings {
  hotelName: string;
  currency: string;
  taxRate: number; // Deprecated: use taxes
  serviceTax: number; // Deprecated: use taxes
  taxes: TaxConfig[];

  loyaltyPointsRate: number;
  loyaltyRedemptionRate: number;
  paymentTypes: string[];
  receiptHeader: string;
  receiptFooter: string;
  language: 'English' | 'Tamil' | 'Other';
  printerSettings: PrinterSettings;
  customerBillPrinters?: ManagedPrinter[];
  kotPrinters?: ManagedPrinter[];
  todayOffer?: {
    enabled: boolean;
    label: string;
    type: 'percentage' | 'flat';
    value: number;
  };
  hotelLogo?: string;
  hotelAddress?: string;
  hotelPhone?: string;
  gstNumber?: string;
}

// --- SEED DATA ---

export const seedCategories: Category[] = [
  { id: 'cat-1', name: 'Breakfast', icon: '🌅', color: '#f59e0b', itemCount: 5 },
  { id: 'cat-2', name: 'Lunch', icon: '☀️', color: '#10b981', itemCount: 6 },
  { id: 'cat-3', name: 'Dinner', icon: '🌙', color: '#6366f1', itemCount: 5 },
  { id: 'cat-4', name: 'Drinks', icon: '🥤', color: '#3b82f6', itemCount: 5 },
  { id: 'cat-5', name: 'Snacks', icon: '🍿', color: '#f97316', itemCount: 4 },
  { id: 'cat-6', name: 'Desserts', icon: '🍰', color: '#ec4899', itemCount: 5 },
];

export const seedItems: FoodItem[] = [
  { id: 'item-1', name: 'Classic Pancakes', category: 'Breakfast', price: 8.99, cost: 3.50, liveInventory: 45, inventoryStoring: 45, minStock: 10, status: 'active', inventoryEnabled: true, image: '🥞', description: 'Fluffy buttermilk pancakes with maple syrup', modifiers: ['mod-1', 'mod-3'] },
  { id: 'item-2', name: 'Eggs Benedict', category: 'Breakfast', price: 12.99, cost: 5.00, liveInventory: 30, inventoryStoring: 30, minStock: 8, status: 'active', inventoryEnabled: true, image: '🍳', description: 'Poached eggs with hollandaise sauce on English muffin', modifiers: ['mod-2'] },
  { id: 'item-3', name: 'Avocado Toast', category: 'Breakfast', price: 10.49, cost: 4.00, liveInventory: 25, inventoryStoring: 25, minStock: 8, status: 'active', inventoryEnabled: true, image: '🥑', description: 'Smashed avocado on sourdough with cherry tomatoes', modifiers: [] },
  { id: 'item-4', name: 'French Toast', category: 'Breakfast', price: 9.49, cost: 3.00, liveInventory: 35, inventoryStoring: 35, minStock: 10, status: 'active', inventoryEnabled: true, image: '🍞', description: 'Brioche french toast with berries and cream', modifiers: ['mod-1'] },
  { id: 'item-5', name: 'Granola Bowl', category: 'Breakfast', price: 7.99, cost: 2.50, liveInventory: 40, inventoryStoring: 40, minStock: 10, status: 'active', inventoryEnabled: true, image: '🥣', description: 'Greek yogurt with homemade granola and fresh fruits', modifiers: [] },
  { id: 'item-6', name: 'Grilled Chicken Caesar', category: 'Lunch', price: 14.99, cost: 6.00, liveInventory: 28, inventoryStoring: 28, minStock: 8, status: 'active', inventoryEnabled: true, image: '🥗', description: 'Romaine lettuce with grilled chicken, croutons, parmesan', modifiers: ['mod-2', 'mod-4'] },
  { id: 'item-7', name: 'Margherita Pizza', category: 'Lunch', price: 13.99, cost: 5.00, liveInventory: 20, inventoryStoring: 20, minStock: 5, status: 'active', inventoryEnabled: true, image: '🍕', description: 'Classic margherita with fresh mozzarella and basil', modifiers: ['mod-1', 'mod-5'] },
  { id: 'item-8', name: 'Club Sandwich', category: 'Lunch', price: 11.49, cost: 4.50, liveInventory: 32, inventoryStoring: 32, minStock: 8, status: 'active', inventoryEnabled: true, image: '🥪', description: 'Triple-decker with turkey, bacon, lettuce, tomato', modifiers: ['mod-4'] },
  { id: 'item-9', name: 'Beef Burger', category: 'Lunch', price: 15.99, cost: 7.00, liveInventory: 18, inventoryStoring: 18, minStock: 5, status: 'active', inventoryEnabled: true, image: '🍔', description: 'Angus beef patty with cheddar, lettuce, secret sauce', modifiers: ['mod-1', 'mod-2', 'mod-5'] },
  { id: 'item-10', name: 'Pasta Carbonara', category: 'Lunch', price: 13.49, cost: 5.50, liveInventory: 22, inventoryStoring: 22, minStock: 6, status: 'active', inventoryEnabled: true, image: '🍝', description: 'Spaghetti with creamy egg sauce, pancetta, parmesan', modifiers: ['mod-2'] },
  { id: 'item-11', name: 'Fish & Chips', category: 'Lunch', price: 16.49, cost: 7.50, liveInventory: 15, inventoryStoring: 15, minStock: 5, status: 'active', inventoryEnabled: true, image: '🐟', description: 'Beer-battered cod with crispy fries and tartar sauce', modifiers: [] },
  { id: 'item-12', name: 'Grilled Salmon', category: 'Dinner', price: 24.99, cost: 12.00, liveInventory: 12, inventoryStoring: 12, minStock: 4, status: 'active', inventoryEnabled: true, image: '🐠', description: 'Atlantic salmon with roasted vegetables and lemon butter', modifiers: ['mod-2'] },
  { id: 'item-13', name: 'Ribeye Steak', category: 'Dinner', price: 32.99, cost: 16.00, liveInventory: 8, inventoryStoring: 8, minStock: 3, status: 'active', inventoryEnabled: true, image: '🥩', description: '12oz ribeye with garlic mash and seasonal vegetables', modifiers: ['mod-2', 'mod-4'] },
  { id: 'item-14', name: 'Lamb Chops', category: 'Dinner', price: 28.99, cost: 14.00, liveInventory: 10, inventoryStoring: 10, minStock: 3, status: 'active', inventoryEnabled: true, image: '🍖', description: 'Herb-crusted lamb chops with mint sauce and roasted potatoes', modifiers: ['mod-2'] },
  { id: 'item-15', name: 'Chicken Tikka Masala', category: 'Dinner', price: 18.99, cost: 7.00, liveInventory: 25, inventoryStoring: 25, minStock: 6, status: 'active', inventoryEnabled: true, image: '🍛', description: 'Tender chicken in rich tomato-cream curry with basmati rice', modifiers: ['mod-2', 'mod-3'] },
  { id: 'item-16', name: 'Mushroom Risotto', category: 'Dinner', price: 17.49, cost: 6.50, liveInventory: 20, inventoryStoring: 20, minStock: 5, status: 'active', inventoryEnabled: true, image: '🍚', description: 'Creamy arborio rice with wild mushrooms and truffle oil', modifiers: [] },
  { id: 'item-17', name: 'Fresh Orange Juice', category: 'Drinks', price: 4.99, cost: 1.50, liveInventory: 50, inventoryStoring: 50, minStock: 15, status: 'active', inventoryEnabled: true, image: '🍊', description: 'Freshly squeezed orange juice', modifiers: [] },
  { id: 'item-18', name: 'Espresso', category: 'Drinks', price: 3.49, cost: 0.80, liveInventory: 100, inventoryStoring: 100, minStock: 20, status: 'active', inventoryEnabled: true, image: '☕', description: 'Double shot espresso', modifiers: ['mod-6'] },
  { id: 'item-19', name: 'Mango Smoothie', category: 'Drinks', price: 6.49, cost: 2.00, liveInventory: 35, inventoryStoring: 35, minStock: 10, status: 'active', inventoryEnabled: true, image: '🥭', description: 'Fresh mango blended with yogurt and honey', modifiers: [] },
  { id: 'item-20', name: 'Iced Tea', category: 'Drinks', price: 3.99, cost: 0.70, liveInventory: 60, inventoryStoring: 60, minStock: 15, status: 'active', inventoryEnabled: true, image: '🧊', description: 'Fresh brewed iced tea with lemon', modifiers: [] },
  { id: 'item-21', name: 'Craft Lemonade', category: 'Drinks', price: 4.49, cost: 1.00, liveInventory: 45, inventoryStoring: 45, minStock: 12, status: 'active', inventoryEnabled: true, image: '🍋', description: 'House-made lemonade with mint and ginger', modifiers: [] },
  { id: 'item-22', name: 'Nachos Supreme', category: 'Snacks', price: 9.99, cost: 3.50, liveInventory: 30, inventoryStoring: 30, minStock: 8, status: 'active', inventoryEnabled: true, image: '🌮', description: 'Loaded nachos with cheese, jalapeños, salsa, guacamole', modifiers: ['mod-2', 'mod-1'] },
  { id: 'item-23', name: 'Chicken Wings', category: 'Snacks', price: 11.99, cost: 5.00, liveInventory: 25, inventoryStoring: 25, minStock: 6, status: 'active', inventoryEnabled: true, image: '🍗', description: 'Crispy buffalo wings with ranch dressing', modifiers: ['mod-2'] },
  { id: 'item-24', name: 'Garlic Bread', category: 'Snacks', price: 5.99, cost: 1.50, liveInventory: 40, inventoryStoring: 40, minStock: 10, status: 'active', inventoryEnabled: true, image: '🧄', description: 'Toasted garlic bread with herb butter and cheese', modifiers: ['mod-1'] },
  { id: 'item-25', name: 'Onion Rings', category: 'Snacks', price: 6.49, cost: 2.00, liveInventory: 35, inventoryStoring: 35, minStock: 8, status: 'active', inventoryEnabled: true, image: '🧅', description: 'Crispy beer-battered onion rings with dipping sauce', modifiers: [] },
  { id: 'item-26', name: 'Chocolate Lava Cake', category: 'Desserts', price: 9.99, cost: 3.50, liveInventory: 20, inventoryStoring: 20, minStock: 5, status: 'active', inventoryEnabled: true, image: '🍫', description: 'Warm chocolate cake with molten center and vanilla ice cream', modifiers: [] },
  { id: 'item-27', name: 'Tiramisu', category: 'Desserts', price: 8.99, cost: 3.00, liveInventory: 18, inventoryStoring: 18, minStock: 5, status: 'active', inventoryEnabled: true, image: '🍰', description: 'Classic Italian tiramisu with espresso-soaked ladyfingers', modifiers: [] },
  { id: 'item-28', name: 'Crème Brûlée', category: 'Desserts', price: 8.49, cost: 2.80, liveInventory: 15, inventoryStoring: 15, minStock: 4, status: 'active', inventoryEnabled: true, image: '🍮', description: 'Vanilla custard with caramelized sugar crust', modifiers: [] },
  { id: 'item-29', name: 'Ice Cream Sundae', category: 'Desserts', price: 7.99, cost: 2.50, liveInventory: 30, inventoryStoring: 30, minStock: 8, status: 'active', inventoryEnabled: true, image: '🍨', description: 'Three scoops with chocolate sauce, whipped cream, cherry', modifiers: ['mod-1'] },
  { id: 'item-30', name: 'Cheesecake', category: 'Desserts', price: 9.49, cost: 3.20, liveInventory: 22, inventoryStoring: 22, minStock: 5, status: 'active', inventoryEnabled: true, image: '🧁', description: 'New York style cheesecake with berry compote', modifiers: [] },
  { id: 'item-31', name: 'Special Lunch Thali', category: 'Lunch', price: 12.99, cost: 5.50, liveInventory: 30, inventoryStoring: 30, minStock: 10, status: 'active', inventoryEnabled: true, image: '🍱', description: 'Traditional lunch platter with rice, dal, curry, and dessert', modifiers: ['mod-2'] },

];

export const seedModifiers: Modifier[] = [
  { id: 'mod-1', name: 'Extra Cheese', group: 'Add-ons', price: 1.50, active: true },
  { id: 'mod-2', name: 'Extra Spicy', group: 'Spice Level', price: 0.00, active: true },
  { id: 'mod-3', name: 'Combo Meal', group: 'Combos', price: 3.00, active: true },
  { id: 'mod-4', name: 'Large Portion', group: 'Size', price: 2.50, active: true },
  { id: 'mod-5', name: 'Gluten Free', group: 'Dietary', price: 1.00, active: true },
  { id: 'mod-6', name: 'Oat Milk', group: 'Milk Options', price: 0.75, active: true },
  { id: 'mod-7', name: 'No Onion', group: 'Customization', price: 0.00, active: true },
  { id: 'mod-8', name: 'Extra Sauce', group: 'Add-ons', price: 0.50, active: true },
];

export const seedDiscounts: Discount[] = [
  { id: 'disc-1', name: 'Happy Hour 20%', type: 'percentage', value: 20, minOrder: 15, active: true, validFrom: '2026-01-01', validTo: '2026-12-31', description: '20% off during happy hour (4-6 PM)' },
  { id: 'disc-2', name: 'Flat ₹100 Off', type: 'flat', value: 100, minOrder: 500, active: true, validFrom: '2026-01-01', validTo: '2026-06-30', description: '₹100 off on orders above ₹500' },
  { id: 'disc-3', name: 'Family Combo', type: 'combo', value: 15, minOrder: 40, active: true, validFrom: '2026-01-01', validTo: '2026-12-31', description: '15% off on family combo (4+ items)' },
  { id: 'disc-4', name: 'Summer Special', type: 'seasonal', value: 10, minOrder: 20, active: false, validFrom: '2026-04-01', validTo: '2026-06-30', description: '10% off on all cold beverages this summer' },
];

export const seedTables: TableInfo[] = Array.from({ length: 15 }, (_, i) => ({
  id: `table-${i + 1}`,
  number: i + 1,
  capacity: i < 4 ? 2 : i < 8 ? 4 : i < 12 ? 6 : 8,
  status: (i === 1 || i === 4 || i === 7) ? 'occupied' as const : (i === 2 || i === 9) ? 'reserved' as const : i === 14 ? 'maintenance' as const : 'available' as const,
  section: i < 5 ? 'Indoor' : i < 10 ? 'Outdoor' : 'Private',
  serviceStage: null
}));

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();

export const seedOrders: Order[] = [
  { id: 'ord-1', items: [{ itemId: 'item-1', itemName: 'Classic Pancakes', quantity: 2, price: 720, modifiers: [], total: 1440 }, { itemId: 'item-18', itemName: 'Espresso', quantity: 2, price: 280, modifiers: [], total: 560 }], tableId: 'table-2', customerId: 'cust-1', customerName: 'John Smith', employeeId: 'emp-4', employeeName: 'Lisa Chen', status: 'completed', paymentStatus: 'paid', paymentMethod: 'Card', subtotal: 2000, tax: 200, discount: 0, total: 2200, createdAt: hoursAgo(2), completedAt: hoursAgo(1), type: 'dine-in' },
  { id: 'ord-2', items: [{ itemId: 'item-9', itemName: 'Beef Burger', quantity: 1, price: 1280, modifiers: ['Extra Cheese'], total: 1400 }, { itemId: 'item-22', itemName: 'Nachos Supreme', quantity: 1, price: 800, modifiers: [], total: 800 }, { itemId: 'item-20', itemName: 'Iced Tea', quantity: 2, price: 320, modifiers: [], total: 640 }], tableId: 'table-5', customerId: 'cust-3', customerName: 'Maria Garcia', employeeId: 'emp-5', employeeName: 'James Wilson', status: 'completed', paymentStatus: 'paid', paymentMethod: 'Cash', subtotal: 2840, tax: 284, discount: 0, total: 3124, createdAt: hoursAgo(4), completedAt: hoursAgo(3), type: 'dine-in' },
  { id: 'ord-3', items: [{ itemId: 'item-12', itemName: 'Grilled Salmon', quantity: 2, price: 2000, modifiers: [], total: 4000 }, { itemId: 'item-16', itemName: 'Mushroom Risotto', quantity: 1, price: 1400, modifiers: [], total: 1400 }, { itemId: 'item-27', itemName: 'Tiramisu', quantity: 2, price: 720, modifiers: [], total: 1440 }], tableId: 'table-8', customerId: 'cust-2', customerName: 'Sarah Johnson', employeeId: 'emp-4', employeeName: 'Lisa Chen', status: 'completed', paymentStatus: 'paid', paymentMethod: 'Card', subtotal: 6840, tax: 684, discount: 684, total: 6840, createdAt: daysAgo(1), completedAt: daysAgo(1), type: 'dine-in' },
  { id: 'ord-4', items: [{ itemId: 'item-15', itemName: 'Chicken Tikka Masala', quantity: 3, price: 1520, modifiers: ['Extra Spicy'], total: 4560 }, { itemId: 'item-24', itemName: 'Garlic Bread', quantity: 2, price: 480, modifiers: [], total: 960 }], customerId: 'cust-5', customerName: 'Amit Patel', employeeId: 'emp-3', employeeName: 'Robert Brown', status: 'completed', paymentStatus: 'paid', paymentMethod: 'UPI', subtotal: 5520, tax: 552, discount: 0, total: 6072, createdAt: daysAgo(1), completedAt: daysAgo(1), type: 'takeaway' },
  { id: 'ord-5', items: [{ itemId: 'item-6', itemName: 'Grilled Chicken Caesar', quantity: 1, price: 1200, modifiers: [], total: 1200 }, { itemId: 'item-17', itemName: 'Fresh Orange Juice', quantity: 1, price: 400, modifiers: [], total: 400 }], tableId: 'table-3', customerName: 'Walk-in Guest', employeeId: 'emp-5', employeeName: 'James Wilson', status: 'preparing', paymentStatus: 'unpaid', paymentMethod: '', subtotal: 1600, tax: 160, discount: 0, total: 1760, createdAt: hoursAgo(0.5), type: 'dine-in' },
  { id: 'ord-6', items: [{ itemId: 'item-13', itemName: 'Ribeye Steak', quantity: 1, price: 2640, modifiers: [], total: 2640 }, { itemId: 'item-26', itemName: 'Chocolate Lava Cake', quantity: 1, price: 800, modifiers: [], total: 800 }, { itemId: 'item-19', itemName: 'Mango Smoothie', quantity: 1, price: 520, modifiers: [], total: 520 }], tableId: 'table-6', customerId: 'cust-4', customerName: 'Emily Davis', employeeId: 'emp-4', employeeName: 'Lisa Chen', status: 'served', paymentStatus: 'unpaid', paymentMethod: '', subtotal: 3960, tax: 396, discount: 0, total: 4356, createdAt: hoursAgo(1), type: 'dine-in' },

  ...Array.from({ length: 20 }, (_, i) => {
    const dayOffset = Math.floor(i / 3) + 2;
    const randomItems = seedItems.slice(Math.floor(Math.random() * 20), Math.floor(Math.random() * 20) + 3);
    const items = randomItems.length > 0 ? randomItems : [seedItems[0], seedItems[5]];
    const orderItems: OrderItem[] = items.map(item => ({
      itemId: item.id,
      itemName: item.name,
      quantity: Math.floor(Math.random() * 3) + 1,
      price: item.price,
      modifiers: [],
      total: item.price * (Math.floor(Math.random() * 3) + 1),
    }));
    const subtotal = orderItems.reduce((s, oi) => s + oi.total, 0);
    const tax = Math.round(subtotal * 0.1 * 100) / 100;
    return {
      id: `ord-hist-${i + 1}`,
      items: orderItems,
      tableId: `table-${(i % 15) + 1}`,
      customerName: ['John Smith', 'Sarah Johnson', 'Maria Garcia', 'Emily Davis', 'Amit Patel', 'Walk-in Guest'][i % 6],
      customerId: i % 6 < 5 ? `cust-${(i % 5) + 1}` : undefined,
      employeeId: `emp-${(i % 3) + 3}`,
      employeeName: ['Robert Brown', 'Lisa Chen', 'James Wilson'][i % 3],
      status: 'completed' as const,
      paymentStatus: 'paid' as const,
      paymentMethod: ['Cash', 'Card', 'UPI', 'Cash', 'Card'][i % 5],
      subtotal,
      tax,
      discount: 0,
      total: Math.round((subtotal + tax) * 100) / 100,
      createdAt: daysAgo(dayOffset),
      completedAt: daysAgo(dayOffset),
      type: (i % 3 === 0 ? 'takeaway' : 'dine-in') as 'dine-in' | 'takeaway',
    };
  }),
];

export const seedCustomers: Customer[] = [
  { id: 'cust-1', name: 'John Smith', phone: '+1-555-0101', email: 'john.smith@email.com', loyaltyPoints: 450, totalOrders: 23, totalSpent: 55000, lastVisit: daysAgo(0), joinedDate: '2025-06-15', address: '123 Main St, Downtown' },
  { id: 'cust-2', name: 'Sarah Johnson', phone: '+1-555-0102', email: 'sarah.j@email.com', loyaltyPoints: 820, totalOrders: 45, totalSpent: 107424, lastVisit: daysAgo(1), joinedDate: '2025-03-20', address: '456 Oak Ave, Midtown' },
  { id: 'cust-3', name: 'Maria Garcia', phone: '+1-555-0103', email: 'maria.g@email.com', loyaltyPoints: 310, totalOrders: 18, totalSpent: 41712, lastVisit: daysAgo(0), joinedDate: '2025-08-10', address: '789 Pine Rd, Eastside' },
  { id: 'cust-4', name: 'Emily Davis', phone: '+1-555-0104', email: 'emily.d@email.com', loyaltyPoints: 670, totalOrders: 34, totalSpent: 87136, lastVisit: daysAgo(0), joinedDate: '2025-04-05', address: '321 Elm St, Westend' },
  { id: 'cust-5', name: 'Amit Patel', phone: '+1-555-0105', email: 'amit.p@email.com', loyaltyPoints: 540, totalOrders: 28, totalSpent: 69224, lastVisit: daysAgo(1), joinedDate: '2025-05-22', address: '654 Maple Dr, Northside' },
  { id: 'cust-6', name: 'Lisa Wang', phone: '+1-555-0106', email: 'lisa.w@email.com', loyaltyPoints: 200, totalOrders: 12, totalSpent: 31168, lastVisit: daysAgo(3), joinedDate: '2025-09-01', address: '987 Cedar Ln, Suburb' },
  { id: 'cust-7', name: 'Michael Brown', phone: '+1-555-0107', email: 'michael.b@email.com', loyaltyPoints: 150, totalOrders: 8, totalSpent: 18784, lastVisit: daysAgo(5), joinedDate: '2025-10-14', address: '147 Birch Way, Downtown' },
  { id: 'cust-8', name: 'Jennifer Lee', phone: '+1-555-0108', email: 'jennifer.l@email.com', loyaltyPoints: 390, totalOrders: 21, totalSpent: 60512, lastVisit: daysAgo(2), joinedDate: '2025-07-08', address: '258 Walnut St, Midtown' },
  { id: 'cust-9', name: 'David Kim', phone: '+1-555-0109', email: 'david.k@email.com', loyaltyPoints: 90, totalOrders: 5, totalSpent: 11640, lastVisit: daysAgo(7), joinedDate: '2025-11-20', address: '369 Spruce Ave, Eastside' },
  { id: 'cust-10', name: 'Rachel Green', phone: '+1-555-0110', email: 'rachel.g@email.com', loyaltyPoints: 720, totalOrders: 38, totalSpent: 92552, lastVisit: daysAgo(1), joinedDate: '2025-02-14', address: '741 Ash Pl, Central' },

];

export const seedEmployees: Employee[] = [
  { 
    id: 'emp-1', 
    name: 'Alex Thompson', 
    role: 'Administrator', 
    email: 'alex@hotel.com', 
    phone: '+1-555-0201', 
    status: 'active', 
    joinedDate: '2024-01-15', 
    avatar: '👨‍💼', 
    gender: 'Male', 
    maritalStatus: 'Married',  
    place: 'Manhattan, New York',
    permissions: { dashboard: true, sales: true, dining: true, items: true, inventory: true, customers: true, employees: true, settings: true },
    assignedShift: { type: 'Morning', startTime: '08:00', endTime: '16:00', status: 'active' },
    attendance: { date: new Date().toISOString().split('T')[0], status: 'Present', clockIn: '07:55', workingHours: 8, breakTime: 1 },
    performance: { supervisionScore: 95, efficiencyScore: 98 },
    attendanceHistory: [
      { date: daysAgo(1).split('T')[0], status: 'Present', clockIn: '07:58', clockOut: '16:05', workingHours: 8, breakTime: 1 },
      { date: daysAgo(2).split('T')[0], status: 'Present', clockIn: '08:02', clockOut: '16:10', workingHours: 8, breakTime: 1 },
    ]
  },
  { 
    id: 'emp-2', 
    name: 'Priya Sharma', 
    role: 'Manager', 
    email: 'priya@hotel.com', 
    phone: '+1-555-0202', 
    status: 'active', 
    joinedDate: '2024-03-20', 
    avatar: '👩‍💼', 
    gender: 'Female', 
    maritalStatus: 'Married',  
    place: 'Brookyln, New York',
    permissions: { dashboard: true, sales: true, dining: true, items: true, inventory: true, customers: true, employees: false, settings: false },
    assignedShift: { type: 'Morning', startTime: '09:00', endTime: '17:00', status: 'active' },
    attendance: { date: new Date().toISOString().split('T')[0], status: 'Present', clockIn: '08:50', workingHours: 8, breakTime: 1 },
    performance: { inventoryActions: 145, supervisionScore: 92, efficiencyScore: 94 },
    attendanceHistory: [
      { date: daysAgo(1).split('T')[0], status: 'Present', clockIn: '08:55', clockOut: '17:05', workingHours: 8, breakTime: 1 },
      { date: daysAgo(2).split('T')[0], status: 'Leave', workingHours: 0, breakTime: 0 },
    ]
  },
  { 
    id: 'emp-3', 
    name: 'Robert Brown', 
    role: 'Cashier', 
    email: 'robert@hotel.com', 
    phone: '+1-555-0203', 
    status: 'active', 
    joinedDate: '2024-06-10', 
    avatar: '👨‍💻', 
    gender: 'Male', 
    maritalStatus: 'Single',  
    permissions: { dashboard: true, sales: true, dining: false, items: false, inventory: false, customers: true, employees: false, settings: false },
    assignedShift: { type: 'Afternoon', startTime: '15:00', endTime: '23:00', status: 'scheduled' },
    attendance: { date: new Date().toISOString().split('T')[0], status: 'Late', clockIn: '15:15', workingHours: 7.75, breakTime: 1 },
    performance: { salesProcessed: 1250, paymentAccuracy: 99.8, efficiencyScore: 88 },
    attendanceHistory: [
      { date: daysAgo(1).split('T')[0], status: 'Present', clockIn: '14:58', clockOut: '23:05', workingHours: 8, breakTime: 1 },
      { date: daysAgo(2).split('T')[0], status: 'Present', clockIn: '15:00', clockOut: '23:10', workingHours: 8, breakTime: 1 },
    ]
  },
  { 
    id: 'emp-4', 
    name: 'Lisa Chen', 
    role: 'Server', 
    email: 'lisa@hotel.com', 
    phone: '+1-555-0204', 
    status: 'active', 
    joinedDate: '2024-08-05', 
    avatar: '👩‍🍳', 
    gender: 'Female', 
    maritalStatus: 'Single',  
    permissions: { dashboard: true, sales: false, dining: true, items: false, inventory: false, customers: false, employees: false, settings: false },
    assignedShift: { type: 'Afternoon', startTime: '16:00', endTime: '00:00', status: 'scheduled' },
    attendance: { date: new Date().toISOString().split('T')[0], status: 'Present', clockIn: '15:55', workingHours: 8, breakTime: 0.5 },
    performance: { ordersHandled: 42, tablesManaged: 18, efficiencyScore: 91 },
    attendanceHistory: [
      { date: daysAgo(1).split('T')[0], status: 'Present', clockIn: '15:58', clockOut: '00:05', workingHours: 8, breakTime: 0.5 },
      { date: daysAgo(2).split('T')[0], status: 'Late', clockIn: '16:15', clockOut: '00:10', workingHours: 7.75, breakTime: 0.5 },
    ]
  },
  { 
    id: 'emp-5', 
    name: 'James Wilson', 
    role: 'Server', 
    email: 'james@hotel.com', 
    phone: '+1-555-0205', 
    status: 'active', 
    joinedDate: '2024-09-15', 
    avatar: '🧑‍🍳', 
    gender: 'Male', 
    maritalStatus: 'Single',  
    permissions: { dashboard: true, sales: false, dining: true, items: false, inventory: false, customers: false, employees: false, settings: false },
    assignedShift: { type: 'Night', startTime: '23:00', endTime: '07:00', status: 'scheduled' },
    attendance: { date: new Date().toISOString().split('T')[0], status: 'Present', clockIn: '22:55', workingHours: 8, breakTime: 1 },
    performance: { ordersHandled: 35, tablesManaged: 15, efficiencyScore: 89 },
    attendanceHistory: [
      { date: daysAgo(1).split('T')[0], status: 'Absent', workingHours: 0, breakTime: 0 },
      { date: daysAgo(2).split('T')[0], status: 'Present', clockIn: '22:58', clockOut: '07:05', workingHours: 8, breakTime: 1 },
    ]
  },
  { 
    id: 'emp-6', 
    name: 'Nina Rodriguez', 
    role: 'Cashier', 
    email: 'nina@hotel.com', 
    phone: '+1-555-0206', 
    status: 'inactive', 
    joinedDate: '2024-07-22', 
    avatar: '👩‍💻', 
    gender: '', 
    maritalStatus: '',  
    permissions: { dashboard: true, sales: true, dining: false, items: false, inventory: false, customers: true, employees: false, settings: false },
    assignedShift: { type: 'Night', startTime: '00:00', endTime: '08:00', status: 'ended' },
    attendance: { date: new Date().toISOString().split('T')[0], status: 'Absent', workingHours: 0, breakTime: 0 },
    performance: { salesProcessed: 0, paymentAccuracy: 0, efficiencyScore: 0 },
    attendanceHistory: [
      { date: daysAgo(1).split('T')[0], status: 'Absent', workingHours: 0, breakTime: 0 },
      { date: daysAgo(2).split('T')[0], status: 'Absent', workingHours: 0, breakTime: 0 },
    ]
  },
];

export const seedBookings: Booking[] = [
  { id: 'book-1', customerName: 'Sarah Johnson', phone: '+1-555-0102', date: new Date().toISOString().split('T')[0], time: '19:00', partySize: 4, tableId: 'table-10', status: 'confirmed', specialRequests: 'Anniversary dinner, need a quiet table', createdAt: hoursAgo(6) },
  { id: 'book-2', customerName: 'David Kim', phone: '+1-555-0109', date: new Date().toISOString().split('T')[0], time: '20:00', partySize: 2, status: 'pending', specialRequests: '', createdAt: hoursAgo(3) },
  { id: 'book-3', customerName: 'Rachel Green', phone: '+1-555-0110', date: new Date().toISOString().split('T')[0], time: '19:30', partySize: 6, tableId: 'table-11', status: 'confirmed', specialRequests: 'Peanut allergy in group', createdAt: hoursAgo(8) },
  { id: 'book-4', customerName: 'Michael Brown', phone: '+1-555-0107', date: new Date(now.getTime() + 86400000).toISOString().split('T')[0], time: '18:30', partySize: 3, status: 'pending', specialRequests: 'Birthday celebration', createdAt: hoursAgo(1) },
];

export const seedPurchaseHistory: PurchaseHistory[] = [
  { id: 'pur-1', itemId: 'item-1', itemName: 'Classic Pancakes', quantity: 50, cost: 14000, date: daysAgo(3) },
  { id: 'pur-2', itemId: 'item-9', itemName: 'Beef Burger', quantity: 30, cost: 16800, date: daysAgo(5) },
  { id: 'pur-3', itemId: 'item-12', itemName: 'Grilled Salmon', quantity: 20, cost: 19200, date: daysAgo(2) },
  { id: 'pur-4', itemId: 'item-17', itemName: 'Fresh Orange Juice', quantity: 100, cost: 12000, date: daysAgo(1) },
  { id: 'pur-5', itemId: 'item-26', itemName: 'Chocolate Lava Cake', quantity: 25, cost: 7000, date: daysAgo(4) },

];

export const seedSettings: Settings = {
  hotelName: 'Pasee',
  currency: '₹',
  taxRate: 10,
  serviceTax: 5,
  taxes: [
    { id: 'tax-1', label: 'CGST', rate: 2.5 },
    { id: 'tax-2', label: 'SGST', rate: 2.5 },
  ],
  loyaltyPointsRate: 1,
  loyaltyRedemptionRate: 0.8,

  paymentTypes: ['Cash', 'Card', 'UPI'],
  receiptHeader: 'Pasee\n123 Hotel Street, Downtown\nPhone: (555) 000-0001',
  receiptFooter: 'Thank you for dining with us!\nVisit us at www.pasee.com',
  language: 'English',
  printerSettings: {
    name: 'Thermal Receipt Printer',
    type: 'Thermal',
    receiptPrinter: 'EPSON TM-T88VI',
    kotPrinter: 'EPSON TM-T20III',
    size: '80mm',
    autoPrint: true,
    preview: true,
  },
  todayOffer: {
    enabled: false,
    label: 'Daily Special',
    type: 'percentage',
    value: 0
  },
  hotelLogo: '',
  hotelAddress: '123 Hotel Street, Downtown, City - 600001',
  hotelPhone: '+91 98765 43210',
  gstNumber: '33AAAAA0000A1Z5'
};
