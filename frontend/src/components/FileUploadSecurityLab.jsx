import React, { useState } from 'react';
import { SecurityImpactNotice } from './SecurityImpactNotice';

const MAX_SIZE_KB = 2048; // 2 MB
const ALLOWED_EXTS = ['png', 'jpg', 'pdf'];
const COLLECTOR_URL = 'http://127.0.0.1:4000/lab/collect';

const SCENARIOS = [
  {
    id: 'clean-png',
    label: 'Temiz Görsel (.png)',
    name: 'profil.png',
    mime: 'image/png',
    magic: '89 50 4E 47',
    sizeKb: 320,
    risk: null,
  },
  {
    id: 'web-shell',
    label: 'Web Shell (shell.php.jpg)',
    name: 'shell.php.jpg',
    mime: 'image/jpeg',
    magic: '47 49 46 38 (GIF89a)',
    sizeKb: 12,
    risk: 'RCE: PHP arka kapı kodu',
  },
  {
    id: 'traversal',
    label: 'Path Traversal (../config.pdf)',
    name: '../../config/app.pdf',
    mime: 'application/pdf',
    magic: '25 50 44 46 (%PDF)',
    sizeKb: 45,
    risk: 'Path Traversal: Dizin atlatma',
  },
  {
    id: 'svg-xss',
    label: 'Zararlı SVG (banner.svg)',
    name: 'banner.svg',
    mime: 'image/svg+xml',
    magic: '3C 73 76 67 (<svg>)',
    sizeKb: 8,
    risk: 'Stored XSS: <script> yükü',
  },
  {
    id: 'dos-zip',
    label: 'Büyük Arşiv (arsiv.zip)',
    name: 'arsiv.zip',
    mime: 'application/zip',
    magic: '50 4B 03 04 (PK)',
    sizeKb: 15360,
    risk: 'DoS: 2 MB sınırı aşıldı',
  },
];

const secureCode = `// GÜVENLİ: Allow-list, Magic Bytes, UUID ve Web-Root dışı kayıt
app.post('/api/upload', requireAuth, async (req, res) => {
  const file = req.files.document;
  const ext = path.extname(file.name).toLowerCase();

  if (!['.png', '.jpg', '.pdf'].includes(ext) || file.size > 2 * 1024 * 1024) {
    return res.status(400).json({ message: 'Geçersiz dosya türü veya boyutu.' });
  }

  const hex = file.data.subarray(0, 4).toString('hex');
  if (ext === '.png' && hex !== '89504e47') {
    return res.status(422).json({ message: 'Magic Bytes uyuşmuyor.' });
  }

  const safeName = \`\${crypto.randomUUID()}\${ext}\`;
  await fs.writeFile(\`/var/isolated_uploads/\${safeName}\`, file.data);
  res.json({ ok: true, fileId: safeName });
});`;

const insecureCode = `// GÜVENSİZ: Sadece Content-Type başlığına güvenilip Web-Root'a yazılıyor
app.post('/api/upload', (req, res) => {
  const file = req.files.document;
  if (!file.mimetype.startsWith('image/')) {
    return res.status(400).json({ message: 'Sadece görsel yükleyin.' });
  }

  file.mv(\`./public/uploads/\${file.name}\`);
  res.json({ ok: true, url: \`/uploads/\${file.name}\` });
});`;

const cardStyle = {
  border: '1px solid #e5e7eb',
  borderRadius: '8px',
  background: '#fff',
  padding: '14px',
};

const buttonStyle = (background, disabled = false) => ({
  border: 0,
  borderRadius: '6px',
  padding: '8px 12px',
  color: '#fff',
  background,
  cursor: disabled ? 'not-allowed' : 'pointer',
  opacity: disabled ? 0.55 : 1,
  fontWeight: 600,
  fontSize: 13,
});

export function FileUploadSecurityLab({ isSafeMode = true }) {
  const [selectedId, setSelectedId] = useState('web-shell');
  const [localFile, setLocalFile] = useState(null);
  const [uploads, setUploads] = useState([]);
  const [compromisedData, setCompromisedData] = useState(null);
  const [logs, setLogs] = useState([
    { message: 'Laboratuvar hazır. Test etmek için bir dosya seçip yükleyin.', type: 'info' },
  ]);

  const activeFile = localFile || SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[0];

  const addLog = (message, type = 'info') => {
    setLogs((prev) => [{ message, type, id: `${Date.now()}-${Math.random()}` }, ...prev].slice(0, 7));
  };

  const sendToCollector = async (labKey) => {
    try {
      const res = await fetch(COLLECTOR_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lab: labKey }),
      });
      const json = await res.json();
      if (res.ok) {
        addLog(`Collector (127.0.0.1:4000) kaydı aldı: event=${json.event}`, 'danger');
      } else {
        addLog(`Collector uyarısı (${res.status}): ${json.error}`, 'info');
      }
    } catch {
      addLog('127.0.0.1:4000 collector servisine ulaşılamadı (çalışıyor mu?).', 'danger');
    }
  };

  const handleLocalSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.slice(0, 4).arrayBuffer();
    const hex = Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');

    setLocalFile({
      id: 'local',
      label: 'Yerel Dosya',
      name: file.name,
      mime: file.type || 'application/octet-stream',
      magic: hex || '00 00 00 00',
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      risk: null,
    });
  };

  const handleUpload = async () => {
    if (!isSafeMode) {
      const savedPath = `/public/uploads/${activeFile.name}`;
      setUploads((prev) => [{ name: activeFile.name, path: savedPath, safe: !activeFile.risk }, ...prev].slice(0, 5));

      if (activeFile.risk) {
        setCompromisedData({
          'Kaydedilen yol': savedPath,
          'İstemci MIME': activeFile.mime,
          'Gerçek Magic Bytes': activeFile.magic,
          'Zafiyet etkisi': activeFile.risk,
          'Collector hedefi': COLLECTOR_URL,
        });
        addLog(`GÜVENSİZ KABUL: "${activeFile.name}" doğrudan Web-Root içine yazıldı (${activeFile.risk}).`, 'danger');
        await sendToCollector('file-upload');
      } else {
        setCompromisedData(null);
        addLog(`Dosya Web-Root dizinine kaydedildi: ${savedPath}`, 'success');
      }
      return;
    }

    setCompromisedData(null);
    const parts = activeFile.name.split('.');
    const ext = parts.length > 1 ? parts.pop().toLowerCase() : '';
    const hasDoubleExt = parts.some((p) => ['php', 'jsp', 'asp', 'aspx', 'sh', 'exe'].includes(p.toLowerCase()));
    const hasTraversal = activeFile.name.includes('..') || activeFile.name.includes('/');

    if (hasDoubleExt || !ALLOWED_EXTS.includes(ext)) {
      addLog(`ENGELLENDİ (Allow-List): "${activeFile.name}" izin verilen uzantılara (.png, .jpg, .pdf) uymuyor.`, 'danger');
      return;
    }

    if (activeFile.sizeKb > MAX_SIZE_KB) {
      addLog(`ENGELLENDİ (Boyut Sınırı): ${activeFile.sizeKb} KB, maksimum ${MAX_SIZE_KB} KB limitini aşıyor.`, 'danger');
      return;
    }

    const validMagic =
      (ext === 'png' && activeFile.magic.startsWith('89 50 4E 47')) ||
      (ext === 'jpg' && activeFile.magic.startsWith('FF D8 FF')) ||
      (ext === 'pdf' && activeFile.magic.startsWith('25 50 44 46'));

    if (!validMagic) {
      addLog(`ENGELLENDİ (Magic Bytes): "${activeFile.name}" dosya imzası (${activeFile.magic}) sahte!`, 'danger');
      return;
    }

    const uuidName = `${Math.random().toString(16).slice(2, 10)}-${Date.now().toString(36)}.${ext}`;
    const isolatedPath = `/var/isolated_uploads/${uuidName}`;
    setUploads((prev) => [{ name: uuidName, path: isolatedPath, safe: true }, ...prev].slice(0, 5));
    addLog(
      `DOĞRULANDI: ${hasTraversal ? 'Path traversal temizlendi, ' : ''}UUID atandı ve izole alana kaydedildi (${uuidName}).`,
      'success'
    );
  };

  const resetLab = () => {
    setUploads([]);
    setCompromisedData(null);
    setLocalFile(null);
    setSelectedId('web-shell');
    setLogs([{ message: 'Simülasyon sıfırlandı.', type: 'info' }]);
  };

  return (
    <section style={{ color: '#111827', fontFamily: 'inherit' }}>
      <header style={{ borderBottom: '1px solid #e5e7eb', paddingBottom: 12, marginBottom: 16 }}>
        <h2 style={{ fontSize: 19, margin: 0, fontWeight: 700 }}>
          Hafta 6: Dosya Yükleme Güvenliği — Allow-List, Magic Bytes ve İzole Depolama
        </h2>
        <p style={{ color: '#4b5563', fontSize: 14, lineHeight: 1.5, margin: '6px 0 0' }}>
          İstemciden gelen dosya adı ve MIME türüne güvenilmez; sunucu ikili başlığı (Magic Bytes) doğrular ve dosyayı UUID ile web-root dışına yazar.
        </p>
        <div style={{
          display: 'inline-block',
          marginTop: 8,
          padding: '5px 9px',
          borderRadius: 5,
          background: isSafeMode ? '#dcfce7' : '#fee2e2',
          color: isSafeMode ? '#166534' : '#991b1b',
          fontWeight: 700,
          fontSize: 12,
        }}>
          {isSafeMode ? 'GÜVENLİ ÖRNEK: Allow-list + Magic Bytes + İzole depo' : 'GÜVENSİZ ÖRNEK: Sadece Content-Type kontrolü'}
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(260px, 0.85fr)', gap: 14 }}>
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 10px', fontSize: 16 }}>Dosya seçimi ve yükleme</h3>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {SCENARIOS.map((item) => {
              const active = !localFile && selectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setLocalFile(null);
                    setSelectedId(item.id);
                  }}
                  style={{
                    border: active ? '1px solid #2563eb' : '1px solid #d1d5db',
                    background: active ? '#eff6ff' : '#f9fafb',
                    color: active ? '#1e3a8a' : '#374151',
                    borderRadius: 6,
                    padding: '6px 10px',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
            <label style={{
              border: '1px dashed #9ca3af',
              background: '#fff',
              color: '#374151',
              borderRadius: 6,
              padding: '6px 10px',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}>
              + Gerçek dosya seç
              <input type="file" onChange={handleLocalSelect} style={{ display: 'none' }} />
            </label>
          </div>

          <div style={{ padding: 10, borderRadius: 6, background: '#f9fafb', border: '1px solid #e5e7eb', fontSize: 13, lineHeight: 1.6, marginBottom: 12 }}>
            <div><strong>Dosya adı:</strong> <code>{activeFile.name}</code></div>
            <div><strong>İstemci MIME:</strong> <code>{activeFile.mime}</code> · <strong>Boyut:</strong> {activeFile.sizeKb} KB</div>
            <div><strong>Gerçek Magic Bytes:</strong> <code>{activeFile.magic}</code></div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" onClick={handleUpload} style={buttonStyle(isSafeMode ? '#166534' : '#991b1b')}>
              Dosyayı yükle
            </button>
            <button type="button" onClick={resetLab} style={buttonStyle('#4b5563')}>
              Sıfırla
            </button>
          </div>

          {uploads.length > 0 && (
            <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid #e5e7eb', fontSize: 13 }}>
              <strong>Sunucuya yazılan dosyalar:</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                {uploads.map((u, i) => (
                  <li key={i} style={{ color: u.safe ? '#166534' : '#991b1b', fontFamily: 'monospace', fontSize: 12 }}>
                    {u.path}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <aside style={cardStyle}>
          {!isSafeMode && compromisedData ? (
            <SecurityImpactNotice
              title="Güvensiz yükleme: Zararlı dosya Web-Root'a yazıldı"
              summary="Yalnızca Content-Type başlığı kontrol edildiği için saldırgan sunucuda kod çalıştırabilir veya dizin atlatabilir."
              evidence={compromisedData}
            />
          ) : (
            <>
              <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>Savunma kuralları</h3>
              <ul style={{ margin: 0, paddingLeft: 18, color: '#374151', fontSize: 13, lineHeight: 1.6 }}>
                <li><strong>Allow-List:</strong> Sadece <code>.png</code>, <code>.jpg</code>, <code>.pdf</code> kabul edilir.</li>
                <li><strong>Magic Bytes:</strong> Dosyanın ilk baytları ikili imzayla doğrulanır.</li>
                <li><strong>UUID & İzolasyon:</strong> Dosya rastgele adla Web-Root dışına yazılır.</li>
              </ul>
            </>
          )}
        </aside>
      </div>

      <div style={{ ...cardStyle, marginTop: 14 }}>
        <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>Sunucu tarafı örnek akış</h3>
        <pre style={{ margin: 0, padding: 12, overflowX: 'auto', borderRadius: 6, background: '#111827', color: '#e5e7eb', fontSize: 12, lineHeight: 1.55 }}>
          <code>{isSafeMode ? secureCode : insecureCode}</code>
        </pre>
      </div>

      <div aria-live="polite" style={{ ...cardStyle, marginTop: 14 }}>
        <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>Simülasyon günlüğü</h3>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13, lineHeight: 1.65 }}>
          {logs.map((entry) => (
            <li key={entry.id || entry.message} style={{
              color: entry.type === 'danger' ? '#991b1b' : entry.type === 'success' ? '#166534' : '#374151',
            }}>
              {entry.message}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default FileUploadSecurityLab;