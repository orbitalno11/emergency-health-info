import Image from "next/image";
import { notFound } from "next/navigation";
import { getPublicMemberByUsername } from "@/lib/healthData";
import ProtectedHealthSection from "./ProtectedHealthSection";

type PageProps = {
  params: Promise<{
    memberUsername: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function MemberHealthPage({ params }: PageProps) {
  const { memberUsername } = await params;
  const member = await getPublicMemberByUsername(memberUsername);

  if (!member) {
    notFound();
  }

  const fullName = `${member.firstName} ${member.lastName}`;

  return (
    <main className="health-page">
      <div className="health-container">
        <header className="health-header">
          <h1>ข้อมูลสุขภาพฉุกเฉินของ {fullName}</h1>
          <p className="health-header-subtitle">
            แสดงข้อมูลสำคัญสำหรับใช้ในกรณีฉุกเฉิน
            เพื่อให้เจ้าหน้าที่หรือคนรอบข้างเข้าถึงข้อมูลได้อย่างรวดเร็ว
          </p>
        </header>

        <section className="profile-card">
          <div className="profile-main">
            {member.avatarUrl && (
              <div className="profile-avatar">
                <Image
                  src={member.avatarUrl}
                  alt={fullName}
                  width={96}
                  height={96}
                />
              </div>
            )}
            <div className="profile-info">
              <h2>ข้อมูลทั่วไป</h2>
              <dl>
                <div className="info-row">
                  <dt>ชื่อ - นามสกุล</dt>
                  <dd>{fullName}</dd>
                </div>
                <div className="info-row">
                  <dt>อายุ</dt>
                  <dd>{member.age} ปี</dd>
                </div>
                <div className="info-row">
                  <dt>วัน เดือน ปี เกิด</dt>
                  <dd>{member.birthDate}</dd>
                </div>
                <div className="info-row">
                  <dt>เบอร์โทรฉุกเฉิน</dt>
                  <dd>
                    {member.emergencyContacts.length === 0 ? (
                      <span>ไม่มีเบอร์ติดต่อฉุกเฉินที่บันทึกไว้</span>
                    ) : (
                      <ul className="emergency-contacts-list">
                        {member.emergencyContacts.map((contact, index) => (
                          <li key={index} className="emergency-contact-item">
                            <span className="contact-name">{contact.name}:</span>{" "}
                            <a href={`tel:${contact.phone}`} className="contact-phone">
                              {contact.phone}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
          <p className="profile-hint">
            โปรดบันทึก URL นี้{" "}
            <code className="inline-code">
              /{member.username}/health
            </code>{" "}
            ไว้ในโทรศัพท์ หรือพิมพ์ QR code
            เพื่อนำไปแสดงให้เจ้าหน้าที่ดูในกรณีฉุกเฉิน
          </p>
        </section>

        <ProtectedHealthSection memberUsername={member.username} />
      </div>
    </main>
  );
}

