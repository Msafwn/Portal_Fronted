import React, { createContext, useContext, useState, forwardRef, useRef, useImperativeHandle, useCallback } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const InputContext = createContext(null);

export const InputField = ({ children, className = '' }) => {
  return (
    <InputContext.Provider value={{}}>
      <div className={`space-y-0.5 ${className}`}>
        {children}
      </div>
    </InputContext.Provider>
  );
};

const Label = ({ children, required = false, className = '' }) => {
  return (
    <label className={`block text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1 ${className}`}>
      {children} {required && <span className="text-rose-500">*</span>}
    </label>
  );
};

const Control = forwardRef(
  (
    {
      icon: Icon,
      type = 'text',
      placeholder,
      registration,
      error,
      autoComplete,
      className = '',
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const internalInputRef = useRef(null);

    // forwardRef: Parent component can directly access the DOM input element (e.g. .focus())
    useImperativeHandle(ref, () => internalInputRef.current);

    // useCallback: Memoized toggle handler for password visibility button
    const togglePasswordVisibility = useCallback(() => {
      setShowPassword((prev) => !prev);
    }, []);

    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

    // React Hook Form ref interoperability
    const { ref: regRef, ...restRegistration } = registration || {};

    return (
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
            <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
          </div>
        )}
        <input
          ref={(element) => {
            internalInputRef.current = element;
            if (typeof regRef === 'function') {
              regRef(element);
            }
          }}
          type={inputType}
          placeholder={placeholder}
          autoComplete={autoComplete}
          {...restRegistration}
          {...props}
          className={`w-full bg-white border rounded-lg text-xs text-slate-800 placeholder-slate-400 transition-colors focus:outline-none focus:ring-1.5 focus:ring-blue-600 focus:border-blue-600 ${
            Icon ? 'pl-8' : 'pl-2.5'
          } ${isPassword ? 'pr-8' : 'pr-2.5'} py-1.5 sm:py-1.5 ${
            error ? 'border-rose-400 ring-1 ring-rose-400' : 'border-slate-200 hover:border-slate-300'
          } ${className}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <Eye className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>
        )}
      </div>
    );
  }
);

Control.displayName = 'InputField.Control';

const Error = ({ message }) => {
  if (!message) return null;
  return <p className="text-[10px] 2xl:text-xs 3xl:text-sm text-rose-500 font-medium leading-tight mt-0.5 2xl:mt-1">{message}</p>;
};

InputField.Label = Label;
InputField.Control = Control;
InputField.Error = Error;

export default InputField;
