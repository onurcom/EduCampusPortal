import React, { useState, useEffect, useRef, useMemo } from "react";

// EduKampüs - Veri Alma ve Geçerleme Dersi (Hafta 8)
// Konu: Sayfalama (Offset vs Cursor), Infinite Scroll (Intersection Observer) & Veri Önbellekleme (Caching / SWR / TTL / Invalidation)

const TOTAL_RECORDS = 120;
const ALL_RECORDS = Array.from({ length: TOTAL_RECORDS }, (_, idx) => {
  const id = idx + 1;
  const categories = ["Web Güvenliği", "Veri Doğrulama", "Ağ Mimarisi", "Önbellek Stratejisi"];
  return {
    id,
    code: `VERI-${String(id).padStart(3, "0")}`,
    title: `Kayıt #${id} — ${categories[idx % categories.length]} Paketi`,
    category: categories[idx % categories.length],
    timestamp: new Date(Date.now() - (TOTAL_RECORDS - id) * 60000).toLocaleTimeString("tr-TR"),
    etag: `"etag-v1-${id}-${(id * 37) % 997}"`,
  };
});

export default function PagingInfiniteScrollCachingLab() {
  const [activeTab, setActiveTab] = useState("pagination"); // pagination | infinite | caching

  // --- BÖLÜM 1: OFFSET vs CURSOR SAYFALAMA ---
  const [dataset, setDataset] = useState(ALL_RECORDS);
  const [pageSize, setPageSize] = useState(6);
  const [offsetPage, setOffsetPage] = useState(1);
  const [cursorLastId, setCursorLastId] = useState(0);
  const [cursorHistory, setCursorHistory] = useState([0]);
  const [pagingLog, setPagingLog] = useState([
    "Sistem hazır: 120 kayıtlık veri seti yüklendi.",
  ]);

  const offsetStart = (offsetPage - 1) * pageSize;
  const offsetItems = useMemo(
    () => dataset.slice(offsetStart, offsetStart + pageSize),
    [dataset, offsetStart, pageSize]
  );

  const cursorItems = useMemo(
    () => dataset.filter((item) => item.id > cursorLastId).slice(0, pageSize),
    [dataset, cursorLastId, pageSize]
  );

  const handleInsertTopRecord = () => {
    const minId = dataset.length > 0 ? Math.min(...dataset.map((d) => d.id)) : 1;
    const newId = minId - 1;
    const newItem = {
      id: newId,
      code: `YENI-${newId}`,
      title: `Yeni Eklenen Kayıt (${newId}) — Canlı Akış`,
      category: "Canlı Veri",
      timestamp: new Date().toLocaleTimeString("tr-TR"),
      etag: `"etag-live-${newId}"`,
    };
    setDataset((prev) => [newItem, ...prev]);
    setPagingLog((prev) => [
      `[Canlı Veri Eklendi] Başa yeni kayıt eklendi (ID: ${newId}). Offset sayfa kaymasına dikkat edin!`,
      ...prev.slice(0, 6),
    ]);
  };

  const handleResetDataset = () => {
    setDataset(ALL_RECORDS);
    setOffsetPage(1);
    setCursorLastId(0);
    setCursorHistory([0]);
    setPagingLog(["Veri seti ve sayfalama işaretçileri sıfırlandı."]);
  };

  const handleCursorNext = () => {
    if (cursorItems.length === 0) return;
    const nextCursor = cursorItems[cursorItems.length - 1].id;
    setCursorHistory((prev) => [...prev, nextCursor]);
    setCursorLastId(nextCursor);
    setPagingLog((prev) => [
      `[Cursor Sorgusu] WHERE id > ${cursorLastId} LIMIT ${pageSize} -> Yeni cursor: ${nextCursor} (O(1) Index erişimi)`,
      ...prev.slice(0, 6),
    ]);
  };

  const handleCursorPrev = () => {
    if (cursorHistory.length <= 1) return;
    const updated = cursorHistory.slice(0, -1);
    const prevCursor = updated[updated.length - 1];
    setCursorHistory(updated);
    setCursorLastId(prevCursor);
  };

  // --- BÖLÜM 2: INFINITE SCROLL (INTERSECTION OBSERVER) ---
  const [infiniteItems, setInfiniteItems] = useState(() => ALL_RECORDS.slice(0, 10));
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [observerTriggers, setObserverTriggers] = useState(0);
  const sentinelRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (activeTab !== "infinite") return;
    const sentinel = sentinelRef.current;
    const rootEl = containerRef.current;
    if (!sentinel || !rootEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting && !isFetchingMore && infiniteItems.length < ALL_RECORDS.length) {
          setIsFetchingMore(true);
          setObserverTriggers((c) => c + 1);
          setTimeout(() => {
            setInfiniteItems((prev) => {
              const nextSlice = ALL_RECORDS.slice(prev.length, prev.length + 8);
              return [...prev, ...nextSlice];
            });
            setIsFetchingMore(false);
          }, 450);
        }
      },
      { root: rootEl, threshold: 0.2 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [activeTab, isFetchingMore, infiniteItems.length]);

  // --- BÖLÜM 3: CACHING (TTL, ETAG 304, SWR & INVALIDATION) ---
  const [cacheStore, setCacheStore] = useState({});
  const [ttlSeconds, setTtlSeconds] = useState(15);
  const [selectedEndpoint, setSelectedEndpoint] = useState("/api/dersler/hafta-8");
  const [serverVersion, setServerVersion] = useState(1);
  const [cacheLogs, setCacheLogs] = useState([
    "Önbellek katmanı hazır. Bir uç noktaya istek göndererek HIT / MISS / 304 davranışını gözlemleyin.",
  ]);
  const [nowTick, setNowTick] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleFetchEndpoint = (mode = "normal") => {
    const now = Date.now();
    const cached = cacheStore[selectedEndpoint];
    const currentServerEtag = `"v${serverVersion}-${selectedEndpoint.length * 13}"`;

    if (cached && now < cached.expiresAt && mode === "normal") {
      const remaining = Math.ceil((cached.expiresAt - now) / 1000);
      setCacheLogs((prev) => [
        `[CACHE HIT - 200 (Client Memory)] ${selectedEndpoint} -> Yanıt süresi: 1 ms | Kalan TTL: ${remaining} sn | ETag: ${cached.etag}`,
        ...prev.slice(0, 7),
      ]);
      return;
    }

    if (cached && mode === "revalidate") {
      if (cached.etag === currentServerEtag) {
        const refreshed = {
          ...cached,
          expiresAt: now + ttlSeconds * 1000,
        };
        setCacheStore((prev) => ({ ...prev, [selectedEndpoint]: refreshed }));
        setCacheLogs((prev) => [
          `[304 NOT MODIFIED] If-None-Match: ${cached.etag} eşleşti! Gövde indirilmedi, TTL (${ttlSeconds} sn) yenilendi (12 ms).`,
          ...prev.slice(0, 7),
        ]);
        return;
      }
    }

    // Cache MISS veya Sunucu Verisi Değişmiş
    const freshData = {
      endpoint: selectedEndpoint,
      version: serverVersion,
      etag: currentServerEtag,
      payload: `Veri Paketi v${serverVersion} (${new Date().toLocaleTimeString("tr-TR")})`,
      expiresAt: now + ttlSeconds * 1000,
    };
    setCacheStore((prev) => ({ ...prev, [selectedEndpoint]: freshData }));
    setCacheLogs((prev) => [
      `[CACHE MISS - 200 OK (DB Sorgusu)] ${selectedEndpoint} -> Sunucudan çekildi (84 ms) | Yeni ETag: ${currentServerEtag} | TTL: ${ttlSeconds} sn`,
      ...prev.slice(0, 7),
    ]);
  };

  const handleServerMutate = () => {
    setServerVersion((v) => v + 1);
    setCacheLogs((prev) => [
      `[SUNUCU VERİSİ GÜNCELLENDİ] Yeni sunucu sürümü: v${serverVersion + 1}. Önbellekteki eski ETag artık bayat (stale)!`,
      ...prev.slice(0, 7),
    ]);
  };

  const handleInvalidateCache = () => {
    setCacheStore({});
    setCacheLogs((prev) => [
      `[CACHE INVALIDATION] Tüm önbellek anahtarları temizlendi (Event-driven Purge).`,
      ...prev.slice(0, 7),
    ]);
  };

  return (
    <div style={styles.wrapper}>
      <header style={styles.header}>
        <div>
          <span style={styles.badge}>VERİ ALMA VE GEÇERLEME • HAFTA 8</span>
          <h2 style={styles.title}>Sayfalama, Infinite Scroll ve Veri Önbellekleme Laboratuvarı</h2>
          <p style={styles.subtitle}>
            Offset vs. Cursor sayfalama farklarını, Intersection Observer tabanlı sonsuz kaydırmayı ve HTTP/Client Caching stratejilerini etkileşimli olarak test edin.
          </p>
        </div>
      </header>

      <nav style={styles.tabs}>
        <button
          style={activeTab === "pagination" ? styles.tabActive : styles.tab}
          onClick={() => setActiveTab("pagination")}
        >
          1. Offset vs. Cursor Sayfalama
        </button>
        <button
          style={activeTab === "infinite" ? styles.tabActive : styles.tab}
          onClick={() => setActiveTab("infinite")}
        >
          2. Infinite Scroll & Intersection Observer
        </button>
        <button
          style={activeTab === "caching" ? styles.tabActive : styles.tab}
          onClick={() => setActiveTab("caching")}
        >
          3. Veri Önbellekleme (TTL, ETag 304 & Invalidation)
        </button>
      </nav>

      {/* SEKME 1: OFFSET vs CURSOR */}
      {activeTab === "pagination" && (
        <section style={styles.card}>
          <div style={styles.toolbar}>
            <div>
              <label style={styles.label}>Sayfa Boyutu (LIMIT): </label>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setOffsetPage(1);
                  setCursorLastId(0);
                  setCursorHistory([0]);
                }}
                style={styles.select}
              >
                <option value={5}>5 kayıt</option>
                <option value={6}>6 kayıt</option>
                <option value={10}>10 kayıt</option>
              </select>
            </div>
            <div style={styles.btnGroup}>
              <button style={styles.warnBtn} onClick={handleInsertTopRecord}>
                + Başa Yeni Kayıt Ekle (Veri Kayması Testi)
              </button>
              <button style={styles.secondaryBtn} onClick={handleResetDataset}>
                Sıfırla
              </button>
            </div>
          </div>

          <div style={styles.gridTwo}>
            {/* OFFSET PANEL */}
            <div style={styles.subCard}>
              <h3 style={styles.subTitle}>Offset-Based (LIMIT {pageSize} OFFSET {offsetStart})</h3>
              <p style={styles.hint}>
                Sayfa numarasına göre dilimler. Başa yeni veri eklendiğinde önceki sayfadaki kayıtlar bir sonraki sayfaya kayar (mükerrer kayıt riski).
              </p>
              <ul style={styles.list}>
                {offsetItems.map((item) => (
                  <li key={`off-${item.id}`} style={styles.listItem}>
                    <strong>#{item.id}</strong> — {item.title}
                  </li>
                ))}
              </ul>
              <div style={styles.pagerRow}>
                <button
                  style={styles.primaryBtn}
                  disabled={offsetPage === 1}
                  onClick={() => {
                    const next = Math.max(1, offsetPage - 1);
                    setOffsetPage(next);
                    setPagingLog((p) => [
                      `[Offset Sorgusu] SELECT * FROM kayitlar LIMIT ${pageSize} OFFSET ${(next - 1) * pageSize}`,
                      ...p.slice(0, 6),
                    ]);
                  }}
                >
                  ← Önceki Sayfa
                </button>
                <span style={styles.pageIndicator}>Sayfa {offsetPage}</span>
                <button
                  style={styles.primaryBtn}
                  disabled={offsetStart + pageSize >= dataset.length}
                  onClick={() => {
                    const next = offsetPage + 1;
                    setOffsetPage(next);
                    setPagingLog((p) => [
                      `[Offset Sorgusu] SELECT * FROM kayitlar LIMIT ${pageSize} OFFSET ${(next - 1) * pageSize}`,
                      ...p.slice(0, 6),
                    ]);
                  }}
                >
                  Sonraki Sayfa →
                </button>
              </div>
            </div>

            {/* CURSOR PANEL */}
            <div style={styles.subCard}>
              <h3 style={styles.subTitle}>Cursor-Based (WHERE id &gt; {cursorLastId} LIMIT {pageSize})</h3>
              <p style={styles.hint}>
                Son görülen ID işaretçisini kullanır. Veri eklense bile işaretçi konumu korunduğu için kayıt atlamaz veya tekrar etmez (O(1)).
              </p>
              <ul style={styles.list}>
                {cursorItems.map((item) => (
                  <li key={`cur-${item.id}`} style={styles.listItem}>
                    <strong>#{item.id}</strong> — {item.title}
                  </li>
                ))}
              </ul>
              <div style={styles.pagerRow}>
                <button
                  style={styles.primaryBtn}
                  disabled={cursorHistory.length <= 1}
                  onClick={handleCursorPrev}
                >
                  ← Önceki İşaretçi
                </button>
                <span style={styles.pageIndicator}>Cursor ID: {cursorLastId}</span>
                <button
                  style={styles.primaryBtn}
                  disabled={cursorItems.length < pageSize}
                  onClick={handleCursorNext}
                >
                  Sonraki İşaretçi →
                </button>
              </div>
            </div>
          </div>

          <div style={styles.logBox}>
            <strong>SQL / Sorgu Günlüğü:</strong>
            {pagingLog.map((entry, idx) => (
              <div key={idx} style={styles.logLine}>{entry}</div>
            ))}
          </div>
        </section>
      )}

      {/* SEKME 2: INFINITE SCROLL */}
      {activeTab === "infinite" && (
        <section style={styles.card}>
          <div style={styles.toolbar}>
            <div>
              <strong>Yüklenen Kayıt:</strong> {infiniteItems.length} / {ALL_RECORDS.length} &nbsp;|&nbsp;
              <strong>Observer Tetiklenme:</strong> {observerTriggers} kez
            </div>
            <button
              style={styles.secondaryBtn}
              onClick={() => {
                setInfiniteItems(ALL_RECORDS.slice(0, 10));
                setObserverTriggers(0);
              }}
            >
              Listeyi Başa Sar
            </button>
          </div>
          <p style={styles.hint}>
            Aşağıdaki kaydırılabilir alanda en alta indiğinizde <code>IntersectionObserver</code> görünmez <strong>sentinel</strong> elemanını algılar ve yeni veri paketini otomatik yükler.
          </p>

          <div ref={containerRef} style={styles.scrollBox}>
            {infiniteItems.map((item) => (
              <div key={`inf-${item.id}`} style={styles.scrollRow}>
                <span><strong>{item.code}</strong> — {item.title}</span>
                <span style={styles.tag}>{item.category}</span>
              </div>
            ))}
            <div ref={sentinelRef} style={styles.sentinel}>
              {infiniteItems.length >= ALL_RECORDS.length
                ? "Tüm kayıtlar yüklendi (Son)."
                : isFetchingMore
                ? "Yeni veri paketi çekiliyor..."
                : "↓ Yeni verileri tetiklemek için aşağı kaydırın (Sentinel Alanı)"}
            </div>
          </div>
        </section>
      )}

      {/* SEKME 3: CACHING */}
      {activeTab === "caching" && (
        <section style={styles.card}>
          <div style={styles.toolbar}>
            <div style={styles.btnGroup}>
              <select
                value={selectedEndpoint}
                onChange={(e) => setSelectedEndpoint(e.target.value)}
                style={styles.select}
              >
                <option value="/api/dersler/hafta-8">/api/dersler/hafta-8</option>
                <option value="/api/ogrenciler/liste">/api/ogrenciler/liste</option>
                <option value="/api/sistem/istatistik">/api/sistem/istatistik</option>
              </select>
              <label style={styles.label}>TTL (sn): </label>
              <input
                type="number"
                min={5}
                max={120}
                value={ttlSeconds}
                onChange={(e) => setTtlSeconds(Math.max(5, Number(e.target.value)))}
                style={styles.numberInput}
              />
            </div>

            <div style={styles.btnGroup}>
              <button style={styles.primaryBtn} onClick={() => handleFetchEndpoint("normal")}>
                İstek Gönder (Normal Fetch)
              </button>
              <button style={styles.secondaryBtn} onClick={() => handleFetchEndpoint("revalidate")}>
                ETag Doğrula (If-None-Match)
              </button>
              <button style={styles.warnBtn} onClick={handleServerMutate}>
                Sunucu Verisini Güncelle (v{serverVersion} → v{serverVersion + 1})
              </button>
              <button style={styles.dangerBtn} onClick={handleInvalidateCache}>
                Önbelleği Temizle (Invalidate)
              </button>
            </div>
          </div>

          <div style={styles.cacheStatusBox}>
            <strong>Aktif Önbellek Kayıtları (Client Cache):</strong>
            {Object.keys(cacheStore).length === 0 ? (
              <p style={styles.hint}>Önbellek şu anda boş (Cold Cache).</p>
            ) : (
              Object.values(cacheStore).map((entry) => {
                const left = Math.max(0, Math.ceil((entry.expiresAt - nowTick) / 1000));
                return (
                  <div key={entry.endpoint} style={styles.cacheEntry}>
                    <span><strong>{entry.endpoint}</strong> | {entry.payload} | ETag: <code>{entry.etag}</code></span>
                    <span style={left > 0 ? styles.freshBadge : styles.staleBadge}>
                      {left > 0 ? `FRESH (${left} sn kaldı)` : "STALE (Süresi Doldu)"}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          <div style={styles.logBox}>
            <strong>HTTP Cache & Ağ Günlüğü:</strong>
            {cacheLogs.map((line, i) => (
              <div key={i} style={styles.logLine}>{line}</div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    fontFamily: "system-ui, -apple-system, sans-serif",
    maxWidth: "1040px",
    margin: "0 auto",
    padding: "20px",
    color: "#1e293b",
  },
  header: {
    background: "#0f172a",
    color: "#f8fafc",
    padding: "20px 24px",
    borderRadius: "12px",
    marginBottom: "16px",
  },
  badge: {
    display: "inline-block",
    background: "#2563eb",
    color: "#fff",
    fontSize: "12px",
    fontWeight: "700",
    padding: "4px 10px",
    borderRadius: "999px",
    marginBottom: "8px",
  },
  title: { margin: "4px 0 8px", fontSize: "22px" },
  subtitle: { margin: 0, color: "#cbd5e1", fontSize: "14px" },
  tabs: { display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" },
  tab: {
    padding: "10px 16px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    background: "#f8fafc",
    cursor: "pointer",
    fontWeight: "600",
    color: "#334155",
  },
  tabActive: {
    padding: "10px 16px",
    borderRadius: "8px",
    border: "1px solid #2563eb",
    background: "#2563eb",
    cursor: "pointer",
    fontWeight: "600",
    color: "#ffffff",
  },
  card: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "16px",
    paddingBottom: "12px",
    borderBottom: "1px solid #e2e8f0",
  },
  btnGroup: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" },
  label: { fontSize: "14px", fontWeight: "600" },
  select: { padding: "6px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" },
  numberInput: { width: "64px", padding: "6px 8px", borderRadius: "6px", border: "1px solid #cbd5e1" },
  primaryBtn: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  secondaryBtn: {
    background: "#e2e8f0",
    color: "#1e293b",
    border: "none",
    padding: "8px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  warnBtn: {
    background: "#d97706",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  dangerBtn: {
    background: "#dc2626",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "13px",
  },
  gridTwo: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "16px",
    marginBottom: "16px",
  },
  subCard: {
    border: "1px solid #e2e8f0",
    borderRadius: "10px",
    padding: "14px",
    background: "#f8fafc",
  },
  subTitle: { margin: "0 0 6px", fontSize: "16px", color: "#0f172a" },
  hint: { fontSize: "13px", color: "#475569", margin: "0 0 12px" },
  list: { listStyle: "none", padding: 0, margin: "0 0 12px" },
  listItem: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "6px",
    padding: "8px 10px",
    marginBottom: "6px",
    fontSize: "13px",
  },
  pagerRow: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  pageIndicator: { fontSize: "13px", fontWeight: "700", color: "#334155" },
  scrollBox: {
    height: "280px",
    overflowY: "auto",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    padding: "10px",
    background: "#f8fafc",
  },
  scrollRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#fff",
    padding: "10px 12px",
    borderRadius: "6px",
    border: "1px solid #e2e8f0",
    marginBottom: "8px",
    fontSize: "13px",
  },
  tag: {
    background: "#e0e7ff",
    color: "#3730a3",
    padding: "2px 8px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600",
  },
  sentinel: {
    textAlign: "center",
    padding: "14px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#2563eb",
    background: "#eff6ff",
    borderRadius: "6px",
    border: "1px dashed #93c5fd",
  },
  cacheStatusBox: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "12px",
    marginBottom: "14px",
  },
  cacheEntry: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#fff",
    padding: "8px 10px",
    borderRadius: "6px",
    border: "1px solid #e2e8f0",
    marginTop: "8px",
    fontSize: "13px",
  },
  freshBadge: {
    background: "#dcfce7",
    color: "#166534",
    padding: "3px 8px",
    borderRadius: "6px",
    fontWeight: "700",
    fontSize: "12px",
  },
  staleBadge: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "3px 8px",
    borderRadius: "6px",
    fontWeight: "700",
    fontSize: "12px",
  },
  logBox: {
    background: "#0f172a",
    color: "#e2e8f0",
    borderRadius: "8px",
    padding: "12px",
    fontFamily: "monospace",
    fontSize: "12px",
  },
  logLine: { marginTop: "6px", borderBottom: "1px solid #1e293b", paddingBottom: "4px" },
};
