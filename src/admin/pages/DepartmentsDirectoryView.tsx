import React from 'react';
import { TEZPUR_UNIVERSITY_SCHOOLS, TEZPUR_UNIVERSITY_DEPARTMENTS } from '../departmentsData';
import { useAdminStore } from '../adminStore';

interface DepartmentsDirectoryViewProps {
  onOpenCreateSubAdmin: (departmentId?: string) => void;
}

export const DepartmentsDirectoryView: React.FC<DepartmentsDirectoryViewProps> = ({
  onOpenCreateSubAdmin,
}) => {
  const { currentUser, users, alumni } = useAdminStore();
  const isSuper = currentUser?.role === 'SUPER_ADMIN';

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1">
            Official Academic Departments Directory
          </h1>
          <p className="text-xs text-neutral-400">
            Official structure from Tezpur University (tezu.ernet.in) encompassing 4 Schools and 32 Departments & Centres.
          </p>
        </div>
        {isSuper && (
          <button
            type="button"
            onClick={() => onOpenCreateSubAdmin()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 transition-colors cursor-pointer border-0 flex items-center gap-2"
            style={{ borderRadius: 0 }}
          >
            <span>+</span> Assign Department Admin
          </button>
        )}
      </div>

      <div className="flex flex-col gap-6">
        {TEZPUR_UNIVERSITY_SCHOOLS.map((school) => {
          const depts = TEZPUR_UNIVERSITY_DEPARTMENTS.filter((d) => d.schoolId === school.id);

          return (
            <div key={school.id} className="bg-[#0c1017] border border-neutral-800 p-5" style={{ borderRadius: 0 }}>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-800">
                <div>
                  <h2 className="text-base font-bold text-white tracking-wide">
                    {school.name}
                  </h2>
                  <span className="text-[11px] text-blue-400 font-semibold uppercase tracking-wider">
                    School Code: {school.code} &middot; {depts.length} Constituent Departments &amp; Centres
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {depts.map((dept) => {
                  const assignedSubAdmin = users.find(
                    (u) => u.role === 'DEPT_ADMIN' && u.departmentId === dept.id
                  );
                  const deptAlumni = alumni.filter((a) => a.departmentId === dept.id);
                  const isUserDept = currentUser?.departmentId === dept.id;

                  return (
                    <div
                      key={dept.id}
                      className={`p-3.5 border transition-colors flex flex-col justify-between ${
                        isUserDept
                          ? 'bg-blue-950/30 border-blue-500/50'
                          : 'bg-[#080b11] border-neutral-800 hover:border-neutral-700'
                      }`}
                      style={{ borderRadius: 0 }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <h3 className="font-bold text-xs text-white leading-snug">
                            {dept.name}
                          </h3>
                          <span className="text-[10px] font-bold text-neutral-400 bg-neutral-800 px-1.5 py-0.5">
                            {dept.code}
                          </span>
                        </div>

                        {/* Admin status */}
                        <div className="text-[11px] mb-2.5">
                          {assignedSubAdmin ? (
                            <span className="text-emerald-400 font-medium flex items-center gap-1">
                              <span>Admin:</span>
                              <span>{assignedSubAdmin.name}</span>
                            </span>
                          ) : (
                            <span className="text-neutral-500 italic">No appointed admin</span>
                          )}
                        </div>

                        {/* Programs */}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {dept.degreesOffered.map((deg) => (
                            <span
                              key={deg}
                              className="text-[10px] bg-[#121824] border border-neutral-800 text-neutral-400 px-1.5 py-0.5"
                            >
                              {deg}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Footer count & assign button */}
                      <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[11px]">
                        <span className="text-neutral-400 font-medium">
                          {deptAlumni.length} Alumni Registered
                        </span>
                        {isSuper && !assignedSubAdmin && (
                          <button
                            type="button"
                            onClick={() => onOpenCreateSubAdmin(dept.id)}
                            className="text-[10px] bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white px-2 py-0.5 border border-blue-500/30 cursor-pointer"
                            style={{ borderRadius: 0 }}
                          >
                            + Assign Admin
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DepartmentsDirectoryView;

