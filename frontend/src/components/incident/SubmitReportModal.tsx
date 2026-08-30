import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { reportsApi } from '../../api/reports';
import { useAuth } from '../../context/AuthContext';
import { Camera, Send, Upload, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SubmitReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidentId: string;
  defaultLat?: number;
  defaultLon?: number;
  onSuccess?: () => void;
}

export const SubmitReportModal: React.FC<SubmitReportModalProps> = ({
  isOpen,
  onClose,
  incidentId,
  defaultLat = 11.6521,
  defaultLon = 76.6214,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [reporterName, setReporterName] = useState(user?.full_name || 'Ground Field Warden');
  const [description, setDescription] = useState('');
  const [lat, setLat] = useState<number>(defaultLat);
  const [lon, setLon] = useState<number>(defaultLon);
  const [fireVisible, setFireVisible] = useState(true);
  const [smokeVisible, setSmokeVisible] = useState(true);
  const [photo, setPhoto] = useState<File | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please provide an observation description.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      await reportsApi.submitFieldReport(incidentId, {
        reporter_name: reporterName,
        description,
        latitude: lat,
        longitude: lon,
        fire_visible: fireVisible,
        smoke_visible: smokeVisible,
        photo: photo || undefined,
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit field observation.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Ground Observation Report"
      subtitle={`Incident ${incidentId} // Field Verification`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
            Observer / Warden Name:
          </label>
          <input
            type="text"
            value={reporterName}
            onChange={(e) => setReporterName(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-800 focus:outline-none focus:border-maroon-800 shadow-xs"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
              Latitude:
            </label>
            <input
              type="number"
              step="0.0001"
              value={lat}
              onChange={(e) => setLat(parseFloat(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-800 font-mono focus:outline-none focus:border-maroon-800 shadow-xs"
              required
            />
          </div>
          <div>
            <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
              Longitude:
            </label>
            <input
              type="number"
              step="0.0001"
              value={lon}
              onChange={(e) => setLon(parseFloat(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-800 font-mono focus:outline-none focus:border-maroon-800 shadow-xs"
              required
            />
          </div>
        </div>

        <div className="flex items-center gap-6 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={fireVisible}
              onChange={(e) => setFireVisible(e.target.checked)}
              className="rounded text-maroon-800 focus:ring-maroon-800"
            />
            <span className="text-slate-800 font-medium text-xs">Active Flames Visible</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={smokeVisible}
              onChange={(e) => setSmokeVisible(e.target.checked)}
              className="rounded text-maroon-800 focus:ring-maroon-800"
            />
            <span className="text-slate-800 font-medium text-xs">Smoke Column Visible</span>
          </label>
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
            Observation Notes:
          </label>
          <textarea
            rows={3}
            placeholder="Describe fire intensity, terrain conditions, tree canopy flame spread..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-800 focus:outline-none focus:border-maroon-800 font-sans shadow-xs"
            required
          />
        </div>

        <div>
          <label className="block text-slate-700 font-semibold mb-1 text-[11px] uppercase tracking-wide">
            Photo Evidence (Optional):
          </label>
          <div className="border border-dashed border-slate-300 rounded-lg p-3 text-center bg-slate-50 hover:bg-slate-100/60 transition-colors cursor-pointer relative">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files ? e.target.files[0] : null)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="flex items-center justify-center gap-2 text-slate-600">
              <Camera className="w-4 h-4 text-maroon-800" />
              <span className="text-xs font-medium">
                {photo ? photo.name : 'Upload ground photo (JPEG, PNG)'}
              </span>
            </div>
          </div>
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
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-5 py-2 rounded-md bg-maroon-800 hover:bg-maroon-900 text-white font-bold transition-all disabled:opacity-50 shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? 'Submitting...' : 'Submit Observation'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};
