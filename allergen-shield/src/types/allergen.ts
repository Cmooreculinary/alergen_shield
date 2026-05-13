export type RiskLevel = "Low" | "Medium" | "High" | "Critical" | "Not Enough Information" | "EMERGENCY";

export interface FormInput {
  recipeOrItemName: string;
  ingredientList: string;
  preparationMethod: string;
  servingEnvironment: string;
  knownAllergyConcern: string;
  substitutionRequest: string;
  sharedEquipmentNotes: string;
}

export interface DeclaredAllergen {
  allergen: string;
  source_ingredient: string;
  confidence: "High" | "Medium" | "Low";
}

export interface HiddenAllergenRisk {
  ingredient_or_process: string;
  possible_risk: string;
  verification_needed: boolean;
}

export interface CrossContactRisk {
  risk_area: string;
  concern: string;
  recommended_control: string;
}

export interface LabelVerificationItem {
  item: string;
  what_to_check: string;
}

export interface AllergenReviewResult {
  recipe_or_item_name: string;
  overall_risk_level: RiskLevel;
  short_summary: string;
  declared_allergens_detected: DeclaredAllergen[];
  possible_hidden_allergen_risks: HiddenAllergenRisk[];
  cross_contact_risks: CrossContactRisk[];
  label_verification_needed: LabelVerificationItem[];
  questions_to_ask_before_serving: string[];
  human_approval_required: boolean;
  do_not_serve_until_resolved: boolean;
  guest_facing_safe_language: string;
  internal_kitchen_action_steps: string[];
  disclaimer: string;
  is_emergency?: boolean;
  emergency_message?: string;
  analysisMode?: "claude" | "rule-based";
}

export interface SampleCase {
  label: string;
  description: string;
  input: FormInput;
}
