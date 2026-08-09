import { forwardRef } from 'react';

/**
 * Floating-label text input, styled to match the app's glass design system.
 * Pure UI component — works with react-hook-form's `register()` spread as-is
 * (uncontrolled), no auth logic involved.
 */
const FloatingInput = forwardRef(function FloatingInput(
  { label, icon: Icon, type = 'text', error, rightElement, id, className = '', ...rest },
  ref
) {
  return (
    <div className={className}>
      <div className="relative">
        {Icon && (
          <Icon size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-loam-700/40 dark:text-parchment-200/35 pointer-events-none" />
        )}
        <input
          ref={ref}
          id={id}
          type={type}
          placeholder=" "
          className={`peer input-field placeholder-transparent ${Icon ? 'pl-10' : ''} ${rightElement ? 'pr-11' : ''} ${error ? '!border-alert-500 focus:!ring-alert-500' : ''}`}
          {...rest}
        />
        <label
          htmlFor={id}
          className={`absolute ${Icon ? 'left-10' : 'left-3.5'} top-3.5 text-sm text-loam-700/50 dark:text-parchment-200/40 transition-all duration-150 pointer-events-none
            peer-focus:-top-2.5 peer-focus:left-3 peer-focus:text-xs peer-focus:px-1.5 peer-focus:rounded peer-focus:bg-parchment-50 dark:peer-focus:bg-loam-900 peer-focus:text-sensor-600 dark:peer-focus:text-sensor-400
            peer-[&:not(:placeholder-shown)]:-top-2.5 peer-[&:not(:placeholder-shown)]:left-3 peer-[&:not(:placeholder-shown)]:text-xs peer-[&:not(:placeholder-shown)]:px-1.5 peer-[&:not(:placeholder-shown)]:rounded peer-[&:not(:placeholder-shown)]:bg-parchment-50 dark:peer-[&:not(:placeholder-shown)]:bg-loam-900`}
        >
          {label}
        </label>
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
      {error && <p className="text-xs text-alert-500 mt-1.5">{error}</p>}
    </div>
  );
});

export default FloatingInput;
