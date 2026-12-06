import Layout from '../components/Layout'
import { Mail, Globe, Building2 } from 'lucide-react'

export default function Contact() {
  return (
    <Layout>
      <section className="contact-hero">
        <div className="container contact-grid">
          <div><span className="kicker">CONTACT</span><h1>Let’s start<br />a conversation.</h1><p>Reach ERICERIA LABS about product inquiries, partnerships, or website operations.</p></div>
          <div className="contact-card">
            <div><Mail/><span><small>Email</small><a href="mailto:REPLACE_WITH_CONTACT_EMAIL">REPLACE_WITH_CONTACT_EMAIL</a></span></div>
            <div><Globe/><span><small>Website</small><a href="https://mumtaz.ai">mumtaz.ai</a></span></div>
            <div><Building2/><span><small>Company</small><b>ERICERIA LABS CO., LTD.</b></span></div>
          </div>
        </div>
      </section>
      <section className="contact-form-section"><div className="container">
        <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
          <h2>Send an inquiry</h2>
          <label>Name<input name="name" required placeholder="Your name" /></label>
          <label>Email<input name="email" type="email" required placeholder="you@company.com" /></label>
          <label>Message<textarea name="message" required rows={5} placeholder="How can we help?" /></label>
          <button className="button primary" type="submit">Submit inquiry</button>
          <p className="form-note">Contact delivery is not yet configured. Replace the placeholder email and connect an approved form endpoint before commercial launch.</p>
        </form>
      </div></section>
    </Layout>
  )
}
