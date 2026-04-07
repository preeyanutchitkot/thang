'use client';

import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'sweet-drink-calendar-v1';

const monthLabel = (date) =>
  date.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });

const dateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const endOfMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);

const getCalendarDays = (viewDate) => {
  const start = startOfMonth(viewDate);
  const end = endOfMonth(viewDate);

  const startDay = start.getDay();
  const totalDays = end.getDate();
  const days = [];

  for (let i = 0; i < startDay; i += 1) {
    days.push(null);
  }

  for (let day = 1; day <= totalDays; day += 1) {
    days.push(new Date(viewDate.getFullYear(), viewDate.getMonth(), day));
  }

  while (days.length % 7 !== 0) {
    days.push(null);
  }

  return days;
};

export default function DrinkCalendarPage() {
  const [viewDate, setViewDate] = useState(new Date());
  const [logs, setLogs] = useState({});
  const [selectedKey, setSelectedKey] = useState('');
  const [note, setNote] = useState('');
  const [amount, setAmount] = useState('1');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setLogs(JSON.parse(saved));
      } catch {
        setLogs({});
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }, [logs]);

  const days = useMemo(() => getCalendarDays(viewDate), [viewDate]);

  const openEditor = (key) => {
    const item = logs[key] || { amount: 1, note: '' };
    setSelectedKey(key);
    setAmount(String(item.amount || 1));
    setNote(item.note || '');
  };

  const saveEntry = () => {
    if (!selectedKey) return;
    setLogs((prev) => ({
      ...prev,
      [selectedKey]: {
        amount: Number(amount) || 1,
        note: note.trim(),
        updatedAt: new Date().toISOString(),
      },
    }));
    setSelectedKey('');
  };

  const removeEntry = () => {
    if (!selectedKey) return;
    setLogs((prev) => {
      const next = { ...prev };
      delete next[selectedKey];
      return next;
    });
    setSelectedKey('');
  };

  return (
    <main style={{ maxWidth: 980, margin: '0 auto', padding: 20, color: '#1f2937' }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>ปฏิทินกินน้ำหวาน/ชาไข่มุก</h1>
      <p style={{ marginBottom: 18, color: '#4b5563' }}>
        แตะวันที่ที่กิน เพื่อแปะสติกเกอร์ 🧋 และใส่บันทึก แก้ไขย้อนหลังได้
      </p>

      <section
        style={{
          background: '#fff',
          border: '1px solid #e5e7eb',
          borderRadius: 14,
          padding: 16,
          boxShadow: '0 8px 18px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))}>
            ◀ เดือนก่อน
          </button>
          <strong>{monthLabel(viewDate)}</strong>
          <button onClick={() => setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))}>
            เดือนถัดไป ▶
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 8,
            marginBottom: 8,
            fontWeight: 700,
            textAlign: 'center',
          }}
        >
          {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
          {days.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} style={{ minHeight: 84 }} />;
            }

            const key = dateKey(day);
            const entry = logs[key];

            return (
              <button
                key={key}
                onClick={() => openEditor(key)}
                style={{
                  minHeight: 84,
                  borderRadius: 10,
                  border: '1px solid #d1d5db',
                  padding: 8,
                  textAlign: 'left',
                  background: entry ? '#ecfeff' : '#f9fafb',
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{day.getDate()}</div>
                {entry ? (
                  <>
                    <div style={{ fontSize: 21, marginBottom: 2 }}>{'🧋'.repeat(Math.min(entry.amount, 5))}</div>
                    <small style={{ color: '#374151' }}>{entry.amount} แก้ว</small>
                  </>
                ) : (
                  <small style={{ color: '#9ca3af' }}>ยังไม่บันทึก</small>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {selectedKey && (
        <section
          style={{
            marginTop: 18,
            background: '#f8fafc',
            borderRadius: 12,
            border: '1px solid #e2e8f0',
            padding: 16,
          }}
        >
          <h2 style={{ marginBottom: 12 }}>แก้ไขวันที่ {selectedKey}</h2>
          <div style={{ display: 'grid', gap: 10 }}>
            <label>
              จำนวนแก้ว
              <input
                type="number"
                min="1"
                max="10"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{ display: 'block', marginTop: 6, padding: 8, width: 160 }}
              />
            </label>

            <label>
              หมายเหตุ
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="เช่น ชาไทยหวานน้อย 1 แก้ว"
                style={{ display: 'block', marginTop: 6, padding: 8, width: '100%', maxWidth: 450 }}
              />
            </label>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button onClick={saveEntry} style={{ padding: '8px 12px', background: '#16a34a', color: '#fff' }}>
                บันทึก/อัปเดต
              </button>
              <button onClick={removeEntry} style={{ padding: '8px 12px', background: '#dc2626', color: '#fff' }}>
                ลบข้อมูลวันนั้น
              </button>
              <button onClick={() => setSelectedKey('')} style={{ padding: '8px 12px' }}>
                ยกเลิก
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
