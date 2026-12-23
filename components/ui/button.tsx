import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-sm text-sm font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-burgundy text-white hover:bg-burgundy-dark",
        outline: "border border-burgundy text-burgundy hover:bg-burgundy hover:text-white",
        gold: "bg-gold text-brown hover:bg-gold-dark hover:text-white",
        whatsapp: "bg-[#1f7a4d] text-white hover:bg-[#186540]",
        ghost: "text-brown hover:bg-brown/5",
        danger: "border border-red-700 text-red-700 hover:bg-red-700 hover:text-white",
      },
      size: { sm: "h-9 px-3", md: "h-11 px-5", lg: "h-12 px-7 text-base" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
