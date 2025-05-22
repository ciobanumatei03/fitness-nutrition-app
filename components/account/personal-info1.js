"use client";
import Radio from "@/components/ui/radio";
import RadioGroup from "@/components/ui/radio-group";
import Select from "@/components/ui/select";
import Input from "@/components/ui/input";
import { COUNTRIES } from "@/lib/countries";
import NextButton from "@/components/ui/next-button";
import { useActionState } from "react";
import { submitPersonalInfo1 } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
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

  const handleSexChange = (value) => {
    setSelectedSex(value);
  };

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
        <label className="font-bold text-lg mb-2 block">
          Please select which sex we should use to calculate your calorie needs.
        </label>
        <RadioGroup name="sex" className="flex gap-6 mb-2">
          <Radio
            value="male"
            label="Male"
            checked={selectedSex === "male"}
            onChange={(e) => handleSexChange(e.target.value)}
          />
          <Radio
            value="female"
            label="Female"
            checked={selectedSex === "female"}
            onChange={(e) => handleSexChange(e.target.value)}
          />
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
