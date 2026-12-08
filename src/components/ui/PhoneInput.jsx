import React, { forwardRef, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';

export const COUNTRIES = [
  { code: '+92', short: 'PK', flag: '🇵🇰', name: 'Pakistan', placeholder: '300 1234567' },
  { code: '+971', short: 'AE', flag: '🇦🇪', name: 'UAE', placeholder: '50 123 4567' },
  { code: '+966', short: 'SA', flag: '🇸🇦', name: 'Saudi Arabia', placeholder: '50 123 4567' },
  { code: '+1', short: 'US', flag: '🇺🇸', name: 'USA', placeholder: '555 123 4567' },
  { code: '+44', short: 'UK', flag: '🇬🇧', name: 'UK', placeholder: '7911 123456' },
  { code: '+974', short: 'QA', flag: '🇶🇦', name: 'Qatar', placeholder: '3312 3456' },
  { code: '+968', short: 'OM', flag: '🇴🇲', name: 'Oman', placeholder: '9123 4567' },
  { code: '+965', short: 'KW', flag: '🇰🇼', name: 'Kuwait', placeholder: '9123 4567' },
  { code: '+49', short: 'DE', flag: '🇩🇪', name: 'Germany', placeholder: '151 12345678' },
  { code: '+61', short: 'AU', flag: '🇦🇺', name: 'Australia', placeholder: '412 345 678' },
  { code: '+90', short: 'TR', flag: '🇹🇷', name: 'Turkey', placeholder: '532 123 4567' },
  { code: '+60', short: 'MY', flag: '🇲🇾', name: 'Malaysia', placeholder: '12 345 6789' },
  { code: '+91', short: 'IN', flag: '🇮🇳', name: 'India', placeholder: '98765 43210' },
  { code: '+880', short: 'BD', flag: '🇧🇩', name: 'Bangladesh', placeholder: '1712 345678' },
];

export const PhoneInput = forwardRef(
  (
    {
      countryCode = '+92',
      onCountryCodeChange,
      label = 'PHONE NUMBER',
      required = false,
      registration,
      error,
      className = '',
      ...props
    },
    ref
  ) => {
    const selectedCountry = useMemo(() => {
      return COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[0];
    }, [countryCode]);

    return (
      <div className={`space-y-0.5 ${className}`}>
        {label && (
          <label className="block text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
        )}

        <div
          className={`flex rounded-lg border bg-white transition-colors focus-within:ring-1.5 focus-within:ring-blue-600 focus-within:border-blue-600 overflow-hidden ${
            error ? 'border-rose-400 ring-1 ring-rose-400' : 'border-slate-200 hover:border-slate-300'
          }`}
        >
          {/* Country Dial Code Dropdown */}
          <div className="relative flex items-center bg-slate-50 border-r border-slate-200">
            <select
              value={countryCode}
              onChange={(e) => onCountryCodeChange && onCountryCodeChange(e.target.value)}
              className="bg-transparent hover:bg-slate-100 text-slate-700 text-xs font-semibold pl-2 pr-5 py-1.5 focus:outline-none cursor-pointer appearance-none"
              aria-label="Select Country Code"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code + c.name} value={c.code}>
                  {c.short} {c.code}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-slate-400 absolute right-1.5 pointer-events-none" />
          </div>

          {/* National Number Input */}
          <input
            ref={ref}
            type="tel"
            placeholder={selectedCountry.placeholder}
            {...registration}
            {...props}
            className="w-full text-xs text-slate-800 placeholder-slate-400 px-2.5 py-1.5 focus:outline-none bg-transparent"
          />
        </div>

        {error && (
          <p className="text-[10px] text-rose-500 font-medium leading-tight mt-0.5">
            {error}
          </p>
        )}
      </div>
    );
  }
);

PhoneInput.displayName = 'PhoneInput';

export default PhoneInput;
