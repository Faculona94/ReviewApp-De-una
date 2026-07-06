import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-12">
      <div className="max-w-5xl mx-auto px-4 py-6 text-xs text-slate-500 space-y-2">
        <p>
          Reviews on FairShift are the opinions and personal experiences of individual users, not
          statements of fact by FairShift. We do not verify or endorse review content.{' '}
          <Link to="/guidelines" className="underline">
            Review Guidelines
          </Link>
        </p>
        <p className="flex gap-4">
          <Link to="/terms" className="underline">
            Terms of Service
          </Link>
          <Link to="/privacy" className="underline">
            Privacy Policy
          </Link>
          <span>© {new Date().getFullYear()} FairShift</span>
        </p>
      </div>
    </footer>
  );
}
