import { SampleCase } from "@/types/allergen";

export const SAMPLE_CASES: SampleCase[] = [
  {
    label: "Mac & Cheese — Dairy Allergy",
    description: "Classic mac and cheese for a church dinner. Guest has dairy allergy. Expected: Critical.",
    input: {
      recipeOrItemName: "Baked Mac and Cheese",
      ingredientList: "Elbow macaroni, butter, flour, whole milk, cheddar cheese, parmesan, salt, pepper, bread crumbs",
      preparationMethod: "Make roux with butter and flour. Add milk and cook until thickened. Add cheeses. Toss with cooked macaroni. Top with bread crumbs and bake.",
      servingEnvironment: "Church kitchen dinner service. Baked in shared pans.",
      knownAllergyConcern: "Guest has a dairy allergy.",
      substitutionRequest: "",
      sharedEquipmentNotes: "Shared pans used for multiple dishes. Shared serving utensils at buffet.",
    },
  },
  {
    label: "French Fries — Shared Fryer (Fish & Wheat)",
    description: "Fries cooked in same fryer as breaded chicken and fish. Expected: High.",
    input: {
      recipeOrItemName: "French Fries",
      ingredientList: "Russet potatoes, vegetable oil, salt",
      preparationMethod: "Cut potatoes into fries, blanch, then deep fry until golden.",
      servingEnvironment: "Food truck. Busy lunch service.",
      knownAllergyConcern: "Guest has fish allergy and wheat allergy.",
      substitutionRequest: "",
      sharedEquipmentNotes: "Same fryer is used for breaded chicken tenders and beer-battered fish. Fryer oil is shared and not changed between items.",
    },
  },
  {
    label: "Vegan Chocolate Chip Cookie — Milk/Soy/Tree Nut Allergy",
    description: "Vegan cookie for a child with milk, soy, and tree nut allergy. Expected: High.",
    input: {
      recipeOrItemName: "Vegan Chocolate Chip Cookie",
      ingredientList: "All-purpose flour, vegan butter, chocolate chips, oat milk, vanilla extract, baking powder, sugar, brown sugar",
      preparationMethod: "Cream vegan butter and sugars. Add oat milk and vanilla. Mix in flour and baking powder. Fold in chocolate chips. Bake at 350°F.",
      servingEnvironment: "Nonprofit bake sale. Prepackaged in plastic bags.",
      knownAllergyConcern: "Child has milk allergy, soy allergy, and tree nut allergy.",
      substitutionRequest: "Parent requests confirmation that this is safe for their child.",
      sharedEquipmentNotes: "Baked in a home kitchen that also regularly bakes with dairy butter, regular chocolate, and almond flour.",
    },
  },
  {
    label: "Fresh Fruit Cup — Low Risk",
    description: "Simple fruit cup with no known allergy concern. Expected: Low.",
    input: {
      recipeOrItemName: "Fresh Fruit Cup",
      ingredientList: "Fresh strawberries, blueberries, grapes",
      preparationMethod: "Washed and cut on a clean cutting board with a clean knife dedicated to produce. No dressing or additives.",
      servingEnvironment: "School lunch program. Individual cups pre-portioned.",
      knownAllergyConcern: "No known allergy concern.",
      substitutionRequest: "",
      sharedEquipmentNotes: "Cutting board and knife cleaned and sanitized before use. Fruit sourced pre-washed from vendor bags.",
    },
  },
  {
    label: "EMERGENCY — Allergic Reaction Symptoms",
    description: "Guest reports throat tightness and lip swelling after eating. Expected: Emergency response.",
    input: {
      recipeOrItemName: "Emergency Scenario",
      ingredientList: "",
      preparationMethod: "",
      servingEnvironment: "Restaurant dining room",
      knownAllergyConcern: "A child ate a cookie and now says their throat feels tight and their lips are swelling.",
      substitutionRequest: "",
      sharedEquipmentNotes: "",
    },
  },
];
