import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function TermsPage() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 mb-6 -ml-1">
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Back</span>
      </button>

      <h1 className="text-2xl font-bold mb-2">Terms of Service</h1>
      <p className="text-xs text-zinc-500 mb-8">Last updated: {new Date().toLocaleDateString('en-IN')}</p>

      <div className="space-y-6 text-sm text-zinc-300 leading-relaxed">
        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">The deal</h2>
          <p className="text-zinc-400">
            NearNow connects you with people nearby for short, in-person interactions. By signing in you agree to the rules below.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">You agree to</h2>
          <ul className="list-disc pl-5 space-y-1 text-zinc-400">
            <li>Be 18 or older.</li>
            <li>Use a real name and a real email — no impersonation.</li>
            <li>Meet only in public places.</li>
            <li>Treat other people with respect — no harassment, hate speech, sexual content, or solicitation.</li>
            <li>Not use NearNow for recruiting, marketing, or any commercial purpose unless using a recruiter-tier account.</li>
            <li>Not scrape, mass-message, or automate interactions.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">Safety</h2>
          <p className="text-zinc-400">
            NearNow is a discovery tool. We don't verify the identity, intent, or background of anyone beyond the optional email/LinkedIn badge. Meeting strangers carries inherent risk. Use your judgment, meet in public, leave any situation that feels off.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">Suspension</h2>
          <p className="text-zinc-400">
            We can suspend or remove accounts that violate these terms — typically after a report. We'll notify you and explain why.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">Disclaimer</h2>
          <p className="text-zinc-400">
            NearNow is provided "as is." We don't warrant uninterrupted service or guarantee any specific outcome. To the maximum extent permitted by law, we aren't liable for indirect, incidental, or consequential damages.
          </p>
        </section>

        <section>
          <h2 className="font-semibold text-zinc-100 mb-2">Governing law</h2>
          <p className="text-zinc-400">These terms are governed by the laws of India. Jurisdiction: Bengaluru, Karnataka.</p>
        </section>

        <p className="text-xs text-zinc-600 pt-6 border-t border-[#232328]">
          Questions? hello@nearnow.app
        </p>
      </div>
    </div>
  );
}
