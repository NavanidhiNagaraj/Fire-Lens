import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { alertsApi } from '../../api/alerts';
import { useAuth } from '../../context/AuthContext';
import { BellRing, ShieldAlert, Send, CheckCircle2, AlertTriangle } from 'lucide-react';

interface ApproveAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidentId: string;
  onSuccess?: () => void;
}

export const ApproveAlertModal: React.FC<ApproveAlertModalProps> = ({
  isOpen,
  onClose,
  incidentId,
  onSuccess,
}) => {
  const { role } = useAuth();
  const [alertLevel, setAlertLevel] = useState<'EMERGENCY' | 'WARNING' | 'ADVISORY'>('EMERGENCY');
  const [customMessage, setCustomMessage] = useState(
    'URGENT: Wildfire detected advancing within critical perimeter. Activate local containment and prepare precautionary evacuation.'
  );
  const [recipientTypes, setRecipientTypes] = useState<string[]>(['VILLAGE_HEAD', 'LOCAL_NGO', 'FIRE_DEPARTMENT']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = role === 'ADMIN';

  const toggleRecipient = (type: string) => {
    if (recipientTypes.includes(type)) {
      setRecipientTypes(recipientTypes.filter((t) => t !== type));
    } else {
      setRecipientTypes([...recipientTypes, type]);
    }
  };

  const handleApproveAndDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setError('Only Chief Disaster Officers (ADMIN) can authorize live emergency broadcasts.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await alertsApi.approveAlert(incidentId, {
        alert_level: alertLevel,
        custom_message: customMessage,
        target_recipients: recipientTypes,
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to dispatch emergency alert.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Authorize Emergency Disaster Alert"
      subtitle={`Incident ${incidentId} // Multi-Channel Dispatch`}
      maxWidth="lg"
    >
      <form onSubmit={handleApproveAndDispatch} className="space-y-4 text-xs">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!isAdmin && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Admin Clearance Required:</strong> You are currently authenticated as{' '}
              <strong className="underline">{role}</strong>. Please switch to Admin demo role to dispatch alerts.
            </span>
          </div>
        )}

        {/* Alert Level Select */}
        <div>
          <label className="block text-slate-700 font-semibold mb-1 uppercase tracking-wide text-[11px]">
            Alert Severity Tier:
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'EMERGENCY', label: 'Emergency', color: 'border-red-500 bg-red-50 text-red-800' },
              { id: 'WARNING', label: 'Warning', color: 'border-orange-500 bg-orange-50 text-orange-800' },
              { id: 'ADVISORY', label: 'Advisory', color: 'border-amber-500 bg-amber-50 text-amber-800' },
            ].map((lvl) => (
              <button
                type="button"
                key={lvl.id}
                onClick={() => setAlertLevel(lvl.id as any)}
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-all ${
                  alertLevel === lvl.id
                    ? `${lvl.color} ring-2 ring-maroon-800 font-extrabold shadow-sm`
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Message Input */}
        <div>
          <label className="block text-slate-700 font-semibold mb-1 uppercase tracking-wide text-[11px]">
            Broadcast Message Payload:
          </label>
          <textarea
            rows={3}
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-800 focus:outline-none focus:border-maroon-800 text-xs font-sans leading-relaxed shadow-xs"
            required
          />
        </div>

        {/* Target Channels */}
        <div>
          <label className="block text-slate-700 font-semibold mb-1 uppercase tracking-wide text-[11px]">
            Authorized Recipient Channels:
          </label>
          <div className="space-y-1.5">
            {[
              { id: 'VILLAGE_HEAD', label: 'Village Head / Community Wardens (SMS + WhatsApp)' },
              { id: 'LOCAL_NGO', label: 'Registered NGO Response Units (Direct Dispatch)' },
              { id: 'FIRE_DEPARTMENT', label: 'State & Forest Fire Operations Command' },
            ].map((ch) => (
              <label
                key={ch.id}
                className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100/80 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={recipientTypes.includes(ch.id)}
                  onChange={() => toggleRecipient(ch.id)}
                  className="rounded text-maroon-800 focus:ring-maroon-800"
                />
                <span className="text-slate-800 font-medium text-xs">{ch.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !isAdmin}
            className="flex items-center gap-1.5 px-5 py-2 rounded-md bg-maroon-800 hover:bg-maroon-900 text-white text-xs font-bold transition-all disabled:opacity-50 shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Transmitting...' : 'Authorize & Broadcast Alert'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
