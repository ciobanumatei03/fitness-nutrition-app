"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const optionsMap = {
  height: [
    { value: "ft", label: "Feet/Inches" },
    { value: "cm", label: "Centimeters" },
  ],
  weight: [
    { value: "kg", label: "Kilograms" },
    { value: "lbs", label: "Pounds" },
  ],
};

export default function UnitSelectionModal({
  isOpen,
  onClose,
  type,
  currentUnit,
  onUnitChange,
}) {
  const [selectedUnit, setSelectedUnit] = useState(currentUnit);
  const [mounted, setMounted] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      setSelectedUnit(currentUnit);
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, currentUnit, onClose]);

  useEffect(() => {
    if (isOpen && dialogRef.current) {
      dialogRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const options = optionsMap[type];

  const handleDone = () => {
    onUnitChange(type, selectedUnit);
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-[320px] bg-white rounded-lg shadow-xl animate-fadeInScale"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
        ref={dialogRef}
      >
        <div className="flex items-center justify-between p-4 bg-[var(--primary)] text-white rounded-t-lg">
          <h2 className="text-lg font-medium">
            Change {type === "height" ? "Height" : "Weight"} Units
          </h2>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition cursor-pointer hover:bg-[rgba(255,255,255,0.1)] p-1"
            aria-label="Close modal"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="p-4 space-y-2">
          {options.map((option) => (
            <label
              key={option.value}
              className="flex items-center gap-3 cursor-pointer"
            >
              <input
                type="radio"
                name="unit"
                value={option.value}
                checked={selectedUnit === option.value}
                onChange={() => setSelectedUnit(option.value)}
                className="w-5 h-5 accent-[var(--primary)]"
              />
              <span className="text-gray-900">{option.label}</span>
            </label>
          ))}
        </div>

        <div className="flex justify-end p-4 border-t border-gray-100">
          <button
            onClick={handleDone}
            className="px-4 py-2 text-[var(--primary)] font-semibold hover:bg-[var(--primary)]/10 rounded uppercase transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
