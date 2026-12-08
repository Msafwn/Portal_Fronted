import React from 'react';

export const RoleSelector = ({ children, className = '' }) => {
  return (
    <div className={`mb-2 ${className}`}>
      {children}
    </div>
  );
};

const Label = ({ children = 'SELECT YOUR ROLE', className = '' }) => {
  return (
    <label className={`block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 ${className}`}>
      {children}
    </label>
  );
};

const Group = ({ children, className = '' }) => {
  return (
    <div className={`grid grid-cols-4 gap-1.5 sm:gap-2 ${className}`}>
      {children}
    </div>
  );
};

const Item = ({ isSelected, onClick, icon: Icon, label, className = '' }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-0.5 sm:gap-1 py-1.5 px-1 sm:px-2 rounded-lg border text-center transition-all cursor-pointer ${
        isSelected
          ? 'bg-blue-600 text-white border-blue-600 shadow-xs font-bold'
          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 font-semibold'
      } ${className}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />}
      <span className="text-[10.5px] sm:text-[11px] leading-tight">{label}</span>
    </button>
  );
};

RoleSelector.Label = Label;
RoleSelector.Group = Group;
RoleSelector.Item = Item;

export default RoleSelector;
