import {
    forwardRef,
    InputHTMLAttributes,
    useEffect,
    useImperativeHandle,
    useRef,
} from 'react';

export default forwardRef(function TextInput(
    {
        type = 'text',
        className = '',
        isFocused = false,
        ...props
    }: InputHTMLAttributes<HTMLInputElement> & { isFocused?: boolean },
    ref,
) {
    const localRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    return (
        <input
            {...props}
            type={type}
            className={
                'min-h-[44px] rounded-lg border-slate-300 bg-white text-slate-900 shadow-sm focus:border-[#064E3B] focus:ring-[#064E3B] dark:border-slate-700 dark:bg-[#111C18] dark:text-slate-100 dark:focus:border-emerald-400 dark:focus:ring-emerald-400 ' +
                className
            }
            ref={localRef}
        />
    );
});
