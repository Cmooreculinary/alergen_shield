export type OrderStatus = "open" | "sent" | "in_progress" | "ready" | "served";
export type CourseType = "appetizer" | "entree" | "dessert" | "beverage" | "side";
export type KitchenStation = "hot" | "cold" | "bar" | "expo";

export interface MenuItemModifier {
  id: string;
  label: string;
  price?: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: CourseType;
  price: number;
  description?: string;
  allergens: string[];       // e.g. ["dairy", "gluten", "eggs"]
  modifierGroups?: ModifierGroup[];
  station: KitchenStation;
}

export interface ModifierGroup {
  label: string;             // e.g. "Temperature", "Extras"
  options: MenuItemModifier[];
}

export interface OrderLineItem {
  lineId: string;
  menuItem: MenuItem;
  quantity: number;
  selectedModifiers: string[];  // modifier labels chosen
  specialRequest?: string;
  seatNumber?: number;
}

export interface Order {
  id: string;
  ticketNumber: number;
  tableNumber: string;
  covers: number;
  server: string;
  items: OrderLineItem[];
  status: OrderStatus;
  createdAt: string;         // ISO string (for localStorage compat)
  sentAt?: string;
  guestAllergyNotes?: string;
}
