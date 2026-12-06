import Layout from '../components/Layout'
import { AlertCircle } from 'lucide-react'

const content = {
  privacy: {
    title: 'Privacy Policy',
    intro: 'How ERICERIA LABS handles information used in this website and AI experience.',
    sections: [
      ['Scope', 'This policy describes the intended handling of information for the ERICERIA LABS website. Operational data practices must be confirmed before commercial launch.'],
      ['Conversation data', 'Conversation history is currently stored in the browser’s local storage for demonstration convenience. Clearing the conversation removes it from the current browser.'],
      ['AI requests', 'When configured, conversation content may be transmitted securely to the selected xAI API endpoint to generate responses. The final retention policy should be confirmed with the service provider and operator.'],
      ['Cookies and analytics', 'This initial implementation does not include advertising trackers or analytics services. Browser storage is limited to conversation history.'],
      ['Service configuration', 'Contact ERICERIA LABS before submitting sensitive personal or confidential business information. This policy requires owner approval before commercial operation.'],
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    intro: 'Terms for using the ERICERIA LABS website and AI assistant demonstration.',
    sections: [
      ['Demonstration status', 'The current experience may operate in clearly identified demonstration mode. It does not represent a live production AI service unless service configuration confirms otherwise.'],
      ['Acceptable use', 'Do not use the service to violate law, exploit systems, infringe rights, transmit malware, or generate harmful or deceptive content.'],
      ['Information accuracy', 'AI responses may be incomplete or incorrect. Verify important, legal, financial, medical, technical, and other consequential information independently.'],
      ['No professional advice', 'The assistant is not a substitute for licensed professional advice.'],
      ['Commercial terms', 'Subscription, billing, availability, liability, and dispute terms require approval by ERICERIA LABS before public commercial launch.'],
    ],
  },
  refund: {
    title: 'Refund Policy',
    intro: 'Refund terms for future paid ERICERIA LABS digital services.',
    sections: [
      ['Current status', 'The website currently has no confirmed paid plans or checkout mechanism. No purchase, subscription, or refund commitment is active.'],
      ['Policy approval required', 'Refund eligibility, request windows, exceptions, and delivery of digital services have not yet been approved or published.'],
      ['Before payment', 'Before enabling commercial transactions, ERICERIA LABS must publish the approved policy and applicable jurisdiction disclosures.'],
      ['Questions', 'For questions about a future purchase, contact ERICERIA LABS through the official contact page.'],
    ],
  },
}

export default function LegalPage({ type }: { type: 'privacy' | 'terms' | 'refund' }) {
  const page = content[type]
  return (
    <Layout>
      <section className="legal-hero"><div className="container"><span className="kicker">ERICERIA LABS</span><h1>{page.title}</h1><p>{page.intro}</p></div></section>
      <section className="legal-body"><div className="container legal-layout">
        <aside><b>Policy status</b><span>Draft — confirmation required</span><small>Last prepared: December 2026</small></aside>
        <article>
          <div className="policy-note"><AlertCircle size={18}/><span>These materials are technical launch drafts, not approved legal advice or final commercial policies.</span></div>
          {page.sections.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
        </article>
      </div></section>
    </Layout>
  )
}
