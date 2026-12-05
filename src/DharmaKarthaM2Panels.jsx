import React, { useEffect, useState } from 'react';
import { API_BASE_URL } from './apiConfig';
import { websiteAuthorizedFetch } from './apiClient';

export default function DharmaKarthaM2Panels({ templeId, notify }) {
  const [section, setSection] = useState('announcements');
  const [loading, setLoading] = useState(false);

  const [announcements, setAnnouncements] = useState([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');

  const [faqs, setFaqs] = useState([]);
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  const [facilitiesText, setFacilitiesText] = useState('');
  const [dressCode, setDressCode] = useState('');
  const [bestTime, setBestTime] = useState('');

  const [staff, setStaff] = useState([]);
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState('EDITOR');

  const loadSection = async (target) => {
    if (!templeId) return;
    setLoading(true);
    try {
      if (target === 'announcements') {
        const res = await websiteAuthorizedFetch(
          `${API_BASE_URL}/dharma-kartha/temples/${templeId}/announcements`,
        );
        const data = await res.json();
        setAnnouncements(data?.announcements || []);
      } else if (target === 'faqs') {
        const res = await websiteAuthorizedFetch(
          `${API_BASE_URL}/dharma-kartha/temples/${templeId}/faqs`,
        );
        const data = await res.json();
        setFaqs(data?.faqs || []);
      } else if (target === 'facilities') {
        const res = await websiteAuthorizedFetch(
          `${API_BASE_URL}/dharma-kartha/temples/${templeId}/facilities-visitor-info`,
        );
        const data = await res.json();
        setFacilitiesText((data?.facilities || []).join(', '));
        setDressCode(data?.visitorInfo?.dressCode || '');
        setBestTime(data?.visitorInfo?.bestTimeToVisit || '');
      } else if (target === 'staff') {
        const res = await websiteAuthorizedFetch(
          `${API_BASE_URL}/dharma-kartha/temples/${templeId}/staff`,
        );
        const data = await res.json();
        setStaff(data?.staff || []);
      }
    } catch (e) {
      notify?.(e?.message || 'Unable to load section');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSection(section);
  }, [templeId, section]);

  const addAnnouncement = async (e) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;
    const res = await websiteAuthorizedFetch(
      `${API_BASE_URL}/dharma-kartha/temples/${templeId}/announcements`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: annTitle.trim(), content: annContent.trim() }),
      },
    );
    if (res.ok) {
      setAnnTitle('');
      setAnnContent('');
      notify?.('Announcement published');
      loadSection('announcements');
    }
  };

  const addFaq = async (e) => {
    e.preventDefault();
    if (!faqQ.trim() || !faqA.trim()) return;
    const res = await websiteAuthorizedFetch(
      `${API_BASE_URL}/dharma-kartha/temples/${templeId}/faqs`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: faqQ.trim(), answer: faqA.trim() }),
      },
    );
    if (res.ok) {
      setFaqQ('');
      setFaqA('');
      notify?.('FAQ added');
      loadSection('faqs');
    }
  };

  const saveFacilities = async (e) => {
    e.preventDefault();
    const facilities = facilitiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await websiteAuthorizedFetch(
      `${API_BASE_URL}/dharma-kartha/temples/${templeId}/facilities-visitor-info`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          facilities,
          visitorInfo: { dressCode: dressCode.trim(), bestTimeToVisit: bestTime.trim() },
        }),
      },
    );
    if (res.ok) {
      notify?.('Facilities & Visitor Info saved');
    }
  };

  const addStaff = async (e) => {
    e.preventDefault();
    if (!staffPhone.trim()) return;
    const res = await websiteAuthorizedFetch(
      `${API_BASE_URL}/dharma-kartha/temples/${templeId}/staff`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: staffPhone.trim(), role: staffRole }),
      },
    );
    if (res.ok) {
      setStaffPhone('');
      notify?.('Staff member assigned');
      loadSection('staff');
    }
  };

  return (
    <div style={{ marginTop: 24, padding: 20, border: '1px solid #E5DEC9', borderRadius: 12, background: '#FFFDF8' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {[
          ['announcements', 'Announcements'],
          ['faqs', 'FAQs'],
          ['facilities', 'Facilities & Visitor Info'],
          ['staff', 'Temple Staff'],
        ].map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSection(k)}
            className={section === k ? 'btn gold' : 'btn'}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <p>Loading...</p>}

      {section === 'announcements' && (
        <div>
          <form onSubmit={addAnnouncement} style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
            <input
              placeholder="Announcement title"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
            />
            <textarea
              placeholder="Announcement details"
              value={annContent}
              onChange={(e) => setAnnContent(e.target.value)}
            />
            <button type="submit" className="btn gold">
              Publish Announcement
            </button>
          </form>
          {announcements.map((a) => (
            <div key={a.id} style={{ padding: 10, borderBottom: '1px solid #EEE' }}>
              <strong>{a.title}</strong>
              <p>{a.content}</p>
            </div>
          ))}
        </div>
      )}

      {section === 'faqs' && (
        <div>
          <form onSubmit={addFaq} style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
            <input placeholder="Question" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} />
            <textarea placeholder="Answer" value={faqA} onChange={(e) => setFaqA(e.target.value)} />
            <button type="submit" className="btn gold">
              Add FAQ
            </button>
          </form>
          {faqs.map((f) => (
            <div key={f.id} style={{ padding: 10, borderBottom: '1px solid #EEE' }}>
              <strong>{f.question}</strong>
              <p>{f.answer}</p>
            </div>
          ))}
        </div>
      )}

      {section === 'facilities' && (
        <form onSubmit={saveFacilities} style={{ display: 'grid', gap: 8 }}>
          <input
            placeholder="Facilities (comma separated)"
            value={facilitiesText}
            onChange={(e) => setFacilitiesText(e.target.value)}
          />
          <input
            placeholder="Dress code"
            value={dressCode}
            onChange={(e) => setDressCode(e.target.value)}
          />
          <input
            placeholder="Best time to visit"
            value={bestTime}
            onChange={(e) => setBestTime(e.target.value)}
          />
          <button type="submit" className="btn gold">
            Save Facilities & Visitor Info
          </button>
        </form>
      )}

      {section === 'staff' && (
        <div>
          <form onSubmit={addStaff} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input
              placeholder="Staff 10-digit mobile"
              value={staffPhone}
              onChange={(e) => setStaffPhone(e.target.value)}
            />
            <select value={staffRole} onChange={(e) => setStaffRole(e.target.value)}>
              <option value="ADMINISTRATOR">ADMINISTRATOR</option>
              <option value="EDITOR">EDITOR</option>
              <option value="VIEWER">VIEWER</option>
            </select>
            <button type="submit" className="btn gold">
              Assign Staff
            </button>
          </form>
          {staff.map((m) => (
            <div key={m.id} style={{ padding: 10, borderBottom: '1px solid #EEE' }}>
              <strong>{m.user?.fullName || `User #${m.userId}`}</strong> — {m.role} ({m.status})
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
