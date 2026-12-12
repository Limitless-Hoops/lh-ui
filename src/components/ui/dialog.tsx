import * as React from "react";
import { useCallback, useEffect, useRef } from "react";
import { cn } from "../../utils/index.js";
import { closeTopLayer } from "./motion-utils.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  resolveRadiusClass,
  type LhFont,
  type LhRadius,
  type SlotClasses,
  type SlotStyles,
} from "./style-props.js";

export type DialogVariant = "default" | "glass" | "solid" | "danger";
export type DialogSize = "sm" | "md" | "lg" | "xl" | "full";
export type DialogMotion = "snappy" | "spring" | "fade" | "none";

export interface DialogProps extends React.DialogHTMLAttributes<HTMLDialogElement> {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  variant?: DialogVariant;
  size?: DialogSize;
  motion?: DialogMotion;
  font?: LhFont;
  radius?: LhRadius;
  accentColor?: string;
  showCloseButton?: boolean;
  classNames?: SlotClasses<
    "dialog" | "panel" | "header" | "title" | "description" | "body" | "closeButton"
  >;
  styles?: SlotStyles<"dialog" | "panel">;
}

const VARIANT_CLASSES: Record<DialogVariant, string> = {
  default:
    "border border-white/[0.1] bg-[#121216]/95 text-zinc-100 backdrop-blur-xl shadow-(--shadow-elevated)",
  glass:
    "border border-white/[0.12] bg-black/75 text-zinc-100 backdrop-blur-2xl shadow-(--shadow-elevated)",
  solid:
    "border border-white/[0.09] bg-surface text-zinc-100 shadow-(--shadow-elevated)",
  danger:
    "border border-red-500/25 bg-[#150d0e]/95 text-zinc-100 backdrop-blur-xl shadow-(--shadow-elevated)",
};

const SIZE_CLASSES: Record<DialogSize, string> = {
  sm: "w-[calc(100vw-2rem)] max-w-sm",
  md: "w-[calc(100vw-2rem)] max-w-md",
  lg: "w-[calc(100vw-2rem)] max-w-lg",
  xl: "w-[calc(100vw-2rem)] max-w-2xl",
  full: "w-[calc(100vw-2rem)] max-w-4xl",
};

const Dialog = React.forwardRef<HTMLDialogElement, DialogProps>(
  (
    {
      isOpen,
      onClose,
      title,
      description,
      variant = "default",
      size = "md",
      motion = "snappy",
      font,
      radius,
      accentColor,
      showCloseButton = true,
      children,
      className,
      classNames,
      styles,
      style,
      ...props
    },
    ref,
  ) => {
    const internalRef = useRef<HTMLDialogElement | null>(null);

    const setRefs = useCallback(
      (node: HTMLDialogElement | null) => {
        internalRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    const requestClose = useCallback(() => {
      const dialog = internalRef.current;
      if (!dialog) {
        onClose();
        return;
      }
      void closeTopLayer(dialog).then(() => {
        onClose();
      });
    }, [onClose]);

    useEffect(() => {
      const dialog = internalRef.current;
      if (!dialog) return;

      if (isOpen && !dialog.open) {
        dialog.removeAttribute("data-closing");
        dialog.showModal();
      } else if (!isOpen && dialog.open) {
        void closeTopLayer(dialog);
      }
    }, [isOpen]);

    useEffect(() => {
      const dialog = internalRef.current;
      if (!dialog) return;

      const handleCancel = (e: Event) => {
        e.preventDefault();
        requestClose();
      };

      dialog.addEventListener("cancel", handleCancel);
      return () => dialog.removeEventListener("cancel", handleCancel);
    }, [requestClose]);

    const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
      if (e.target === e.currentTarget) {
        requestClose();
      }
    };

    const dialogStyle = resolveOverrideStyle({
      accentColor,
      font,
      style: { ...(styles?.dialog ?? {}), ...(style ?? {}) },
    });

    return (
      <dialog
        ref={setRefs}
        data-motion={motion}
        onClick={handleBackdropClick}
        style={dialogStyle}
        className={cn(
          "lh-dialog fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl p-0",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          resolveFontClass(font),
          resolveRadiusClass(radius),
          classNames?.dialog,
          className,
        )}
        {...props}
      >
        <div
          style={styles?.panel}
          className={cn("relative w-full p-5 sm:p-6", classNames?.panel)}
        >
          {showCloseButton && (
            <button
              type="button"
              onClick={requestClose}
              aria-label="Close dialog"
              className={cn(
                "absolute right-3.5 top-3.5 inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--lh-accent)/60 cursor-pointer",
                classNames?.closeButton,
              )}
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {(title || description) && (
            <div className={cn("mb-4 pr-7", classNames?.header)}>
              {title && (
                <h2
                  className={cn(
                    "text-base sm:text-lg font-semibold tracking-tight text-zinc-50",
                    classNames?.title,
                  )}
                >
                  {title}
                </h2>
              )}
              {description && (
                <p className={cn("mt-1 text-xs sm:text-sm text-zinc-400", classNames?.description)}>
                  {description}
                </p>
              )}
            </div>
          )}

          <div className={cn(classNames?.body)}>{children}</div>
        </div>
      </dialog>
    );
  },
);
Dialog.displayName = "Dialog";

export { Dialog };
