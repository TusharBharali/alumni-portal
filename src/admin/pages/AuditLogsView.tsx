import React, { useState } from 'react';
import { useAdminStore } from '../adminStore';

export const AuditLogsView: React.FC = () => {
  const { logs, currentUser } = useAdminStore();
  const [filterAction, setFilterAction] = useState<string>('ALL');

  const filteredLogs = logs.filter((log) => {
    if (filterAction === 'ALL') return true;
    return log.action === filterAction;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1">
            System Activity & Audit Logs
          </h1>
          <p className="text-xs text-neutral-400">
            Immutable tracking of administrator logins, sub-admin creations, alumni verifications, and status changes.
          </p>
        </div>

        {/* Filter */}
        <select
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value)}
          className="bg-[#121824] border border-neutral-700 text-neutral-200 text-xs px-3 py-2 focus:outline-none focus:border-blue-500"
          style={{ borderRadius: 0 }}
        >
          <option value="ALL">All Recorded Actions</option>
          <option value="REGISTER_ALUMNI">Alumni Registrations</option>
          <option value="APPROVE_ALUMNI">Alumni Approvals</option>
          <option value="REJECT_ALUMNI">Alumni Rejections</option>
          <option value="REGISTER_STUDENT">Student Registrations</option>
          <option value="APPROVE_STUDENT">Student Approvals</option>
          <option value="REJECT_STUDENT">Student Rejections</option>
          <option value="CREATE_SUB_ADMIN">Sub-Admin Creations</option>
          <option value="CREATE_EVENT">Events Created</option>
          <option value="CREATE_STORY">Stories Published</option>
          <option value="CREATE_NOTICE">Notices Published</option>
          <option value="CREATE_JOB">Jobs Posted</option>
          <option value="RSVP_EVENT">Student RSVPs</option>
          <option value="BOOK_MENTORSHIP">Mentorship Requests</option>
          <option value="REQUEST_REFERRAL">Referral Requests</option>
          <option value="LOGIN">Portal Sign-Ins</option>
          <option value="LOGOUT">Portal Sign-Outs</option>
        </select>
      </div>

      <div className="bg-[#0c1017] border border-neutral-800 p-5" style={{ borderRadius: 0 }}>
        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center text-xs text-neutral-500 bg-[#080b11] border border-neutral-800">
            No activity logs match the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#080b11] text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
                <tr>
                  <th className="p-3 font-semibold">Timestamp</th>
                  <th className="p-3 font-semibold">Administrator</th>
                  <th className="p-3 font-semibold">Action</th>
                  <th className="p-3 font-semibold">Target Type</th>
                  <th className="p-3 font-semibold">Activity Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#121824]/60 transition-colors">
                    <td className="p-3 text-neutral-400 font-mono text-[11px] whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-white">{log.actorName}</div>
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 inline-block ${
                          log.actorRole === 'SUPER_ADMIN'
                            ? 'text-amber-300 bg-amber-500/10'
                            : log.actorRole === 'DEPT_ADMIN'
                            ? 'text-blue-300 bg-blue-500/10'
                            : log.actorRole === 'ALUMNI'
                            ? 'text-emerald-300 bg-emerald-500/10'
                            : log.actorRole === 'STUDENT'
                            ? 'text-cyan-300 bg-cyan-500/10'
                            : 'text-neutral-300 bg-neutral-700/30'
                        }`}
                      >
                        {log.actorRole === 'SUPER_ADMIN'
                          ? 'Super Admin'
                          : log.actorRole === 'DEPT_ADMIN'
                          ? 'Dept Admin'
                          : log.actorRole === 'ALUMNI'
                          ? 'Alumni'
                          : log.actorRole === 'STUDENT'
                          ? 'Student'
                          : 'Public Visitor'}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="font-semibold text-neutral-200 bg-[#121824] px-2 py-0.5 border border-neutral-700 text-[11px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3 text-neutral-400 font-mono text-[10px]">
                      {log.targetType}
                    </td>
                    <td className="p-3 text-neutral-300 leading-relaxed">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLogsView;

