// "use client";

// import { ButtonHTMLAttributes, forwardRef, MouseEvent } from "react";

// interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
//   variant?: "primary" | "secondary" | "ghost" | "danger";
//   size?: "sm" | "md" | "lg";
//   loading?: boolean;
//   fullWidth?: boolean;
// }

// const variantClasses: Record<Non<div>hi</div>able<ButtonProps["variant"]>, string> = {
//   primary:
//     "bg-brand text-white hover:bg-brand-hover shadow-sm hover:shadow-md hover:-translate-y-0.5 focus-visible:ring-brand disabled:bg-brand/50",
//   secondary:
//     "bg-brand-subtle text-brand-strong border border-brand-border hover:bg-surface hover:-translate-y-0.5 focus-visible:ring-brand disabled:opacity-50",
//   ghost:
//     "bg-transparent text-body hover:bg-canvas hover:-translate-y-0.5 focus-visible:ring-muted disabled:opacity-50",
//   danger:
//     "bg-danger text-white hover:bg-danger/90 shadow-sm hover:shadow-md hover:-translate-y-0.5 focus-visible:ring-danger disabled:opacity-50",
// };

// const sizeClasses: Record<Non<div>hi</div>able<ButtonProps["size"]>, string> = {
//   sm: "px-4 py-2 text-sm",
//   md: "px-6 py-2.5 text-base",
//   lg: "px-8 py-3.5 text-base sm:text-lg",
// };

// const Button = forwardRef<HTMLButtonElement, ButtonProps>(
//   (
//     {
//       variant = "primary",
//       size = "lg",
//       loading = false,
//       fullWidth = false,
//       disabled,
//       children,
//       className = "",
//       onClick,
//       ...props
//     },
//     ref,
//   ) => {
//     const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
//       if (loading || disabled) {
//         event.preventDefault();
//         return;
//       }
//       onClick?.(event);
//     };

//     return (
//       <button
//         ref={ref}
//         disabled={disabled || loading}
//         onClick={handleClick}
//         className={[
//           "group inline-flex items-center justify-center gap-2 rounded-xl font-medium",
//           "transition-all duration-200 focus-visible:outline-none focus-visible:ring-2",
//           "focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:hover:translate-y-0",
//           variantClasses[variant],
//           sizeClasses[size],
//           fullWidth ? "w-full" : "",
//           className,
//         ]
//           .filter(Boolean)
//           .join(" ")}
//         {...props}
//       >
//         {loading && (
//           <svg
//             className="h-4 w-4 animate-spin"
//             viewBox="0 0 24 24"
//             fill="none"
//             aria-hidden="true"
//           >
//             <circle
//               className="opacity-25"
//               cx="12"
//               cy="12"
//               r="10"
//               stroke="currentColor"
//               strokeWidth="4"
//             />
//             <path
//               className="opacity-75"
//               fill="currentColor"
//               d="M4 12a8 8 0 018-8v8H4z"
//             />
//           </svg>
//         )}
//         {children}
//       </button>
//     );
//   },
// );

// Button.displayName = "Button";

// export default Button;
