"use client";

import { useEffect, useState } from 'react';
import TechPackUploader from './TechPackUploader';
import MathCaptchaField from './MathCaptchaField';
import { ArrowRightIcon, WhatsAppIcon } from './AdminIcons';

interface ContactFormProps {
  initialCategory?: string;
  initialProduct?: string;
  initialDetails?: string;
  heading?: string;
  subheading?: string;
}

export default function ContactForm({
  initialCategory,
  initialProduct,
  initialDetails,
  heading = "Send an Inquiry",
  subheading = "Provide your specifications below and our factory team will review and reply within 24 business hours.",
}: ContactFormProps = {}) {
  const [defaultCategory, setDefaultCategory] = useState(initialCategory || "Heavyweight Hoodies & Fleece");
  const [defaultDetails, setDefaultDetails] = useState(
    initialDetails ||
      (initialProduct
        ? `Inquiry for custom OEM production of: ${initialProduct}.\n\nPlease share MOQ tiers, available fabric swatches, sample development lead time and bulk wholesale pricing.`
        : "")
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const categoryParam = params.get('category');
    const productParam = params.get('product');
    if (categoryParam) setDefaultCategory(categoryParam);
    if (productParam) {
      setDefaultDetails(
        `Inquiry for custom OEM production of: ${productParam}.\n\nPlease share MOQ tiers, available fabric swatches, sample development lead time and bulk wholesale pricing.`
      );
    }
  }, []);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [captchaRefresh, setCaptchaRefresh] = useState(0);
  const [whatsAppLink, setWhatsAppLink] = useState<string | null>(null);
  const [techpackUrl, setTechpackUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const form = e.currentTarget;
    const formData = new FormData(form);

    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const company = formData.get('company') as string;
    const country = formData.get('country') as string;
    const category = formData.get('category') as string;
    const quantity = formData.get('quantity') as string;
    const notes = formData.get('details') as string;

    const fullDetails = `
[B2B SOURCING INQUIRY]
Brand / Company: ${company || 'Not specified'}
Target Category: ${category || 'General Apparel'}
Estimated Quantity: ${quantity || 'Not specified'}
Delivery Country: ${country || 'Not specified'}
WhatsApp / Phone: ${phone || 'Not provided'}

Project Specifications & Notes:
${notes}
    `.trim();

    let trackingInfo: any = {};
    if (typeof window !== 'undefined') {
      try {
        const stored = sessionStorage.getItem('bre_vis_channel');
        const sess = sessionStorage.getItem('bre_vis_session');
        const parsed = stored ? JSON.parse(stored) : {};
        trackingInfo = {
          channel: parsed.label || parsed.channel,
          utmSource: parsed.utmSource,
          utmCampaign: parsed.utmCampaign,
          referrer: parsed.referrer,
          sessionId: sess,
        };
      } catch { }
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          email: email,
          phone: phone,
          whatsapp: phone,
          company: company,
          country: country,
          category: category,
          quantity: quantity,
          subject: `Quote Request for ${quantity}x ${category} - ${company || name}`,
          details: fullDetails,
          techpackUrl: techpackUrl,
          videoUrl: videoUrl,
          captchaToken,
          captchaAnswer,
          ...trackingInfo,
        })
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok || data.error) {
        setError(data.error || 'Failed to submit inquiry. Please try again or reach out on WhatsApp.');
        setCaptchaRefresh((n) => n + 1);
      } else {
        setSuccess(true);
        if (data.whatsAppDirectUrl) {
          setWhatsAppLink(data.whatsAppDirectUrl);
        }
        setCaptchaAnswer('');
        setCaptchaRefresh((n) => n + 1);
        form.reset();
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Network error submitting inquiry.');
    }
  }

  return (
    <form
      method="post"
      action="/api/contact"
      encType="multipart/form-data"
      onSubmit={handleSubmit}
      className="card contact-form-card"
      style={{
        background: '#ffffff',
        padding: '24px 22px',
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 2px 14px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div style={{ marginBottom: '16px' }}>
        <h2 style={{ marginTop: 0, fontSize: '20px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
          {heading}
        </h2>
        <p style={{ color: '#64748b', fontSize: '13px', margin: 0, lineHeight: 1.4 }}>
          {subheading}
        </p>
      </div>

      {success && (
        <div
          className="alert-success"
          style={{
            marginBottom: '16px',
            padding: '14px 16px',
            borderRadius: '10px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#065f46',
            fontSize: '13.5px',
            lineHeight: 1.5,
          }}
        >
          <strong style={{ fontWeight: 800, fontSize: '15px', display: 'block', marginBottom: '4px' }}>
            Inquiry Successfully Submitted!
          </strong>
          Thank you! Your manufacturing inquiry has been logged with our Sialkot factory merchandising desk. A dedicated merchandising manager will review your brief and contact you shortly.
          {whatsAppLink && (
            <div style={{ marginTop: '12px' }}>
              <a
                href={whatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#22c55e',
                  color: '#ffffff',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '13.5px',
                  textDecoration: 'none',
                }}
              >
                <WhatsAppIcon size={16} />
                <span>Chat Instantly with Production Team on WhatsApp</span>
                <ArrowRightIcon size={14} />
              </a>
            </div>
          )}
        </div>
      )}

      {error && (
        <div
          className="alert-error"
          style={{
            marginBottom: '16px',
            padding: '12px 16px',
            borderRadius: '10px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#991b1b',
            fontSize: '13.5px',
          }}
        >
          {error}
        </div>
      )}

      {/* Honeypot field for spam bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
      />

      {/* Row 1: Name & Brand Name */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '12px' }}>
        <div className="form-group" style={{ display: 'flex', flexDirection: 'column' }}>
          <label className="form-label" htmlFor="name" style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
            Your Full Name <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            className="form-control"
            id="name"
            type="text"
            name="name"
            required
            placeholder="e.g. Alex Morgan"
            style={{
              width: '100%',
              padding: '9px 13px',
              fontSize: '13.5px',
              color: '#0f172a',
              background: '#ffffff',
              border: '1.5px solid #cbd5e1',
              borderRadius: '8px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div className="form-group" style={{ display: 'flex', flexDirection: 'column' }}>
          <label className="form-label" htmlFor="company" style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
            Brand or Company Name
          </label>
          <input
            className="form-control"
            id="company"
            type="text"
            name="company"
            placeholder="e.g. Apex Athletics"
            style={{
              width: '100%',
              padding: '9px 13px',
              fontSize: '13.5px',
              color: '#0f172a',
              background: '#ffffff',
              border: '1.5px solid #cbd5e1',
              borderRadius: '8px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Row 2: Email & Phone/WhatsApp */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '12px' }}>
        <div className="form-group" style={{ display: 'flex', flexDirection: 'column' }}>
          <label className="form-label" htmlFor="email" style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
            Business Email Address <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            className="form-control"
            id="email"
            type="email"
            name="email"
            required
            placeholder="alex@brandname.com"
            style={{
              width: '100%',
              padding: '9px 13px',
              fontSize: '13.5px',
              color: '#0f172a',
              background: '#ffffff',
              border: '1.5px solid #cbd5e1',
              borderRadius: '8px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div className="form-group" style={{ display: 'flex', flexDirection: 'column' }}>
          <label className="form-label" htmlFor="phone" style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
            WhatsApp / Mobile (Fast Contact)
          </label>
          <input
            className="form-control"
            id="phone"
            type="tel"
            name="phone"
            placeholder="+1 555 123 4567"
            style={{
              width: '100%',
              padding: '9px 13px',
              fontSize: '13.5px',
              color: '#0f172a',
              background: '#ffffff',
              border: '1.5px solid #cbd5e1',
              borderRadius: '8px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>
      </div>

      {/* Row 3: Product Category & Quantity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '12px' }}>
        <div className="form-group" style={{ display: 'flex', flexDirection: 'column' }}>
          <label className="form-label" htmlFor="category" style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
            Primary Product Category <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <select
            className="form-control"
            id="category"
            name="category"
            required
            defaultValue={defaultCategory}
            key={defaultCategory}
            style={{
              width: '100%',
              padding: '9px 38px 9px 13px',
              fontSize: '13.5px',
              color: '#0f172a',
              backgroundColor: '#ffffff',
              border: '1.5px solid #cbd5e1',
              borderRadius: '8px',
              outline: 'none',
              boxSizing: 'border-box',
              cursor: 'pointer',
            }}
          >
            <option value="Heavyweight Hoodies & Fleece">Heavyweight Hoodies &amp; Fleece</option>
            <option value="Streetwear & Outerwear">Streetwear &amp; Outerwear</option>
            <option value="Fitness & Activewear">Fitness &amp; Activewear</option>
            <option value="Boxing Gloves & Fight Gear">Boxing Gloves &amp; Fight Gear</option>
            <option value="MMA, BJJ Gis & Rashguards">MMA, BJJ Gis &amp; Rashguards</option>
            <option value="Tracksuits & Warmups">Tracksuits &amp; Warmups</option>
            <option value="Sublimated Teamwear & Kits">Sublimated Teamwear &amp; Kits</option>
            <option value="Compression & Baselayers">Compression &amp; Baselayers</option>
            <option value="Custom Denim & Jeans">Custom Denim &amp; Jeans</option>
            <option value="Private Label Trims & Packaging">Private Label Trims &amp; Packaging</option>
            <option value="Multi-Category / Full Collection">Multi-Category / Full Collection</option>
          </select>
        </div>

        <div className="form-group" style={{ display: 'flex', flexDirection: 'column' }}>
          <label className="form-label" htmlFor="quantity" style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
            Target Order Volume
          </label>
          <select
            className="form-control"
            id="quantity"
            name="quantity"
            defaultValue="50 - 100 pcs (Startup Run)"
            style={{
              width: '100%',
              padding: '9px 38px 9px 13px',
              fontSize: '13.5px',
              color: '#0f172a',
              backgroundColor: '#ffffff',
              border: '1.5px solid #cbd5e1',
              borderRadius: '8px',
              outline: 'none',
              boxSizing: 'border-box',
              cursor: 'pointer',
            }}
          >
            <option value="Sample Prototype Only">Sample / Prototype Only</option>
            <option value="50 - 100 pcs (Startup Run)">50 – 100 pcs per style (Low MOQ)</option>
            <option value="100 - 300 pcs (Growth Stage)">100 – 300 pcs per style</option>
            <option value="300 - 500 pcs (Mid Volume)">300 – 500 pcs per style</option>
            <option value="500 - 1,000+ pcs (Wholesale)">500 – 1,000+ pcs (Full Bulk)</option>
            <option value="Ongoing Monthly Program">Ongoing Monthly Contract</option>
          </select>
        </div>
      </div>

      {/* Row 4: Country */}
      <div className="form-group" style={{ marginBottom: '12px', display: 'flex', flexDirection: 'column' }}>
        <label className="form-label" htmlFor="country" style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
          Destination Country (For DHL Air Delivery)
        </label>
        <input
          className="form-control"
          id="country"
          type="text"
          name="country"
          placeholder="e.g. United States, United Kingdom, Germany, Australia, Canada, etc."
          style={{
            width: '100%',
            padding: '9px 13px',
            fontSize: '13.5px',
            color: '#0f172a',
            background: '#ffffff',
            border: '1.5px solid #cbd5e1',
            borderRadius: '8px',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Row 5: Project Brief */}
      <div className="form-group" style={{ marginBottom: '14px', display: 'flex', flexDirection: 'column' }}>
        <label className="form-label" htmlFor="details" style={{ fontSize: '12.5px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
          Project Brief / Message <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <textarea
          className="form-control"
          id="details"
          name="details"
          rows={3}
          required
          defaultValue={defaultDetails}
          key={defaultDetails}
          placeholder="Tell us what you want to manufacture, reference styles, target colors or ask any questions (our team will guide you on fabric, GSM and sizing)."
          style={{
            width: '100%',
            padding: '9px 13px',
            fontSize: '13.5px',
            lineHeight: 1.5,
            color: '#0f172a',
            background: '#ffffff',
            border: '1.5px solid #cbd5e1',
            borderRadius: '8px',
            minHeight: '80px',
            resize: 'vertical',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Tech Pack Uploader */}
      <TechPackUploader
        label="Attach Tech Pack (PDF, AI, ZIP) or Reference Photos"
        onUploaded={(url) => setTechpackUrl(url)}
        onVideoUploaded={(url) => setVideoUrl(url)}
      />

      {/* Human Verification CAPTCHA */}
      <MathCaptchaField
        refreshSignal={captchaRefresh}
        onChange={(tok, ans) => {
          setCaptchaToken(tok);
          setCaptchaAnswer(ans);
        }}
      />

      {/* Submit Button */}
      <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 12px', lineHeight: 1.5 }}>
        By submitting this inquiry, you agree to our{' '}
        <a href="/privacy-policy" style={{ color: '#0f172a', textDecoration: 'underline' }}>Privacy Policy</a>{' '}
        and{' '}
        <a href="/terms" style={{ color: '#0f172a', textDecoration: 'underline' }}>Terms &amp; Conditions</a>.
      </p>

      <button
        type="submit"
        disabled={loading}
        className="btn btn-primary"
        style={{
          width: '100%',
          marginTop: '14px',
          padding: '12px 20px',
          fontSize: '15px',
          fontWeight: 800,
          borderRadius: '999px',
          background: 'var(--brand-orange)',
          color: 'var(--brand-black)',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          boxShadow: '0 4px 16px rgba(243, 166, 38, 0.35)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          transition: 'none',
        }}
      >
        {loading ? 'Submitting...' : 'Send Inquiry'}
      </button>

      {/* Microcopy & Guarantees */}
      <div style={{ marginTop: '10px', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
        <span>🔒 100% NDA Protected &bull; Factory team replies within 24 business hours</span>
      </div>
    </form>
  );
}
