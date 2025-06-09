"use client";

import Input from "@/components/ui/input";
import { useState } from "react";
import HeightInput from "./height-input";
import WeightInput from "./weight-input";
import UnitSelectionModal from "./unit-selection-modal";
import NextButton from "@/components/ui/next-button";
import { useActionState } from "react";
import { submitPersonalInfo2 } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function PersonalInfo2Form({ step }) {
  const router = useRouter();
  const [units, setUnits] = useState({
    height: "cm",
    weight: "kg",
  });

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");

  const [state, formAction] = useActionState(
    submitPersonalInfo2.bind(null, step),
    {
      errors: {},
      height: "",
      heightFeet: "",
      heightInches: "",
      goalWeight: "",
      weight: "",
    }
  );

  useEffect(() => {
    if (state.success) {
      router.push(state.redirect);
      router.refresh();
    }
  }, [state.success, state.redirect, router]);

  function handleUnitChange(type, newUnit) {
    setUnits((prev) => ({
      ...prev,
      [type]: newUnit,
    }));
    setShowModal(false);
  }

  function openModal(type) {
    setModalType(type);
    setShowModal(true);
  }

  return (
    <form action={formAction} className="space-y-8">
      <HeightInput
        units={units}
        onUnitChange={(type) => openModal(type)}
        error={state.errors?.height}
        cmValue={state.height}
        feetValue={state.heightFeet}
        inchesValue={state.heightInches}
      />
      <WeightInput
        units={units}
        onUnitChange={(type) => openModal(type)}
        error={state.errors?.weight}
        value={state.weight}
      />

      <div>
        <label className="font-bold text-lg mb-2 block">
          What&apos;s your goal weight?
        </label>
        <Input
          name="goal-weight"
          type="number"
          placeholder="Goal weight"
          label={`Goal weight (${units.weight})`}
          error={state.errors?.["goal-weight"]}
          value={state["goal-weight"]}
        />
        <p className="text-sm text-gray-300 mt-1">
          This doesn&apos;t affect your daily calorie goal and you can always
          change it later.
        </p>
      </div>

      <NextButton text="Next" />

      <UnitSelectionModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        type={modalType}
        currentUnit={units[modalType]}
        onUnitChange={handleUnitChange}
      />
    </form>
  );
}
