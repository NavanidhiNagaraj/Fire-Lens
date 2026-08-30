import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { reportsApi } from '../../api/reports';
import { useAuth } from '../../context/AuthContext';
import { FieldReportResponse } from '../../types/report';
import { ShieldCheck, XCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface VerifyReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: FieldReportResponse | null;
  onSuccess?: () => void;
}

export const VerifyReportModal: React.FC<VerifyReportModalProps> = ({
  isOpen,
  onClose,
  report,
  onSuccess,
}) => {
  const { role } = useAuth();
  const [verificationStatus, setVerificationStatus] = useState<'VERIFIED' | 'REJECTED'>('VERIFIED');
  const [notes, setNotes] = useState('Ground truth verified by field inspection.');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthorized = role === 'ADMIN' || role === 'NGO';

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report) return;
    if (!isAuthorized) {
      setError('Only NGO Responders or Admin Officers can audit and verify field reports.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await reportsApi.verifyFieldReport(report.id, {
        status: verificationStatus,
        notes: notes,
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to verify field report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!report) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Verify Ground Report #${report.id}`}
      subtitle={`Incident ${report.incident_code} // Submitted by ${report.reporter_name}`}
      maxWidth="md"
    >
      <form onSubmit={handleVerify} className="space-y-3.5 text-xs">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Report Overview Box */}
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="flex justify-between font-medium text-slate-700">
            <span>Reporter:</span>
            <span className="text-slate-900 font-semibold">{report.reporter_name}</span>
          </div>
          <div className="flex justify-between font-medium text-slate-700">
            <span>Observation:</span>
            <span className="text-slate-900">
              {report.fire_visible ? 'Flames visible' : 'No flames'} • {report.smoke_visible ? 'Smoke visible' : 'No smoke'}
            </span>
          </div>
          <div className="text-slate-600 font-sans text-xs pt-1 border-t border-slate-200">
            "{report.description}"
          </div>
        </div>

        {/* Verification Status Selection */}
        <div>
          <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
            Audit Determination:
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setVerificationStatus('VERIFIED')}
              className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border text-xs font-bold transition-all ${
                verificationStatus === 'VERIFIED'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-600 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Confirm / Verified</span>
            </button>

            <button
              type="button"
              onClick={() => setVerificationStatus('REJECTED')}
              className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border text-xs font-bold transition-all ${
                verificationStatus === 'REJECTED'
                  ? 'bg-red-50 border-red-500 text-red-800 ring-2 ring-red-600 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <XCircle className="w-4 h-4 text-red-600" />
              <span>Reject (False Positive)</span>
            </button>
          </div>
        </div>

        {/* Verification Notes */}
        <div>
          <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
            Audit & Recalculation Notes:
          </label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-800 focus:outline-none focus:border-maroon-800 font-sans shadow-xs"
            required
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !isAuthorized}
            className="flex items-center gap-1.5 px-5 py-2 rounded-md bg-maroon-800 hover:bg-maroon-900 text-white font-bold transition-all disabled:opacity-50 shadow-sm"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Recording...' : 'Submit Verification'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
