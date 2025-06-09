import Input from "@/components/ui/input";

export default function WeightInput({ units, onUnitChange, error, value }) {
  return (
    <div>
      <label className="font-bold text-lg mb-2 block">
        How much do you weigh?
      </label>
      <input type="hidden" name="weight_unit" value={units.weight} />
      <Input
        name="weight"
        type="number"
        label="Weight"
        placeholder={`Current weight (${units.weight})`}
        error={error}
        value={value}
      />
      <button
        className="text-sm text-blue-400 cursor-pointer hover:text-blue-500 mt-2"
        type="button"
        onClick={() => onUnitChange("weight")}
      >
        Change units to {units.weight === "kg" ? "pounds" : "kilograms"}
      </button>
    </div>
  );
}
