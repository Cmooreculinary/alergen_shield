import { MenuItem, CourseType } from "@/types/order";

export const SAMPLE_MENU: MenuItem[] = [
  // ── APPETIZERS ────────────────────────────────────────────────────────────
  {
    id: "app-001",
    name: "Caesar Salad",
    category: "appetizer",
    price: 12,
    description: "Romaine, house Caesar dressing, croutons, shaved parmesan",
    allergens: ["dairy", "gluten", "eggs", "fish"],
    station: "cold",
    modifierGroups: [
      {
        label: "Dressing",
        options: [
          { id: "d-side", label: "On Side" },
          { id: "d-light", label: "Light Dressing" },
          { id: "d-extra", label: "Extra Dressing" },
        ],
      },
      {
        label: "Extras",
        options: [
          { id: "e-nocroutons", label: "No Croutons" },
          { id: "e-addchicken", label: "Add Grilled Chicken", price: 6 },
          { id: "e-addshrimp", label: "Add Shrimp", price: 8 },
        ],
      },
    ],
  },
  {
    id: "app-002",
    name: "Shrimp Cocktail",
    category: "appetizer",
    price: 16,
    description: "Chilled jumbo shrimp, house cocktail sauce, lemon",
    allergens: ["shellfish"],
    station: "cold",
    modifierGroups: [
      {
        label: "Sauce",
        options: [
          { id: "s-cocktail", label: "Cocktail Sauce" },
          { id: "s-remoulade", label: "Remoulade" },
          { id: "s-plain", label: "No Sauce" },
        ],
      },
    ],
  },
  {
    id: "app-003",
    name: "Soup du Jour",
    category: "appetizer",
    price: 9,
    description: "Chef's daily soup, served with artisan bread",
    allergens: ["dairy", "gluten"],
    station: "hot",
    modifierGroups: [
      {
        label: "Size",
        options: [
          { id: "sz-cup", label: "Cup" },
          { id: "sz-bowl", label: "Bowl", price: 3 },
        ],
      },
      {
        label: "Bread",
        options: [
          { id: "br-yes", label: "With Bread" },
          { id: "br-no", label: "No Bread" },
        ],
      },
    ],
  },
  {
    id: "app-004",
    name: "Bruschetta",
    category: "appetizer",
    price: 11,
    description: "Grilled ciabatta, vine tomatoes, fresh basil, garlic, EVOO",
    allergens: ["gluten"],
    station: "hot",
    modifierGroups: [
      {
        label: "Extras",
        options: [
          { id: "br-cheese", label: "Add Fresh Mozzarella", price: 3 },
          { id: "br-balsamic", label: "Balsamic Glaze" },
        ],
      },
    ],
  },

  // ── ENTREES ───────────────────────────────────────────────────────────────
  {
    id: "ent-001",
    name: "Chicken Marsala",
    category: "entree",
    price: 24,
    description: "Pan-seared chicken breast, Marsala wine reduction, cremini mushrooms, served over buttered pasta",
    allergens: ["dairy", "gluten"],
    station: "hot",
    modifierGroups: [
      {
        label: "Side",
        options: [
          { id: "sd-pasta", label: "Buttered Pasta" },
          { id: "sd-potatoes", label: "Mashed Potatoes" },
          { id: "sd-veg", label: "Seasonal Vegetables" },
        ],
      },
      {
        label: "Extras",
        options: [
          { id: "ex-nomush", label: "No Mushrooms" },
          { id: "ex-extrasauce", label: "Extra Sauce" },
        ],
      },
    ],
  },
  {
    id: "ent-002",
    name: "Grilled Salmon",
    category: "entree",
    price: 28,
    description: "8 oz Atlantic salmon fillet, lemon-dill beurre blanc, asparagus, wild rice",
    allergens: ["fish"],
    station: "hot",
    modifierGroups: [
      {
        label: "Temperature",
        options: [
          { id: "t-medium", label: "Medium (recommended)" },
          { id: "t-wellskin", label: "Well Done / Crispy Skin" },
        ],
      },
      {
        label: "Sauce",
        options: [
          { id: "sc-beurre", label: "Beurre Blanc" },
          { id: "sc-teriyaki", label: "Teriyaki Glaze" },
          { id: "sc-nosau", label: "No Sauce" },
        ],
      },
    ],
  },
  {
    id: "ent-003",
    name: "Ribeye Steak",
    category: "entree",
    price: 46,
    description: "16 oz prime ribeye, compound butter, house steak sauce",
    allergens: [],
    station: "hot",
    modifierGroups: [
      {
        label: "Temperature",
        options: [
          { id: "t-rare", label: "Rare" },
          { id: "t-mr", label: "Medium Rare" },
          { id: "t-med", label: "Medium" },
          { id: "t-mw", label: "Medium Well" },
          { id: "t-well", label: "Well Done" },
        ],
      },
      {
        label: "Extras",
        options: [
          { id: "ex-butter", label: "Compound Butter", price: 2 },
          { id: "ex-shrimp", label: "Add Shrimp (surf & turf)", price: 14 },
          { id: "ex-peppercorn", label: "Peppercorn Sauce", price: 3 },
        ],
      },
    ],
  },
  {
    id: "ent-004",
    name: "Pasta Primavera",
    category: "entree",
    price: 19,
    description: "Pappardelle, seasonal vegetables, parmesan cream sauce, fresh herbs",
    allergens: ["gluten", "dairy", "eggs"],
    station: "hot",
    modifierGroups: [
      {
        label: "Pasta",
        options: [
          { id: "pa-pappardelle", label: "Pappardelle" },
          { id: "pa-penne", label: "Penne" },
          { id: "pa-gf", label: "Gluten-Free Penne (+$3)", price: 3 },
        ],
      },
      {
        label: "Protein",
        options: [
          { id: "pr-none", label: "No Protein" },
          { id: "pr-chicken", label: "Add Chicken", price: 6 },
          { id: "pr-shrimp", label: "Add Shrimp", price: 8 },
        ],
      },
    ],
  },
  {
    id: "ent-005",
    name: "Mushroom Risotto",
    category: "entree",
    price: 22,
    description: "Arborio rice, wild mushroom blend, parmesan, truffle oil, fresh thyme",
    allergens: ["dairy"],
    station: "hot",
    modifierGroups: [
      {
        label: "Extras",
        options: [
          { id: "ex-truffle", label: "Extra Truffle Oil", price: 4 },
          { id: "ex-nopar", label: "No Parmesan (vegan)" },
          { id: "ex-addchicken", label: "Add Chicken", price: 6 },
        ],
      },
    ],
  },
  {
    id: "ent-006",
    name: "Fish & Chips",
    category: "entree",
    price: 21,
    description: "Beer-battered cod, hand-cut fries, house tartar sauce, malt vinegar, coleslaw",
    allergens: ["fish", "gluten"],
    station: "hot",
    modifierGroups: [
      {
        label: "Extras",
        options: [
          { id: "ex-extra", label: "Extra Tartar Sauce" },
          { id: "ex-notartar", label: "No Tartar Sauce" },
          { id: "ex-coleslaw", label: "Extra Coleslaw" },
        ],
      },
    ],
  },

  // ── SIDES ─────────────────────────────────────────────────────────────────
  {
    id: "sid-001",
    name: "Garlic Mashed Potatoes",
    category: "side",
    price: 7,
    description: "Yukon gold potatoes, roasted garlic, butter, cream",
    allergens: ["dairy"],
    station: "hot",
    modifierGroups: [
      {
        label: "Extras",
        options: [
          { id: "ex-extragravy", label: "Add Gravy", price: 1 },
          { id: "ex-extrabutter", label: "Extra Butter" },
        ],
      },
    ],
  },
  {
    id: "sid-002",
    name: "Steamed Broccoli",
    category: "side",
    price: 5,
    description: "Fresh broccoli florets, lemon, sea salt",
    allergens: [],
    station: "hot",
    modifierGroups: [
      {
        label: "Seasoning",
        options: [
          { id: "se-lemon", label: "Lemon & Salt" },
          { id: "se-garlic", label: "Garlic Butter" },
          { id: "se-plain", label: "Plain" },
        ],
      },
    ],
  },
  {
    id: "sid-003",
    name: "French Fries",
    category: "side",
    price: 6,
    description: "Hand-cut fries, sea salt — cooked in shared fryer (cross-contact risk)",
    allergens: ["gluten"],
    station: "hot",
    modifierGroups: [
      {
        label: "Style",
        options: [
          { id: "st-regular", label: "Regular" },
          { id: "st-wellDone", label: "Extra Crispy" },
          { id: "st-seasoned", label: "Seasoned" },
        ],
      },
      {
        label: "Extras",
        options: [
          { id: "ex-cheese", label: "Add Cheese Sauce", price: 2 },
          { id: "ex-bacon", label: "Add Bacon Bits", price: 2 },
        ],
      },
    ],
  },

  // ── DESSERTS ──────────────────────────────────────────────────────────────
  {
    id: "des-001",
    name: "Crème Brûlée",
    category: "dessert",
    price: 10,
    description: "Classic vanilla custard, caramelized sugar crust, fresh berries",
    allergens: ["dairy", "eggs"],
    station: "cold",
    modifierGroups: [
      {
        label: "Extras",
        options: [
          { id: "ex-berries", label: "Extra Berries" },
          { id: "ex-cream", label: "Add Whipped Cream" },
        ],
      },
    ],
  },
  {
    id: "des-002",
    name: "Chocolate Lava Cake",
    category: "dessert",
    price: 12,
    description: "Warm dark chocolate cake, molten center, vanilla bean ice cream, candied pecans",
    allergens: ["dairy", "eggs", "gluten", "tree nuts"],
    station: "hot",
    modifierGroups: [
      {
        label: "Extras",
        options: [
          { id: "ex-ice", label: "Extra Ice Cream", price: 2 },
          { id: "ex-nonuts", label: "No Candied Pecans" },
          { id: "ex-raspberry", label: "Raspberry Coulis" },
        ],
      },
    ],
  },
  {
    id: "des-003",
    name: "Fresh Fruit Cup",
    category: "dessert",
    price: 8,
    description: "Seasonal fresh fruit, honey-lime glaze, fresh mint",
    allergens: [],
    station: "cold",
  },

  // ── BEVERAGES ─────────────────────────────────────────────────────────────
  {
    id: "bev-001",
    name: "House Wine",
    category: "beverage",
    price: 11,
    description: "Ask your server for today's selections — red, white, or rosé",
    allergens: [],
    station: "bar",
    modifierGroups: [
      {
        label: "Type",
        options: [
          { id: "ty-red", label: "Red" },
          { id: "ty-white", label: "White" },
          { id: "ty-rose", label: "Rosé" },
        ],
      },
      {
        label: "Size",
        options: [
          { id: "sz-glass", label: "Glass (6 oz)" },
          { id: "sz-large", label: "Large Pour (9 oz)", price: 4 },
        ],
      },
    ],
  },
  {
    id: "bev-002",
    name: "Sparkling Water",
    category: "beverage",
    price: 4,
    description: "San Pellegrino or Perrier, served with lemon",
    allergens: [],
    station: "bar",
    modifierGroups: [
      {
        label: "Size",
        options: [
          { id: "sz-sm", label: "Small (500 ml)" },
          { id: "sz-lg", label: "Large (750 ml)", price: 3 },
        ],
      },
    ],
  },
];

function groupByCategory(items: MenuItem[]): Record<CourseType, MenuItem[]> {
  return items.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<CourseType, MenuItem[]>
  );
}

export const MENU_BY_CATEGORY = groupByCategory(SAMPLE_MENU);
