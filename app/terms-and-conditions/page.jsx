// Route: /terms-and-conditions
//
// Static legal text — no data fetching and no interactivity, just markup.
//
// A note on the &quot; you'll see throughout: JSX won't let a bare " sit
// loose in text, so quotation marks are written as that HTML entity. The
// browser renders it as a normal " character.

export const metadata = {
  title: "Terms and Conditions — Producer Island",
  description:
    "The terms that govern your use of Producer Island's tools and website.",
};

// This page has no CSS module of its own, so the few layout rules it needs
// are written inline. In JSX, `style` takes an object and property names are
// camelCase: maxWidth instead of max-width.
const pageStyle = {
  maxWidth: "800px",
  margin: "0 auto",
  padding: "2rem",
};

export default function TermsPage() {
  return (
    <div style={pageStyle}>
      <h1>Terms and Conditions</h1>
      <p>
        <strong>Effective Date:</strong> [Insert Date]
      </p>

      <p>
        These Terms and Conditions (&quot;Terms&quot;) govern your access to
        and use of [App Name] (&quot;the Service&quot;), operated by [Your
        Name/Company] (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;). By
        accessing or using the Service, you agree to be bound by these Terms.
      </p>

      <h2>1. Use of the Service</h2>
      <p>
        The Service allows users to analyze public YouTube data, including
        public comments and public channel information, for discovery and
        research purposes. You agree to use the Service only for lawful
        purposes and in accordance with these Terms.
      </p>

      <h2>2. Eligibility</h2>
      <p>
        You must be at least 13 years old to use the Service. If you are under
        the age of majority in your jurisdiction, you may only use the Service
        with the consent and supervision of a parent or legal guardian.
      </p>

      <h2>3. User Responsibility</h2>
      <p>
        You are responsible for how you use the Service and any decisions you
        make based on the information provided. The Service is intended as a
        research and discovery tool and does not guarantee the accuracy,
        completeness, or current status of any result.
      </p>

      <h2>4. Public Data Only</h2>
      <p>
        The Service uses publicly available information from YouTube, such as
        public comments and public channel metadata. We do not require access
        to private accounts, private messages, or hidden data.
      </p>

      <h2>5. No Permanent Storage</h2>
      <p>
        We do not intentionally store user search results or collected YouTube
        data permanently. Data may be processed temporarily to provide results
        and may be retained only as needed for technical operation, debugging,
        security, or legal compliance.
      </p>

      <h2>6. Prohibited Uses</h2>
      <p>You agree not to use the Service to:</p>
      <ul>
        <li>violate any law or regulation.</li>
        <li>harass, stalk, or abuse any individual.</li>
        <li>collect or misuse personal information.</li>
        <li>attempt to extract private, hidden, or non-public data.</li>
        <li>reverse engineer or disrupt the Service.</li>
        <li>
          use the Service in a way that violates YouTube’s terms or policies.
        </li>
      </ul>

      <h2>7. No Affiliation</h2>
      <p>
        The Service is not affiliated with, endorsed by, or sponsored by
        YouTube, Google, or Alphabet Inc. YouTube and related marks are the
        property of their respective owners.
      </p>

      <h2>8. Service Availability</h2>
      <p>
        We may change, suspend, or discontinue any part of the Service at any
        time, with or without notice. We do not guarantee that the Service will
        always be available, uninterrupted, secure, or error-free.
      </p>

      <h2>9. Disclaimer of Warranties</h2>
      <p>
        The Service is provided on an &quot;as is&quot; and &quot;as
        available&quot; basis. We make no warranties, express or implied,
        regarding the Service, including but not limited to accuracy,
        reliability, fitness for a particular purpose, or non-infringement.
      </p>

      <h2>10. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by law, we will not be liable for any
        indirect, incidental, special, consequential, or punitive damages
        arising from your use of the Service.
      </p>

      <h2>11. Intellectual Property</h2>
      <p>
        The Service, including its design, software, and branding, is owned by
        us or our licensors. You may not copy, modify, distribute, or exploit
        any part of the Service except as permitted by these Terms.
      </p>

      <h2>12. Third-Party Services</h2>
      <p>
        The Service may rely on third-party services, including YouTube. We are
        not responsible for the availability, accuracy, policies, or practices
        of third-party platforms.
      </p>

      <h2>13. Changes to These Terms</h2>
      <p>
        We may update these Terms from time to time. If we do, we will revise
        the Effective Date above. Your continued use of the Service after
        changes take effect means you accept the updated Terms.
      </p>

      <h2>14. Governing Law</h2>
      <p>
        These Terms will be governed by the laws of [Your State/Country],
        without regard to conflict of law principles.
      </p>

      <h2>15. Contact</h2>
      <p>
        If you have any questions about these Terms, contact us at{" "}
        {/* mailto: opens the visitor's email app. */}
        <a href="mailto:sujaysubramanyam25@gmail.com">
          sujaysubramanyam25@gmail.com
        </a>
        .
      </p>
    </div>
  );
}
