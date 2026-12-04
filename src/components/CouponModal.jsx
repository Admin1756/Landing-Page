import { useEffect, useState } from "react";
import { COUPON_CODE } from "../config";
import OfferWon from "./OfferWon";

/** Opens when "Subscribe with 15% off" is clicked on a card. `onProceed` fires the final-button pixel events. */
export default function CouponModal({ item, onProceed, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Synchronous fallback for browsers/webviews where navigator.clipboard is missing or blocked.
  const legacyCopy = (text) => {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px;";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  const handleProceed = () => {
    if (copied) return;
    setCopied(true);
    onProceed(item);

    // 1) COPY FIRST, while this page is still focused and the click is still "fresh".
    //    (Opening the new tab first steals focus, which makes clipboard.writeText fail.)
    let pending = null;
    if (navigator.clipboard && window.isSecureContext) {
      try { pending = navigator.clipboard.writeText(COUPON_CODE); } catch { pending = null; }
    }
    if (pending) {
      pending.catch(() => legacyCopy(COUPON_CODE));
    } else {
      legacyCopy(COUPON_CODE);
    }

    // 2) THEN open the tab, still synchronously inside the click so pop-up blockers allow it.
    window.open(item.link, "_blank", "noopener,noreferrer");
    setTimeout(onClose, 1500);
  };

  return (
    <div className="zz-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="zz-modal" role="dialog" aria-modal="true" aria-labelledby="zz-coupon-title">
        <button className="zz-modal-close" onClick={onClose} aria-label="Close">&times;</button>
        <h3 id="zz-coupon-title">Claim Your 15% Discount</h3>
        <OfferWon compact />
        <p>Use this offer code while paying for the subscription to <b>{item.name}</b>.</p>
        <div className="zz-coupon">
          <span className="zz-coupon-code">{COUPON_CODE}</span>
          <button className="btn gold" onClick={handleProceed}>{copied ? "Copied! Opening…" : "Copy code & subscribe"}</button>
        </div>
      </div>
    </div>
  );
}
