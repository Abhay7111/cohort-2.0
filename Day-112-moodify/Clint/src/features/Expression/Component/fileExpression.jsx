import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  RiCameraLine,
  RiCloseLine,
  RiEmotionHappyLine,
  RiEmotionNormalLine,
  RiEmotionSadLine,
  RiEmotionUnhappyLine,
  RiLoader4Line,
  RiPlayFill,
  RiShieldCheckLine,
  RiSparkling2Line,
} from "@remixicon/react";
import { detectFace } from "../Utils/Util";
import { useSong } from "../../home/hooks/useSong";
import UserMenu from "../../Auth/components/UserMenu";
import './index.css'
import './App.css'

const expressionMoods = {
  Smiling: "happy",
  Surprised: "surprised",
  Frowning: "sad",
  Angry: "sad",
  Disgusted: "sad",
  Fearful: "sad",
  Neutral: "neutral",
};

function classifyExpression(scores) {
  const smile = ((scores.mouthSmileLeft ?? 0) + (scores.mouthSmileRight ?? 0)) / 2;
  const browUp = scores.browInnerUp ?? 0;
  const jawOpen = scores.jawOpen ?? 0;
  const browDown = ((scores.browDownLeft ?? 0) + (scores.browDownRight ?? 0)) / 2;
  const eyeWide = ((scores.eyeWideLeft ?? 0) + (scores.eyeWideRight ?? 0)) / 2;
  const mouthFrown = ((scores.mouthFrownLeft ?? 0) + (scores.mouthFrownRight ?? 0)) / 2;
  const noseSneer = ((scores.noseSneerLeft ?? 0) + (scores.noseSneerRight ?? 0)) / 2;
  const mouthUpperUp = ((scores.mouthUpperUpLeft ?? 0) + (scores.mouthUpperUpRight ?? 0)) / 2;
  if (smile > 0.45) return "Smiling";
  if ((browUp > 0.5 && (jawOpen > 0.1 || eyeWide > 0.15)) || eyeWide > 0.15) return "Surprised";
  if (browDown > 0.45 && mouthUpperUp > 0.25) return "Angry";
  if (noseSneer > 0.35 || mouthUpperUp > 0.45) return "Disgusted";
  if (browUp > 0.45 && eyeWide > 0.35) return "Fearful";
  if (mouthFrown > 0.35 || browDown > 0.45) return "Frowning";
  return "Neutral";
}

function getExpressionMetrics(result) {
  const categories = result.faceBlendshapes?.[0]?.categories;
  if (!categories) return null;

  const scores = {};
  for (const item of categories) {
    scores[item.categoryName] = item.score;
  }
  const smile =
    ((scores.mouthSmileLeft ?? 0) + (scores.mouthSmileRight ?? 0)) / 2;

  return {
    expression: classifyExpression(scores),
    smileScore: Number(smile.toFixed(2)),
  };
}

function stopFaceDetection({
  video,
  landmarkerRef,
  streamRef,
  rafRef,
  captureTimeoutRef,
  countdownIntervalRef,
}) {
  if (captureTimeoutRef.current !== null) {
    clearTimeout(captureTimeoutRef.current);
    captureTimeoutRef.current = null;
  }
  if (countdownIntervalRef.current !== null) {
    clearInterval(countdownIntervalRef.current);
    countdownIntervalRef.current = null;
  }
  if (rafRef.current !== null) {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  }
  if (streamRef.current) {
    streamRef.current.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }
  if (video) video.srcObject = null;
  if (landmarkerRef.current) {
    landmarkerRef.current.close();
    landmarkerRef.current = null;
  }
}


const expressionIcons = {
  Smiling: RiEmotionHappyLine,
  Surprised: RiEmotionNormalLine,
  Frowning: RiEmotionSadLine,
  Angry: RiEmotionUnhappyLine,
  Disgusted: RiEmotionUnhappyLine,
  Fearful: RiEmotionSadLine,
  Neutral: RiEmotionNormalLine,
};


export function FaceExpressionDetector() {
  const videoRef = useRef(null);
  const landmarkerRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const captureTimeoutRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const mountedRef = useRef(false);
  const expressionRef = useRef("Neutral");
  const smileScoreRef = useRef(0);

  const [expression, setExpression] = useState("Neutral");
  const [smileScore, setSmileScore] = useState(0);
  const [status, setStatus] = useState("Not started");
  const [captureCountdown, setCaptureCountdown] = useState(0);
  const [moment, setMoment] = useState(null);
  const [isSongsOpen, setIsSongsOpen] = useState(false);
  const { songs, loading: songsLoading, error: songsError, handelGetsong, playSong } = useSong();
  const ExpressionIcon = expressionIcons[expression] ?? RiEmotionNormalLine;
  const MomentIcon = expressionIcons[moment?.expression] ?? RiEmotionNormalLine;

  useEffect(() => {
    if (moment?.expression) {
      handelGetsong({ mood: expressionMoods[moment.expression] ?? "neutral" });
    }
  }, [moment, handelGetsong]);

  function handleClick() {
    detectFace({status, setStatus, setCaptureCountdown, mountedRef, landmarkerRef, videoRef, streamRef, countdownIntervalRef, lastVideoTimeRef, getExpressionMetrics, expressionRef, smileScoreRef, setSmileScore, setExpression, rafRef, captureTimeoutRef, setMoment, stopFaceDetection, setIsSongsOpen})
  }
  useEffect(() => {
    mountedRef.current = true;
    const video = videoRef.current;

    return () => {
      mountedRef.current = false;
      stopFaceDetection({
        video,
        landmarkerRef,
        streamRef,
        rafRef,
        captureTimeoutRef,
        countdownIntervalRef,
      });
    };
  }, []);

  useEffect(() => {
    if (!isSongsOpen) return undefined;

    function handleEscape(event) {
      if (event.key === "Escape") setIsSongsOpen(false);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isSongsOpen]);

  

  return (
    <main className="moodify">
      <header className="topbar">
        <Link className="brand" to="/" aria-label="Moodify home">
          <span className="brand-mark" aria-hidden="true">m</span>
          <span>moodify<span className="brand-period">.</span></span>
        </Link>
        <div className="topbar-actions">
          <Link className="upload-page-link" to="/songs/upload">Upload song</Link>
          <UserMenu />
          <span className={`live-status${status === "Capturing" || status === "Captured" ? " is-ready" : ""}`}>
            <span className="status-dot" />
            {status === "Capturing"
              ? `Capturing in ${captureCountdown}s`
              : status === "Captured"
                ? "Moment saved locally"
                : status === "Starting"
                  ? "Getting things ready"
                  : status === "Not started"
                    ? "Ready when you are"
                    : "Camera unavailable"}
          </span>
        </div>
      </header>

      <section className="intro">
        <p className="eyebrow">A LITTLE MUSIC, A LITTLE MAGIC</p>
        <h1>How are you <span>feeling?</span></h1>
        <p className="intro-copy">Let your expression pick a timeless Hindi melody.</p>
      </section>

      <div className="dashboard">
        <section className="camera-card" aria-label="Live expression detector">
          <div className="camera-heading">
            <div>
              <p className="card-kicker">MOOD CHECK</p>
              <h2>Your moment</h2>
            </div>
            <span className="camera-icon"><RiCameraLine aria-hidden="true" /></span>
          </div>
          <div className="video-frame">
            <video ref={videoRef} playsInline muted aria-label="Live camera preview" />
            {status !== "Capturing" && (
              <div className="camera-placeholder">
                <span className="placeholder-icon"><RiCameraLine aria-hidden="true" /></span>
                <strong>
                  {status === "Starting"
                    ? "Warming up the camera"
                    : status === "Not started"
                      ? "Ready for a mood check?"
                      : status === "Captured"
                        ? "Your moment is captured"
                      : "We couldn't start the camera"}
                </strong>
                <span>
                  {status === "Starting"
                    ? "Your preview will appear here in a moment."
                    : status === "Not started"
                      ? "Click below to start face detection."
                      : status === "Captured"
                        ? "Your camera is off. Take another moment whenever you like."
                      : status}
                </span>
              </div>
            )}
            {status === "Capturing" && <span className="camera-live"><span className="status-dot" /> LIVE</span>}
          </div>
          <div className="mood-readout">
            <span className="mood-emoji"><ExpressionIcon aria-hidden="true" /></span>
            <div className="mood-copy">
              <span className="card-kicker">WE'RE PICKING UP</span>
              <strong>{expression}</strong>
            </div>
            <div className="smile-score">
              <span>Smile</span>
              <strong>{Math.round(smileScore * 100)}%</strong>
            </div>
          </div>
          <button
            className="detect-button"
            type="button"
            onClick={() => {handleClick()}}
            disabled={status === "Starting" || status === "Capturing"}
          >
            {status === "Starting"
              ? "Starting detection..."
              : status === "Capturing"
                ? `Hold still — ${captureCountdown}s`
                : status === "Not started"
                  ? "Detect your feeling"
                  : status === "Captured"
                    ? "Take another moment"
                    : "Try again"}
          </button>
          <div className="smile-meter" role="progressbar" aria-label="Smile score" aria-valuenow={Math.round(smileScore * 100)} aria-valuemin="0" aria-valuemax="100">
            <span style={{ width: `${Math.min(smileScore * 100, 100)}%` }} />
          </div>
          <p className="privacy-note"><RiShieldCheckLine aria-hidden="true" /> Your camera stays right here on your device.</p>
        </section>

      </div>
      {moment && (
        <section className="moment-card" aria-label="Your captured moment">
          <img
            className="moment-photo"
            src={moment.image}
            alt={`Your ${moment.expression.toLowerCase()} expression`}
          />
          <div className="moment-details">
            <p className="card-kicker">YOUR MOMENT · {moment.time}</p>
            <h2><MomentIcon aria-hidden="true" /> {moment.expression}</h2>
            <p>
              Smile score: <strong>{Math.round(moment.smileScore * 100)}%</strong>
            </p>
            <button
              className="moment-songs-button"
              type="button"
              onClick={() => setIsSongsOpen(true)}
            >
              Open song match
            </button>
          </div>
        </section>
      )}
      <footer className="page-footer"><span>MADE FOR THE FEELINGS BETWEEN THE NOTES</span><span>MOODIFY <RiSparkling2Line aria-hidden="true" /> 2026</span></footer>
      {isSongsOpen && moment && (
        <div
          className="songs-modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsSongsOpen(false);
          }}
        >
          <section
            className="songs-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="songs-modal-title"
          >
            <div className="songs-modal-heading">
              <div>
                <p className="card-kicker">A TRACK MATCHED TO YOUR MOOD</p>
                <h2 id="songs-modal-title">Music for {moment.expression}</h2>
              </div>
              <button
                className="modal-close-button"
                type="button"
                aria-label="Close song recommendations"
                onClick={() => setIsSongsOpen(false)}
                autoFocus
              >
                <RiCloseLine aria-hidden="true" />
              </button>
            </div>
            <div className="modal-moment-summary">
              <img src={moment.image} alt="" />
              <span>
                Captured at {moment.time} · {Math.round(moment.smileScore * 100)}% smile
              </span>
              <strong className="song-count">
                {songsLoading ? "Finding tracks…" : `${songs.length} ${songs.length === 1 ? "track" : "tracks"} matched`}
              </strong>
            </div>
            <div className="song-list modal-song-list" aria-busy={songsLoading}>
              {songsLoading ? (
                <div className="song-loading-state" role="status">
                  <RiLoader4Line aria-hidden="true" />
                  <span>Finding music for your {moment.expression.toLowerCase()} mood…</span>
                </div>
              ) : songsError ? (
                <p className="song-message" role="status">{songsError}</p>
              ) : songs.length ? (
                songs.map((matchedSong, index) => (
                  <article className="song-row recommended-song" key={matchedSong._id || matchedSong.url}>
                    <span className="recommendation-number">{String(index + 1).padStart(2, "0")}</span>
                    {matchedSong.posterUrl ? (
                      <img className="recommendation-art" src={matchedSong.posterUrl} alt="" />
                    ) : (
                      <span className="recommendation-art recommendation-art-empty" aria-hidden="true">
                        <RiEmotionNormalLine />
                      </span>
                    )}
                    <span className="song-info">
                      <strong>{matchedSong.title}</strong>
                      <span>{matchedSong.artist || "Unknown artist"}</span>
                    </span>
                    <button
                      className="play-button recommendation-play"
                      type="button"
                      onClick={() => playSong(matchedSong)}
                      aria-label={`Play ${matchedSong.title}`}
                    >
                      <RiPlayFill aria-hidden="true" />
                    </button>
                  </article>
                ))
              ) : (
                <p className="song-message">No matching song was found. Try another mood check.</p>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}