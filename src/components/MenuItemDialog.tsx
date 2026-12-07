'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CATEGORIES, CUISINES } from '@/lib/data';
import { FoodItem } from '@/types';

export interface MenuItemFormValues {
  name: string;
  price: string;
  category: string;
  cuisine: string;
  image: string;
  description: string;
  isVeg: boolean;
  prepTime: string;
}

interface MenuItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingItem?: FoodItem | null;
  defaultCuisine: string;
  defaultImage: string;
  titleAdd?: string;
  titleEdit?: string;
  onSubmit: (values: MenuItemFormValues) => void;
}

function MenuItemForm({
  editingItem,
  defaultCuisine,
  defaultImage,
  onCancel,
  onSubmit,
}: {
  editingItem?: FoodItem | null;
  defaultCuisine: string;
  defaultImage: string;
  onCancel: () => void;
  onSubmit: (values: MenuItemFormValues) => void;
}) {
  const [form, setForm] = useState<MenuItemFormValues>(() =>
    editingItem
      ? {
          name: editingItem.name,
          price: String(editingItem.price),
          category: editingItem.category,
          cuisine: editingItem.cuisine,
          image: editingItem.image,
          description: editingItem.description,
          isVeg: editingItem.isVeg,
          prepTime: String(editingItem.prepTime),
        }
      : {
          name: '',
          price: '',
          category: 'Main Course',
          cuisine: defaultCuisine,
          image: defaultImage,
          description: '',
          isVeg: true,
          prepTime: '20',
        }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) return;
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="menu-item-name" className="text-xs font-medium text-[#111827]">
          Dish Name <span className="text-red-600">*</span>
        </Label>
        <Input
          id="menu-item-name"
          required
          value={form.name}
          onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
          placeholder="e.g. Kadai Paneer"
          className="h-10 border-[#E5E7EB] bg-white text-[#111827]"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="menu-item-price" className="text-xs font-medium text-[#111827]">
            Price (₹) <span className="text-red-600">*</span>
          </Label>
          <Input
            id="menu-item-price"
            type="number"
            required
            min={1}
            value={form.price}
            onChange={e => setForm(prev => ({ ...prev, price: e.target.value }))}
            placeholder="240"
            className="h-10 border-[#E5E7EB] bg-white text-[#111827]"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-[#111827]">Category</Label>
          <Select
            value={form.category}
            onValueChange={val => setForm(prev => ({ ...prev, category: val }))}
          >
            <SelectTrigger className="h-10 w-full border-[#E5E7EB] bg-white text-[#111827]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent className="border-[#E5E7EB] bg-white text-[#111827]">
              {CATEGORIES.filter(c => c !== 'All').map(c => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-[#111827]">Cuisine</Label>
          <Select
            value={form.cuisine}
            onValueChange={val => setForm(prev => ({ ...prev, cuisine: val }))}
          >
            <SelectTrigger className="h-10 w-full border-[#E5E7EB] bg-white text-[#111827]">
              <SelectValue placeholder="Cuisine" />
            </SelectTrigger>
            <SelectContent className="border-[#E5E7EB] bg-white text-[#111827]">
              {CUISINES.filter(c => c !== 'All').map(c => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="menu-item-image" className="text-xs font-medium text-[#111827]">
            Image URL
          </Label>
          <Input
            id="menu-item-image"
            type="url"
            value={form.image}
            onChange={e => setForm(prev => ({ ...prev, image: e.target.value }))}
            placeholder="https://images.unsplash.com/..."
            className="h-10 border-[#E5E7EB] bg-white text-[#111827]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="menu-item-prep" className="text-xs font-medium text-[#111827]">
            Prep Time (min)
          </Label>
          <Input
            id="menu-item-prep"
            type="number"
            min={5}
            value={form.prepTime}
            onChange={e => setForm(prev => ({ ...prev, prepTime: e.target.value }))}
            className="h-10 border-[#E5E7EB] bg-white text-[#111827]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="menu-item-desc" className="text-xs font-medium text-[#111827]">
          Description
        </Label>
        <Textarea
          id="menu-item-desc"
          rows={3}
          value={form.description}
          onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
          placeholder="Describe ingredients, taste profile, and serving size..."
          className="resize-none border-[#E5E7EB] bg-white text-[#111827]"
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3.5 py-2.5">
        <div>
          <Label htmlFor="menu-item-veg" className="text-sm font-medium text-[#111827]">
            Pure Vegetarian
          </Label>
          <p className="text-xs text-[#64748B]">Toggle off if the dish contains meat, fish, or eggs.</p>
        </div>
        <Switch
          id="menu-item-veg"
          checked={form.isVeg}
          onCheckedChange={checked => setForm(prev => ({ ...prev, isVeg: checked }))}
        />
      </div>

      <DialogFooter className="border-t border-[#E5E7EB] bg-[#F8FAFC]">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="border-[#E5E7EB]"
        >
          Cancel
        </Button>
        <Button type="submit" className="bg-[#111827] text-white hover:bg-[#1f2937]">
          {editingItem ? 'Save Changes' : 'Save Dish'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function MenuItemDialog({
  open,
  onOpenChange,
  editingItem,
  defaultCuisine,
  defaultImage,
  titleAdd = 'Add New Item',
  titleEdit = 'Edit Menu Item',
  onSubmit,
}: MenuItemDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border border-[#E5E7EB] bg-white text-[#111827] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-[#111827]">
            {editingItem ? titleEdit : titleAdd}
          </DialogTitle>
          <DialogDescription className="text-sm text-[#64748B]">
            {editingItem
              ? 'Update dish pricing, category, or description.'
              : 'Add a new dish to your live menu catalog.'}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <MenuItemForm
            key={editingItem ? editingItem.id : 'new'}
            editingItem={editingItem}
            defaultCuisine={defaultCuisine}
            defaultImage={defaultImage}
            onCancel={() => onOpenChange(false)}
            onSubmit={values => {
              onSubmit(values);
              onOpenChange(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
