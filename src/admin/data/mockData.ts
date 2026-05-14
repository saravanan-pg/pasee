export const restaurants = [
  {
    id: "rest_001",
    name: "Burger King - Downtown",
    ownerName: "John Doe",
    phone: "+1 234 567 8901",
    email: "bk.downtown@example.com",
    area: "Downtown",
    district: "Central",
    status: "Open",
    pendingOrders: 5,
    avgPrepTime: "15 min",
    rating: 4.5,
    subscriptionPlan: "Premium",
    logo: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=100&h=100&fit=crop",
    type: "Fast Food",
    openTime: "08:00 AM",
    closeTime: "11:00 PM"
  },
  {
    id: "rest_002",
    name: "Sushi Zen",
    ownerName: "Akira Sato",
    phone: "+1 234 567 8902",
    email: "sushi.zen@example.com",
    area: "Little Tokyo",
    district: "East",
    status: "Busy",
    pendingOrders: 12,
    avgPrepTime: "25 min",
    rating: 4.8,
    subscriptionPlan: "Enterprise",
    logo: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=100&h=100&fit=crop",
    type: "Japanese",
    openTime: "11:00 AM",
    closeTime: "10:00 PM"
  },
  {
    id: "rest_003",
    name: "Pasta House",
    ownerName: "Mario Rossi",
    phone: "+1 234 567 8903",
    email: "pasta.house@example.com",
    area: "Italian Quarter",
    district: "North",
    status: "Closed",
    pendingOrders: 0,
    avgPrepTime: "20 min",
    rating: 4.2,
    subscriptionPlan: "Basic",
    logo: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=100&h=100&fit=crop",
    type: "Italian",
    openTime: "12:00 PM",
    closeTime: "11:00 PM"
  },
  {
    id: "rest_004",
    name: "The Green Salad",
    ownerName: "Sarah Green",
    phone: "+1 234 567 8904",
    email: "green.salad@example.com",
    area: "Eco Park",
    district: "West",
    status: "Suspended",
    pendingOrders: 0,
    avgPrepTime: "12 min",
    rating: 3.9,
    subscriptionPlan: "Basic",
    logo: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=100&h=100&fit=crop",
    type: "Healthy",
    openTime: "09:00 AM",
    closeTime: "08:00 PM"
  }
];

export const riders = [
  {
    id: "rider_001",
    name: "Mike Wheeler",
    phone: "+1 987 654 3210",
    email: "mike.w@rider.com",
    area: "Downtown",
    vehicleType: "Bike",
    vehicleNumber: "BK-1234",
    status: "Online",
    currentOrder: "ORD-12345",
    ordersToday: 15,
    avgDeliveryTime: "18 min",
    rating: 4.9,
    photo: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&h=100&fit=crop",
    licenseNumber: "LIC123456",
    aadharNumber: "1234 5678 9012"
  },
  {
    id: "rider_002",
    name: "Dustin Henderson",
    phone: "+1 987 654 3211",
    email: "dustin.h@rider.com",
    area: "East Side",
    vehicleType: "Scooter",
    vehicleNumber: "SC-5678",
    status: "On Delivery",
    currentOrder: "ORD-12346",
    ordersToday: 8,
    avgDeliveryTime: "22 min",
    rating: 4.7,
    photo: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
    licenseNumber: "LIC567890",
    aadharNumber: "5678 9012 3456"
  },
  {
    id: "rider_003",
    name: "Lucas Sinclair",
    phone: "+1 987 654 3212",
    email: "lucas.s@rider.com",
    area: "North Hills",
    vehicleType: "Cycle",
    vehicleNumber: "CY-9012",
    status: "Offline",
    currentOrder: "-",
    ordersToday: 12,
    avgDeliveryTime: "25 min",
    rating: 4.6,
    photo: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop",
    licenseNumber: "LIC901234",
    aadharNumber: "9012 3456 7890"
  }
];

export const getRiders = () => {
  const stored = localStorage.getItem('admin_riders');
  if (stored) {
    return JSON.parse(stored);
  }
  return riders;
};

export const addRiderToStore = (rider: any) => {
  const current = getRiders();
  localStorage.setItem('admin_riders', JSON.stringify([rider, ...current]));
};

export const orders = [
  {
    id: "ORD-12345",
    restaurantName: "Burger King - Downtown",
    customerName: "Nancy Wheeler",
    deliveryPartner: "Mike Wheeler",
    amount: 25.50,
    paymentType: "Online",
    orderStatus: "Picked Up",
    deliveryStatus: "On The Way",
    dateTime: "2026-04-25 17:45:00",
    restaurantId: "rest_001",
    riderId: "rider_001"
  },
  {
    id: "ORD-12346",
    restaurantName: "Sushi Zen",
    customerName: "Steve Harrington",
    deliveryPartner: "Dustin Henderson",
    amount: 45.00,
    paymentType: "Cash",
    orderStatus: "Preparing",
    deliveryStatus: "Pending",
    dateTime: "2026-04-25 18:00:00",
    restaurantId: "rest_002",
    riderId: "rider_002"
  },
  {
    id: "ORD-12347",
    restaurantName: "Pasta House",
    customerName: "Jonathan Byers",
    deliveryPartner: "Unassigned",
    amount: 32.20,
    paymentType: "Online",
    orderStatus: "New",
    deliveryStatus: "Pending",
    dateTime: "2026-04-25 18:10:00",
    restaurantId: "rest_003",
    riderId: null
  }
];

export const customers = [
  {
    id: "cust_001",
    name: "Nancy Wheeler",
    phone: "+1 555 0101",
    email: "nancy.w@example.com",
    totalOrders: 12,
    lastOrder: "2026-04-25",
    favoriteRestaurant: "Burger King",
    status: "Active"
  },
  {
    id: "cust_002",
    name: "Steve Harrington",
    phone: "+1 555 0102",
    email: "steve.h@example.com",
    totalOrders: 25,
    lastOrder: "2026-04-25",
    favoriteRestaurant: "Sushi Zen",
    status: "Active"
  },
  {
    id: "cust_003",
    name: "Jonathan Byers",
    phone: "+1 555 0103",
    email: "jon.b@example.com",
    totalOrders: 8,
    lastOrder: "2026-04-24",
    favoriteRestaurant: "Pasta House",
    status: "Inactive"
  }
];

export const platformStats = {
  totalRestaurants: 156,
  activeRestaurants: 124,
  busyRestaurants: 22,
  closedRestaurants: 10,
  totalRiders: 450,
  onlineRiders: 320,
  onDeliveryRiders: 180,
  offlineRiders: 130,
  totalOrders: 15420,
  totalEarnings: 245600,
  avgRating: 4.6
};

export const ordersTrend = [
  { name: 'Mon', orders: 400 },
  { name: 'Tue', orders: 300 },
  { name: 'Wed', orders: 200 },
  { name: 'Thu', orders: 278 },
  { name: 'Fri', orders: 189 },
  { name: 'Sat', orders: 239 },
  { name: 'Sun', orders: 349 },
];

export const restaurantPerformance = [
  { name: 'Burger King', orders: 2400 },
  { name: 'Sushi Zen', orders: 1398 },
  { name: 'Pasta House', orders: 9800 },
  { name: 'Green Salad', orders: 3908 },
];
