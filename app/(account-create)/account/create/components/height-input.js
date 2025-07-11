import Input from "@/components/ui/input";

export default function HeightInput({
  units,
  onUnitChange,
  error,
  cmValue,
  feetValue,
  inchesValue,
}) {
  return (
    <div>
      <label className="font-bold text-lg mb-2 block">How tall are you?</label>
      <input type="hidden" name="height_unit" value={units.height} />
      <div className="flex gap-4">
        {units.height === "cm" ? (
          <Input
            name="height"
            type="number"
            label="Height"
            placeholder={`Height (${units.height})`}
            error={error}
            value={cmValue}
          />
        ) : (
          <>
            <Input
              name="heightFeet"
              type="number"
              label="Feet"
              placeholder="Height (feet)"
              value={feetValue}
            />
            <Input
              name="heightInches"
              type="number"
              label="Inches"
              placeholder="Height (inches)"
              value={inchesValue}
            />
          </>
        )}
      </div>
      {units.height === "ft" && error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
      <button
        type="button"
        onClick={() => onUnitChange("height")}
        className="text-sm text-blue-400 cursor-pointer hover:text-blue-500 mt-2"
      >
        Change units to {units.height === "cm" ? "feet" : "centimeters"}
      </button>
    </div>
  );
}
