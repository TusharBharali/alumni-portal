import React, { useMemo, useState } from 'react';
import { useAlumniStore } from '../alumniStore';
import { TEZPUR_UNIVERSITY_DEPARTMENTS } from '../../admin/departmentsData';

export const AlumniDirectoryView: React.FC = () => {
  const { currentAlumni, alumniList } = useAlumniStore();
  const [selectedDeptId, setSelectedDeptId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const verifiedAlumni = useMemo(
    () => alumniList.filter((a) => a.status === 'APPROVED'),
    [alumniList]
  );

  const filteredAlumni = useMemo(() => {
    return verifiedAlumni.filter((a) => {
      if (selectedDeptId !== 'ALL' && a.departmentId !== selectedDeptId) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          a.fullName.toLowerCase().includes(q) ||
          a.batch.toLowerCase().includes(q) ||
          a.currentOrganization.toLowerCase().includes(q) ||
          a.currentDesignation.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q) ||
          a.departmentName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [verifiedAlumni, selectedDeptId, searchQuery]);

  if (!currentAlumni) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white mb-1">
            Verified Alumni Directory
          </h1>
          <p className="text-xs text-neutral-400">
            Reconnect with batchmates, department peers, and Tezpur University graduates across industries and cities.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setSelectedDeptId(selectedDeptId === currentAlumni.departmentId ? 'ALL' : currentAlumni.departmentId)
          }
          className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border cursor-pointer ${
            selectedDeptId === currentAlumni.departmentId
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-[#121824] text-neutral-300 border-neutral-700 hover:text-white'
          }`}
          style={{ borderRadius: 0 }}
        >
          {selectedDeptId === currentAlumni.departmentId ? 'Showing My Department' : 'Filter: My Department'}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#0c1017] border border-neutral-800 p-3 flex flex-col md:flex-row gap-3 items-center justify-between">
        <input
          type="text"
          placeholder="Search peers by name, batch, company, city..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full md:w-80 bg-[#121824] border border-neutral-700 text-white px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
          style={{ borderRadius: 0 }}
        />

        <select
          value={selectedDeptId}
          onChange={(e) => setSelectedDeptId(e.target.value)}
          className="w-full md:w-72 bg-[#121824] border border-neutral-700 text-white text-xs px-3 py-2 focus:outline-none focus:border-blue-500"
          style={{ borderRadius: 0 }}
        >
          <option value="ALL">All Departments ({verifiedAlumni.length})</option>
          {TEZPUR_UNIVERSITY_DEPARTMENTS.map((dept) => (
            <option key={dept.id} value={dept.id}>
              {dept.name}
            </option>
          ))}
        </select>
      </div>

      {/* Directory Grid */}
      {filteredAlumni.length === 0 ? (
        <div className="p-12 text-center bg-[#0c1017] border border-neutral-800 text-xs text-neutral-400">
          No verified alumni match your filter criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAlumni.map((alum) => {
            const isSelf = alum.id === currentAlumni.id;
            return (
              <div
                key={alum.id}
                className={`p-5 bg-[#0c1017] border flex flex-col justify-between ${
                  isSelf ? 'border-blue-500/50' : 'border-neutral-800 hover:border-neutral-700'
                }`}
                style={{ borderRadius: 0 }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {alum.programme}
                    </span>
                    <span className="text-[11px] font-mono text-neutral-400">
                      {alum.batch}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white mb-0.5">
                    {alum.fullName} {isSelf && <span className="text-blue-400 text-[11px]">(You)</span>}
                  </h3>
                  <div className="text-xs text-blue-300 font-medium mb-1">
                    {alum.currentDesignation} at {alum.currentOrganization}
                  </div>
                  <div className="text-[11px] text-neutral-400 mb-3">
                    {alum.departmentName} · {alum.city}, {alum.country}
                  </div>

                  {alum.bio && (
                    <p className="text-xs text-neutral-400 line-clamp-3 leading-relaxed mb-3">
                      {alum.bio}
                    </p>
                  )}

                  {alum.skills && alum.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {alum.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="text-[10px] px-1.5 py-0.5 bg-[#121824] border border-neutral-800 text-neutral-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-neutral-400 truncate max-w-[180px]">{alum.email}</span>
                  <div className="flex items-center gap-2">
                    {alum.linkedIn && (
                      <a
                        href={alum.linkedIn}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline no-underline"
                      >
                        LinkedIn
                      </a>
                    )}
                    {alum.github && (
                      <a
                        href={alum.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-neutral-300 hover:underline no-underline"
                      >
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AlumniDirectoryView;
