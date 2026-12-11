export const TIME_SLOTS = [
  { id: '09:30', label: '09:30 AM', status: 'Available' },
  { id: '10:30', label: '10:30 AM', status: 'Available' },
  { id: '11:30', label: '11:30 AM', status: 'Filling Fast' },
  { id: '12:30', label: '12:30 PM', status: 'Sold Out', disabled: true },
  { id: '14:00', label: '02:00 PM', status: 'Available' },
  { id: '16:00', label: '04:00 PM', status: 'Available' },
  { id: '18:00', label: '06:00 PM', status: 'Peak Hour' },
  { id: '20:00', label: '08:00 PM', status: 'Available' },
];

export const CAFE_TABLES = [
  { id: 'W1', name: 'W1', zone: 'Window View', seats: 2, tags: ['Window', 'Power Outlet'], bookedSlots: ['11:30'], x: 24, y: 48, w: 92, h: 68 },
  { id: 'W2', name: 'W2', zone: 'Window View', seats: 2, tags: ['Window', 'Power Outlet'], bookedSlots: [], x: 136, y: 48, w: 92, h: 68 },
  { id: 'W3', name: 'W3', zone: 'Window View', seats: 4, tags: ['Window', 'Sofa', 'Power Outlet'], bookedSlots: ['18:00'], x: 250, y: 48, w: 122, h: 68 },
  { id: 'Q1', name: 'Q1', zone: 'Quiet Work Zone', seats: 1, tags: ['Solo Desk', 'Power Outlet', 'Quiet'], bookedSlots: [], x: 24, y: 200, w: 84, h: 72 },
  { id: 'Q2', name: 'Q2', zone: 'Quiet Work Zone', seats: 2, tags: ['Power Outlet', 'Quiet'], bookedSlots: ['10:30'], x: 124, y: 200, w: 96, h: 72 },
  { id: 'Q3', name: 'Q3', zone: 'Quiet Work Zone', seats: 4, tags: ['Power Outlet', 'Meeting'], bookedSlots: [], x: 236, y: 200, w: 120, h: 72 },
  { id: 'Q4', name: 'Q4', zone: 'Quiet Work Zone', seats: 6, tags: ['Group Booth', 'Power Outlet'], bookedSlots: [], x: 24, y: 292, w: 160, h: 70 },
  { id: 'P1', name: 'P1', zone: 'Outdoor Patio', seats: 2, tags: ['Pet-Friendly', 'Open Air'], bookedSlots: [], x: 430, y: 54, w: 96, h: 74 },
  { id: 'P2', name: 'P2', zone: 'Outdoor Patio', seats: 4, tags: ['Pet-Friendly', 'Shade'], bookedSlots: ['11:30'], x: 430, y: 150, w: 118, h: 82 },
  { id: 'P3', name: 'P3', zone: 'Outdoor Patio', seats: 6, tags: ['Group Table', 'Pet-Friendly'], bookedSlots: [], x: 430, y: 258, w: 128, h: 88 },
];

export const MENU_ITEMS = [
  { id: 'm1', cat: 'Hot Coffee', emoji: '☕', name: 'Artisan Cappuccino', price: 220, desc: 'Double espresso with velvety steamed milk.', customizable: true },
  { id: 'm2', cat: 'Hot Coffee', emoji: '🤎', name: 'Caramel Flat White', price: 250, desc: 'Rich microfoam with house-made salted caramel.', customizable: true },
  { id: 'm3', cat: 'Cold Brew', emoji: '🧊', name: 'Iced Oat Latte', price: 260, desc: '18-hour cold brew concentrate over oat milk.', customizable: true, tag: 'Vegan' },
  { id: 'm4', cat: 'Cold Brew', emoji: '🍊', name: 'Espresso Tonic', price: 240, desc: 'Bright single-origin shot over botanical tonic.', customizable: false, tag: 'Vegan' },
  { id: 'm5', cat: 'Bakery', emoji: '🥐', name: 'Butter Croissant', price: 180, desc: 'Flaky French-butter pastry baked fresh.', customizable: false },
  { id: 'm6', cat: 'Bakery', emoji: '🧁', name: 'Almond Berry Muffin', price: 195, desc: 'Gluten-free almond flour muffin.', customizable: false, tag: 'GF' },
  { id: 'm7', cat: 'Breakfast', emoji: '🥑', name: 'Avocado Sourdough Toast', price: 340, desc: 'Smashed avo, chili flakes, poached egg or vegan.', customizable: true, tag: 'Vegan Option' },
  { id: 'm8', cat: 'Breakfast', emoji: '🥪', name: 'Pesto Grilled Panini', price: 320, desc: 'Basil pesto, mozzarella & sun-dried tomatoes.', customizable: false },
];

export const INITIAL_BOOKINGS = [
  {
    code: 'BS-4790',
    customer: 'Aarav M.',
    tableId: 'W1',
    slot: '11:30 AM',
    duration: 90,
    guests: 2,
    items: [{ name: 'Artisan Cappuccino', qty: 2, note: 'Oat Milk, Less Sugar' }],
    prepMode: 'on_arrival',
    arrivalState: 'on_way',
    kitchenState: 'preparing',
  },
];
