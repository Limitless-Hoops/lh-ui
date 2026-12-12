import * as React from "react";
import { useRef } from "react";
import { cn } from "../../utils/index.js";
import {
  resolveFontClass,
  resolveMotionClass,
  resolveOverrideStyle,
  resolveRadiusClass,
  type LhFont,
  type LhMotion,
  type LhRadius,
  type SlotClasses,
} from "./style-props.js";

export type OtpInputVariant = "default" | "filled" | "underline";
export type OtpInputSize = "sm" | "default" | "lg";

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  error?: boolean | string;
  variant?: OtpInputVariant;
  size?: OtpInputSize;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  className?: string;
  classNames?: SlotClasses<"root" | "cell" | "error">;
  style?: React.CSSProperties;
}

const VARIANT_CLASSES: Record<OtpInputVariant, string> = {
  default:
    "border border-white/[0.1] bg-white/[0.03] hover:border-white/[0.18] focus:bg-white/[0.06]",
  filled:
    "border border-transparent bg-white/[0.07] hover:bg-white/[0.1] focus:bg-white/[0.09]",
  underline:
    "rounded-none border-0 border-b-2 border-white/[0.18] bg-transparent focus:border-(--lh-accent)",
};

const SIZE_CLASSES: Record<OtpInputSize, string> = {
  sm: "h-9 w-8 text-sm rounded-md",
  default: "h-11 w-9 sm:h-12 sm:w-10 text-base sm:text-lg rounded-lg",
  lg: "h-12 w-10 sm:h-13 sm:w-11 text-lg sm:text-xl rounded-xl",
};

export function OtpInput({
  value,
  onChange,
  length = 6,
  disabled = false,
  error,
  variant = "default",
  size = "default",
  font = "mono",
  motion = "snappy",
  radius,
  accentColor,
  className,
  classNames,
  style,
}: OtpInputProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] ?? "");

  const updateDigit = (index: number, raw: string) => {
    if (!/^[0-9]*$/.test(raw)) return;
    const digit = raw.slice(-1);
    const next = [...digits];
    next[index] = digit;
    onChange(next.join(""));

    if (digit !== "" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && digits[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text/plain")
      .replace(/[^0-9]/g, "")
      .slice(0, length);
    if (!pasted) return;

    const next = [...digits];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    onChange(next.join(""));

    const focusIndex = Math.min(pasted.length, length - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  const hasError = Boolean(error);

  return (
    <div
      style={resolveOverrideStyle({ accentColor, font, style })}
      className={cn("flex flex-col items-center gap-2", classNames?.root, className)}
    >
      <div className="flex justify-center gap-2">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={idx === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${idx + 1}`}
            aria-invalid={hasError || undefined}
            maxLength={1}
            value={digit}
            disabled={disabled}
            onChange={(e) => updateDigit(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            className={cn(
              "text-center font-semibold tabular-nums text-zinc-50 outline-none shadow-xs",
              "focus:border-(--lh-accent) focus:ring-2 focus:ring-(--lh-accent)/25",
              "disabled:cursor-not-allowed disabled:opacity-45",
              resolveMotionClass(motion),
              VARIANT_CLASSES[variant],
              SIZE_CLASSES[size],
              hasError && "border-destructive/80 focus:border-destructive focus:ring-destructive/30",
              resolveFontClass(font),
              resolveRadiusClass(radius),
              classNames?.cell,
            )}
          />
        ))}
      </div>
      {typeof error === "string" && error && (
        <p className={cn("text-xs font-medium text-red-400 lh-enter-up", classNames?.error)}>
          {error}
        </p>
      )}
    </div>
  );
}
