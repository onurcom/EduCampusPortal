import React, { useState } from 'react';

// Web Güvenliği Bileşenleri
import { SearchVulnerable } from './components/SearchVulnerable';
import { SearchSafe } from './components/SearchSafe';
import { AnnouncementForm } from './components/AnnouncementForm';
import { DomVulnerable } from './components/DomVulnerable';
import { DomSafe } from './components/DomSafe';
import { JwtVulnerable } from './components/JwtVulnerable';
import { JwtSafe } from './components/JwtSafe';
import { CsrfProtectionLab } from './components/CsrfProtectionLab';
import { BotProtectionLab } from './components/BotProtectionLab';
import { SqlInjectionLab } from './components/SqlInjectionLab';
import { SecureCommunicationLab } from './components/SecureCommunicationLab';
import { FileUploadSecurityLab } from './components/FileUploadSecurityLab';
import { AuthorizationSessionLab } from './components/AuthorizationSessionLab';
import { PasswordSecurityLab } from './components/PasswordSecurityLab';
import { SecurityTestingLab } from './components/SecurityTestingLab';

// Veri Doğrulama Bileşenleri
import { AxiosZodLab } from './components/AxiosZodLab';
import { ZodFormValidationLab } from './components/ZodFormValidationLab';
import { CsvJsonXmlImportLab } from './components/CsvJsonXmlImportLab';
import { ValidationPipelineLab } from './components/ValidationPipelineLab';
import { DataStorageArchitectureLab } from './components/DataStorageArchitectureLab';
import { RealtimeStreamsLab } from './components/RealtimeStreamsLab';
import { GraphQLZodLab } from './components/GraphQLZodLab';
import { SchemaArchitectureLab } from './components/SchemaArchitectureLab';

export default function App() {
  const [selectedCourse, setSelectedCourse] = useState('web-security');
  const [isSafeMode, setIsSafeMode] = useState(true);
  
  // Web Güvenliği Ders içi Hafta ve Tab yönetimleri
  const [securityWeek, setSecurityWeek] = useState(1);
  const [securityTab, setSecurityTab] = useState('reflected');

  // Veri Doğrulama Dersi Hafta Yönetimi
  const [validationWeek, setValidationWeek] = useState(1);

  // Stored XSS için Ortak State
  const [announcements, setAnnouncements] = useState([
    { id: 1, title: 'Vize Sınav Takvimi', category: 'Sınav', content: 'Vize sınavları haftaya başlayacaktır.' }
  ]);

  const handleAnnouncementAdded = (data) => {
    setAnnouncements((prev) => [{ id: Date.now(), ...data }, ...prev]);
  };

  // --- AKTİF SAYFA VE COMPONENT TESPİT MANTIĞI ---
  const getActiveComponentInfo = () => {
    if (selectedCourse === 'web-security') {
      const courseName = 'Web Güvenliği';
      const weekText = `Hafta ${securityWeek}`;

      if (securityWeek === 1) {
        if (securityTab === 'reflected') {
          return {
            courseName,
            weekText: `${weekText} - Reflected XSS`,
            componentName: isSafeMode ? 'SearchSafe' : 'SearchVulnerable',
            filePath: isSafeMode ? 'src/components/SearchSafe.jsx' : 'src/components/SearchVulnerable.jsx'
          };
        }
        if (securityTab === 'stored') {
          return {
            courseName,
            weekText: `${weekText} - Stored XSS`,
            componentName: 'AnnouncementForm & StoredXSSRender',
            filePath: 'src/components/AnnouncementForm.jsx'
          };
        }
        if (securityTab === 'dom') {
          return {
            courseName,
            weekText: `${weekText} - DOM-based XSS`,
            componentName: isSafeMode ? 'DomSafe' : 'DomVulnerable',
            filePath: isSafeMode ? 'src/components/DomSafe.jsx' : 'src/components/DomVulnerable.jsx'
          };
        }
      }

      if (securityWeek === 2) {
        return {
          courseName,
          weekText: `${weekText} - JWT Storage Security`,
          componentName: isSafeMode ? 'JwtSafe' : 'JwtVulnerable',
          filePath: isSafeMode ? 'src/components/JwtSafe.jsx' : 'src/components/JwtVulnerable.jsx'
        };
      }

      if (securityWeek === 3) {
        return {
          courseName,
          weekText: `${weekText} - CSRF & SameSite Cookie`,
          componentName: 'CsrfProtectionLab',
          filePath: 'src/components/CsrfProtectionLab.jsx'
        };
      }

      if (securityWeek === 4) {
        return {
          courseName,
          weekText: `${weekText} - HTTP, HTTPS & TLS ile Güvenli İletişim`,
          componentName: 'SecureCommunicationLab',
          filePath: 'src/components/SecureCommunicationLab.jsx'
        };
      }

      if (securityWeek === 5) {
        return {
          courseName,
          weekText: `${weekText} - Bot Protection & Revocation`,
          componentName: 'BotProtectionLab',
          filePath: 'src/components/BotProtectionLab.jsx'
        };
      }

      if (securityWeek === 6) {
        return {
          courseName,
          weekText: `${weekText} - Dosya Yükleme Güvenliği`,
          componentName: 'FileUploadSecurityLab',
          filePath: 'src/components/FileUploadSecurityLab.jsx'
        };
      }

      if (securityWeek === 7) {
        return {
          courseName,
          weekText: `${weekText} - SQL Injection & NoSQL Injection`,
          componentName: 'SqlInjectionLab',
          filePath: 'src/components/SqlInjectionLab.jsx'
        };
      }

      if (securityWeek === 8) {
        return {
          courseName,
          weekText: `${weekText} - Yetkilendirme, Erişim Kontrolü & Oturum Yönetimi`,
          componentName: 'AuthorizationSessionLab',
          filePath: 'src/components/AuthorizationSessionLab.jsx'
        };
      }

      if (securityWeek === 9) {
        return {
          courseName,
          weekText: `${weekText} - Kimlik Doğrulama Zafiyetleri & Parola Güvenliği`,
          componentName: 'PasswordSecurityLab',
          filePath: 'src/components/PasswordSecurityLab.jsx'
        };
      }

      if (securityWeek === 10) {
        return {
          courseName,
          weekText: `${weekText} - Güvenlik Testleri & Zafiyet Analizi`,
          componentName: 'SecurityTestingLab',
          filePath: 'src/components/SecurityTestingLab.jsx'
        };
      }
    }

    if (selectedCourse === 'data-validation') {
      const courseName = 'Veri Doğrulama ve Geçerleme';

      if (validationWeek === 1) {
        return {
          courseName,
          weekText: 'Hafta 1 - Temel Axios & Zod Parse',
          componentName: 'AxiosZodLab (props: week=1)',
          filePath: 'src/components/AxiosZodLab.jsx'
        };
      }
      if (validationWeek === 2) {
        return {
          courseName,
          weekText: 'Hafta 2 - Interceptors & Transform / SafeParse',
          componentName: 'AxiosZodLab (props: week=2)',
          filePath: 'src/components/AxiosZodLab.jsx'
        };
      }
      if (validationWeek === 3) {
        return {
          courseName,
          weekText: 'Hafta 3 - İstemci Formları & Zod Refinements',
          componentName: 'ZodFormValidationLab',
          filePath: 'src/components/ZodFormValidationLab.jsx'
        };
      }
      if (validationWeek === 4) {
        return {
          courseName,
          weekText: 'Hafta 4 - CSV, JSON ve XML Verilerini Veritabanına Aktarma',
          componentName: 'CsvJsonXmlImportLab',
          filePath: 'src/components/CsvJsonXmlImportLab.jsx'
        };
      }
      if (validationWeek === 5) {
        return {
          courseName,
          weekText: 'Hafta 5 - WebSocket ve SSE ile Gerçek Zamanlı Veri Akışı',
          componentName: 'RealtimeStreamsLab',
          filePath: 'src/components/RealtimeStreamsLab.jsx'
        };
      } 
      if (validationWeek === 6) {
        return {
          courseName,
          weekText: 'Hafta 6 - Veri Geçerleme Mimarileri ve Hata Yönetimi',
          componentName: 'ValidationPipelineLab',
          filePath: 'src/components/ValidationPipelineLab.jsx'
        };
      }
      if (validationWeek === 7) {
        return {
          courseName,
          weekText: 'Hafta 7 - Veri Depolama, Veri Ambarı ve Lakehouse Mimarileri',
          componentName: 'DataStorageArchitectureLab',
          filePath: 'src/components/DataStorageArchitectureLab.jsx'
        };
      }
      if (validationWeek === 8) {
        return {
          courseName,
          weekText: 'Hafta 8 - Sayfalama (Paging), Infinite Scroll ve Veri Önbellekleme (Caching)',
          componentName: 'PagingInfiniteScrollCachingLab',
          filePath: 'src/components/PagingInfiniteScrollCachingLab.jsx'
        };
      }
      if (validationWeek === 9) {
        return {
          courseName,
          weekText: 'Hafta 9 - GraphQL Entegrasyonu ve Zod ile Yanıt Doğrulaması',
          componentName: 'GraphQLZodLab',
          filePath: 'src/components/GraphQLZodLab.jsx'
        };
      }
      if (validationWeek === 10) {
        return {
          courseName,
          weekText: 'Hafta 10 - Büyük Projelerde Şema Yönetimi, z.infer ve Final Projesi',
          componentName: 'SchemaArchitectureLab',
          filePath: 'src/components/SchemaArchitectureLab.jsx'
        };
      }
    }

    return { courseName: 'Bilinmiyor', weekText: '-', componentName: '-', filePath: '-' };
  };

  const activeInfo = getActiveComponentInfo();

  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#fff', minHeight: '100vh', color: '#111827' }}>
      
      {/* Top Navbar */}
      <header style={{ borderBottom: '1px solid #e5e7eb', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontWeight: 600, fontSize: '15px', color: '#111827' }}>
          EduCampus Lab Portal
        </div>
        
        <div style={{ display: 'flex', gap: '6px' }}>
          <button 
            onClick={() => setSelectedCourse('web-security')}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              borderRadius: '4px',
              border: '1px solid #d1d5db',
              cursor: 'pointer',
              backgroundColor: selectedCourse === 'web-security' ? '#111827' : '#fff',
              color: selectedCourse === 'web-security' ? '#fff' : '#374151'
            }}
          >
            Web Güvenliği
          </button>
          
          <button 
            onClick={() => setSelectedCourse('data-validation')}
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              borderRadius: '4px',
              border: '1px solid #d1d5db',
              cursor: 'pointer',
              backgroundColor: selectedCourse === 'data-validation' ? '#111827' : '#fff',
              color: selectedCourse === 'data-validation' ? '#fff' : '#374151'
            }}
          >
            Veri Doğrulama ve Geçerleme
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ maxWidth: '850px', margin: '20px auto', padding: '0 16px' }}>
        
        {/* Güvenlik Modu Switcher */}
        <div style={{ border: '1px solid #e5e7eb', borderRadius: '6px', padding: '10px 14px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fafafa' }}>
          <span style={{ fontSize: '13px', color: '#374151' }}>
            Çalışma Modu: <strong>{isSafeMode ? '🟢 Safe Mode (Korumalı / Validated)' : '🔴 Unsafe Mode (Zafiyetli / Raw)'}</strong>
          </span>
          <label style={{ fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '500' }}>
            <input 
              type="checkbox" 
              checked={isSafeMode} 
              onChange={(e) => setIsSafeMode(e.target.checked)} 
            />
            Güvenli Modu Aktif Et
          </label>
        </div>

        {/* --- AKTİF BİLEŞEN İZLEYİCİ PANELSİ (COMPONENT INSPECTOR BAR) --- */}
        <div style={{
          backgroundColor: '#f0f9ff',
          border: '1px solid #bae6fd',
          borderRadius: '6px',
          padding: '10px 14px',
          marginBottom: '20px',
          fontSize: '12px',
          fontFamily: 'monospace',
          color: '#0369a1'
        }}>
          <div style={{ fontWeight: 'bold', marginBottom: '4px', fontSize: '13px', color: '#0284c7', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>📍</span> <span>SAYFA & BİLEŞEN İZLEYİCİ (COMPONENT INSPECTOR)</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
            <div><strong>Aktif Ders:</strong> {activeInfo.courseName}</div>
            <div><strong>Aktif Hafta / Konu:</strong> {activeInfo.weekText}</div>
            <div>
              <strong>Çağrılan Bileşen:</strong>{' '}
              <code style={{ backgroundColor: '#e0f2fe', padding: '2px 6px', borderRadius: '4px', color: '#0369a1', fontWeight: 'bold' }}>
                &lt;{activeInfo.componentName} /&gt;
              </code>
            </div>
            <div><strong>Dosya Yolu:</strong> <code>{activeInfo.filePath}</code></div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 1. DERS: WEB GÜVENLİĞİ */}
        {/* ========================================================= */}
        {selectedCourse === 'web-security' && (
          <div>
            <div style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: '12px', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '18px', margin: 0, fontWeight: 600 }}>Web Güvenliği</h2>
              
              <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setSecurityWeek(1)}
                  style={navButtonStyle(securityWeek === 1)}
                >
                  Hafta 1: XSS (Reflected/Stored/DOM)
                </button>
                <button
                  onClick={() => setSecurityWeek(2)}
                  style={navButtonStyle(securityWeek === 2)}
                >
                  Hafta 2: JWT & HttpOnly Cookie
                </button>
                <button
                  onClick={() => setSecurityWeek(3)}
                  style={navButtonStyle(securityWeek === 3)}
                >
                  Hafta 3: CSRF & SameSite Cookie
                </button>
                <button
                  onClick={() => setSecurityWeek(4)}
                  style={navButtonStyle(securityWeek === 4)}
                >
                  Hafta 4: HTTP, HTTPS & TLS
                </button>
                <button
                  onClick={() => setSecurityWeek(5)}
                  style={navButtonStyle(securityWeek === 5)}
                >
                  Hafta 5: Bot Protection & Revocation
                </button>
                <button
                  onClick={() => setSecurityWeek(6)}
                  style={navButtonStyle(securityWeek === 6)}
                >
                  Hafta 6: Dosya Yükleme Güvenliği
                </button>
                <button
                  onClick={() => setSecurityWeek(7)}
                  style={navButtonStyle(securityWeek === 7)}
                >
                  Hafta 7: SQL Injection & NoSQL Injection
                </button>
                <button
                  onClick={() => setSecurityWeek(8)}
                  style={navButtonStyle(securityWeek === 8)}
                >
                  Hafta 8: Yetkilendirme & Oturum Yönetimi
                </button>
                <button
                  onClick={() => setSecurityWeek(9)}
                  style={navButtonStyle(securityWeek === 9)}
                >
                  Hafta 9: Kimlik Doğrulama & Parola Güvenliği
                </button>
                <button
                  onClick={() => setSecurityWeek(10)}
                  style={navButtonStyle(securityWeek === 10)}
                >
                  Hafta 10: Güvenlik Testleri & Zafiyet Analizi
                </button>
              </div>
            </div>

            {/* HAFTA 1 LABS */}
            {securityWeek === 1 && (
              <div>
                <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
                  {['reflected', 'stored', 'dom'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setSecurityTab(tab)}
                      style={{
                        padding: '4px 10px',
                        fontSize: '12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        backgroundColor: securityTab === tab ? '#f3f4f6' : '#fff',
                        color: '#111827',
                        cursor: 'pointer',
                        fontWeight: securityTab === tab ? '600' : 'normal'
                      }}
                    >
                      {tab === 'reflected' && '1. Reflected XSS'}
                      {tab === 'stored' && '2. Stored XSS'}
                      {tab === 'dom' && '3. DOM-based XSS'}
                    </button>
                  ))}
                </div>

                {securityTab === 'reflected' && (isSafeMode ? <SearchSafe /> : <SearchVulnerable />)}

                {securityTab === 'stored' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <AnnouncementForm onAnnouncementAdded={handleAnnouncementAdded} />
                    <div>
                      <h4 style={{ fontSize: '13px', margin: '0 0 8px 0' }}>Duyuru Listesi</h4>
                      {announcements.map((item) => (
                        <div key={item.id} style={{ border: '1px solid #e5e7eb', padding: '8px', borderRadius: '4px', marginBottom: '6px', fontSize: '12px' }}>
                          <span style={{ color: '#6b7280' }}>[{item.category}]</span> <strong>{item.title}</strong>
                          {isSafeMode ? (
                            <p style={{ margin: '4px 0 0 0', color: '#374151' }}>{item.content}</p>
                          ) : (
                            <div dangerouslySetInnerHTML={{ __html: item.content }} />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {securityTab === 'dom' && (isSafeMode ? <DomSafe /> : <DomVulnerable />)}
              </div>
            )}

            {/* HAFTA 2 LABS */}
            {securityWeek === 2 && (isSafeMode ? <JwtSafe /> : <JwtVulnerable />)}

            {/* HAFTA 3 LABS */}
            {securityWeek === 3 && <CsrfProtectionLab isSafeMode={isSafeMode} />}

            {/* HAFTA 4 LABS */}
            {securityWeek === 4 && <SecureCommunicationLab isSafeMode={isSafeMode} />}

            {/* HAFTA 5 LABS */}
            {securityWeek === 5 && <BotProtectionLab isSafeMode={isSafeMode} />}

            {/* HAFTA 6 LABS */}
            {securityWeek === 6 && <FileUploadSecurityLab isSafeMode={isSafeMode} />}

            {/* HAFTA 7 LABS */}
            {securityWeek === 7 && <SqlInjectionLab isSafeMode={isSafeMode} />}

            {/* HAFTA 8 LABS */}
            {securityWeek === 8 && <AuthorizationSessionLab isSafeMode={isSafeMode} />}

            {/* HAFTA 9 LABS */}
            {securityWeek === 9 && <PasswordSecurityLab isSafeMode={isSafeMode} />}

            {/* HAFTA 10 LABS */}
            {securityWeek === 10 && <SecurityTestingLab />}
          </div>
        )}

        {/* ========================================================= */}
        {/* 2. DERS: VERİ DOĞRULAMA VE GEÇERLEME */}
        {/* ========================================================= */}
        {selectedCourse === 'data-validation' && (
          <div>
            <div style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: '12px', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '18px', margin: 0, fontWeight: 600 }}>Veri Doğrulama ve Geçerleme</h2>
              
              <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setValidationWeek(1)}
                  style={navButtonStyle(validationWeek === 1)}
                >
                  Hafta 1: Temel Axios & Zod Şemaları
                </button>
                <button
                  onClick={() => setValidationWeek(2)}
                  style={{...navButtonStyle(validationWeek === 2)}}
                >
                  Hafta 2: Interceptors & Transform / SafeParse
                </button>
                <button
                  onClick={() => setValidationWeek(3)}
                  style={{...navButtonStyle(validationWeek === 3)}}
                >
                  Hafta 3: İstemci Formları & Zod Refinements
                </button>
                <button onClick={() => setValidationWeek(4)} style={navButtonStyle(validationWeek === 4)}>
                  Hafta 4: CSV, JSON & XML Veritabanı Aktarımı
                </button>
                <button
                  onClick={() => setValidationWeek(5)}
                  style={navButtonStyle(validationWeek === 5)}
                >
                  Hafta 5: Validation Pipeline & DLQ
                </button>
                <button
                  onClick={() => setValidationWeek(7)}
                  style={navButtonStyle(validationWeek === 7)}
                >
                  Hafta 7: Veri Depolama & Lakehouse
                </button>
                <button
                  onClick={() => setValidationWeek(8)}
                  style={navButtonStyle(validationWeek === 8)}
                >
                  Hafta 8: Sayfalama (Paging), Infinite Scroll ve Veri Önbellekleme (Caching)
                </button>
                <button
                  onClick={() => setValidationWeek(9)}
                  style={navButtonStyle(validationWeek === 9)}
                >
                  Hafta 9: GraphQL & Zod Yanıt Doğrulama
                </button>
                <button
                  onClick={() => setValidationWeek(10)}
                  style={navButtonStyle(validationWeek === 10)}
                >
                  Hafta 10: Şema Yönetimi & Final Projesi
                </button>
              </div>
            </div>

            {/* Seçili Haftaya Göre İlgili Lab Bileşeninin Yüklenmesi */}
            {(validationWeek === 1 || validationWeek === 2) && (
              <AxiosZodLab isSafeMode={isSafeMode} week={validationWeek} />
            )}

            {validationWeek === 3 && (
              <ZodFormValidationLab isSafeMode={isSafeMode} />
            )}

            {validationWeek === 4 && (
              <CsvJsonXmlImportLab />
            )}

            {validationWeek === 5 && (
              <RealtimeStreamsLab />
            )}

            {validationWeek === 6 && (
              <ValidationPipelineLab />
            )}

            {validationWeek === 7 && (
              <DataStorageArchitectureLab />
            )}

            {validationWeek === 8 && (
              <PagingInfiniteScrollCachingLab />
            )}

            {validationWeek === 9 && (
              <GraphQLZodLab />
            )}

            {validationWeek === 10 && (
              <SchemaArchitectureLab />
            )}
          </div>
        )}

      </main>
    </div>
  );
}

// Navigasyon Buton Stili
const navButtonStyle = (isActive) => ({
  padding: '4px 8px',
  fontSize: '12px',
  borderRadius: '4px',
  border: '1px solid #d1d5db',
  backgroundColor: isActive ? '#111827' : '#fff',
  color: isActive ? '#fff' : '#374151',
  cursor: 'pointer'
});