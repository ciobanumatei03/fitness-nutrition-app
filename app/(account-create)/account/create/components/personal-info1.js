"use client";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Select from "@/components/ui/select";
import Input from "@/components/ui/input";
import { COUNTRIES } from "@/lib/countries";
import NextButton from "@/components/ui/next-button";
import { useActionState } from "react";
import { submitPersonalInfo1 } from "../../actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export default function PersonalInfo1Form({ step }) {
  const router = useRouter();
  const [selectedSex, setSelectedSex] = useState("");
  const [state, formAction] = useActionState(
    submitPersonalInfo1.bind(null, step),
    {
      sex: "",
      dob: "",
      country: "Romania",
      errors: {},
    }
  );

  useEffect(() => {
    if (state.sex) {
      setSelectedSex(state.sex);
    }
  }, [state.sex]);

  useEffect(() => {
    if (state.success) {
      router.push(state.redirect);
    }
  }, [state.success, state.redirect, router]);

  return (
    <form action={formAction} className="space-y-8 p-6 text-white">
      <div>
        <label className="font-bold text-lg mb-4 block">
          Please select which sex we should use to calculate your calorie needs.
        </label>
        <RadioGroup
          value={selectedSex}
          onValueChange={setSelectedSex}
          className="space-y-3"
        >
          {[
            { value: "male", label: "Male" },
            { value: "female", label: "Female" },
          ].map((option) => (
            <label
              key={option.value}
              htmlFor={option.value}
              className={cn(
                "relative flex items-start space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-300 hover:shadow-md",
                selectedSex === option.value
                  ? "border-[var(--secondary)] bg-[rgba(255,255,255,0.1)] shadow-lg scale-[1.02]"
                  : "border-gray-600 hover:border-gray-500 bg-[rgba(255,255,255,0.05)]"
              )}
            >
              <RadioGroupItem
                value={option.value}
                id={option.value}
                className="mt-1"
              />
              <div className="flex-1 min-w-0">
                <span className="block text-lg font-medium text-white">
                  {option.label}
                </span>
              </div>
            </label>
          ))}
        </RadioGroup>
        {selectedSex && <input type="hidden" name="sex" value={selectedSex} />}
        {state.errors?.sex && (
          <p className="text-red-400 text-sm mt-1">{state.errors.sex}</p>
        )}
      </div>

      <div>
        <label className="font-bold text-lg mb-2 block">
          When were you born?
        </label>
        <Input
          label="mm/dd/yyyy"
          name="dob"
          type="date"
          value={state.dob}
          error={state.errors?.dob}
        />
      </div>

      <div>
        <label className="font-bold text-lg mb-2 block">
          Where do you live?
        </label>
        <Select name="country" options={COUNTRIES} defaultValue="Romania" />
        {state.errors?.country && (
          <p className="text-red-400 text-sm mt-1">{state.errors.country}</p>
        )}
      </div>

      <div className="mt-10">
        <p className="text-sm text-gray-300 mb-0 text-center">
          We use this information to calculate an accurate calorie goal for you.
        </p>

        <NextButton text="Next" />
      </div>
    </form>
  );
}
