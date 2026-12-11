import { useEffect, useRef, useState } from "react";
import {
  RiMusic2Line,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiPauseFill,
  RiPlayFill,
  RiRewindLine,
  RiSpeedLine,
} from "@remixicon/react";
import { useSong } from "../hooks/useSong";
import "./player.css";

const playbackSpeeds = [0.75, 1, 1.25, 1.5, 2];

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

export default function Player() {
  const { song, playRequest } = useSong();
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [playbackError, setPlaybackError] = useState("");
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    if (!playRequest || !audioRef.current) return;
    audioRef.current.play().catch(() => {
      setPlaybackError("Unable to play this track.");
    });
  }, [playRequest]);

  if (!song) return null;

  function skip(seconds) {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(
        0,
        Math.min(audioRef.current.currentTime + seconds, duration || Infinity),
      );
    }
  }

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        setPlaybackError("");
        await audio.play();
        setIsPlaying(true);
      } catch {
        setPlaybackError("Unable to play this track.");
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }

  function changePlaybackRate(event) {
    const rate = Number(event.target.value);
    setPlaybackRate(rate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }

  return (
    <aside className={`music-player${isExpanded ? "" : " is-collapsed"}`} aria-label="Music player">
      <audio
        ref={audioRef}
        src={song?.url}
        onEmptied={() => {
          setCurrentTime(0);
          setDuration(0);
          setIsPlaying(false);
        }}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          setCurrentTime(event.currentTarget.currentTime);
          setDuration(event.currentTarget.duration);
        }}
        onPlay={() => {
          setIsPlaying(true);
          setIsExpanded(true);
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />
      {isExpanded ? (
        <>
          <div className="player-track">
            {song?.posterUrl ? (
              <img className="player-art" src={song.posterUrl} alt="" />
            ) : (
              <div className="player-art player-art-placeholder"><RiMusic2Line aria-hidden="true" /></div>
            )}
            <div className="player-track-copy">
              <strong title={song.title}>{song.title}</strong>
              <span>{song.artist || "Unknown artist"} · {song.mood}</span>
            </div>
            <button type="button" className="player-collapse" onClick={() => setIsExpanded(false)} aria-label="Minimize player">
              <RiArrowDownSLine aria-hidden="true" />
            </button>
          </div>

          <div className="player-controls">
            <div className="player-buttons">
              <button type="button" className="skip-button" onClick={() => skip(-5)} aria-label="Back 5 seconds">
                <RiRewindLine aria-hidden="true" /><span>5</span>
              </button>
              <button type="button" className="play-toggle" onClick={togglePlayback} aria-label={isPlaying ? "Pause" : "Play"}>
                {isPlaying ? <RiPauseFill aria-hidden="true" /> : <RiPlayFill aria-hidden="true" />}
              </button>
              <button type="button" className="skip-button skip-button-forward" onClick={() => skip(5)} aria-label="Forward 5 seconds">
                <RiRewindLine aria-hidden="true" /><span>5</span>
              </button>
            </div>
            <div className="player-timeline">
              <span>{formatTime(currentTime)}</span>
              <input
                type="range"
                min="0"
                max={duration || 0}
                step="0.1"
                value={Math.min(currentTime, duration || 0)}
                onChange={(event) => {
                  const time = Number(event.target.value);
                  setCurrentTime(time);
                  if (audioRef.current) audioRef.current.currentTime = time;
                }}
                disabled={!duration}
                aria-label="Seek through track"
                style={{ "--progress": `${duration ? (currentTime / duration) * 100 : 0}%` }}
              />
              <span>{formatTime(duration)}</span>
            </div>
            {playbackError && <span className="player-error" role="status">{playbackError}</span>}
          </div>

          <label className="player-speed">
            <span><RiSpeedLine aria-hidden="true" /> Speed</span>
            <select value={playbackRate} onChange={changePlaybackRate} aria-label="Playback speed">
              {playbackSpeeds.map((speed) => (
                <option key={speed} value={speed}>{speed}×</option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <button type="button" className="player-mini-toggle" onClick={() => setIsExpanded(true)} aria-label={`Open player: ${song.title}`}>
          {song.posterUrl ? <img src={song.posterUrl} alt="" /> : <RiMusic2Line aria-hidden="true" />}
          <span><strong>Now playing</strong><small>{song.title}</small></span>
          <RiArrowUpSLine aria-hidden="true" />
        </button>
      )}
    </aside>
  );
}