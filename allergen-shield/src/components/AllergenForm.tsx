"use client";

import { FormInput } from "@/types/allergen";
import { SAMPLE_CASES } from "@/lib/sampleCases";
import { Loader2, ShieldCheck, FlaskConical } from "lucide-react";
import { useState } from "react";

interface AllergenFormProps {
  onSubmit: (input: FormInput) => void;
  isLoading: boolean;
}

const EMPTY_FORM: FormInput = {
  recipeOrItemName: "",
  ingredientList: "",
  preparationMethod: "",
  servingEnvironment: "",
  knownAllergyConcern: "",
  substitutionRequest: "",
  sharedEquipmentNotes: "",
};

interface FieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, required, hint, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      {children}
    </div>
  );
}

const textareaBase =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-shadow";

const inputBase =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow";

export default function AllergenForm({ onSubmit, isLoading }: AllergenFormProps) {
  const [form, setForm] = useState<FormInput>(EMPTY_FORM);

  const set = (field: keyof FormInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  const loadSample = (index: number) => {
    setForm(SAMPLE_CASES[index].input);
  };

  const clearForm = () => setForm(EMPTY_FORM);

  const isEmpty =
    !form.recipeOrItemName.trim() &&
    !form.ingredientList.trim() &&
    !form.knownAllergyConcern.trim();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Sample Cases */}
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Load a sample scenario
        </p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_CASES.map((sc, i) => (
            <button
              key={i}
              type="button"
              onClick={() => loadSample(i)}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors border border-slate-200"
            >
              <FlaskConical className="w-3 h-3" />
              {sc.label}
            </button>
          ))}
        </div>
      </div>

      {/* Form Fields */}
      <div className="space-y-5">
        <Field label="Recipe or Menu Item Name" required>
          <input
            type="text"
            className={inputBase}
            placeholder="e.g. Baked Mac and Cheese, French Fries, Vegan Cookie"
            value={form.recipeOrItemName}
            onChange={set("recipeOrItemName")}
          />
        </Field>

        <Field
          label="Full Ingredient List"
          hint="List all ingredients, including oils, seasonings, sauces, and garnishes."
        >
          <textarea
            className={textareaBase}
            rows={4}
            placeholder="e.g. Elbow macaroni, butter, whole milk, cheddar cheese, bread crumbs, salt, pepper"
            value={form.ingredientList}
            onChange={set("ingredientList")}
          />
        </Field>

        <Field
          label="Preparation Method"
          hint="Describe how the item is cooked, assembled, or handled."
        >
          <textarea
            className={textareaBase}
            rows={3}
            placeholder="e.g. Boil pasta, make roux with butter and flour, add milk and cheese, top with bread crumbs and bake at 375°F."
            value={form.preparationMethod}
            onChange={set("preparationMethod")}
          />
        </Field>

        <Field
          label="Serving Environment"
          hint="Where and how is this item being served?"
        >
          <input
            type="text"
            className={inputBase}
            placeholder="e.g. Buffet dinner, school cafeteria, food truck, plated restaurant service"
            value={form.servingEnvironment}
            onChange={set("servingEnvironment")}
          />
        </Field>

        <Field
          label="Known Allergy Concern"
          required
          hint="Which allergen(s) is the guest or situation concerned about?"
        >
          <input
            type="text"
            className={inputBase}
            placeholder="e.g. Guest has a peanut and tree nut allergy. Child has dairy and soy allergy."
            value={form.knownAllergyConcern}
            onChange={set("knownAllergyConcern")}
          />
        </Field>

        <Field
          label="Substitution Request"
          hint="Is the guest or team requesting a substitution? Describe what change is being considered."
        >
          <textarea
            className={textareaBase}
            rows={2}
            placeholder="e.g. Swap dairy butter for vegan butter. Use gluten-free pasta instead of regular."
            value={form.substitutionRequest}
            onChange={set("substitutionRequest")}
          />
        </Field>

        <Field
          label="Shared Equipment / Cross-Contact Notes"
          hint="Describe any shared fryers, grills, cutting boards, utensils, storage, or packaging details."
        >
          <textarea
            className={textareaBase}
            rows={3}
            placeholder="e.g. Same fryer used for breaded chicken. Shared cutting board for produce and bread. Pans stored near peanut products."
            value={form.sharedEquipmentNotes}
            onChange={set("sharedEquipmentNotes")}
          />
        </Field>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="submit"
          disabled={isLoading || isEmpty}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-300 text-white font-semibold rounded-xl transition-colors text-sm"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              Run Allergen Review
            </>
          )}
        </button>
        <button
          type="button"
          onClick={clearForm}
          disabled={isLoading}
          className="px-5 py-3.5 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-slate-700 font-medium rounded-xl transition-colors text-sm"
        >
          Clear
        </button>
      </div>
    </form>
  );
}
