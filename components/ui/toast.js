"use client";

import React, { useEffect, useRef, useState } from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { X } from "lucide-react";

function cn(...args) {
  return args.filter(Boolean).join(" ");
}

export const ToastProvider = ToastPrimitives.Provider;

export const ToastViewport = React.forwardRef(
  ({ className, ...props }, ref) => (
    <ToastPrimitives.Viewport
      ref={ref}
      className={cn(
        "fixed top-32 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
        className
      )}
      {...props}
    />
  )
);
ToastViewport.displayName = "ToastViewport";

export const Toast = React.forwardRef(
  (
    { className, variant = "default", duration = 4000, onOpenChange, ...props },
    ref
  ) => {
    const [open, setOpen] = useState(true);
    const [progress, setProgress] = useState(100);
    const intervalRef = useRef();

    useEffect(() => {
      if (open) {
        let pct = 100;
        intervalRef.current = setInterval(() => {
          pct -= 100 / (duration / 40);
          setProgress(Math.max(pct, 0));
          if (pct <= 0) {
            setOpen(false);
            clearInterval(intervalRef.current);
            if (onOpenChange) onOpenChange(false);
          }
        }, 40);
        return () => clearInterval(intervalRef.current);
      }
    }, [open, duration, onOpenChange]);

    return (
      <ToastPrimitives.Root
        ref={ref}
        open={open}
        onOpenChange={setOpen}
        className={cn(
          "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border border-slate-200 p-6 pr-8 shadow-lg transition-all bg-green-300 text-slate-950",
          className
        )}
        {...props}
      >
        {/* Timer bar */}
        <div
          className="absolute left-0 top-0 h-1 bg-green-500 transition-all"
          style={{ width: `${progress}%` }}
        />
        {props.children}
        <ToastClose />
      </ToastPrimitives.Root>
    );
  }
);
Toast.displayName = "Toast";

export const ToastAction = React.forwardRef(({ className, ...props }, ref) => (
  <ToastPrimitives.Action
    ref={ref}
    className={cn(
      "inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-transparent px-3 text-sm font-medium ring-offset-white transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
      className
    )}
    {...props}
  />
));
ToastAction.displayName = "ToastAction";

export const ToastClose = React.forwardRef(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={cn(
      "absolute right-2 top-2 rounded-md p-1 text-slate-950/50 opacity-0 transition-opacity hover:text-slate-950 focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100",
      className
    )}
    {...props}
  >
    <X className="h-4 w-4" />
  </ToastPrimitives.Close>
));
ToastClose.displayName = "ToastClose";

export const ToastTitle = React.forwardRef(({ className, ...props }, ref) => (
  <ToastPrimitives.Title
    ref={ref}
    className={cn("text-sm font-semibold", className)}
    {...props}
  />
));
ToastTitle.displayName = "ToastTitle";

export const ToastDescription = React.forwardRef(
  ({ className, ...props }, ref) => (
    <ToastPrimitives.Description
      ref={ref}
      className={cn("text-sm opacity-90", className)}
      {...props}
    />
  )
);
ToastDescription.displayName = "ToastDescription";
