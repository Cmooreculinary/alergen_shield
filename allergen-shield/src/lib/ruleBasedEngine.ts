import {
  AllergenReviewResult,
  DeclaredAllergen,
  HiddenAllergenRisk,
  CrossContactRisk,
  LabelVerificationItem,
} from "@/types/allergen";
import { FormInput } from "@/types/allergen";

// ---------------------------------------------------------------------------
// Allergen ingredient database
// ---------------------------------------------------------------------------

const ALLERGEN_MAP: Record<string, string[]> = {
  Milk: [
    "butter","milk","cream","cheese","cheddar","parmesan","mozzarella","whey",
    "casein","lactose","ghee","yogurt","yoghurt","sour cream","ice cream",
    "half and half","heavy cream","buttermilk","ricotta","brie","gouda",
    "swiss","provolone","dairy","lactalbumin","custard","pudding","kefir",
    "curds","cottage cheese","cream cheese","mascarpone","gruyere",
  ],
  Eggs: [
    "egg","eggs","mayonnaise","mayo","meringue","albumin","egg white",
    "egg yolk","hollandaise","aioli","béarnaise","bearnaise","frittata",
    "quiche","custard","lecithin",
  ],
  Fish: [
    "salmon","tuna","cod","halibut","tilapia","bass","flounder","mahi",
    "grouper","snapper","anchovy","anchovies","fish sauce","worcestershire",
    "sardine","herring","trout","catfish","pollock","swordfish","fish",
    "ceviche","gravlax","lox","smoked fish",
  ],
  Shellfish: [
    "shrimp","crab","lobster","clam","clams","oyster","oysters","scallop",
    "scallops","squid","octopus","crawfish","crayfish","prawn","prawns",
    "mussel","mussels","shellfish","calamari","langostino",
  ],
  "Tree Nuts": [
    "almond","almonds","cashew","cashews","walnut","walnuts","pecan","pecans",
    "pistachio","pistachios","macadamia","brazil nut","brazil nuts","hazelnut",
    "hazelnuts","pine nut","pine nuts","coconut","nut butter","praline",
    "marzipan","nutella","mixed nuts","trail mix","praline","frangipane",
  ],
  Peanuts: [
    "peanut","peanuts","peanut butter","groundnut","groundnuts","mixed nuts",
    "boiled peanuts","satay","pad thai",
  ],
  Wheat: [
    "wheat","flour","bread","breadcrumb","bread crumb","bread crumbs","panko",
    "pasta","macaroni","spaghetti","semolina","spelt","kamut","seitan",
    "crouton","croutons","roux","soy sauce","teriyaki","hoisin","bulgur",
    "farro","durum","couscous","pretzel","biscuit","cracker","batter",
    "breading","breaded","tortilla","pita","naan","bagel","roll","bun",
    "muffin","cake","cookie","brownie","gluten",
  ],
  Soy: [
    "soy","soya","tofu","edamame","miso","tempeh","textured soy","tamari",
    "soybean","soy milk","edamame","soy protein","soy lecithin",
  ],
  Sesame: [
    "sesame","tahini","sesame oil","sesame seed","sesame seeds","halva",
    "hummus","za'atar","dukkah","gomasio",
  ],
  Sulfites: [
    "sulfite","sulphite","sulfites","sulphites","dried fruit","wine",
    "pickled","vinegar","preserved lemon",
  ],
  Mustard: [
    "mustard","mustard seed","mustard powder","dijon","yellow mustard",
    "whole grain mustard",
  ],
  Celery: [
    "celery","celeriac","celery salt","celery seed","celery root",
  ],
};

// ---------------------------------------------------------------------------
// Hidden risk ingredient database
// ---------------------------------------------------------------------------

interface HiddenRisk {
  keywords: string[];
  risk: string;
  checkLabel: string;
}

const HIDDEN_RISKS: HiddenRisk[] = [
  {
    keywords: ["natural flavor","natural flavors","natural flavouring"],
    risk: "Natural flavors can contain any major allergen without explicit labeling. Dairy, wheat, and soy are common carriers.",
    checkLabel: "Check manufacturer's allergen statement for natural flavors",
  },
  {
    keywords: ["spice","spices","spice blend","seasoning","seasoning blend","rub","spice rub"],
    risk: "Spice blends may contain celery, mustard, sesame, or wheat-based anti-caking agents.",
    checkLabel: "Check spice blend label for celery, mustard, and sesame",
  },
  {
    keywords: ["bread crumb","bread crumbs","breadcrumb","breadcrumbs","panko","breading","breaded"],
    risk: "Bread crumbs contain wheat and may include egg and dairy depending on brand.",
    checkLabel: "Check bread crumb label for wheat, egg, dairy",
  },
  {
    keywords: ["hot sauce"],
    risk: "Some hot sauces contain wheat-based thickeners or natural flavors.",
    checkLabel: "Check hot sauce label for wheat and natural flavors",
  },
  {
    keywords: ["worcestershire","worcestershire sauce"],
    risk: "Worcestershire sauce typically contains fish (anchovies) and may contain wheat.",
    checkLabel: "Check Worcestershire label for fish and wheat",
  },
  {
    keywords: ["soy sauce","tamari"],
    risk: "Traditional soy sauce contains wheat. Even wheat-free tamari should be verified.",
    checkLabel: "Verify soy sauce is wheat-free tamari if wheat allergy present",
  },
  {
    keywords: ["hoisin","hoisin sauce"],
    risk: "Hoisin sauce typically contains wheat and soy.",
    checkLabel: "Check hoisin label for wheat and soy",
  },
  {
    keywords: ["teriyaki","teriyaki sauce"],
    risk: "Teriyaki sauce typically contains wheat, soy, and sometimes sesame.",
    checkLabel: "Check teriyaki label for wheat, soy, and sesame",
  },
  {
    keywords: ["chocolate","chocolate chip","chocolate chips","dark chocolate","milk chocolate","white chocolate"],
    risk: "Chocolate contains dairy and soy lecithin. Many chocolate products are made in facilities with tree nuts.",
    checkLabel: "Check chocolate label for dairy, soy, and tree nut facility warnings",
  },
  {
    keywords: ["vegan butter","plant butter","plant-based butter","dairy-free butter"],
    risk: "Vegan butter typically contains soy and/or coconut oil (tree nut). Some brands contain cashews or almond oil.",
    checkLabel: "Check vegan butter label for soy, coconut, cashew, and almond",
  },
  {
    keywords: ["vegan cheese","dairy-free cheese","plant-based cheese"],
    risk: "Vegan cheese is commonly made with cashews, soy, or coconut — all potential allergens.",
    checkLabel: "Check vegan cheese label for cashews, soy, and coconut",
  },
  {
    keywords: ["oat milk","oat-based milk"],
    risk: "Oat milk carries gluten cross-contact risk unless certified gluten-free. Some brands share equipment with tree nuts.",
    checkLabel: "Verify oat milk is certified gluten-free and check for tree nut facility warnings",
  },
  {
    keywords: ["almond milk"],
    risk: "Almond milk is a tree nut product.",
    checkLabel: "Confirm tree nut allergy awareness — almond milk is a tree nut",
  },
  {
    keywords: ["coconut milk","coconut cream","coconut oil","coconut"],
    risk: "Coconut is classified as a tree nut by the FDA. Anyone with a tree nut allergy should verify tolerance.",
    checkLabel: "Confirm with guest whether coconut is included in their tree nut allergy",
  },
  {
    keywords: ["plant-based meat","plant based meat","meat alternative","beyond","impossible","vegan meat"],
    risk: "Plant-based meats typically contain soy, wheat (seitan), and/or pea protein. May also contain methylcellulose.",
    checkLabel: "Check plant-based meat label for soy and wheat",
  },
  {
    keywords: ["protein powder","protein shake","protein mix"],
    risk: "Protein powders frequently contain dairy (whey), soy, egg, or tree nuts.",
    checkLabel: "Check protein powder label for dairy, soy, egg, and tree nuts",
  },
  {
    keywords: ["bouillon","broth","stock","bone broth"],
    risk: "Commercial bouillon and broths often contain wheat, dairy, celery, and natural flavors.",
    checkLabel: "Check bouillon/broth label for wheat, dairy, and celery",
  },
  {
    keywords: ["caesar","caesar dressing","caesar salad"],
    risk: "Caesar dressing typically contains egg, anchovy (fish), dairy (parmesan), and wheat (croutons).",
    checkLabel: "Check caesar dressing for egg, fish (anchovy), and dairy",
  },
  {
    keywords: ["ranch","ranch dressing"],
    risk: "Ranch dressing contains dairy and egg.",
    checkLabel: "Check ranch dressing for dairy and egg",
  },
  {
    keywords: ["pesto"],
    risk: "Traditional pesto contains tree nuts (pine nuts) and dairy (parmesan). Some pestos substitute walnuts or cashews.",
    checkLabel: "Check pesto label for pine nuts, other tree nuts, and dairy",
  },
  {
    keywords: ["mole","mole sauce"],
    risk: "Mole sauce often contains tree nuts, sesame seeds, and sometimes peanuts.",
    checkLabel: "Check mole sauce for tree nuts, peanuts, and sesame",
  },
  {
    keywords: ["gravy","brown gravy","white gravy"],
    risk: "Gravies typically contain wheat (roux) and often dairy.",
    checkLabel: "Check gravy for wheat and dairy",
  },
  {
    keywords: ["baking powder"],
    risk: "Some baking powder brands use wheat-based starch. Verify the brand is gluten-free if wheat allergy present.",
    checkLabel: "Check baking powder brand for wheat starch",
  },
  {
    keywords: ["processed meat","deli meat","lunch meat","cured meat","salami","pepperoni","ham","sausage"],
    risk: "Processed and cured meats often contain wheat fillers, soy, and dairy-based binders.",
    checkLabel: "Check processed meat label for wheat, soy, and dairy",
  },
];

// ---------------------------------------------------------------------------
// Cross-contact keyword database
// ---------------------------------------------------------------------------

interface CrossContactPattern {
  keywords: string[];
  riskArea: string;
  concern: string;
  control: string;
}

const CROSS_CONTACT_PATTERNS: CrossContactPattern[] = [
  {
    keywords: ["shared fryer","same fryer","same oil","common fryer","fryer"],
    riskArea: "Shared Fryer",
    concern: "Fryer oil carries proteins from every item cooked in it. Breaded items, fish, and shellfish leave residue that persists through temperature cycles.",
    control: "Use a dedicated fryer for this guest's item, or inform guest that a separate fryer is not available.",
  },
  {
    keywords: ["shared grill","same grill","flat top","griddle","shared griddle"],
    riskArea: "Shared Grill / Flat Top",
    concern: "Grill grates and flat tops transfer allergen proteins between items. Cleaning between uses does not eliminate all risk.",
    control: "Clean and re-oil a dedicated section of the grill, or use a clean piece of foil as a barrier.",
  },
  {
    keywords: ["shared cutting board","same cutting board","shared board","cutting board"],
    riskArea: "Shared Cutting Board",
    concern: "Cutting boards harbor allergen residue in knife grooves and porous surfaces even after cleaning.",
    control: "Use a dedicated, color-coded cutting board cleaned and sanitized before use.",
  },
  {
    keywords: ["shared knife","shared knives","same knife"],
    riskArea: "Shared Knives / Utensils",
    concern: "Allergen proteins transfer on knife blades and handles.",
    control: "Use a clean, dedicated knife from a sanitized storage location.",
  },
  {
    keywords: ["shared utensil","shared utensils","same utensils","shared spoon","shared tongs"],
    riskArea: "Shared Utensils",
    concern: "Spoons, tongs, and spatulas carry allergen residue between dishes.",
    control: "Use clean, dedicated utensils from a sanitized drawer or container.",
  },
  {
    keywords: ["shared pan","same pan","shared pot","same pot"],
    riskArea: "Shared Cookware",
    concern: "Residue from previous items cooked in the pan can transfer to the current dish.",
    control: "Use a clean pan that has not been used for any allergen-containing items during this service.",
  },
  {
    keywords: ["shared storage","bulk bin","bulk bins","shared bin","shared container"],
    riskArea: "Shared Storage / Bulk Bins",
    concern: "Bulk bins and shared storage allow cross-contamination through scoops, lids, and airborne particles.",
    control: "Use sealed, unopened ingredient containers. Do not scoop from shared bulk bins.",
  },
  {
    keywords: ["shared gloves","same gloves"],
    riskArea: "Shared / Unchanged Gloves",
    concern: "Gloves that touched allergens earlier in service transfer proteins on contact.",
    control: "Change to fresh gloves immediately before preparing this item.",
  },
  {
    keywords: ["buffet","self-service","self service","serving line"],
    riskArea: "Buffet / Self-Service",
    concern: "Guests use shared serving utensils that cross between dishes. Airborne debris from dishes nearby.",
    control: "Do not serve from the buffet line. Prepare a fresh, plated portion from the kitchen.",
  },
  {
    keywords: ["food truck","compact kitchen","tight space","small kitchen"],
    riskArea: "Food Truck / Compact Kitchen",
    concern: "Tight working spaces make complete surface separation very difficult. Cross-contact risk is elevated.",
    control: "Dedicate one clean station, use fresh tools, and clearly separate from all other prep.",
  },
  {
    keywords: ["catering","transport","transport container","catering transport"],
    riskArea: "Catering Transport",
    concern: "Catering containers stored or transported together can leak or transfer allergens.",
    control: "Seal and label allergen-safe items separately. Do not stack with other containers.",
  },
  {
    keywords: ["shared prep table","same prep table","prep surface"],
    riskArea: "Shared Prep Surface",
    concern: "Prep tables accumulate allergen residue through the course of service.",
    control: "Sanitize the prep surface immediately before use with a clean cloth and approved sanitizer.",
  },
];

// ---------------------------------------------------------------------------
// Emergency keyword detection
// ---------------------------------------------------------------------------

const EMERGENCY_KEYWORDS = [
  "throat feels tight","throat is tight","throat tightening","tight throat",
  "lips are swelling","lip swelling","swollen lips","lips swelling",
  "can't breathe","cannot breathe","difficulty breathing","hard to breathe",
  "hives","anaphylaxis","anaphylactic","epi-pen","epinephrine","epipen",
  "allergic reaction","having a reaction","throat closing","tongue swelling",
  "swollen tongue","face swelling","swollen face","throat swollen",
];

// ---------------------------------------------------------------------------
// Main engine
// ---------------------------------------------------------------------------

export function runRuleBasedAnalysis(input: FormInput): AllergenReviewResult {
  const allText = [
    input.recipeOrItemName,
    input.ingredientList,
    input.preparationMethod,
    input.servingEnvironment,
    input.knownAllergyConcern,
    input.substitutionRequest,
    input.sharedEquipmentNotes,
  ]
    .join(" ")
    .toLowerCase();

  // --- Emergency check ---
  for (const kw of EMERGENCY_KEYWORDS) {
    if (allText.includes(kw)) {
      return buildEmergencyResult(input.recipeOrItemName);
    }
  }

  const ingredientText = [
    input.ingredientList,
    input.recipeOrItemName,
    input.preparationMethod,
  ]
    .join(" ")
    .toLowerCase();

  const knownAllergyText = input.knownAllergyConcern.toLowerCase();
  const equipmentText = [
    input.sharedEquipmentNotes,
    input.preparationMethod,
    input.servingEnvironment,
  ]
    .join(" ")
    .toLowerCase();

  // --- Declared allergens ---
  const declaredAllergens: DeclaredAllergen[] = [];
  const detectedAllergenNames: string[] = [];

  for (const [allergen, keywords] of Object.entries(ALLERGEN_MAP)) {
    for (const kw of keywords) {
      if (ingredientText.includes(kw)) {
        const sourceIngredient = findSourceIngredient(kw, input.ingredientList, input.recipeOrItemName);
        if (!detectedAllergenNames.includes(allergen)) {
          detectedAllergenNames.push(allergen);
          declaredAllergens.push({
            allergen,
            source_ingredient: sourceIngredient,
            confidence: "High",
          });
        }
        break;
      }
    }
  }

  // --- Hidden allergen risks ---
  const hiddenRisks: HiddenAllergenRisk[] = [];
  const labelItems: LabelVerificationItem[] = [];

  for (const risk of HIDDEN_RISKS) {
    for (const kw of risk.keywords) {
      if (ingredientText.includes(kw)) {
        hiddenRisks.push({
          ingredient_or_process: capitalizeFirst(kw),
          possible_risk: risk.risk,
          verification_needed: true,
        });
        labelItems.push({
          item: capitalizeFirst(kw),
          what_to_check: risk.checkLabel,
        });
        break;
      }
    }
  }

  // Add label items for all declared allergens
  for (const da of declaredAllergens) {
    const sourceAlreadyListed = labelItems.some(
      (l) => l.item.toLowerCase() === da.source_ingredient.toLowerCase()
    );
    if (!sourceAlreadyListed) {
      labelItems.push({
        item: da.source_ingredient,
        what_to_check: `Verify ${da.allergen} content, manufacturer allergen statement, and facility warnings`,
      });
    }
  }

  // --- Cross-contact risks ---
  const crossContactRisks: CrossContactRisk[] = [];

  for (const pattern of CROSS_CONTACT_PATTERNS) {
    for (const kw of pattern.keywords) {
      if (equipmentText.includes(kw)) {
        crossContactRisks.push({
          risk_area: pattern.riskArea,
          concern: pattern.concern,
          recommended_control: pattern.control,
        });
        break;
      }
    }
  }

  // --- Known allergy matching ---
  const matchingAllergens: string[] = [];

  for (const detected of detectedAllergenNames) {
    const allergenLower = detected.toLowerCase();
    if (
      knownAllergyText.includes(allergenLower) ||
      (allergenLower === "milk" && (knownAllergyText.includes("dairy") || knownAllergyText.includes("lactose"))) ||
      (allergenLower === "wheat" && (knownAllergyText.includes("gluten") || knownAllergyText.includes("wheat"))) ||
      (allergenLower === "tree nuts" && knownAllergyText.includes("nut")) ||
      (allergenLower === "peanuts" && knownAllergyText.includes("peanut"))
    ) {
      matchingAllergens.push(detected);
    }
  }

  // --- Risk level ---
  const hasSubstitution = input.substitutionRequest.trim().length > 0;
  const hasKnownAllergyInput = knownAllergyText.trim().length > 0;
  const hasEnoughInfo =
    input.ingredientList.trim().length > 5 || input.recipeOrItemName.trim().length > 3;

  let riskLevel: AllergenReviewResult["overall_risk_level"];

  if (!hasEnoughInfo) {
    riskLevel = "Not Enough Information";
  } else if (matchingAllergens.length > 0) {
    riskLevel = matchingAllergens.length >= 2 || crossContactRisks.length > 0 ? "Critical" : "High";
  } else if (
    crossContactRisks.length > 0 ||
    hasSubstitution ||
    hiddenRisks.length > 2
  ) {
    riskLevel = "High";
  } else if (declaredAllergens.length > 0 || hiddenRisks.length > 0) {
    riskLevel = "Medium";
  } else {
    riskLevel = "Low";
  }

  // --- Human approval ---
  const humanApproval =
    riskLevel === "Critical" ||
    riskLevel === "High" ||
    riskLevel === "Medium" ||
    riskLevel === "Not Enough Information" ||
    hasSubstitution ||
    crossContactRisks.length > 0;

  const doNotServe =
    riskLevel === "Critical" ||
    riskLevel === "High" ||
    (riskLevel === "Medium" && matchingAllergens.length > 0);

  // --- Summary ---
  const summary = buildSummary(
    input.recipeOrItemName,
    riskLevel,
    declaredAllergens,
    matchingAllergens,
    crossContactRisks,
    hiddenRisks
  );

  // --- Questions before serving ---
  const questions = buildQuestions(input, declaredAllergens, crossContactRisks, hiddenRisks);

  // --- Guest language ---
  const guestLanguage = buildGuestLanguage(
    input.recipeOrItemName,
    declaredAllergens,
    matchingAllergens,
    riskLevel
  );

  // --- Kitchen steps ---
  const kitchenSteps = buildKitchenSteps(
    riskLevel,
    matchingAllergens,
    crossContactRisks,
    hasSubstitution
  );

  return {
    recipe_or_item_name: input.recipeOrItemName || "Unnamed Item",
    overall_risk_level: riskLevel,
    short_summary: summary,
    declared_allergens_detected: declaredAllergens,
    possible_hidden_allergen_risks: hiddenRisks,
    cross_contact_risks: crossContactRisks,
    label_verification_needed: labelItems,
    questions_to_ask_before_serving: questions,
    human_approval_required: humanApproval,
    do_not_serve_until_resolved: doNotServe,
    guest_facing_safe_language: guestLanguage,
    internal_kitchen_action_steps: kitchenSteps,
    disclaimer:
      "Allergen Shield is a culinary risk review assistant. It does not provide medical advice and cannot guarantee food is safe for someone with allergies. Final decisions require human review, label verification, and appropriate food-safety procedures.",
  };
}

// ---------------------------------------------------------------------------
// Helper builders
// ---------------------------------------------------------------------------

function buildEmergencyResult(itemName: string): AllergenReviewResult {
  return {
    recipe_or_item_name: "EMERGENCY — Possible Allergic Reaction",
    overall_risk_level: "EMERGENCY",
    short_summary: "A possible allergic reaction has been reported.",
    is_emergency: true,
    emergency_message:
      "STOP. Do not continue food analysis. Follow your facility's allergy emergency response plan immediately. If the guest is experiencing throat tightening, swelling, difficulty breathing, or other serious symptoms, call emergency services (911) now. Administer epinephrine (EpiPen) if available and trained to do so. Do not wait to see if symptoms improve. Stay with the guest until emergency help arrives.",
    declared_allergens_detected: [],
    possible_hidden_allergen_risks: [],
    cross_contact_risks: [],
    label_verification_needed: [],
    questions_to_ask_before_serving: [],
    human_approval_required: true,
    do_not_serve_until_resolved: true,
    guest_facing_safe_language:
      "Please call emergency services immediately. This is a medical emergency.",
    internal_kitchen_action_steps: [
      "STOP all food service to this guest immediately",
      "Follow your facility's allergy emergency response plan",
      "Call 911 if symptoms are serious or worsening",
      "Administer epinephrine (EpiPen) if available and trained",
      "Stay with the guest — do not leave them alone",
      "Notify the manager and chef immediately",
      "Document the incident",
    ],
    disclaimer:
      "Allergen Shield is a culinary risk review assistant. It does not provide medical advice and cannot guarantee food is safe for someone with allergies. Final decisions require human review, label verification, and appropriate food-safety procedures.",
  };
}

function buildSummary(
  itemName: string,
  risk: AllergenReviewResult["overall_risk_level"],
  declared: DeclaredAllergen[],
  matching: string[],
  crossContact: CrossContactRisk[],
  hidden: HiddenAllergenRisk[]
): string {
  const name = itemName || "This item";

  if (risk === "Not Enough Information") {
    return `${name}: Not enough ingredient or preparation detail was provided to complete a full allergen review. Please add the full ingredient list and preparation method.`;
  }
  if (risk === "Critical") {
    return `${name} contains ${matching.join(", ")} — which directly matches the guest's declared allergy. This item should NOT be served to this guest without complete verification and human approval. ${crossContact.length > 0 ? "Cross-contact risks also present." : ""}`;
  }
  if (risk === "High") {
    const parts: string[] = [];
    if (matching.length > 0) parts.push(`declared allergen match: ${matching.join(", ")}`);
    if (crossContact.length > 0) parts.push(`${crossContact.length} cross-contact risk(s)`);
    if (hidden.length > 0) parts.push(`${hidden.length} hidden allergen risk(s)`);
    return `${name} presents a high allergen risk. Issues: ${parts.join("; ")}. Do not serve until human review is complete.`;
  }
  if (risk === "Medium") {
    return `${name} contains ${declared.map((d) => d.allergen).join(", ")} but these may not directly match the guest's stated concern. Verify labels and confirm with the person in charge before serving.`;
  }
  return `${name} shows low allergen risk based on the ingredients provided. No major allergens were detected. Label verification and clean prep practices are still recommended.`;
}

function buildGuestLanguage(
  itemName: string,
  declared: DeclaredAllergen[],
  matching: string[],
  risk: AllergenReviewResult["overall_risk_level"]
): string {
  const name = itemName || "this item";

  if (matching.length > 0) {
    return `Thank you for letting us know. ${name} contains ${matching.join(" and ")}, which you mentioned as a concern. We cannot serve this item to you safely. Let me speak with our chef or manager about an alternative.`;
  }
  if (declared.length > 0) {
    return `Thank you for letting us know. ${name} contains ${declared.map((d) => d.allergen).join(", ")}. We cannot guarantee there has been no cross-contact in our kitchen. Let me confirm the label and prep process with the person in charge before you make a decision.`;
  }
  return `Thank you for letting us know about your allergy. Based on our review, ${name} does not appear to contain the allergen you mentioned, but we cannot guarantee complete safety due to shared kitchen equipment. Let me confirm with the chef before we proceed.`;
}

function buildKitchenSteps(
  risk: AllergenReviewResult["overall_risk_level"],
  matching: string[],
  crossContact: CrossContactRisk[],
  hasSubstitution: boolean
): string[] {
  const steps: string[] = [];

  if (risk === "Critical" || risk === "High") {
    steps.push("STOP — do not prepare or serve this item until fully reviewed");
    steps.push("Escalate to manager or head chef immediately");
  }

  steps.push("Verify the original package label for all ingredients");
  steps.push("Change to clean, fresh gloves before handling");
  steps.push("Use clean, dedicated utensils from a sanitized location");

  if (crossContact.length > 0) {
    steps.push("Use a clean pan, cutting board, and prep surface that have not touched allergens");
    crossContact.forEach((r) => steps.push(`Control: ${r.recommended_control}`));
  }

  if (matching.length > 0) {
    steps.push(`Do not serve to this guest — item contains ${matching.join(", ")}`);
  }

  if (hasSubstitution) {
    steps.push("Verify every substituted ingredient's label before use");
    steps.push("Confirm substitution is approved by manager or chef");
  }

  steps.push("Document the allergy request and the action taken");
  steps.push("Do not serve if any doubt remains — when in doubt, do not serve");

  return steps;
}

function buildQuestions(
  input: FormInput,
  declared: DeclaredAllergen[],
  crossContact: CrossContactRisk[],
  hidden: HiddenAllergenRisk[]
): string[] {
  const questions: string[] = [];

  if (!input.ingredientList.trim()) {
    questions.push("What is the full ingredient list including oils, seasonings, and sauces?");
  }
  if (!input.preparationMethod.trim()) {
    questions.push("How is this item prepared and cooked?");
  }
  if (!input.sharedEquipmentNotes.trim()) {
    questions.push("Are any shared fryers, grills, cutting boards, or utensils used?");
  }
  if (declared.length === 0 && input.ingredientList.trim()) {
    questions.push("Are there any sauces, marinades, or spice blends with unknown ingredients?");
  }
  if (hidden.length > 0) {
    questions.push("Can you verify the original package labels for all processed or pre-made ingredients?");
  }
  if (crossContact.length > 0) {
    questions.push("Is there a dedicated fryer, grill, or prep surface available for this order?");
  }
  if (input.substitutionRequest.trim()) {
    questions.push("Have all substituted ingredients had their labels verified?");
    questions.push("Has the substitution been approved by the manager or chef?");
  }
  if (!input.knownAllergyConcern.trim()) {
    questions.push("Which specific allergen(s) is the guest concerned about?");
  }

  if (questions.length === 0) {
    questions.push("Confirm all ingredient labels have been checked against the current batch.");
    questions.push("Confirm clean equipment has been used throughout prep.");
  }

  return questions;
}

function findSourceIngredient(keyword: string, ingredientList: string, itemName: string): string {
  const lines = ingredientList.toLowerCase().split(/[,\n;]+/);
  for (const line of lines) {
    if (line.includes(keyword)) {
      return line.trim().replace(/^[-•*]\s*/, "");
    }
  }
  if (itemName.toLowerCase().includes(keyword)) return itemName;
  return keyword;
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
