"use client";

import { useActionState } from "react";
import { saveProduct } from "@/app/admin/products/actions";
import { Button } from "@/components/ui/button";
import type { ActionState, Taxonomy } from "@/types";
import { Field, inputCls, Notice, textareaCls } from "./ui";

export interface AdminProductRow {
  id: string; sku: string; name: string; slug: string; description: string | null; regular_price: number; offer_price: number | null;
  fabric: string | null; colour: string | null; occasion: string | null; saree_length: string | null; blouse_details: string | null; work_details: string | null;
  stock_quantity: number; availability: string; status: string; is_featured: boolean; is_new_arrival: boolean; is_best_seller: boolean;
}

export function ProductForm({ product, categories, collections, categoryIds = [], collectionIds = [] }: { product?: AdminProductRow; categories: Taxonomy[]; collections: Taxonomy[]; categoryIds?: string[]; collectionIds?: string[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveProduct, undefined);
  const err = (k: string) => state?.fieldErrors?.[k]?.[0];
  const p = product;
  return (
    <form action={action} className="space-y-6">
      {p ? <input type="hidden" name="id" value={p.id} /> : null}
      <Notice error={state?.error} />
      <div className="grid gap-4 rounded-sm border border-brown/15 bg-white p-5 sm:grid-cols-2">
        <Field label="Name *" error={err("name")} className="sm:col-span-2"><input name="name" required defaultValue={p?.name} className={inputCls} /></Field>
        <Field label="Product ID (SKU)" hint={p ? "Generated automatically and cannot be changed." : "Generated automatically when you save (RRK0001, RRK0002, …)."}>
          <input value={p?.sku ?? "Auto-generated"} readOnly disabled className={inputCls} />
        </Field>
        <Field label="URL slug" error={err("slug")} hint="Leave empty to generate from the name."><input name="slug" defaultValue={p?.slug} className={inputCls} /></Field>
        <Field label="Description" error={err("description")} className="sm:col-span-2"><textarea name="description" rows={4} defaultValue={p?.description ?? ""} className={textareaCls} /></Field>
        <Field label="Regular price (₹) *" error={err("regular_price")}><input name="regular_price" type="number" min={0} step="1" required defaultValue={p?.regular_price} className={inputCls} /></Field>
        <Field label="Offer price (₹)" error={err("offer_price")}><input name="offer_price" type="number" min={0} step="1" defaultValue={p?.offer_price ?? ""} className={inputCls} /></Field>
        <Field label="Fabric" error={err("fabric")}><input name="fabric" defaultValue={p?.fabric ?? ""} className={inputCls} /></Field>
        <Field label="Colour" error={err("colour")}><input name="colour" defaultValue={p?.colour ?? ""} className={inputCls} /></Field>
        <Field label="Occasion" error={err("occasion")}><input name="occasion" defaultValue={p?.occasion ?? ""} className={inputCls} /></Field>
        <Field label="Saree length" error={err("saree_length")}><input name="saree_length" defaultValue={p?.saree_length ?? ""} placeholder="e.g. 5.5 m" className={inputCls} /></Field>
        <Field label="Blouse piece details" error={err("blouse_details")}><input name="blouse_details" defaultValue={p?.blouse_details ?? ""} className={inputCls} /></Field>
        <Field label="Work and design" error={err("work_details")}><input name="work_details" defaultValue={p?.work_details ?? ""} className={inputCls} /></Field>
        <Field label="Stock quantity" error={err("stock_quantity")}><input name="stock_quantity" type="number" min={0} step="1" defaultValue={p?.stock_quantity ?? 0} className={inputCls} /></Field>
        <Field label="Availability">
          <select name="availability" defaultValue={p?.availability ?? "in_stock"} className={inputCls}>
            <option value="in_stock">In stock</option><option value="made_to_order">Made to order</option><option value="out_of_stock">Out of stock</option>
          </select>
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={p?.status ?? "draft"} className={inputCls}>
            <option value="draft">Draft (hidden)</option><option value="published">Published</option><option value="archived">Archived (hidden)</option>
          </select>
        </Field>
        <fieldset className="flex flex-wrap items-center gap-4 text-sm sm:col-span-2">
          <legend className="mb-1 font-medium">Badges</legend>
          <label className="flex items-center gap-2"><input type="checkbox" name="is_featured" defaultChecked={p?.is_featured} /> Featured</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="is_new_arrival" defaultChecked={p?.is_new_arrival} /> New arrival</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="is_best_seller" defaultChecked={p?.is_best_seller} /> Best seller</label>
        </fieldset>
        <fieldset className="text-sm sm:col-span-2">
          <legend className="mb-1 font-medium">Categories</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">{categories.map((c) => <label key={c.id} className="flex items-center gap-2"><input type="checkbox" name="categoryIds" value={c.id} defaultChecked={categoryIds.includes(c.id)} /> {c.name}</label>)}</div>
        </fieldset>
        <fieldset className="text-sm sm:col-span-2">
          <legend className="mb-1 font-medium">Collections</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">{collections.map((c) => <label key={c.id} className="flex items-center gap-2"><input type="checkbox" name="collectionIds" value={c.id} defaultChecked={collectionIds.includes(c.id)} /> {c.name}</label>)}</div>
        </fieldset>
      </div>
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Saving…" : p ? "Save changes" : "Create product"}</Button>
      {!p ? <p className="text-xs text-brown/60">After creating the product you can upload its images.</p> : null}
    </form>
  );
}
