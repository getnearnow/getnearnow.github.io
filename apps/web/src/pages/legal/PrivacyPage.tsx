import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 py-6 prose-invert">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 mb-6 -ml-1">
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Back</span>
      </button>

      <h1 className="text-2xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-xs text-zinc-500 mb-8">Last updated: {new Date().toLocaleDateString('en-IN')}</p>

      <div className="space-y-6 text-sm text-zinc-300 leading-relaxed">
        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">What we collect</h2>
          <ul className="list-disc pl-5 space-y-1 text-zinc-400">
            <li><strong>Identity:</strong> Email, display name, and optional bio.</li>
            <li><strong>Verification:</strong> The domain of your work or institutional email if you choose to verify.</li>
            <li><strong>Location:</strong> A 7-character <em>geohash</em> (~153m precision). Raw GPS coordinates are never stored on our servers.</li>
            <li><strong>Activity:</strong> Rooms you create or join, and the timestamps.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">What we never do</h2>
          <ul className="list-disc pl-5 space-y-1 text-zinc-400">
            <li>Track your location in the background.</li>
            <li>Store chat history beyond a room's TTL (max 3 hours).</li>
            <li>Sell, rent, or share your data with advertisers.</li>
            <li>Profile you for ad targeting — we don't run ads.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">Your rights (DPDP Act 2023)</h2>
          <ul className="list-disc pl-5 space-y-1 text-zinc-400">
            <li><strong>Access:</strong> Export everything we have in Settings → Export my data.</li>
            <li><strong>Erasure:</strong> Delete your account permanently in Settings → Delete account.</li>
            <li><strong>Correction:</strong> Update profile fields anytime.</li>
            <li><strong>Grievance:</strong> Email <a href="mailto:privacy@nearnow.app" className="text-green-400">privacy@nearnow.app</a> — we respond within 7 days.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">Data retention</h2>
          <p className="text-zinc-400">
            Location and room data live in Redis with automatic expiry. Account data persists until you delete it. Reports are retained for 1 year for safety review.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">Subprocessors</h2>
          <p className="text-zinc-400">Supabase (database), Redis Cloud (ephemeral store), Resend (email delivery), Vercel + Railway (hosting). Each is DPA-bound.</p>
        </section>

        <p className="text-xs text-zinc-600 pt-6 border-t border-[#232328]">
          Contact: hello@nearnow.app · Grievance Officer: privacy@nearnow.app
        </p>
      </div>
    </div>
  );
}
