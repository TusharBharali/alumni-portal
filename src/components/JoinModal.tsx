import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Upload, FileText, X } from 'lucide-react';
import { TEZPUR_UNIVERSITY_DEPARTMENTS, getDepartmentById } from '../admin/departmentsData';
import {
  PORTAL_STORAGE_KEYS,
  SEED_DEFAULTS,
  readCollection,
  registerAlumniApplication,
  writeCollection,
} from '../shared/portalStorage';
import { isSupabaseConfigured } from '../lib/supabase';
import { registerAlumniInSupabase } from '../shared/supabasePortal';

interface JoinModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MIN_GRADUATION_YEAR = 1994; // Tezpur University founding year
const MAX_GRADUATION_YEAR = Math.max(2026, new Date().getFullYear());
const YEARS_PER_PAGE = 12;
const MAX_CERT_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export const JoinModal: React.FC<JoinModalProps> = ({ isOpen, onClose }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [departmentId, setDepartmentId] = useState(TEZPUR_UNIVERSITY_DEPARTMENTS[0].id);
  const [programme, setProgramme] = useState('B.Tech');
  const [batch, setBatch] = useState('');
  const [graduationYear, setGraduationYear] = useState('2022');
  const [currentDesignation, setCurrentDesignation] = useState('');
  const [currentOrganization, setCurrentOrganization] = useState('');
  const [city, setCity] = useState('');
  const [linkedIn, setLinkedIn] = useState('');
  const [mentoringAvailable, setMentoringAvailable] = useState(true);

  // Pass Certificate Upload State
  const [certName, setCertName] = useState('');
  const [certType, setCertType] = useState('');
  const [certDataUrl, setCertDataUrl] = useState('');
  const [certSizeLabel, setCertSizeLabel] = useState('');
  const [certFile, setCertFile] = useState<File | null>(null);

  // Year Calendar Dropdown State
  const [yearPickerOpen, setYearPickerOpen] = useState(false);
  const [yearRangeEnd, setYearRangeEnd] = useState(MAX_GRADUATION_YEAR);
  const yearPickerRef = useRef<HTMLDivElement | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (yearPickerOpen) {
          setYearPickerOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, yearPickerOpen]);

  useEffect(() => {
    if (!yearPickerOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (yearPickerRef.current && !yearPickerRef.current.contains(e.target as Node)) {
        setYearPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [yearPickerOpen]);

  if (!isOpen) return null;

  const yearRangeStart = Math.max(MIN_GRADUATION_YEAR, yearRangeEnd - YEARS_PER_PAGE + 1);
  const displayedYears: number[] = [];
  for (let y = yearRangeEnd; y >= yearRangeStart; y--) {
    displayedYears.push(y);
  }

  const handleCertificateUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMsg('Please upload a PDF, JPG, or PNG file for your University Pass Certificate.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_CERT_SIZE_BYTES) {
      setErrorMsg('Certificate file must be 2 MB or smaller.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setCertName(file.name);
      setCertType(file.type);
      setCertDataUrl(result);
      setCertFile(file);
      setCertSizeLabel(
        file.size < 1024 * 1024
          ? `${Math.max(1, Math.round(file.size / 1024))} KB`
          : `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      );
    };
    reader.onerror = () => {
      setErrorMsg('Could not read the selected file. Please try another file.');
    };
    reader.readAsDataURL(file);
  };

  const handleClearCertificate = () => {
    setCertName('');
    setCertType('');
    setCertDataUrl('');
    setCertSizeLabel('');
    setCertFile(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!certDataUrl || !certName) {
      setErrorMsg(
        'Please upload your Tezpur University Pass Certificate / Provisional Degree for verification.'
      );
      return;
    }

    setIsSubmitting(true);

    if (isSupabaseConfigured) {
      const gradYearNum = parseInt(String(graduationYear), 10) || new Date().getFullYear();
      const generatedId = `alumni-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
      const remoteRes = await registerAlumniInSupabase(
        {
          id: generatedId,
          fullName,
          email,
          phone,
          password: password || undefined,
          departmentId,
          programme,
          batch: batch.trim() || `Class of ${gradYearNum}`,
          graduationYear: gradYearNum,
          currentDesignation: currentDesignation.trim() || 'Software Engineer',
          currentOrganization: currentOrganization.trim() || 'Tech Industry',
          city: city.trim() || 'Guwahati',
          linkedIn: linkedIn.trim() || undefined,
          mentoringAvailable,
          passCertificateName: certName,
          passCertificateType: certType,
        },
        certFile
      );

      if (!remoteRes.success || !remoteRes.record) {
        setIsSubmitting(false);
        setErrorMsg(remoteRes.error || 'Could not submit registration.');
        return;
      }

      const existingLocal = readCollection(PORTAL_STORAGE_KEYS.ALUMNI, SEED_DEFAULTS.alumni);
      writeCollection(PORTAL_STORAGE_KEYS.ALUMNI, [
        { ...remoteRes.record, passCertificateDataUrl: certDataUrl },
        ...existingLocal.filter((a) => a.id !== remoteRes.record!.id),
      ]);
      setIsSubmitting(false);
    } else {
      const res = registerAlumniApplication({
        fullName,
        email,
        phone,
        password: password || undefined,
        departmentId,
        programme,
        batch,
        graduationYear,
        currentDesignation,
        currentOrganization,
        city,
        linkedIn,
        mentoringAvailable,
        passCertificateName: certName,
        passCertificateType: certType,
        passCertificateDataUrl: certDataUrl,
      });

      setIsSubmitting(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Could not submit registration.');
        return;
      }
    }

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setBatch('');
      setCurrentDesignation('');
      setCurrentOrganization('');
      setCity('');
      setLinkedIn('');
      handleClearCertificate();
      onClose();
    }, 3200);
  };

  return (
    <div
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="joinTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="join-modal relative max-w-lg w-full max-h-[90vh] overflow-y-auto" style={{ borderRadius: 0 }}>
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close dialog"
          type="button"
        >
          &times;
        </button>

        <h2 id="joinTitle" className="serif text-2xl font-normal text-neutral-900 mb-1">
          Join the Alumni Network
        </h2>
        <p className="text-xs text-neutral-600 mb-4">
          Register with your department and upload your university pass certificate to receive your verified Alumni Dashboard credentials.
        </p>

        {submitted ? (
          <div className="bg-emerald-50 border border-emerald-300 p-4 text-emerald-900 text-xs space-y-2 mb-4" style={{ borderRadius: 0 }}>
            <div className="font-bold text-sm text-emerald-950">Registration Submitted Successfully!</div>
            <p className="m-0 leading-relaxed">
              Your profile and pass certificate have been forwarded to the{' '}
              <strong>{getDepartmentById(departmentId)?.name}</strong> administrator for academic record verification.
            </p>
            <p className="m-0 text-[11px] text-emerald-800">
              Upon department verification, sign in to the Alumni Dashboard using your email and password (default: <code>alumni123</code> if left blank).
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-xs">
            {errorMsg && (
              <div className="p-2.5 bg-red-50 border border-red-300 text-red-800 text-xs" style={{ borderRadius: 0 }}>
                {errorMsg}
              </div>
            )}

            <div>
              <label htmlFor="fullName" className="block font-semibold text-neutral-800 mb-1">Full Name *</label>
              <input
                id="fullName"
                name="fullName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-neutral-300 p-2 text-xs"
                style={{ borderRadius: 0 }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="email" className="block font-semibold text-neutral-800 mb-1">Email Address *</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-neutral-300 p-2 text-xs"
                  style={{ borderRadius: 0 }}
                />
              </div>

              <div>
                <label htmlFor="phone" className="block font-semibold text-neutral-800 mb-1">Mobile / Phone</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-neutral-300 p-2 text-xs"
                  style={{ borderRadius: 0 }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="department" className="block font-semibold text-neutral-800 mb-1">
                Tezpur University Department *
              </label>
              <select
                id="department"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full border border-neutral-300 p-2 text-xs bg-white text-neutral-900"
                style={{ borderRadius: 0 }}
              >
                {TEZPUR_UNIVERSITY_DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.schoolName})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="programme" className="block font-semibold text-neutral-800 mb-1">Degree Programme *</label>
                <input
                  id="programme"
                  name="programme"
                  required
                  value={programme}
                  onChange={(e) => setProgramme(e.target.value)}
                  className="w-full border border-neutral-300 p-2 text-xs"
                  style={{ borderRadius: 0 }}
                />
              </div>

              <div>
                <label htmlFor="batch" className="block font-semibold text-neutral-800 mb-1">Batch (e.g. 2018-2022)</label>
                <input
                  id="batch"
                  name="batch"
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="w-full border border-neutral-300 p-2 text-xs"
                  style={{ borderRadius: 0 }}
                />
              </div>

              {/* Calendar Year Dropdown Picker */}
              <div className="relative" ref={yearPickerRef}>
                <label htmlFor="graduationYearBtn" className="block font-semibold text-neutral-800 mb-1">
                  Graduation Year *
                </label>
                <button
                  id="graduationYearBtn"
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={yearPickerOpen}
                  onClick={() => setYearPickerOpen((prev) => !prev)}
                  className="w-full border border-neutral-300 bg-white hover:border-neutral-500 text-neutral-900 p-2 text-xs flex items-center justify-between gap-1.5 cursor-pointer"
                  style={{ borderRadius: 0 }}
                >
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    <span>{graduationYear}</span>
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
                </button>

                {yearPickerOpen && (
                  <div
                    role="dialog"
                    aria-label="Select graduation year"
                    className="absolute right-0 top-full mt-1 w-56 bg-white border border-neutral-300 shadow-xl p-2.5 z-50"
                    style={{ borderRadius: 0 }}
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-neutral-200">
                      <button
                        type="button"
                        disabled={yearRangeStart <= MIN_GRADUATION_YEAR}
                        onClick={() =>
                          setYearRangeEnd((prev) =>
                            Math.max(MIN_GRADUATION_YEAR + YEARS_PER_PAGE - 1, prev - YEARS_PER_PAGE)
                          )
                        }
                        aria-label="Earlier years"
                        className="p-1 text-neutral-700 hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed bg-transparent border-0 cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[11px] font-bold text-neutral-800 tracking-wide">
                        {yearRangeStart} &ndash; {yearRangeEnd}
                      </span>
                      <button
                        type="button"
                        disabled={yearRangeEnd >= MAX_GRADUATION_YEAR}
                        onClick={() =>
                          setYearRangeEnd((prev) =>
                            Math.min(MAX_GRADUATION_YEAR, prev + YEARS_PER_PAGE)
                          )
                        }
                        aria-label="Later years"
                        className="p-1 text-neutral-700 hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed bg-transparent border-0 cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                      {displayedYears.map((yr) => {
                        const isSelected = String(yr) === graduationYear;
                        return (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => {
                              setGraduationYear(String(yr));
                              setYearPickerOpen(false);
                            }}
                            className={`py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-blue-600 text-white border-blue-600 font-bold'
                                : 'bg-white text-neutral-800 border-neutral-200 hover:bg-blue-50 hover:border-blue-300'
                            }`}
                            style={{ borderRadius: 0 }}
                          >
                            {yr}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="currentDesignation" className="block font-semibold text-neutral-800 mb-1">Current Role / Designation</label>
                <input
                  id="currentDesignation"
                  value={currentDesignation}
                  onChange={(e) => setCurrentDesignation(e.target.value)}
                  className="w-full border border-neutral-300 p-2 text-xs"
                  style={{ borderRadius: 0 }}
                />
              </div>

              <div>
                <label htmlFor="currentOrganization" className="block font-semibold text-neutral-800 mb-1">Company / Organization</label>
                <input
                  id="currentOrganization"
                  value={currentOrganization}
                  onChange={(e) => setCurrentOrganization(e.target.value)}
                  className="w-full border border-neutral-300 p-2 text-xs"
                  style={{ borderRadius: 0 }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="city" className="block font-semibold text-neutral-800 mb-1">Current City</label>
                <input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-neutral-300 p-2 text-xs"
                  style={{ borderRadius: 0 }}
                />
              </div>

              <div>
                <label htmlFor="alumniPassword" className="block font-semibold text-neutral-800 mb-1">Portal Password (Optional)</label>
                <input
                  id="alumniPassword"
                  type="password"
                  placeholder="Default: alumni123"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-neutral-300 p-2 text-xs"
                  style={{ borderRadius: 0 }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="linkedIn" className="block font-semibold text-neutral-800 mb-1">LinkedIn Profile URL (Optional)</label>
              <input
                id="linkedIn"
                type="url"
                placeholder="https://linkedin.com/in/..."
                value={linkedIn}
                onChange={(e) => setLinkedIn(e.target.value)}
                className="w-full border border-neutral-300 p-2 text-xs"
                style={{ borderRadius: 0 }}
              />
            </div>

            {/* University Pass Certificate Upload Box */}
            <div>
              <label htmlFor="passCertificateInput" className="block font-semibold text-neutral-800 mb-1">
                University Pass Certificate / Provisional Degree *
              </label>

              {certDataUrl ? (
                <div className="border border-emerald-400 bg-emerald-50 p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {certType.startsWith('image/') ? (
                      <img
                        src={certDataUrl}
                        alt="Certificate preview"
                        className="w-10 h-10 object-cover border border-emerald-300 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-emerald-100 border border-emerald-300 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-emerald-700" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-emerald-950 truncate">{certName}</div>
                      <div className="text-[11px] text-emerald-800">
                        Uploaded for department verification {certSizeLabel ? `· ${certSizeLabel}` : ''}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearCertificate}
                    aria-label="Remove uploaded certificate"
                    className="p-1.5 text-emerald-800 hover:text-red-700 bg-transparent border-0 cursor-pointer flex-shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="passCertificateInput"
                  className="border border-dashed border-neutral-400 hover:border-blue-600 bg-neutral-50 hover:bg-blue-50/40 p-3.5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                  style={{ borderRadius: 0 }}
                >
                  <Upload className="w-5 h-5 text-blue-600 mb-1" />
                  <span className="font-semibold text-neutral-800 text-xs">
                    Click to upload University Pass Certificate
                  </span>
                  <span className="text-[11px] text-neutral-500 mt-0.5">
                    PDF, JPG, or PNG (Max 2 MB) &middot; Verified by your department admin
                  </span>
                  <input
                    id="passCertificateInput"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    onChange={handleCertificateUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={mentoringAvailable}
                onChange={(e) => setMentoringAvailable(e.target.checked)}
              />
              <span>Open to mentoring current Tezpur University students after verification</span>
            </label>

            <button
              className="submit-btn mt-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold uppercase tracking-wider py-2.5 transition-colors cursor-pointer border-0"
              type="submit"
              disabled={isSubmitting}
              style={{ borderRadius: 0 }}
            >
              {isSubmitting
                ? 'Uploading Certificate & Submitting...'
                : 'Submit Registration for Department Verification \u2192'}
            </button>
          </form>
        )}

        {/* Links to Portals */}
        <div className="mt-4 pt-3 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
          <div>
            <span className="text-xs text-neutral-600">Already verified? </span>
            <Link
              to="/alumni"
              onClick={onClose}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Alumni Sign In &rarr;
            </Link>
          </div>
          <div>
            <span className="text-xs text-neutral-600">Enrolled student? </span>
            <Link
              to="/student"
              onClick={onClose}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Student Gateway &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JoinModal;
