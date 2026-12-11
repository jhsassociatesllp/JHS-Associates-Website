import { useEffect, useState } from 'react';
import { CharCount, Honeypot } from '../common/FormExtras';
import ConsentBlock from '../common/ConsentBlock'
import { useConsent } from '../../hooks/useConsent'
import { useTurnstile } from '../common/useTurnstile';
import { LIMITS, apiErrorMessage, validateEmail, validateName, validatePhone, validateText } from '../../utils/formRules';
import './SpotlightPages.css';
import './Alumni.css';
import { imageUrl } from '../../utils/imageUrl'
import { FORM_CONSENT_VERSION } from '../../data/consent'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string

const ALUMNI_PROFILES = [
  {
    id: 1,
    name: "Riddhi Kishnadwala",
    // role: "Articleship",
    desc: "JHS was my first job post CA qualification. It was a great learning experience and guidance was provided whenever needed. Executional excellence and quality deliverables were the key corners of all the projects I worked on. A good place to learn and grow.",
    image: imageUrl('Riddhi Kishnadwala.webp')
  },
  {
    id: 2,
    name: "Prerna Jain",
    // role: " Tax Advisory",
    desc: "JHS has an empowering vision for its employees. It provides a friendly work space to employees.",
    image: imageUrl('Prerna-Jain.webp')
  },
  {
    id: 3,
    name: "Ankit Mehta",
    // role: "Alumnus, Consulting",
    desc: "At JHS, I was entrusted with responsibilities in Internal Audit despite starting from scratch, which accelerated my learning. The freedom to work independently, along with consistent support, helped me build confidence and leadership abilities.",
    image: imageUrl('Ankit Mehta.webp')
  },
  {
    id: 4,
    name: "Pratik Mantri",
    // role: "Auditor, Risk Advisory",
    desc: "The work culture at JHS encouraged learning, accountability, and collaborative problem-solving. Being part of the Risk Advisory & Internal Audit team provided invaluable exposure to build a strong foundation in risk assessment, controls, and compliance.",
    image: imageUrl('Pratik mantri.webp')
  },
  {
    id: 5,
    name: "Riya Almeida",
    // role: "Articleship",
    desc: "My stint at JHS provided me with valuable hands-on experience and instilled a disciplined, detail-oriented approach to work. The guidance and exposure during this period played a key role in shaping my professional mindset.",
    image: imageUrl('Riya Almeida.webp')
  },
  {
    id: 6,
    name: "Sabir Shaikh",
    // role: "Alumnus, Consulting",
    desc: "My experience at JHS helped me build a strong foundation in risk assessment, internal controls, and business process understanding. It shaped my professional approach towards analytical review, compliance, and operational efficiency, which continues to help me in my business and decision-making today.",
    image: imageUrl('Shabbir Shaikh.webp')
  }
];

interface AlumniFormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  designation: string;
  tenure: string;
  last_role: string;
  message: string;
}

const IconMail = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
    <polyline points="22,6 12,13 2,6"></polyline>
  </svg>
)

const IconPhone = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
  </svg>
)

const IconPin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
)

export default function Alumni() {
  const [formData, setFormData] = useState<AlumniFormData>({
    first_name: '', last_name: '', email: '', phone: '', company: '', designation: '', tenure: '', last_role: '', message: ''
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const consent = useConsent('alumni', FORM_CONSENT_VERSION);
  const [honeypot, setHoneypot] = useState('');
  const turnstile = useTurnstile();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return; // ignore a second click while the first is still being sent
    const found: Record<string, string> = {
      first_name: validateName(formData.first_name, 'First name') ?? '',
      last_name: validateName(formData.last_name, 'Last name') ?? '',
      email: validateEmail(formData.email) ?? '',
      phone: validatePhone(formData.phone) ?? '',
      company: validateText(formData.company, 'Company', { required: true, min: 2 }) ?? '',
      designation: validateText(formData.designation, 'Designation', { required: true, min: 2 }) ?? '',
      tenure: validateText(formData.tenure, 'Tenure', { required: true, min: 2 }) ?? '',
      last_role: validateText(formData.last_role, 'Last role', { required: true, min: 2 }) ?? '',
      message: validateText(formData.message, 'Message') ?? '',
      consent: consent.problem ?? '',
    };
    if (Object.values(found).some(Boolean)) { setErrors(found); return; }
    setLoading(true);
    setSubmitError('');
    try {
      const apiUrl = `${API_BASE_URL}/alumni/`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...formData, ...consent.payload, website: honeypot, cf_turnstile_token: turnstile.token || null }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(apiErrorMessage(body));
      }

      setSubmitted(true);
      setFormData({
        first_name: '', last_name: '', email: '', phone: '', company: '', designation: '', tenure: '', last_role: '', message: ''
      });
      consent.reset();
      setErrors({});
      turnstile.reset();
      setTimeout(() => setSubmitted(false), 7000);
    } catch (error) {
      turnstile.reset();
      setSubmitError(error instanceof Error && error.message ? error.message : 'Something went wrong. Please try again.');
      setTimeout(() => setSubmitError(''), 7000);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);


  return (
    <div className="sp-page">
      {/* Hero Section */}
      <section
        className="alumni-hero"
        style={{ backgroundImage: `url(${imageUrl('WebPoster3.webp')})` }}
      >
        <div className="alumni-hero__overlay" />
        <div className="alumni-hero__content">
          {/* <span className="alumni-hero__eyebrow">EST. 1981</span> */}
          <h1 className="alumni-hero__title">Celebrating Our Legacy, Connecting Our Future</h1>
          <p className="alumni-hero__subtitle">
            A global network of excellence, bringing together generations of leaders, innovators and visionaries from around the world.
          </p>
          {/* <div className="alumni-hero__actions">
            <button
              onClick={() => {
                document.getElementById('alumni-directory')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="alumni-hero__btn alumni-hero__btn--primary"
            >
              Explore Directory
            </button>
            <a href="/about/story" className="alumni-hero__btn alumni-hero__btn--secondary">
              Our History
            </a>
          </div> */}
        </div>
      </section>

      {/* Alumni Directory Section */}
      <section id="alumni-directory" className="alumni-section">
        <div className="alumni-container">
          <div className="alumni-header">
            <div className="alumni-header-left">
              <h2>Alumni Directory</h2>
              <p>
                Discover the achievements of our distinguished alumni. Our network spans diverse industries, reflecting the core values established during their time at JHS.
              </p>
            </div>
          </div>

          <div className="alumni-grid">
            {ALUMNI_PROFILES.map((profile) => (
              <div key={profile.id} className="alumni-card">
                <div className="alumni-card__top">
                  <div className="alumni-card__image-wrapper">
                    <img
                      src={profile.image}
                      alt={profile.name}
                      className="alumni-card__image"
                      loading="lazy"
                    />
                  </div>
                  <div className="alumni-card__info">
                    <h3 className="alumni-card__name">{profile.name}</h3>
                    <span className="alumni-card__badge">Alumnus</span>
                  </div>
                </div>

                <p className="alumni-card__desc">"{profile.desc}"</p>

                {/*<a href="#" className="alumni-card__link">
                  View Profile &rarr;
                </a>*/}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Connect / Form Section */}
      <section className="alumni-connect-section">
        <div className="alumni-connect-layout">

          <div className="alumni-connect-info">
            <h2>Stay Connected</h2>
            <p>
              Whether you're looking to mentor current professionals, organize a reunion, or simply update your contact details, your presence in our network is what keeps this legacy alive.
            </p>
            <div className="alumni-contact-list">
              <div className="alumni-contact-item">
                <IconMail />
                <span>connect@jhsassociates.in</span>
              </div>
              <div className="alumni-contact-item">
                <IconPhone />
                <span>+91 8097095057</span>
              </div>
              <div className="alumni-contact-item">
                <IconPin />
                <span>JHS, Head Office, Mumbai</span>
              </div>
            </div>
          </div>

          <div className="alumni-form-wrapper">
            <h3>Join the Network</h3>

            {submitted && (
              <div style={{ backgroundColor: '#e6ffe6', color: '#006600', padding: '15px', borderRadius: '4px', marginBottom: '20px', fontSize: '0.9rem' }}>
                Registration submitted successfully! Thank you for staying connected.
              </div>
            )}

            {submitError && (
              <div role="alert" style={{ backgroundColor: '#fdecea', color: '#a63222', padding: '15px', borderRadius: '4px', marginBottom: '20px', fontSize: '0.9rem' }}>
                {submitError}
              </div>
            )}

            <form className="alumni-form" onSubmit={handleSubmit}>
              <div className="alumni-form-row">
                <div className="alumni-form-group">
                  <label htmlFor="first_name">First Name</label>
                  <input type="text" id="first_name" name="first_name" value={formData.first_name} maxLength={LIMITS.name} aria-invalid={errors.first_name ? true : undefined} aria-describedby={errors.first_name ? 'first_name-err' : undefined} onChange={handleChange} className="alumni-form-input" placeholder="Enter your first name" required />
                  {errors.first_name && <span id="first_name-err" role="alert" style={{ color: '#D62049', fontSize: 12 }}>{errors.first_name}</span>}
                </div>
                <div className="alumni-form-group">
                  <label htmlFor="last_name">Last Name</label>
                  <input type="text" id="last_name" name="last_name" value={formData.last_name} maxLength={LIMITS.name} aria-invalid={errors.last_name ? true : undefined} aria-describedby={errors.last_name ? 'last_name-err' : undefined} onChange={handleChange} className="alumni-form-input" placeholder="Enter your last name" required />
                  {errors.last_name && <span id="last_name-err" role="alert" style={{ color: '#D62049', fontSize: 12 }}>{errors.last_name}</span>}
                </div>
              </div>

              <div className="alumni-form-row">
                <div className="alumni-form-group">
                  <label htmlFor="email">Email Address</label>
                  <input type="email" id="email" name="email" value={formData.email} maxLength={LIMITS.email} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? 'email-err' : undefined} onChange={handleChange} className="alumni-form-input" placeholder="name@email.com" required />
                  {errors.email && <span id="email-err" role="alert" style={{ color: '#D62049', fontSize: 12 }}>{errors.email}</span>}
                </div>
                <div className="alumni-form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input type="tel" id="phone" name="phone" value={formData.phone} maxLength={LIMITS.phone} aria-invalid={errors.phone ? true : undefined} aria-describedby={errors.phone ? 'phone-err' : undefined} onChange={handleChange} className="alumni-form-input" placeholder="+91 XXXX XXXXXX" />
                  {errors.phone && <span id="phone-err" role="alert" style={{ color: '#D62049', fontSize: 12 }}>{errors.phone}</span>}
                </div>
              </div>

              <div className="alumni-form-row">
                <div className="alumni-form-group">
                  <label htmlFor="company">Current Company</label>
                  <input type="text" id="company" name="company" value={formData.company} maxLength={LIMITS.shortText} aria-invalid={errors.company ? true : undefined} aria-describedby={errors.company ? 'company-err' : undefined} onChange={handleChange} className="alumni-form-input" placeholder="Where do you work now?" required />
                  {errors.company && <span id="company-err" role="alert" style={{ color: '#D62049', fontSize: 12 }}>{errors.company}</span>}
                </div>
                <div className="alumni-form-group">
                  <label htmlFor="designation">Current Designation</label>
                  <input type="text" id="designation" name="designation" value={formData.designation} maxLength={LIMITS.shortText} aria-invalid={errors.designation ? true : undefined} aria-describedby={errors.designation ? 'designation-err' : undefined} onChange={handleChange} className="alumni-form-input" placeholder="e.g. Finance Director" required />
                  {errors.designation && <span id="designation-err" role="alert" style={{ color: '#D62049', fontSize: 12 }}>{errors.designation}</span>}
                </div>
              </div>

              <div className="alumni-form-row">
                <div className="alumni-form-group">
                  <label htmlFor="tenure">Years at JHS</label>
                  <input type="text" id="tenure" name="tenure" value={formData.tenure} maxLength={50} aria-invalid={errors.tenure ? true : undefined} aria-describedby={errors.tenure ? 'tenure-err' : undefined} onChange={handleChange} className="alumni-form-input" placeholder="e.g. 2015 - 2020" required />
                  {errors.tenure && <span id="tenure-err" role="alert" style={{ color: '#D62049', fontSize: 12 }}>{errors.tenure}</span>}
                </div>
                <div className="alumni-form-group">
                  <label htmlFor="last_role">Last Role at JHS</label>
                  <input type="text" id="last_role" name="last_role" value={formData.last_role} maxLength={LIMITS.shortText} aria-invalid={errors.last_role ? true : undefined} aria-describedby={errors.last_role ? 'last_role-err' : undefined} onChange={handleChange} className="alumni-form-input" placeholder="e.g. Senior Manager" required />
                  {errors.last_role && <span id="last_role-err" role="alert" style={{ color: '#D62049', fontSize: 12 }}>{errors.last_role}</span>}
                </div>
              </div>

              <div className="alumni-form-group">
                <label htmlFor="message">Message</label>
                <textarea id="message" name="message" value={formData.message} onChange={handleChange} className="alumni-form-input" placeholder="Tell us how you'd like to get involved..." maxLength={LIMITS.longMessage}></textarea>
                <CharCount value={formData.message} max={LIMITS.longMessage} />
                {errors.message && <span role="alert" style={{ color: '#D62049', fontSize: 12 }}>{errors.message}</span>}
              </div>

              <Honeypot value={honeypot} onChange={setHoneypot} />
              {turnstile.widget}
              <ConsentBlock consent={consent} id="alumni-consent" error={errors.consent}
                onTick={() => setErrors(prev => ({ ...prev, consent: '' }))} />

              <button type="submit" className="alumni-form-submit" disabled={loading}>
                {loading ? "Sending..." : "Send Connection Request"}
              </button>
            </form>
          </div>

        </div>
      </section>
    </div>
  );
}
