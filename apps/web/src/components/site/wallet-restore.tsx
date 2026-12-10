"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useAccount, useReconnect } from "wagmi";

/**
 * Keeps a wallet connected across full page loads.
 *
 * wagmi reconnects once, right after hydration. Browser wallets announce
 * themselves on their own schedule, and when a wallet shows up after that one
 * attempt the page stays "disconnected" even though the user never left. A new
 * deployment makes this visible: the next navigation becomes a full reload.
 *
 * So Perkz remembers that a wallet was connected, tries again a few times, and
 * tells the rest of the app to show a "restoring" state in the meantime
 * instead of a Connect button.
 */

const FLAG = "perkz:wallet";
const RETRY_AT_MS = [250, 900, 2200, 4500];

const Ctx = createContext<{ restoring: boolean; forget: () => void }>({ restoring: false, forget: () => {} });

export const useWalletRestore = () => useContext(Ctx);

function remembered() {
  try {
    return localStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
}

export function WalletRestoreProvider({ children }: { children: React.ReactNode }) {
  const { status } = useAccount();
  const { reconnectAsync } = useReconnect();
  const [restoring, setRestoring] = useState(false);
  const connected = useRef(false);

  // Remember a live connection.
  useEffect(() => {
    connected.current = status === "connected";
    if (status === "connected") {
      try {
        localStorage.setItem(FLAG, "1");
      } catch {}
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRestoring(false);
    }
  }, [status]);

  // After a full load, keep trying to bring it back.
  useEffect(() => {
    if (!remembered()) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRestoring(true);
    let cancelled = false;
    const timers = RETRY_AT_MS.map((ms, i) =>
      setTimeout(async () => {
        if (cancelled || connected.current) return;
        await reconnectAsync().catch(() => {});
        if (i === RETRY_AT_MS.length - 1 && !cancelled && !connected.current) setRestoring(false);
      }, ms),
    );
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [reconnectAsync]);

  const forget = () => {
    try {
      localStorage.removeItem(FLAG);
    } catch {}
    setRestoring(false);
  };

  return <Ctx.Provider value={{ restoring: restoring && status !== "connected", forget }}>{children}</Ctx.Provider>;
}
