import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import * as L from 'lucide-react';
import { API_BASE_URL } from './apiConfig';
import { useLanguage } from './LanguageContext';
import './legalPages.css';

const Icon = ({ name = 'Sparkles', size = 18, ...props }) => {
  const Component = L[name] || L.Sparkles;
  return <Component size={size} strokeWidth={2} {...props} />;
};

const DOC_CONFIG = {
  about_us: {
    badge: 'About the Platform',
    title: 'About Saranam Ayyappa',
    desc: 'Connect. Pray. Serve. — Your sacred digital sanctuary for Lord Ayyappa devotion, authentic temple traditions, and Sanatana Dharma.',
    route: '/about'
  },
  terms_conditions: {
    badge: 'Legal & Devotional Policy',
    title: 'Terms & Conditions',
    desc: 'Devotee code of conduct, platform usage guidelines, temple seva terms, and digital pilgrimage conditions.',
    route: '/terms'
  },
  privacy_policy: {
    badge: 'Privacy & Data Protection',
    title: 'Privacy Policy',
    desc: 'How the Saranam Ayyappa platform safeguards devotee identity, authentication, personal data, and payment confidentiality.',
    route: '/privacy'
  },
  refund_policy: {
    badge: 'Donation & Offerings Policy',
    title: 'Refund & Cancellation Policy',
    desc: 'Official guidelines regarding voluntary temple hundi offerings, e-seva bookings, duplicate deductions, and scheduling.',
    route: '/refund-policy'
  }
};

const DEFAULT_DOC_CONTENT = {
  about_us: `<h2>1. WHO WE ARE</h2>
<p>Welcome to <strong>Saranam Ayyappa</strong>, a sacred digital devotional sanctuary dedicated to Lord Ayyappa Swami devotees worldwide. We connect devotees with authentic spiritual knowledge, traditional temple rituals, daily Panchangam, and sacred pilgrimage guidelines.</p>
<p>Inspired by the divine teachings and timeless traditions associated with Lord Ayyappa, our mission is to make authentic devotional resources accessible to individuals and families through modern, respectful technology.</p>

<h2>2. OUR VISION</h2>
<p>To preserve, celebrate, and make authentic Sanatana Dharma and Lord Ayyappa traditions universally accessible to every devotee, irrespective of geographic boundaries.</p>

<h2>3. OUR MISSION</h2>
<p>Preserving sacred Vedic heritage, empowering temple trusts (Dharma Karthas), and facilitating meaningful worship through reliable digital technologies.</p>

<h2>4. OUR CORE PHILOSOPHY</h2>
<p><strong>Connect. Pray. Serve.</strong> Faith is a lived journey of discipline, compassion, self-realization, and seva to the divine and community.</p>

<h2>5. WHAT YOU CAN EXPLORE</h2>
<ul>
  <li><strong>Pooja Vidhanam:</strong> Step-by-step sacred pooja guidance and sankalpam procedures.</li>
  <li><strong>Divine Stotras & Slokas:</strong> Authentic hymns, 108 Ashtothram, and Harivarasanam in 5 languages.</li>
  <li><strong>Daily Panchangam:</strong> Accurate astronomical timings, Tithi, Nakshatra, and Rahu Kalam.</li>
  <li><strong>Devotional Bhajans:</strong> Sacred songs and classical melodies for daily prayers.</li>
  <li><strong>Sacred Temples:</strong> Directory of historic Ayyappa shrines, timings, and festival dates.</li>
  <li><strong>Annadanam & Seva:</strong> Facilitating voluntary community feeding and pilgrim seva.</li>
</ul>

<h2>6. MULTILINGUAL DEVOTIONAL ACCESS</h2>
<p>Devotion is felt most deeply in one's mother tongue. Saranam Ayyappa provides comprehensive devotional resources across <strong>Telugu, Kannada, Tamil, Hindi, and English</strong> with authentic regional font styling.</p>

<h2>7. CONNECT WITH US</h2>
<p>For questions, temple registrations, or devotional suggestions, devotees and temple trusts can reach us anytime at <a href="mailto:support@saranamayyappa.org">support@saranamayyappa.org</a>.</p>`,

  privacy_policy: `<h2>1. INTRODUCTION & DEVOTIONAL PLATFORM SCOPE</h2>
<p>Welcome to <strong>Saranam Ayyappa</strong>, a sacred digital sanctuary and pilgrimage companion dedicated to Lord Ayyappa Swami devotees worldwide. We operate with the highest standards of spiritual reverence, transparency, and data integrity. This Privacy Policy governs your use of our website, mobile application, and digital seva portal.</p>
<p>By accessing or using our services, you entrust us with certain personal and devotional preferences. We pledge never to commercialize, sell, lease, or compromise your personal data.</p>

<h2>2. INFORMATION WE COLLECT</h2>
<p>We collect only the essential information necessary to deliver authentic devotional services, personalized temple updates, and secure seva management:</p>
<ul>
  <li><strong>Devotee Profile Details:</strong> Full name, verified mobile number, email address, and optional devotional details (such as birth star / Nakshatra, Rashi, and Gotram) provided voluntarily for sankalpam and pooja registrations.</li>
  <li><strong>Authentication Data:</strong> Secure, one-time passwords (OTP) and encrypted login tokens to authenticate your account and ensure authorized access.</li>
  <li><strong>Devotional Preferences:</strong> Selected language preference (Telugu, Kannada, Tamil, Hindi, or English), bookmarked bhajans, saved temples, and notification subscriptions.</li>
  <li><strong>Transaction & Seva Records:</strong> Payment transaction reference numbers, donation amounts, seva categories, and e-receipts. <em>Note: We do NOT store debit/credit card numbers or UPI MPINs on our servers.</em></li>
  <li><strong>Technical & Diagnostics Data:</strong> Device model, operating system version, browser type, and anonymous crash logs to maintain app stability and offline audio performance.</li>
</ul>

<h2>3. HOW WE USE DEVOTEE INFORMATION</h2>
<p>The information collected is used strictly for legitimate devotional and operational purposes:</p>
<ul>
  <li>To calculate accurate, real-time Panchangam, Muhurtham, and auspicious timings based on your regional coordinates.</li>
  <li>To personalize daily devotional reminders, Harivarasanam alerts, and Sabarimala festival notices.</li>
  <li>To process voluntary e-hundi donations, archana bookings, and generate instant downloadable tax-exempt receipts where applicable.</li>
  <li>To allow registered Dharma Karthas to manage temple profiles, upload sacred festival dates, and verify sanctum updates.</li>
  <li>To prevent fraudulent access, duplicate seva deductions, and uphold temple cybersecurity.</li>
</ul>

<h2>4. NON-COMMERCIAL DATA PLEDGE & SHARING</h2>
<p>Saranam Ayyappa adheres to a strict non-commercial code of conduct:</p>
<ul>
  <li><strong>Zero Advertising & Zero Data Sale:</strong> We do not run third-party behavioral ads, display banner trackers, or sell devotee data to data brokers.</li>
  <li><strong>Verified Payment Processors:</strong> Transactions are processed via RBI-authorized, PCI-DSS certified payment gateways (such as Razorpay, Cashfree, or UPI infrastructure).</li>
  <li><strong>Temple Trust Coordination:</strong> When booking a specific seva, relevant sankalpam details (Devotee name, Nakshatra, Gotram) are confidentially shared with the designated temple priest solely for sanctum pooja invocation.</li>
  <li><strong>Legal & Regulatory Compliance:</strong> We disclose information only if required by applicable Indian law, court order, or law enforcement directive.</li>
</ul>

<h2>5. COOKIES, LOCAL STORAGE & OFFLINE CACHING</h2>
<p>We utilize standard browser local storage and secure HTTP cookies strictly to enhance user experience:</p>
<ul>
  <li><strong>Session Persistence:</strong> To keep you securely signed in across page transitions without repeated OTP requests.</li>
  <li><strong>Offline Audio & Mantras:</strong> Storing selected audio stotras and daily slokas on your device for uninterrupted offline recitation.</li>
  <li><strong>Language Selection:</strong> Remembering your chosen regional script (NTR font preference) across sessions.</li>
</ul>

<h2>6. DATA SECURITY & ENCRYPTION</h2>
<p>We employ enterprise-grade security protocols to protect devotee information from unauthorized access, alteration, disclosure, or destruction:</p>
<ul>
  <li>All web and API communications are encrypted in transit using 256-bit Transport Layer Security (TLS / HTTPS).</li>
  <li>Sensitive database fields (such as passwords and phone tokens) are protected using cryptographic hashing and salt techniques.</li>
  <li>Server infrastructure is hosted in ISO 27001-certified, firewalled cloud data centers with automated intrusion detection.</li>
</ul>

<h2>7. DEVOTEE RIGHTS & ACCOUNT DELETION</h2>
<p>Devotees maintain complete sovereignty over their personal data at all times:</p>
<ul>
  <li><strong>Access & Update:</strong> You may review and update your profile details directly from the Profile Portal.</li>
  <li><strong>Self-Serve Account Deletion:</strong> You can permanently delete your account and associated profile records at any time via the Delete Account page in the application or by emailing our privacy desk.</li>
  <li><strong>Data Retention:</strong> Upon deletion, your personal identifiers are purged from active production databases within 30 days, except where financial retention laws mandate maintaining seva audit logs.</li>
</ul>

<h2>8. CHILDREN'S PRIVACY</h2>
<p>Our platform is designed for spiritual enlightenment across all ages. We do not knowingly collect personal information from children under 13 without parental or guardian supervision. If a minor has registered personal details without consent, parents may contact us to promptly remove such records.</p>

<h2>9. POLICY UPDATES & NOTIFICATIONS</h2>
<p>We may periodically update this Privacy Policy to reflect regulatory changes or new temple seva features. Any material updates will be highlighted via in-app banners or email notices with an updated "Last Modified" timestamp.</p>

<h2>10. GRIEVANCE OFFICER & CONTACT DESK</h2>
<p>In accordance with the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023, devotees may reach our designated Grievance Officer regarding any data protection or privacy concerns:</p>
<ul>
  <li><strong>Devotional Trust:</strong> Saranam Ayyappa Devotional Trust</li>
  <li><strong>Grievance Officer:</strong> Sri K. R. Ayyappan, Seva Secretary</li>
  <li><strong>Official Email:</strong> <a href="mailto:support@saranamayyappa.org">support@saranamayyappa.org</a></li>
  <li><strong>Helpdesk Hours:</strong> Monday – Saturday: 9:00 AM – 6:00 PM IST</li>
</ul>`,

  terms_conditions: `<h2>1. ACCEPTANCE OF TERMS & SACRED PURPOSE</h2>
<p>Welcome to <strong>Saranam Ayyappa</strong>. By visiting our website, installing our mobile application, or engaging in any devotional seva offered through this portal, you agree to be bound by these Terms and Conditions, our Privacy Policy, and all applicable laws and regulations in India.</p>
<p>If you do not agree to these terms, please refrain from using the platform. The portal is designed purely for devotional enlightenment, temple seva coordination, authentic Panchangam guidance, and spiritual community bonding.</p>

<h2>2. ELIGIBILITY & DEVOTEE CODE OF CONDUCT</h2>
<p>Our platform welcomes all devotees of Lord Ayyappa Swami and spiritual seekers worldwide. By using this service, you agree to:</p>
<ul>
  <li>Treat all temple traditions, rituals, sacred verses, and pilgrim communities with utmost respect and sanctity.</li>
  <li>Provide accurate, truthful information when registering for sevas, temple listings, or e-hundi donations.</li>
  <li>Refrain from posting derogatory, communal, commercial, political, or abusive comments in community forums or feedback sections.</li>
  <li>Adhere strictly to the sacred 41-day Mandala Vrata deeksha protocols and Sabarimala sanctum rules when referencing pilgrimage guidelines.</li>
</ul>

<h2>3. ACCOUNT REGISTRATION & SECURITY</h2>
<p>To access certain features (such as bookmarks, personalized seva tracking, or Dharma Kartha temple management), devotees must register using their valid mobile number verified via OTP:</p>
<ul>
  <li>You are solely responsible for maintaining the confidentiality of your account session and mobile OTP codes.</li>
  <li>You agree to notify our team immediately if you suspect unauthorized use or security breaches regarding your registered profile.</li>
  <li>Saranam Ayyappa reserves the right to suspend or terminate accounts that violate sacred community etiquette or engage in fraudulent activities.</li>
</ul>

<h2>4. DEVOTIONAL CONTENT & INTELLECTUAL PROPERTY</h2>
<p>All sacred stotras, slokas, Panchangam calculators, audio bhajans, UI designs, and logos displayed on the Saranam Ayyappa portal are protected under copyright and intellectual property laws:</p>
<ul>
  <li>Traditional Vedic slokas and stotras belong to the public cultural heritage; however, the specific digital typography, audio recordings, translations, and editorial arrangements belong to Saranam Ayyappa or respective artists.</li>
  <li>Devotees are granted a personal, non-exclusive, non-transferable license to stream, read, and listen for non-commercial personal devotion.</li>
  <li>Unauthorized scraping, copying, redistributing, or commercial exploitation of the audio archives or software code is strictly prohibited.</li>
</ul>

<h2>5. TEMPLE SEVAS, E-HUNDI & VOLUNTARY CONTRIBUTIONS</h2>
<p>Saranam Ayyappa serves as a digital bridge between devotees and registered temple trusts:</p>
<ul>
  <li>All e-hundi contributions, annadanam donations, and seva fees are voluntary offerings directed towards temple sanctums and religious activities.</li>
  <li>We do not charge hidden fees or take commissions from devotee donations; funds are routed via accredited banking gateways.</li>
  <li>Devotees will receive an official digital confirmation and electronic receipt with a transaction ID upon successful completion.</li>
</ul>

<h2>6. ASTROLOGICAL & PANCHANGAM CALCULATIONS DISCLAIMER</h2>
<p>The daily Panchangam, Tithi, Nakshatra, Rahu Kalam, and auspicious timings calculated on this platform are based on standardized astronomical and Vedic ephemeris algorithms for Lord Ayyappa worship:</p>
<ul>
  <li>Minor timing variations may occur based on hyper-local geographic coordinates and specific regional almanacs (Drik Ganitha vs. Surya Siddhanta).</li>
  <li>Panchangam insights are offered for spiritual guidance only and should not be construed as financial, medical, or legal advice.</li>
</ul>

<h2>7. DHARMA KARTHA (TEMPLE TRUSTEE) RESPONSIBILITIES</h2>
<p>Users who register as Dharma Karthas (Temple Trustees or Administrators) represent and warrant that:</p>
<ul>
  <li>They hold legitimate authority to represent the named temple, trust, or ashram.</li>
  <li>All temple history, sanctum timings, pooja rates, and event schedules uploaded are accurate, verified, and updated promptly.</li>
  <li>The platform administration reserves the right to unpublish, verify, or revoke temple listings that fail audit checks.</li>
</ul>

<h2>8. LIMITATION OF LIABILITY</h2>
<p>To the fullest extent permitted by applicable law, Saranam Ayyappa, its trustees, developers, and temple partners shall not be liable for any indirect, incidental, or consequential damages resulting from:</p>
<ul>
  <li>Unscheduled temple closures, sanctum schedule alterations, or state festival restrictions beyond our control.</li>
  <li>Temporary telecommunication outages, internet disconnections, or payment gateway network drops.</li>
  <li>User reliance on devotional or astrological content provided in good faith.</li>
</ul>

<h2>9. GOVERNING LAW & DISPUTE RESOLUTION</h2>
<p>These Terms and Conditions are governed by and construed in accordance with the laws of the Republic of India. Any disputes or claims arising out of or relating to this portal shall be subject to the exclusive jurisdiction of the competent civil courts at Hyderabad, Telangana, India.</p>

<h2>10. CONTACT & SUPPORT DESK</h2>
<p>For questions regarding these Terms & Conditions or devotional usage permissions, please contact our support team:</p>
<ul>
  <li><strong>Email:</strong> <a href="mailto:support@saranamayyappa.org">support@saranamayyappa.org</a></li>
  <li><strong>Portal:</strong> <a href="/contact">saranamayyappa.org/contact</a></li>
  <li><strong>Response Window:</strong> Within 2 business days</li>
</ul>`,

  refund_policy: `<h2>1. VOLUNTARY DEVOTIONAL OFFERINGS AND E-HUNDI CONTRIBUTIONS</h2>
<p>All voluntary offerings, e-hundi kanikkai, and donations made towards Lord Ayyappa temples, sanctum maintenance, and nitya poojas are treated as irrevocable sacred contributions. Once successfully remitted, voluntary donations cannot be refunded or transferred under standard circumstances, as funds are allocated directly to temple trusts and religious observances.</p>

<h2>2. TEMPLE SEVA & SPECIAL POOJA BOOKINGS</h2>
<p>Seva bookings, special archana tokens, and abhishekam registrations are scheduled in accordance with sanctum timings and priests' availability:</p>
<ul>
  <li>If an e-seva cannot be performed due to sanctum closures, official temple restrictions, or force majeure events, the temple administration will reschedule the seva to an alternate auspicious date.</li>
  <li>Alternatively, the sankalpam will be performed in absentia in the name of the devotee, with sacred prasad dispatched where applicable.</li>
</ul>

<h2>3. DUPLICATE TRANSACTIONS & PAYMENT FAILURES</h2>
<p>In the event of technical network disruptions, server timeouts, or banking gateway drops where a devotee account is debited multiple times for a single seva booking:</p>
<ul>
  <li>The excess duplicate amount will be verified against our payment gateway logs.</li>
  <li>Once verified, the duplicate deduction will be refunded back to the original payment source (UPI account, Credit/Debit card, or Net Banking) within <strong>5 to 7 working banking days</strong>.</li>
</ul>

<h2>4. ANNADANAM & CHARITABLE PILGRIM FEEDING SEVAS</h2>
<p>Contributions made specifically for free devotee feeding (Annadanam), pilgrim water distribution, and medical seva during the sacred Mandala-Makaravilakku season are dispatched in real time to feed pilgrims. Hence, Annadanam contributions cannot be cancelled once processed.</p>

<h2>5. PRASAD DISPATCH & LOGISTICS CANCELLATIONS</h2>
<p>Sacred prasad dispatches prepared after temple poojas involve sacred packaging, dry-ice/moisture protection, and postal tracking. Cancellations requested after prasad preparation or courier dispatch cannot be entertained.</p>

<h2>6. REFUND TIMELINES & REVERSAL PROCESS</h2>
<p>Approved refunds for duplicate debits or unfulfilled seva requests are processed strictly through the original payment gateway (UPI, Net Banking, Credit/Debit Card) in accordance with Reserve Bank of India (RBI) guidelines.</p>
<p>Devotees should allow standard banking clearing windows (typically 5 to 7 working days) for the refunded amount to reflect on their account statements.</p>

<h2>7. GRIEVANCE REDRESSAL & SEVA HELPDESK CONTACT</h2>
<p>For any billing queries, duplicate transaction reconciliations, or seva scheduling assistance, devotees may contact our dedicated finance and seva desk:</p>
<ul>
  <li><strong>Email:</strong> <a href="mailto:support@saranamayyappa.org">support@saranamayyappa.org</a></li>
  <li><strong>Required Details:</strong> Transaction ID / UTR Number, Devotee Name, Registered Mobile Number, and Bank Reference Screenshot.</li>
  <li><strong>Helpdesk Hours:</strong> Monday – Saturday: 9:00 AM – 6:00 PM IST</li>
</ul>`
};

/**
 * Intelligent text formatter for plain text or markdown from CMS DB
 */
function convertPlainTextToHtml(raw) {
  if (!raw) return '';
  const text = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const blocks = text.split(/\n{2,}/);
  const out = [];

  const formatInline = (str) => {
    let s = str;
    s = s.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__(.*?)__/g, '<strong>$1</strong>');
    s = s.replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, '<a href="mailto:$1">$1</a>');
    s = s.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    return s;
  };

  const renderLines = (lines) => {
    const res = [];
    let list = [];
    const flush = () => {
      if (list.length > 0) {
        res.push(`<ul>${list.map((it) => `<li>${formatInline(it)}</li>`).join('')}</ul>`);
        list = [];
      }
    };

    for (const l of lines) {
      const trimmed = l.trim();
      if (!trimmed) continue;
      const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/) || trimmed.match(/^[a-z0-9]\)\s+(.*)$/i);
      if (bulletMatch) {
        list.push(bulletMatch[1]);
      } else {
        flush();
        if (/^(Note|Important|Disclaimer|Guidance):/i.test(trimmed)) {
          res.push(`<blockquote class="legal-callout">${formatInline(trimmed)}</blockquote>`);
        } else {
          res.push(`<p>${formatInline(trimmed)}</p>`);
        }
      }
    }
    flush();
    return res.join('\n');
  };

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;
    const lines = trimmed.split('\n');
    const firstLine = lines[0].trim();
    const isNumberedHeading = /^\d+[\.\)]\s+[A-Za-z0-9]/.test(firstLine);
    const isSubHeading = /^\d+\.\d+\.?\s+[A-Za-z0-9]/.test(firstLine);
    const isMarkdownHeading = /^#{1,3}\s+/.test(firstLine);

    if (isNumberedHeading || isMarkdownHeading) {
      const cleanHeading = firstLine.replace(/^#{1,3}\s+/, '').trim();
      out.push(`<h2>${cleanHeading}</h2>`);
      if (lines.length > 1) {
        out.push(renderLines(lines.slice(1)));
      }
    } else if (isSubHeading) {
      out.push(`<h3>${firstLine}</h3>`);
      if (lines.length > 1) {
        out.push(renderLines(lines.slice(1)));
      }
    } else {
      out.push(renderLines(lines));
    }
  }

  return out.join('\n');
}

export default function LegalDocumentViewer({ activeKey = 'terms_conditions' }) {
  const { currentLanguage } = useLanguage();
  const [docData, setDocData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeSectionId, setActiveSectionId] = useState('');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const tocListRef = useRef(null);

  const currentConfig = DOC_CONFIG[activeKey] || DOC_CONFIG.terms_conditions;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setLoading(true);

    fetch(`${API_BASE_URL}/home/cms/${activeKey}?lang=${currentLanguage}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (!text || !text.trim()) return null;
        return JSON.parse(text);
      })
      .then((json) => {
        setDocData(json);
        setLoading(false);
      })
      .catch((err) => {
        console.warn('Failed to fetch CMS document:', err);
        setLoading(false);
      });
  }, [activeKey, currentLanguage]);

  // Clean, sanitize, and normalize headings across h1, h2, h3 from DB/CKEditor
  const { processedHtml, tableOfContents } = useMemo(() => {
    let raw = docData?.value || DEFAULT_DOC_CONTENT[activeKey] || '';
    if (!raw) return { processedHtml: '', tableOfContents: [] };

    let html = raw;
    const isHtml = /<[a-z][\s\S]*>/i.test(raw);
    if (!isHtml) {
      html = convertPlainTextToHtml(raw);
    }

    // Remove empty headings like <h1><br></h1> or <h2>&nbsp;</h2>
    html = html.replace(/<h[1-6][^>]*>(\s*|<br\s*\/?>|&nbsp;)*<\/h[1-6]>/gi, '');

    // Strip intrusive inline styling that causes dark/black text
    html = html.replace(/style="[^"]*background-color:[^"]*"/gi, '');
    html = html.replace(/style="[^"]*color:\s*rgb\([^)]+\)[^"]*"/gi, '');

    const toc = [];
    let fallbackCounter = 0;

    // Process all headings h1, h2, h3, h4
    html = html.replace(/<h[1-4][^>]*>(.*?)<\/h[1-4]>/gi, (match, rawInner) => {
      const textOnly = rawInner.replace(/<[^>]+>/g, '').trim();
      if (!textOnly) return '';

      // 1. Check subsection e.g. "3.1 Account Registration"
      const subMatch = textOnly.match(/^(\d+)\s*\.\s*(\d+)\.?\s*(.*)$/);
      // 2. Check primary section e.g. "3. ELIGIBILITY AND CODE"
      const primaryMatch = textOnly.match(/^(\d+)[\.\)](?!\d)\s*(.*)$/);

      if (subMatch) {
        const subNum = `${subMatch[1]}.${subMatch[2]}`;
        const cleanTitle = subMatch[3].trim().replace(/^(\d+)[\.\)]\s*/, '').trim();
        const id = `sub-${subMatch[1]}-${subMatch[2]}`;
        return `<h3 id="${id}" class="legal-subheading-section"><span class="sec-subnum-badge">${subNum}</span> ${cleanTitle}</h3>`;
      } else if (primaryMatch) {
        const num = primaryMatch[1];
        let cleanTitle = primaryMatch[2].trim().replace(/^(\d+)[\.\)]\s*/, '').trim();
        const id = `section-${num}`;
        toc.push({
          id,
          num: parseInt(num, 10),
          label: `${num}. ${cleanTitle}`,
          isSub: false
        });
        return `<h2 id="${id}" class="legal-heading-section"><span class="sec-num-badge">${num}.</span> ${cleanTitle}</h2>`;
      } else {
        fallbackCounter++;
        const id = `section-lead-${fallbackCounter}`;
        if (textOnly.length < 50 && !/^\s*$/.test(textOnly)) {
          toc.push({
            id,
            num: 900 + fallbackCounter,
            label: textOnly,
            isSub: false
          });
        }
        return `<h2 id="${id}" class="sec-lead-title">${textOnly}</h2>`;
      }
    });

    return { processedHtml: html, tableOfContents: toc };
  }, [docData, activeKey]);

  // Filtered TOC when user searches in sidebar
  const filteredToc = useMemo(() => {
    if (!searchTerm.trim()) return tableOfContents;
    const q = searchTerm.toLowerCase();
    return tableOfContents.filter(item => item.label.toLowerCase().includes(q));
  }, [tableOfContents, searchTerm]);

  const isClickScrollingRef = useRef(false);

  // Smooth scroll to section
  const handleScrollTo = (e, id) => {
    if (e && e.preventDefault) e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      isClickScrollingRef.current = true;
      setActiveSectionId(id);
      setMobileTocOpen(false);

      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      try {
        window.history.pushState(null, '', `#${id}`);
      } catch (_) {}

      setTimeout(() => {
        isClickScrollingRef.current = false;
      }, 850);
    }
  };

  // Scroll to anchor on initial load if hash is present
  useEffect(() => {
    if (!loading && window.location.hash) {
      const hashId = window.location.hash.replace('#', '');
      const el = document.getElementById(hashId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setActiveSectionId(hashId);
        }, 150);
      }
    }
  }, [loading]);

  // Window ScrollSpy (Passive, throttled with requestAnimationFrame)
  useEffect(() => {
    if (!tableOfContents.length) return;

    let ticking = false;

    const handleScroll = () => {
      if (isClickScrollingRef.current) return;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentScroll = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
          const scrollPos = currentScroll + 140;

          for (let i = tableOfContents.length - 1; i >= 0; i--) {
            const item = tableOfContents[i];
            const el = document.getElementById(item.id);
            if (el) {
              const elTop = el.getBoundingClientRect().top + currentScroll;
              if (scrollPos >= elTop) {
                setActiveSectionId(item.id);
                break;
              }
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [tableOfContents]);

  // Keep active TOC link visible within the sidebar list container ONLY (never touch window)
  useEffect(() => {
    if (!activeSectionId || !tocListRef.current) return;
    const container = tocListRef.current;
    const activeItem = container.querySelector(`[data-toc-id="${activeSectionId}"]`);
    if (activeItem) {
      const itemTop = activeItem.offsetTop;
      const itemHeight = activeItem.offsetHeight;
      const containerHeight = container.clientHeight;
      const containerScroll = container.scrollTop;

      // Only scroll the inner sidebar container, never the main window
      if (itemTop < containerScroll || itemTop + itemHeight > containerScroll + containerHeight) {
        container.scrollTo({
          top: Math.max(0, itemTop - containerHeight / 2 + itemHeight / 2),
          behavior: 'smooth'
        });
      }
    }
  }, [activeSectionId]);

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = docData?.updatedAt
    ? new Date(docData.updatedAt).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' })
    : '25 November 2026';

  return (
    <div className="container legal-page-wrap">
      {/* Breadcrumb Navigation */}
      <nav className="legal-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span className="sep">/</span>
        <span>{activeKey === 'about_us' ? 'About Platform' : 'Legal & Governance'}</span>
        <span className="sep">/</span>
        <span className="current">{currentConfig.title}</span>
      </nav>

      {/* 1. Header Banner */}
      <header className="legal-header-banner">
        <div className="legal-header-top-row">
          <span className="legal-banner-badge">
            <Icon name="ShieldCheck" size={14} /> {currentConfig.badge}
          </span>
          <div className="legal-quick-actions">
            <button
              type="button"
              className="legal-action-btn"
              onClick={handleCopyLink}
              title="Copy link to this document"
            >
              <Icon name={copiedLink ? 'Check' : 'Share2'} size={14} />
              <span>{copiedLink ? 'Copied Link!' : 'Share'}</span>
            </button>
            <button
              type="button"
              className="legal-action-btn"
              onClick={handlePrint}
              title="Print official document"
            >
              <Icon name="Printer" size={14} />
              <span>Print</span>
            </button>
          </div>
        </div>

        <h1 className="legal-banner-title">{currentConfig.title}</h1>
        <p className="legal-banner-desc">{currentConfig.desc}</p>

        {/* Top Tab Bar Switcher */}
        <nav className="legal-tabs-row" aria-label="Portal documents">
          <Link
            to="/about"
            className={`legal-tab-btn ${activeKey === 'about_us' ? 'active' : ''}`}
          >
            <Icon name="Compass" size={16} /> About Us
          </Link>
          <Link
            to="/terms"
            className={`legal-tab-btn ${activeKey === 'terms_conditions' ? 'active' : ''}`}
          >
            <Icon name="FileText" size={16} /> Terms & Conditions
          </Link>
          <Link
            to="/privacy"
            className={`legal-tab-btn ${activeKey === 'privacy_policy' ? 'active' : ''}`}
          >
            <Icon name="Lock" size={16} /> Privacy Policy
          </Link>
          <Link
            to="/refund-policy"
            className={`legal-tab-btn ${activeKey === 'refund_policy' ? 'active' : ''}`}
          >
            <Icon name="CreditCard" size={16} /> Refund & Offerings
          </Link>
        </nav>
      </header>

      {/* Mobile Sticky Table of Contents Bar (< 980px) */}
      <div className="legal-mobile-toc-bar">
        <button
          type="button"
          className="legal-mobile-toc-toggle-btn"
          onClick={() => setMobileTocOpen(!mobileTocOpen)}
          aria-expanded={mobileTocOpen}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="List" size={16} />
            <span>Table of Contents ({tableOfContents.length} Sections)</span>
          </span>
          <Icon name={mobileTocOpen ? 'ChevronUp' : 'ChevronDown'} size={16} />
        </button>
        {mobileTocOpen && (
          <div className="legal-mobile-toc-dropdown">
            <ul className="legal-mobile-toc-list">
              {tableOfContents.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={(e) => handleScrollTo(e, item.id)}
                    className={`legal-mobile-toc-link ${activeSectionId === item.id ? 'active' : ''}`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 2. Main Two-Column Grid Layout */}
      <div className="legal-grid-layout">
        {/* Left Sticky Sidebar */}
        <aside className="legal-sidebar">
          <div className="legal-sidebar-card">
            <div className="legal-sidebar-header">
              <h3 className="legal-sidebar-title">
                <Icon name="List" size={16} /> Table of Contents
              </h3>
              <span className="legal-toc-count-pill">{tableOfContents.length}</span>
            </div>

            {/* Quick Search */}
            <div className="legal-search-box">
              <span className="legal-search-icon">
                <Icon name="Search" size={15} />
              </span>
              <input
                type="text"
                className="legal-search-input"
                placeholder="Search clauses, terms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* TOC Anchors */}
            {filteredToc.length > 0 ? (
              <ul className="legal-toc-list" ref={tocListRef}>
                {filteredToc.map((item) => (
                  <li key={item.id} className="legal-toc-item" data-toc-id={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleScrollTo(e, item.id)}
                      className={`legal-toc-link ${activeSectionId === item.id ? 'active' : ''}`}
                      title={item.label}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ fontSize: 12, color: '#888', margin: 0, padding: '12px 0' }}>
                {searchTerm ? 'No matching sections found.' : 'All sections listed below.'}
              </p>
            )}

            {/* Document Metadata Details */}
            <div className="legal-meta-row">
              <div className="legal-meta-item">
                <span>Version</span>
                <strong>v2.6 Enterprise</strong>
              </div>
              <div className="legal-meta-item">
                <span>Status</span>
                <strong style={{ color: '#27ae60' }}>Active & Enforced</strong>
              </div>
              <div className="legal-meta-item">
                <span>Last Updated</span>
                <strong>{formattedDate}</strong>
              </div>
              <div className="legal-meta-item">
                <span>Platform</span>
                <strong>Web, Android & iOS</strong>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Content Reader */}
        <main className="legal-main-card">
          {loading ? (
            <div style={{ padding: '80px 0', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto 16px' }} />
              <p style={{ color: '#173D32', fontWeight: 600 }}>Loading official document from database...</p>
            </div>
          ) : processedHtml ? (
            <>
              <article
                className="legal-prose"
                dangerouslySetInnerHTML={{ __html: processedHtml }}
              />
              {activeKey === 'about_us' && (
                <div style={{ marginTop: 32, marginBottom: 12, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <Link to="/categories" className="btn primary" style={{ textDecoration: 'none' }}>
                    <Icon name="Sparkles" size={16} /> Explore Devotional Services
                  </Link>
                  <Link to="/temples" className="btn outline" style={{ textDecoration: 'none' }}>
                    <Icon name="Compass" size={16} /> Sacred Temples
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div style={{ padding: '60px 0', textAlign: 'center', color: '#c0392b' }}>
              <Icon name="AlertCircle" size={32} />
              <p style={{ marginTop: 12, fontWeight: 600 }}>Document content is currently unavailable.</p>
            </div>
          )}

          {/* Dedicated Devotional Support Desk Card */}
          <section className="legal-support-card">
            <div className="legal-support-info">
              <div className="legal-support-icon-wrap">
                <Icon name="ShieldCheck" size={24} />
              </div>
              <div className="legal-support-text">
                <h4>Have questions about this policy?</h4>
                <p>Reach out to our Devotional Seva Desk at <strong>support@saranamayyappa.org</strong> for prompt assistance.</p>
              </div>
            </div>
            <Link to="/contact" className="legal-support-btn">
              <Icon name="MessageSquare" size={15} /> Contact Seva Desk
            </Link>
          </section>

          {/* Devotional Closing Banner */}
          <footer className="legal-footer-note">
            <Icon name="Sparkles" size={20} style={{ color: '#C48E22', flexShrink: 0 }} />
            <div>
              <strong>Swamiye Saranam Ayyappa!</strong> Dedicated to sacred transparency, authentic temple seva, devotee privacy, and pilgrim safety.
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
