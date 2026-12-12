import { TextField } from "@expense/ui";
import { Coins } from "lucide-react";

type Props = {
  label: string;
  hint: string;
  name: string;
  /** In the smallest unit of the currency. */
  defaultValue?: number;
  placeholder?: string;
  required?: boolean;
};

/** A text box for money. */
export function AmountField({ defaultValue, ...props }: Props) {
  return (
    <TextField
      icon={<Coins />}
      inputMode="decimal"
      autoComplete="off"
      defaultValue={defaultValue && defaultValue / 100}
      {...props}
    />
  );
}
