import { RiMusic2Line } from "@remixicon/react";
import '../styles/loading.scss'

function Loading({ fullScreen = false }) {
  return (
    <div className={`loading${fullScreen ? " loading-fullscreen" : " loading-inline"}`} role="status" aria-live="polite">
      <div className="loading-card">
        <div className="loading-record" aria-hidden="true">
          <span><RiMusic2Line /></span>
        </div>
        <p className="loading-kicker">MOODIFY</p>
        <strong>{fullScreen ? "Tuning into your space" : "Loading"}</strong>
        <span className="loading-caption">{fullScreen ? "Getting your music and moments ready…" : "One moment…"}</span>
        <div className="loading-equalizer" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      </div>
    </div>
  )
}

export default Loading
