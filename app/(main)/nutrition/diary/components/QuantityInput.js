"use client";

export default function QuantityInput({
  quantity,
  setQuantity,
  unit,
  setUnit,
}) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium mb-1">Quantity</label>
      <div className="flex gap-2">
        <input
          name="quantity"
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          className="w-full border px-3 py-2 rounded-lg outline-none text-sm"
          placeholder="Amount"
        />
        <select
          name="unit"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="border px-3 py-2 rounded-lg text-sm"
        >
          <option value="g">g</option>
          <option value="ml">ml</option>
          <option value="pieces">pieces</option>
          <option value="servings">servings</option>
        </select>
      </div>
    </div>
  );
}
