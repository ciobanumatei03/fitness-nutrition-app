import Radio from "../ui/radio";
import RadioGroup from "../ui/radio-group";
import Select from "../ui/select";
import Input from "../ui/input";
import { COUNTRIES } from "@/lib/countries";
import NextButton from "../ui/next-button";
export default function PersonalInfo1Form() {
  return (
    <form className="space-y-8 p-6">
      <div>
        <label className="font-bold text-lg mb-2 block">
          Please select which sex we should use to calculate your calorie needs.
        </label>
        <RadioGroup name="sex" className="flex gap-6 mb-2">
          <Radio value="male" label="Male" name="sex" />
          <Radio value="female" label="Female" name="sex" />
        </RadioGroup>
      </div>

      <div>
        <label className="font-bold text-lg mb-2 block">
          When were you born?
        </label>
        <Input label="mm/dd/yyyy" name="dob" type="date" />
      </div>

      <div>
        <label className="font-bold text-lg mb-2 block">
          Where do you live?
        </label>
        <Select name="country" options={COUNTRIES} defaultValue="Romania" />
      </div>

      <div className="mt-10">
        <p className="text-sm text-gray-300 mb-0 text-center">
          We use this information to calculate an accurate calorie goal for you.
        </p>

        <NextButton />
      </div>
    </form>
  );
}
