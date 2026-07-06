import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';

interface AdminReport {
  _id: string;
  reason: string;
  details: string;
  isBusinessOwner: boolean;
  createdAt: string;
  reviewId: { title: string; body: string; status: string } | null;
  businessId: { name: string; slug: string; city: string } | null;
  reporterId: { displayName: string; email: string } | null;
}

interface AdminClaim {
  _id: string;
  contactEmail: string;
  position: string;
  evidence: string;
  createdAt: string;
  businessId: { name: string; slug: string; city: string; address: string } | null;
  userId: { displayName: string; email: string } | null;
}

export default function Admin() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [claims, setClaims] = useState<AdminClaim[]>([]);
  const [tab, setTab] = useState<'reports' | 'claims'>('reports');

  const load = useCallback(() => {
    api<{ items: AdminReport[] }>('/api/admin/reports').then((d) => setReports(d.items));
    api<{ items: AdminClaim[] }>('/api/admin/claims').then((d) => setClaims(d.items));
  }, []);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) navigate('/');
    if (user?.role === 'admin') load();
  }, [loading, user, navigate, load]);

  async function decideReport(id: string, decision: 'uphold' | 'dismiss') {
    await api(`/api/admin/reports/${id}`, { method: 'PATCH', body: { decision } });
    load();
  }
  async function decideClaim(id: string, decision: 'approve' | 'reject') {
    await api(`/api/admin/claims/${id}`, { method: 'PATCH', body: { decision } });
    load();
  }

  if (user?.role !== 'admin') return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Moderation</h1>
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('reports')}
          className={`px-4 py-2 rounded-md text-sm font-medium ${tab === 'reports' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300'}`}>
          Reports ({reports.length})
        </button>
        <button onClick={() => setTab('claims')}
          className={`px-4 py-2 rounded-md text-sm font-medium ${tab === 'claims' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-300'}`}>
          Business claims ({claims.length})
        </button>
      </div>

      {tab === 'reports' && (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r._id} className="bg-white border border-slate-200 rounded-lg p-4">
              <div className="flex flex-wrap gap-2 text-xs mb-2">
                <span className="bg-slate-100 rounded px-1.5 py-0.5">{r.reason}</span>
                {r.isBusinessOwner && (
                  <span className="bg-amber-50 text-amber-700 border border-amber-200 rounded px-1.5 py-0.5">
                    From claimed business owner
                  </span>
                )}
                <span className="text-slate-400">{new Date(r.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-sm">
                <strong>Business:</strong> {r.businessId ? `${r.businessId.name} (${r.businessId.city})` : '—'}
              </p>
              <p className="text-sm">
                <strong>Reporter:</strong> {r.reporterId ? `${r.reporterId.displayName} <${r.reporterId.email}>` : '—'}
              </p>
              <p className="text-sm mt-1"><strong>Report details:</strong> {r.details}</p>
              {r.reviewId && (
                <blockquote className="mt-2 border-l-4 border-slate-200 pl-3 text-sm text-slate-600">
                  <p className="font-medium">{r.reviewId.title} <span className="text-xs">({r.reviewId.status})</span></p>
                  <p>{r.reviewId.body}</p>
                </blockquote>
              )}
              <div className="flex gap-2 mt-3">
                <button onClick={() => decideReport(r._id, 'uphold')}
                  className="bg-red-600 text-white text-sm rounded px-3 py-1.5 hover:bg-red-700">
                  Uphold — remove review
                </button>
                <button onClick={() => decideReport(r._id, 'dismiss')}
                  className="border border-slate-300 text-sm rounded px-3 py-1.5 hover:border-emerald-500">
                  Dismiss — keep review
                </button>
              </div>
            </div>
          ))}
          {reports.length === 0 && <p className="text-slate-500 text-sm">No pending reports.</p>}
        </div>
      )}

      {tab === 'claims' && (
        <div className="space-y-4">
          {claims.map((c) => (
            <div key={c._id} className="bg-white border border-slate-200 rounded-lg p-4">
              <p className="text-sm">
                <strong>Business:</strong> {c.businessId ? `${c.businessId.name}, ${c.businessId.address}, ${c.businessId.city}` : '—'}
              </p>
              <p className="text-sm">
                <strong>Claimant:</strong> {c.userId ? `${c.userId.displayName} <${c.userId.email}>` : '—'} — {c.position}
              </p>
              <p className="text-sm"><strong>Contact:</strong> {c.contactEmail}</p>
              <p className="text-sm mt-1"><strong>Evidence:</strong> {c.evidence}</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => decideClaim(c._id, 'approve')}
                  className="bg-emerald-600 text-white text-sm rounded px-3 py-1.5 hover:bg-emerald-700">
                  Approve claim
                </button>
                <button onClick={() => decideClaim(c._id, 'reject')}
                  className="border border-slate-300 text-sm rounded px-3 py-1.5 hover:border-red-400">
                  Reject
                </button>
              </div>
            </div>
          ))}
          {claims.length === 0 && <p className="text-slate-500 text-sm">No pending claims.</p>}
        </div>
      )}
    </div>
  );
}
