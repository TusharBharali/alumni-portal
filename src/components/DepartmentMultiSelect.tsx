import React, { useMemo, useState } from 'react';
import {
  TEZPUR_UNIVERSITY_DEPARTMENTS,
  TEZPUR_UNIVERSITY_SCHOOLS,
  getDepartmentById,
} from '../admin/departmentsData';

interface DepartmentMultiSelectProps {
  label?: string;
  selectedIds: string[];
  onChange: (nextIds: string[]) => void;
  defaultDeptId?: string;
  helperText?: string;
}

/**
 * Multi-department target picker for Alumni jobs and events.
 * Supports single-department, multi-department, school-wide, and 'ALL' university targeting.
 */
export const DepartmentMultiSelect: React.FC<DepartmentMultiSelectProps> = ({
  label = 'Target Departments *',
  selectedIds,
  onChange,
  defaultDeptId,
  helperText = 'Select one department, multiple departments across schools, or target All University Departments.',
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const isAllSelected = selectedIds.includes('ALL');
  const defaultDept = defaultDeptId ? getDepartmentById(defaultDeptId) : undefined;

  const normalizeSelection = (ids: string[]): string[] => {
    const unique = Array.from(new Set(ids.filter((id) => id && id !== 'ALL')));
    if (
      TEZPUR_UNIVERSITY_DEPARTMENTS.length > 0 &&
      TEZPUR_UNIVERSITY_DEPARTMENTS.every((d) => unique.includes(d.id))
    ) {
      return ['ALL'];
    }
    return unique;
  };

  const toggleDepartment = (deptId: string) => {
    if (isAllSelected) {
      const allExceptTarget = TEZPUR_UNIVERSITY_DEPARTMENTS.filter(
        (d) => d.id !== deptId
      ).map((d) => d.id);
      onChange(allExceptTarget);
      return;
    }

    if (selectedIds.includes(deptId)) {
      onChange(selectedIds.filter((id) => id !== deptId));
    } else {
      onChange(normalizeSelection([...selectedIds, deptId]));
    }
  };

  const toggleSchool = (schoolId: string) => {
    const schoolDeptIds = TEZPUR_UNIVERSITY_DEPARTMENTS.filter(
      (d) => d.schoolId === schoolId
    ).map((d) => d.id);

    if (isAllSelected) {
      const remaining = TEZPUR_UNIVERSITY_DEPARTMENTS.filter(
        (d) => d.schoolId !== schoolId
      ).map((d) => d.id);
      onChange(remaining);
      return;
    }

    const allInSchoolSelected =
      schoolDeptIds.length > 0 && schoolDeptIds.every((id) => selectedIds.includes(id));

    if (allInSchoolSelected) {
      onChange(selectedIds.filter((id) => !schoolDeptIds.includes(id)));
    } else {
      onChange(normalizeSelection([...selectedIds, ...schoolDeptIds]));
    }
  };

  const groupedSchools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEZPUR_UNIVERSITY_SCHOOLS.map((school) => {
      const departments = TEZPUR_UNIVERSITY_DEPARTMENTS.filter((dept) => {
        if (dept.schoolId !== school.id) return false;
        if (!q) return true;
        return (
          dept.name.toLowerCase().includes(q) ||
          dept.code.toLowerCase().includes(q) ||
          school.name.toLowerCase().includes(q)
        );
      });
      return { school, departments };
    }).filter((group) => group.departments.length > 0);
  }, [searchQuery]);

  const selectedCountLabel = isAllSelected
    ? `All ${TEZPUR_UNIVERSITY_DEPARTMENTS.length} Departments`
    : selectedIds.length === 0
      ? 'None Selected'
      : selectedIds.length === 1
        ? getDepartmentById(selectedIds[0])?.name || selectedIds[0]
        : `${selectedIds.length} Departments Selected`;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400">
          {label}
        </label>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border ${
            selectedIds.length === 0
              ? 'text-red-400 bg-red-950/30 border-red-900/60'
              : isAllSelected
                ? 'text-emerald-400 bg-emerald-950/30 border-emerald-900/60'
                : 'text-blue-400 bg-blue-950/30 border-blue-900/60'
          }`}
        >
          {selectedCountLabel}
        </span>
      </div>

      {/* Quick Actions Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 mb-2">
        <button
          type="button"
          onClick={() => onChange(isAllSelected ? [] : ['ALL'])}
          className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border transition-colors ${
            isAllSelected
              ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/60'
              : 'bg-[#080c14] text-neutral-300 border-neutral-800 hover:border-neutral-600'
          }`}
          style={{ borderRadius: 0 }}
        >
          {isAllSelected ? '✓ All Departments (ALL)' : 'Select All Departments'}
        </button>

        {defaultDept && (
          <button
            type="button"
            onClick={() => onChange([defaultDept.id])}
            className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border transition-colors ${
              !isAllSelected &&
              selectedIds.length === 1 &&
              selectedIds[0] === defaultDept.id
                ? 'bg-blue-600/20 text-blue-300 border-blue-500/60'
                : 'bg-[#080c14] text-neutral-300 border-neutral-800 hover:border-neutral-600'
            }`}
            style={{ borderRadius: 0 }}
          >
            My Dept ({defaultDept.code})
          </button>
        )}

        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-[#080c14] text-neutral-400 hover:text-red-300 border border-neutral-800 hover:border-red-900/60 transition-colors ml-auto"
            style={{ borderRadius: 0 }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Selected Pills Summary */}
      {!isAllSelected && selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2 p-2 bg-[#080c14] border border-neutral-800/80">
          {selectedIds.map((deptId) => {
            const dept = getDepartmentById(deptId);
            return (
              <span
                key={deptId}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-950/40 text-blue-300 border border-blue-800/60"
              >
                <span>{dept ? `${dept.code} — ${dept.name}` : deptId}</span>
                <button
                  type="button"
                  onClick={() => toggleDepartment(deptId)}
                  aria-label={`Remove ${dept?.name || deptId}`}
                  className="text-blue-300/80 hover:text-white leading-none"
                >
                  &times;
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Search + Multi-Select Checklist */}
      <div className="border border-neutral-800 bg-[#080c14]">
        <div className="border-b border-neutral-800 px-3 py-1.5 flex items-center gap-2">
          <span className="text-xs text-neutral-500">&#128269;</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search departments by name, code, or school..."
            className="w-full bg-transparent py-1 text-xs text-white placeholder-neutral-600 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[10px] uppercase tracking-wider text-neutral-500 hover:text-white"
            >
              Reset
            </button>
          )}
        </div>

        <div className="max-h-48 overflow-y-auto divide-y divide-neutral-800/70">
          {groupedSchools.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-neutral-500">
              No departments match "{searchQuery}".
            </div>
          ) : (
            groupedSchools.map(({ school, departments }) => {
              const schoolDeptIds = TEZPUR_UNIVERSITY_DEPARTMENTS.filter(
                (d) => d.schoolId === school.id
              ).map((d) => d.id);
              const allSchoolChecked =
                isAllSelected ||
                (schoolDeptIds.length > 0 &&
                  schoolDeptIds.every((id) => selectedIds.includes(id)));

              return (
                <div key={school.id}>
                  <div className="sticky top-0 z-10 flex items-center justify-between px-3 py-1.5 bg-[#0c1017] border-b border-neutral-800/80">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      {school.name} ({school.code})
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSchool(school.id)}
                      className="text-[10px] font-bold uppercase tracking-wider text-blue-400 hover:text-blue-300"
                    >
                      {allSchoolChecked ? 'Deselect School' : 'Select School'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2">
                    {departments.map((dept) => {
                      const checked = isAllSelected || selectedIds.includes(dept.id);
                      const isHomeDept = defaultDeptId === dept.id;
                      return (
                        <label
                          key={dept.id}
                          className={`flex items-center justify-between gap-2 px-3 py-2 cursor-pointer text-xs border-b border-r border-neutral-800/50 transition-colors ${
                            checked
                              ? 'bg-blue-950/20 text-white'
                              : 'text-neutral-400 hover:bg-[#101622] hover:text-neutral-200'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleDepartment(dept.id)}
                              className="h-3.5 w-3.5 shrink-0 accent-[#347fe5] cursor-pointer"
                            />
                            <span className="truncate" title={dept.name}>
                              {dept.name}
                            </span>
                          </span>
                          <span className="flex items-center gap-1 shrink-0">
                            {isHomeDept && (
                              <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 border border-amber-800/60 bg-amber-950/30 px-1 py-0.5">
                                HOME
                              </span>
                            )}
                            <span className="text-[10px] font-mono text-neutral-500">
                              {dept.code}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <p className="text-[11px] text-neutral-500 mt-1.5">{helperText}</p>
    </div>
  );
};
