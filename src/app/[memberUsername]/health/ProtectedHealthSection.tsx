'use client';

import { useState } from "react";

type Medication = {
  name: string;
  dosage: string;
  frequency: string;
};

type HealthData = {
  chronicDiseases: string[];
  coverage: string;
  hospital: string;
  bloodType?: string;
  medications?: Medication[]; // optional เพื่อรองรับข้อมูลเก่าที่อาจไม่มี field นี้
};

type Props = {
  memberUsername: string;
};

export default function ProtectedHealthSection({ memberUsername }: Props) {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [needsPin, setNeedsPin] = useState(false);
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadHealth() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/members/${memberUsername}/health`, {
        method: "GET",
      });

      if (res.status === 401 || res.status === 403) {
        setNeedsPin(true);
        setHealth(null);
        return;
      }

      if (!res.ok) {
        setError("ไม่สามารถดึงข้อมูลด้านสุขภาพได้ในขณะนี้");
        return;
      }

      const data = (await res.json()) as HealthData;
      setHealth(data);
      setNeedsPin(false);
    } catch {
      setError("เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitPin(e: React.FormEvent) {
    e.preventDefault();
    if (!pin) {
      setError("กรุณากรอกรหัส PIN");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/pin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pin, memberUsername }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as
          | { error?: string }
          | null;
        setError(data?.error ?? "รหัส PIN ไม่ถูกต้อง");
        return;
      }

      setPin("");
      await loadHealth();
    } catch {
      setError("เกิดข้อผิดพลาดในการยืนยันรหัส PIN");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="health-section">
      <h2 className="health-section-title">ข้อมูลด้านสุขภาพ (ต้องใช้รหัส PIN)</h2>
      {!health && !needsPin && (
        <div className="health-section-intro">
          <p>
            เพื่อปกป้องความเป็นส่วนตัว รายละเอียดด้านสุขภาพจะถูกซ่อนเอาไว้
            จนกว่าจะยืนยันรหัส PIN
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={loadHealth}
            disabled={loading}
          >
            {loading ? "กำลังโหลด..." : "แสดงข้อมูลด้านสุขภาพ"}
          </button>
        </div>
      )}

      {needsPin && !health && (
        <form className="pin-form" onSubmit={handleSubmitPin}>
          <label className="pin-label">
            กรุณากรอกรหัส PIN
            <input
              className="pin-input"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="เช่น 1234"
              autoComplete="off"
            />
          </label>
          <button
            type="submit"
            className="primary-button"
            disabled={loading || !pin}
          >
            {loading ? "กำลังยืนยัน..." : "ยืนยันรหัส"}
          </button>
        </form>
      )}

      {error && <p className="error-text">{error}</p>}

      {health && (
        <div className="health-details">
          <div className="health-item">
            <h3>หมู่เลือด</h3>
            <p>{health.bloodType || "ไม่ระบุ"}</p>
          </div>
          <div className="health-item">
            <h3>โรคประจำตัว</h3>
            {health.chronicDiseases.length === 0 ? (
              <p>ไม่มีโรคประจำตัวที่บันทึกไว้</p>
            ) : (
              <ul>
                {health.chronicDiseases.map((disease) => (
                  <li key={disease}>{disease}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="health-item">
            <h3>สิทธิ์การรักษา</h3>
            <p>{health.coverage}</p>
          </div>
          <div className="health-item">
            <h3>โรงพยาบาลตามสิทธิ์การรักษา</h3>
            <p>{health.hospital}</p>
          </div>
          <div className="health-item">
            <h3>ยาที่รับประทานอยู่</h3>
            {!health.medications || health.medications.length === 0 ? (
              <p>ไม่มียาที่รับประทานอยู่ที่บันทึกไว้</p>
            ) : (
              <ul className="medications-list">
                {health.medications.map((med, index) => (
                  <li key={index} className="medication-item">
                    <div className="medication-name">
                      <strong>{med.name}</strong> {med.dosage}
                    </div>
                    <div className="medication-frequency">{med.frequency}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

