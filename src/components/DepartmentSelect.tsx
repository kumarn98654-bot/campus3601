import React, { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

interface DepartmentSelectProps {
  value: string;
  onChange: (department: string) => void;
}

export function DepartmentSelect({ value, onChange }: DepartmentSelectProps) {
  const { state, addDepartment } = useCampus();
  const [adding, setAdding] = useState(false);
  const [newDept, setNewDept] = useState('');

  const handleAdd = (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();
    const trimmed = newDept.trim();
    if (!trimmed) return;
    const added = addDepartment(trimmed);
    const match = state.departments.find(
      (d) => d.toLowerCase() === trimmed.toLowerCase(),
    );
    onChange(added ? trimmed : match ?? trimmed);
    setNewDept('');
    setAdding(false);
  };

  if (adding) {
    return (
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          value={newDept}
          onChange={(e) => setNewDept(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd(e);
            } else if (e.key === 'Escape') {
              setAdding(false);
              setNewDept('');
            }
          }}
          placeholder="e.g. BCA, MCA, Hostel Mgmt"
          autoFocus
          className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-blue-500 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          aria-label="Confirm new department"
          className="p-2 rounded-lg bg-blue-700 text-white hover:bg-blue-600 shrink-0"
        >
          <Check className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setAdding(false);
            setNewDept('');
          }}
          aria-label="Cancel adding department"
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
      >
        {state.departments.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => setAdding(true)}
        title="Add a new department"
        aria-label="Add new department"
        className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>New</span>
      </button>
    </div>
  );
}
