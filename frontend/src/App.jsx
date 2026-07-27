import { useEffect, useState, useCallback } from "react";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
const POLL_INTERVAL_MS = 10000;

function useDevices() {
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDevices = useCallback(async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/esp32/devices`);
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
      const data = await res.json();
      setDevices(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDevices();
    const id = setInterval(fetchDevices, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchDevices]);

  return { devices, error, loading, refetch: fetchDevices };
}

function StatusDot({ online }) {
  return (
    <span
      title={online ? "Online" : "Offline"}
      className={`inline-block h-2 w-2 flex-shrink-0 rounded-full ${
        online ? "bg-online shadow-[0_0_6px_theme(colors.online)]" : "bg-offline"
      }`}
    />
  );
}

export default function App() {
  const { devices, error, loading, refetch } = useDevices();

  return (
    <div className="flex min-h-screen flex-col bg-bg text-slate-100">
      <header className="flex items-center justify-between border-b border-panel-border px-7 py-5">
        <h1 className="text-lg font-semibold tracking-wide">ESP32-CAM Devices</h1>
        <button
          onClick={refetch}
          className="rounded-md border border-panel-border bg-panel px-3.5 py-2 text-sm hover:border-accent"
        >
          Refresh
        </button>
      </header>

      {error && (
        <div className="bg-danger/10 px-7 py-2.5 text-sm text-danger">
          Couldn't reach the backend: {error}
        </div>
      )}

      <main className="flex flex-1 flex-col gap-2.5 p-6">
        {loading && devices.length === 0 && (
          <p className="text-sm text-muted">Loading devices...</p>
        )}
        {!loading && devices.length === 0 && !error && (
          <p className="text-sm text-muted">
            No devices yet. Power on your ESP32-CAM and wait for it to report in.
          </p>
        )}
        {devices.map((device) => (
          <div
            key={device.ip}
            className="flex items-center gap-3 rounded-lg border border-panel-border bg-panel px-3.5 py-3"
          >
            <StatusDot online={device.online} />
            <span className="font-mono text-sm">{device.ip}</span>
          </div>
        ))}
      </main>
    </div>
  );
}