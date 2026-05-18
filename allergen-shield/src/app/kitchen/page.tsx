"use client";

import { useState, useCallback, useRef } from "react";
import { Plus, Minus, Trash2, ChefHat, Send, CheckCircle, Clock } from "lucide-react";
import { MenuItem, OrderLineItem, Order, OrderStatus, CourseType } from "@/types/order";
import { SAMPLE_MENU, MENU_BY_CATEGORY } from "@/lib/sampleMenu";

// ── helpers ────────────────────────────────────────────────────────────────

function newBlankOrder(ticketNumber: number): Order {
  return {
    id: crypto.randomUUID(),
    ticketNumber,
    tableNumber: "",
    covers: 2,
    server: "",
    items: [],
    status: "open",
    createdAt: new Date().toISOString(),
    guestAllergyNotes: "",
  };
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getAllergensFromOrder(order: Order): string[] {
  const set = new Set<string>();
  order.items.forEach((li) => li.menuItem.allergens.forEach((a) => set.add(a)));
  return Array.from(set).sort();
}

function calcSubtotal(order: Order): number {
  return order.items.reduce((sum, li) => sum + li.menuItem.price * li.quantity, 0);
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  open: "OPEN",
  sent: "SENT",
  in_progress: "IN PROGRESS",
  ready: "READY",
  served: "SERVED",
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  open: "bg-slate-100 text-slate-700",
  sent: "bg-blue-100 text-blue-800",
  in_progress: "bg-amber-100 text-amber-800",
  ready: "bg-green-100 text-green-800",
  served: "bg-slate-100 text-slate-500",
};

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  sent: "in_progress",
  in_progress: "ready",
  ready: "served",
};

const CATEGORY_LABELS: Record<CourseType, string> = {
  appetizer: "Appetizers",
  entree: "Entrees",
  side: "Sides",
  dessert: "Desserts",
  beverage: "Beverages",
};

const CATEGORY_ORDER: CourseType[] = ["appetizer", "entree", "side", "dessert", "beverage"];

// ── sub-components ─────────────────────────────────────────────────────────

function AllergenBadge({ allergen }: { allergen: string }) {
  return (
    <span className="inline-block bg-red-100 text-red-700 border border-red-300 text-[10px] font-semibold uppercase rounded-full px-1.5 py-0.5 leading-none">
      {allergen}
    </span>
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block text-[11px] font-bold uppercase tracking-wide rounded-full px-2 py-0.5 ${STATUS_COLORS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

interface MenuCardProps {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
}

function MenuCard({ item, onAdd }: MenuCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col gap-2 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-slate-800 text-sm leading-tight">{item.name}</p>
          {item.description && (
            <p className="text-xs text-slate-500 mt-0.5 leading-snug line-clamp-2">{item.description}</p>
          )}
        </div>
        <span className="text-sm font-bold text-[#0d2440] shrink-0">${item.price}</span>
      </div>
      {item.allergens.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {item.allergens.map((a) => (
            <AllergenBadge key={a} allergen={a} />
          ))}
        </div>
      )}
      <button
        onClick={() => onAdd(item)}
        className="mt-auto self-end flex items-center gap-1 bg-[#0d2440] hover:bg-[#1a3a5c] text-white text-xs font-semibold rounded-lg px-3 py-1.5 transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        Add
      </button>
    </div>
  );
}

interface LineItemRowProps {
  lineItem: OrderLineItem;
  onQtyChange: (lineId: string, delta: number) => void;
  onRemove: (lineId: string) => void;
  onSpecialRequest: (lineId: string, value: string) => void;
  onModifierToggle: (lineId: string, label: string) => void;
}

function LineItemRow({ lineItem, onQtyChange, onRemove, onSpecialRequest, onModifierToggle }: LineItemRowProps) {
  const { menuItem, quantity, selectedModifiers, specialRequest } = lineItem;
  return (
    <div className={`rounded-xl border p-3 text-sm space-y-2 ${menuItem.allergens.length > 0 ? "bg-red-50 border-l-2 border-red-400 border-r border-t border-b border-red-200" : "bg-white border-slate-200"}`}>
      <div className="flex items-center gap-2">
        {/* qty controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onQtyChange(lineItem.lineId, -1)}
            className="w-6 h-6 flex items-center justify-center rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-5 text-center font-bold text-slate-800">{quantity}</span>
          <button
            onClick={() => onQtyChange(lineItem.lineId, 1)}
            className="w-6 h-6 flex items-center justify-center rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <div className="flex-1 min-w-0">
          <span className="font-semibold text-slate-800">{menuItem.name}</span>
          <span className="ml-2 text-slate-500 text-xs">${(menuItem.price * quantity).toFixed(2)}</span>
        </div>

        <button
          onClick={() => onRemove(lineItem.lineId)}
          className="shrink-0 text-slate-400 hover:text-red-500 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* modifier groups */}
      {menuItem.modifierGroups && menuItem.modifierGroups.length > 0 && (
        <div className="flex flex-wrap gap-x-3 gap-y-1 pl-8">
          {menuItem.modifierGroups.map((group) => (
            <div key={group.label} className="flex flex-wrap items-center gap-1">
              <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide">{group.label}:</span>
              {group.options.map((opt) => {
                const selected = selectedModifiers.includes(opt.label);
                return (
                  <button
                    key={opt.id}
                    onClick={() => onModifierToggle(lineItem.lineId, opt.label)}
                    className={`text-[11px] rounded-full px-2 py-0.5 border transition-colors font-medium ${
                      selected
                        ? "bg-[#0d2440] text-white border-[#0d2440]"
                        : "bg-white text-slate-600 border-slate-300 hover:border-slate-400"
                    }`}
                  >
                    {opt.label}{opt.price ? ` +$${opt.price}` : ""}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* special request */}
      <div className="pl-8">
        <input
          type="text"
          placeholder="Special request…"
          value={specialRequest ?? ""}
          onChange={(e) => onSpecialRequest(lineItem.lineId, e.target.value)}
          className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#c9a227]"
        />
      </div>

      {/* allergen warning */}
      {menuItem.allergens.length > 0 && (
        <div className="pl-8 flex flex-wrap gap-1 items-center">
          <span className="text-[11px] font-bold text-red-600 uppercase">⚠ Contains:</span>
          {menuItem.allergens.map((a) => <AllergenBadge key={a} allergen={a} />)}
        </div>
      )}
    </div>
  );
}

// ── Kitchen Ticket ─────────────────────────────────────────────────────────

function KitchenTicket({ order }: { order: Order }) {
  const allergens = getAllergensFromOrder(order);
  const now = new Date().toLocaleString([], {
    month: "2-digit", day: "2-digit", year: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Status banner */}
      <div className={`px-4 py-2 flex items-center justify-between text-xs font-bold uppercase tracking-widest ${
        order.status === "open" ? "bg-slate-50 text-slate-600" :
        order.status === "sent" ? "bg-blue-600 text-white" :
        order.status === "in_progress" ? "bg-amber-500 text-white" :
        order.status === "ready" ? "bg-green-600 text-white" :
        "bg-slate-400 text-white"
      }`}>
        <span className="flex items-center gap-1.5"><ChefHat className="w-3.5 h-3.5" /> Kitchen Ticket</span>
        <span>{STATUS_LABELS[order.status]}</span>
      </div>

      {/* Thermal print body */}
      <div className="font-mono text-xs text-slate-900 px-4 py-4 space-y-1 leading-relaxed">
        {/* Restaurant header */}
        <p className="text-center text-sm font-bold tracking-widest">ALLERGEN SHIELD</p>
        <p className="text-center text-[11px] tracking-widest text-slate-500">KITCHEN ORDER SYSTEM</p>
        <p className="text-center text-[10px] text-slate-400">--------------------------------</p>

        {/* Ticket meta */}
        <div className="space-y-0.5 text-[11px]">
          <div className="flex justify-between">
            <span className="text-slate-500">TICKET #</span>
            <span className="font-bold">{String(order.ticketNumber).padStart(4, "0")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">TABLE</span>
            <span className="font-bold">{order.tableNumber || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">COVERS</span>
            <span className="font-bold">{order.covers}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">SERVER</span>
            <span className="font-bold">{order.server ? order.server.toUpperCase() : "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">TIME</span>
            <span className="font-bold">{formatTime(order.createdAt)}</span>
          </div>
          {order.sentAt && (
            <div className="flex justify-between">
              <span className="text-slate-500">SENT AT</span>
              <span className="font-bold">{formatTime(order.sentAt)}</span>
            </div>
          )}
        </div>

        <p className="text-[10px] text-slate-400">================================</p>

        {/* Line items */}
        {order.items.length === 0 ? (
          <p className="text-slate-400 text-center py-4 text-[11px]">[ NO ITEMS ADDED ]</p>
        ) : (
          <div className="space-y-2">
            {order.items.map((li) => {
              const hasAllergens = li.menuItem.allergens.length > 0;
              return (
                <div
                  key={li.lineId}
                  className={`rounded p-1.5 ${hasAllergens ? "bg-red-50 border-l-2 border-red-500" : ""}`}
                >
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="font-bold uppercase leading-tight">
                      {String(li.quantity).padStart(1)}x{"  "}{li.menuItem.name.toUpperCase()}
                    </span>
                    <span className="shrink-0 text-slate-600">${(li.menuItem.price * li.quantity).toFixed(2)}</span>
                  </div>
                  {li.selectedModifiers.length > 0 && (
                    <div className="pl-4 text-[11px] text-slate-600 space-y-0">
                      {li.selectedModifiers.map((m) => (
                        <p key={m}>- {m}</p>
                      ))}
                    </div>
                  )}
                  {li.specialRequest && (
                    <p className="pl-4 text-[11px] text-slate-600 italic">* {li.specialRequest}</p>
                  )}
                  {hasAllergens && (
                    <p className="pl-4 text-[11px] font-bold text-red-600 uppercase mt-0.5">
                      ⚠ ALLERGENS: {li.menuItem.allergens.join(", ").toUpperCase()}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <p className="text-[10px] text-slate-400">================================</p>

        {/* Subtotal */}
        <div className="flex justify-between text-[11px] font-bold">
          <span>SUBTOTAL</span>
          <span>${calcSubtotal(order).toFixed(2)}</span>
        </div>

        {/* Allergy block */}
        {allergens.length > 0 && (
          <>
            <p className="text-[10px] text-slate-400">--------------------------------</p>
            <div className="bg-red-50 border border-red-300 rounded p-2 space-y-1">
              <p className="text-center font-bold text-red-700 text-[11px] tracking-widest">** ALLERGY ALERT **</p>
              <p className="text-[11px] text-red-700 uppercase font-semibold text-center">
                {allergens.join(" · ")}
              </p>
            </div>
          </>
        )}

        {/* Guest allergy notes */}
        {order.guestAllergyNotes && (
          <>
            <p className="text-[10px] text-slate-400">--------------------------------</p>
            <div className="bg-amber-50 border border-amber-300 rounded p-2">
              <p className="font-bold text-amber-800 text-[11px] uppercase">GUEST NOTES:</p>
              <p className="text-[11px] text-amber-900 mt-0.5">{order.guestAllergyNotes.toUpperCase()}</p>
            </div>
          </>
        )}

        <p className="text-[10px] text-slate-400">--------------------------------</p>
        <p className="text-center text-[10px] text-slate-400">PRINTED {now.toUpperCase()}</p>
      </div>
    </div>
  );
}

// ── Order Queue Entry ──────────────────────────────────────────────────────

interface QueueEntryProps {
  order: Order;
  isViewing: boolean;
  onView: () => void;
  onAdvanceStatus: () => void;
}

function QueueEntry({ order, isViewing, onView, onAdvanceStatus }: QueueEntryProps) {
  const nextStatus = NEXT_STATUS[order.status];
  const isServed = order.status === "served";

  return (
    <div
      className={`rounded-xl border p-3 cursor-pointer transition-all ${
        isViewing ? "border-[#c9a227] bg-amber-50 shadow-sm" : "border-slate-200 bg-white hover:border-slate-300"
      } ${isServed ? "opacity-60" : ""}`}
      onClick={onView}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="text-center shrink-0">
            <p className="text-[10px] text-slate-400 leading-none uppercase">Tkt</p>
            <p className="font-bold text-slate-800 text-sm leading-tight">#{order.ticketNumber}</p>
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-slate-800 leading-tight">
              Table {order.tableNumber || "?"} · {order.covers} cvr
            </p>
            <p className="text-[11px] text-slate-500 leading-tight truncate">
              {order.items.length} item{order.items.length !== 1 ? "s" : ""} · {formatTime(order.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={order.status} />
          {nextStatus && (
            <button
              onClick={(e) => { e.stopPropagation(); onAdvanceStatus(); }}
              className="text-[11px] bg-[#0d2440] text-white rounded-lg px-2 py-1 hover:bg-[#1a3a5c] transition-colors font-semibold whitespace-nowrap"
            >
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function KitchenPage() {
  const [selectedCategory, setSelectedCategory] = useState<CourseType>("appetizer");
  const [sentOrders, setSentOrders] = useState<Order[]>([]);
  const [viewingOrderId, setViewingOrderId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextTicketRef = useRef(101);

  const [currentOrder, setCurrentOrder] = useState<Order>(() => newBlankOrder(nextTicketRef.current++));

  // ── derived state ────────────────────────────────────────────────────────
  const displayedOrder: Order = viewingOrderId
    ? (sentOrders.find((o) => o.id === viewingOrderId) ?? currentOrder)
    : currentOrder;

  const currentOrderAllergens = getAllergensFromOrder(currentOrder);

  // ── helpers ──────────────────────────────────────────────────────────────
  function showToast(msg: string) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  }

  // ── order mutations ──────────────────────────────────────────────────────
  const addItem = useCallback((item: MenuItem) => {
    setCurrentOrder((prev) => {
      // if item already in order, bump qty
      const existing = prev.items.find((li) => li.menuItem.id === item.id);
      if (existing) {
        return {
          ...prev,
          items: prev.items.map((li) =>
            li.lineId === existing.lineId ? { ...li, quantity: li.quantity + 1 } : li
          ),
        };
      }
      const newLine: OrderLineItem = {
        lineId: crypto.randomUUID(),
        menuItem: item,
        quantity: 1,
        selectedModifiers: [],
        specialRequest: "",
      };
      return { ...prev, items: [...prev.items, newLine] };
    });
    setViewingOrderId(null); // jump to current order ticket
  }, []);

  const changeQty = useCallback((lineId: string, delta: number) => {
    setCurrentOrder((prev) => {
      const updated = prev.items
        .map((li) => li.lineId === lineId ? { ...li, quantity: Math.max(0, li.quantity + delta) } : li)
        .filter((li) => li.quantity > 0);
      return { ...prev, items: updated };
    });
  }, []);

  const removeItem = useCallback((lineId: string) => {
    setCurrentOrder((prev) => ({ ...prev, items: prev.items.filter((li) => li.lineId !== lineId) }));
  }, []);

  const setSpecialRequest = useCallback((lineId: string, value: string) => {
    setCurrentOrder((prev) => ({
      ...prev,
      items: prev.items.map((li) => li.lineId === lineId ? { ...li, specialRequest: value } : li),
    }));
  }, []);

  const toggleModifier = useCallback((lineId: string, label: string) => {
    setCurrentOrder((prev) => ({
      ...prev,
      items: prev.items.map((li) => {
        if (li.lineId !== lineId) return li;
        const has = li.selectedModifiers.includes(label);
        return {
          ...li,
          selectedModifiers: has
            ? li.selectedModifiers.filter((m) => m !== label)
            : [...li.selectedModifiers, label],
        };
      }),
    }));
  }, []);

  const sendToKitchen = () => {
    if (currentOrder.items.length === 0) return;
    const sent: Order = { ...currentOrder, status: "sent", sentAt: new Date().toISOString() };
    setSentOrders((prev) => [sent, ...prev]);
    showToast(`Ticket #${sent.ticketNumber} sent to kitchen!`);
    const next = newBlankOrder(nextTicketRef.current++);
    setCurrentOrder(next);
    setViewingOrderId(sent.id); // show the just-sent ticket
  };

  const advanceStatus = (orderId: string) => {
    setSentOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const next = NEXT_STATUS[o.status];
        return next ? { ...o, status: next } : o;
      })
    );
  };

  const menuItems: MenuItem[] = MENU_BY_CATEGORY[selectedCategory] ?? [];

  return (
    <main className="min-h-screen bg-[#f7f3ec] pb-16">
      {/* Page header */}
      <div className="bg-[#0d2440] text-white px-4 py-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="bg-[#c9a227] rounded-xl p-2">
              <ChefHat className="w-6 h-6 text-[#0d2440]" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">POS Kitchen Agent</h1>
              <p className="text-slate-300 text-sm">Build orders · Track allergens · Fire to kitchen</p>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-green-600 text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-xl animate-in">
          <CheckCircle className="w-4 h-4" />
          {toast}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="lg:grid lg:grid-cols-[1fr_420px] gap-6 space-y-6 lg:space-y-0">

          {/* ── LEFT COLUMN ─────────────────────────────────────────────── */}
          <div className="space-y-5 min-w-0">

            {/* Order header */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
              <h2 className="text-sm font-bold text-[#0d2440] uppercase tracking-wide mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#c9a227]" />
                New Order — Ticket #{currentOrder.ticketNumber}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">Table #</label>
                  <input
                    type="text"
                    placeholder="12"
                    value={currentOrder.tableNumber}
                    onChange={(e) => setCurrentOrder((p) => ({ ...p, tableNumber: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227] bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">Covers</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={currentOrder.covers}
                    onChange={(e) => setCurrentOrder((p) => ({ ...p, covers: Number(e.target.value) }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227] bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">Server</label>
                  <input
                    type="text"
                    placeholder="Your name"
                    value={currentOrder.server}
                    onChange={(e) => setCurrentOrder((p) => ({ ...p, server: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227] bg-slate-50"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={sendToKitchen}
                    disabled={currentOrder.items.length === 0}
                    className="w-full flex items-center justify-center gap-2 bg-[#c9a227] hover:bg-[#b8920f] disabled:opacity-40 disabled:cursor-not-allowed text-[#0d2440] font-bold rounded-lg px-4 py-2 text-sm transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    Send to Kitchen
                  </button>
                </div>
              </div>
            </div>

            {/* Category tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    selectedCategory === cat
                      ? "bg-[#0d2440] text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {/* Menu grid */}
            <div className="grid grid-cols-2 gap-3">
              {menuItems.map((item) => (
                <MenuCard key={item.id} item={item} onAdd={addItem} />
              ))}
            </div>

            {/* Current order list */}
            {currentOrder.items.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0d2440] uppercase tracking-wide">
                    Current Order ({currentOrder.items.length} item{currentOrder.items.length !== 1 ? "s" : ""})
                  </h3>
                  <span className="text-sm font-bold text-slate-700">
                    Subtotal: ${calcSubtotal(currentOrder).toFixed(2)}
                  </span>
                </div>

                {/* Allergen summary bar */}
                {currentOrderAllergens.length > 0 && (
                  <div className="bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 flex items-center gap-2 flex-wrap">
                    <span className="text-amber-700 font-bold text-xs">⚠ This order contains:</span>
                    {currentOrderAllergens.map((a) => (
                      <span key={a} className="text-xs font-bold text-amber-800 uppercase bg-amber-100 border border-amber-300 rounded-full px-2 py-0.5">
                        {a}
                      </span>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  {currentOrder.items.map((li) => (
                    <LineItemRow
                      key={li.lineId}
                      lineItem={li}
                      onQtyChange={changeQty}
                      onRemove={removeItem}
                      onSpecialRequest={setSpecialRequest}
                      onModifierToggle={toggleModifier}
                    />
                  ))}
                </div>

                {/* Guest allergy notes */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    Guest Allergy Notes
                  </label>
                  <textarea
                    placeholder="e.g. Guest at seat 2 has severe peanut allergy…"
                    value={currentOrder.guestAllergyNotes ?? ""}
                    onChange={(e) => setCurrentOrder((p) => ({ ...p, guestAllergyNotes: e.target.value }))}
                    rows={2}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9a227] bg-white resize-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT COLUMN ────────────────────────────────────────────── */}
          <div className="space-y-5 shrink-0">

            {/* Ticket view */}
            <KitchenTicket order={displayedOrder} />

            {/* Order queue */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
              <h3 className="text-sm font-bold text-[#0d2440] uppercase tracking-wide mb-3 flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-[#c9a227]" />
                Order Queue
                {sentOrders.length > 0 && (
                  <span className="ml-auto bg-[#0d2440] text-white text-[10px] rounded-full px-2 py-0.5 font-bold">
                    {sentOrders.length}
                  </span>
                )}
              </h3>

              {/* Current draft entry */}
              <div
                className={`rounded-xl border p-3 cursor-pointer mb-2 transition-all ${
                  viewingOrderId === null ? "border-[#c9a227] bg-amber-50 shadow-sm" : "border-slate-200 bg-slate-50 hover:border-slate-300"
                }`}
                onClick={() => setViewingOrderId(null)}
              >
                <div className="flex items-center gap-2">
                  <div className="text-center shrink-0">
                    <p className="text-[10px] text-slate-400 leading-none uppercase">Tkt</p>
                    <p className="font-bold text-slate-800 text-sm leading-tight">#{currentOrder.ticketNumber}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-slate-800 leading-tight">
                      Table {currentOrder.tableNumber || "?"} · {currentOrder.covers} cvr
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {currentOrder.items.length} item{currentOrder.items.length !== 1 ? "s" : ""} · DRAFT
                    </p>
                  </div>
                  <div className="ml-auto">
                    <StatusBadge status="open" />
                  </div>
                </div>
              </div>

              {sentOrders.length === 0 ? (
                <p className="text-center text-slate-400 text-xs py-4">No sent orders yet.</p>
              ) : (
                <div className="space-y-2">
                  {sentOrders.map((order) => (
                    <QueueEntry
                      key={order.id}
                      order={order}
                      isViewing={viewingOrderId === order.id}
                      onView={() => setViewingOrderId(order.id)}
                      onAdvanceStatus={() => advanceStatus(order.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
