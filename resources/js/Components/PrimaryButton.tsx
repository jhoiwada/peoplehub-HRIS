import { ButtonHTMLAttributes } from 'react';

export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...props}
            className={
                `shadow-xs inline-flex min-h-[44px] items-center justify-center rounded-lg border border-transparent bg-[#064E3B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#022C22] focus:bg-[#022C22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 active:bg-[#022C22] disabled:opacity-40 dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:focus:bg-emerald-500 dark:focus-visible:ring-emerald-400 ${
                    disabled && 'cursor-not-allowed opacity-40'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
