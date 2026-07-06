export default function Privacy() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-xs text-slate-400 mb-6">Last updated: July 2026</p>
      <div className="space-y-4 text-sm text-slate-700 bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="font-semibold text-base">What we collect</h2>
        <p>
          Account data (email, display name, hashed password), the content you post (reviews,
          reports, claims), and basic technical logs (IP address, timestamps) used for security and
          rate limiting.
        </p>

        <h2 className="font-semibold text-base">How we use it</h2>
        <p>
          To operate the platform, display your reviews (anonymously if you choose), moderate
          content, prevent abuse, and respond to legal obligations. We do not sell your data or use
          it for advertising.
        </p>

        <h2 className="font-semibold text-base">Anonymous reviews</h2>
        <p>
          If you post anonymously, your name is never shown publicly. The link between your account
          and the review exists only in our database and is used for moderation. We may disclose it
          if legally compelled (e.g. by a court order).
        </p>

        <h2 className="font-semibold text-base">Sharing</h2>
        <p>
          We use infrastructure providers (hosting, database) that process data on our behalf. We
          disclose data to authorities only when legally required.
        </p>

        <h2 className="font-semibold text-base">Retention and deletion</h2>
        <p>
          You can delete your reviews at any time. When you delete your account we remove your
          personal data; we may retain moderation records where needed to defend legal claims.
        </p>

        <h2 className="font-semibold text-base">Your rights</h2>
        <p>
          You can access, correct or delete your data by contacting us. Depending on your
          jurisdiction you may have additional rights (GDPR, Australian Privacy Act, etc.).
        </p>

        <h2 className="font-semibold text-base">Contact</h2>
        <p>For privacy requests, contact the site operator via the email published on this site.</p>

        <p className="text-xs text-slate-400 pt-2 border-t border-slate-100">
          This is a template and not legal advice. Review with a lawyer for your jurisdiction before
          launch.
        </p>
      </div>
    </div>
  );
}
