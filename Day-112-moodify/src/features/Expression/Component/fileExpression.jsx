import { useEffect, useRef, useState } from "react";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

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


const songRecommendations = {
  Smiling: [
    { title: "Aaj Kal Tere Mere Pyar Ke Charche", artist: "Mohammed Rafi & Suman Kalyanpur" },
    { title: "O Mere Dil Ke Chain", artist: "Kishore Kumar" },
    { title: "Yeh Sham Mastani", artist: "Kishore Kumar" },
    { title: "Jai Jai Shivshankar", artist: "Kishore Kumar & Lata Mangeshkar" },
  ],
  Surprised: [
    { title: "Zindagi Ek Safar Hai Suhana", artist: "Kishore Kumar" },
    { title: "Aane Wala Pal Jaane Wala Hai", artist: "Kishore Kumar" },
    { title: "Pal Pal Dil Ke Paas", artist: "Kishore Kumar" },
    { title: "Aaj Mausam Bada Beiman Hai", artist: "Mohammed Rafi" },
  ],
  Frowning: [
    { title: "Chingari Koi Bhadke", artist: "Kishore Kumar" },
    { title: "Zindagi Ka Safar", artist: "Kishore Kumar" },
    { title: "Koi Hoti Baat", artist: "Lata Mangeshkar" },
    { title: "Kabhi Kabhie Mere Dil Mein", artist: "Mukesh" },
  ],
  Angry: [
    { title: "Duniya Mein Logon Ko", artist: "Asha Bhosle" },
    { title: "Jhoomka Gira Re", artist: "Asha Bhosle" },
    { title: "I Am in Love", artist: "Kishore Kumar" },
  ],
  Disgusted: [
    { title: "Koi Kahe Kehta Rahe", artist: "Lata Mangeshkar & Manna Dey" },
    { title: "Neele Neele Ambar Par", artist: "Kishore Kumar" },
    { title: "Likhe Jo Khat Tujhe", artist: "Mohammed Rafi" },
  ],
  Fearful: [
    { title: "Jaane Jaan Dhoondta Phir Raha", artist: "Kishore Kumar" },
    { title: "Woh Shaam Kuch Ajeeb Thi", artist: "Kishore Kumar" },
    { title: "Aap Ki Ankhon Mein Kuch", artist: "Kishore Kumar & Lata Mangeshkar" },
  ],
  Neutral: [
    { title: "Chura Liya Hai Tumne", artist: "Asha Bhosle & Mohammed Rafi" },
    { title: "Yeh Jo Mohabbat Hai", artist: "Kishore Kumar" },
    { title: "Tere Bina Zindagi Se", artist: "Lata Mangeshkar & Kishore Kumar" },
    { title: "Mera Jeevan Kora Kagaz", artist: "Kishore Kumar" },
  ],
};

const expressionEmojis = {
  Smiling: "☺",
  Surprised: "✦",
  Frowning: "☁",
  Angry: "⚡",
  Disgusted: "〰",
  Fearful: "☾",
  Neutral: "♫",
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

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isSongsOpen]);

  async function detectFace() {
    if (status === "Starting" || status === "Capturing") return;

    setStatus("Starting");
    setCaptureCountdown(0);

    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );

      const landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        outputFaceBlendshapes: true,
        numFaces: 1,
      });

      if (!mountedRef.current) {
        landmarker.close();
        return;
      }
      landmarkerRef.current = landmarker;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });

      if (!mountedRef.current || !videoRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      if (!mountedRef.current) return;

      setStatus("Capturing");
      setCaptureCountdown(2);
      let secondsLeft = 2;
      countdownIntervalRef.current = window.setInterval(() => {
        secondsLeft -= 1;
        if (mountedRef.current) setCaptureCountdown(Math.max(secondsLeft, 0));
      }, 1000);

      const loop = () => {
        if (!mountedRef.current) return;
        const video = videoRef.current;
        const detector = landmarkerRef.current;

        if (video && detector && video.readyState >= 2 && video.currentTime !== lastVideoTimeRef.current) {
          lastVideoTimeRef.current = video.currentTime;
          const metrics = getExpressionMetrics(
            detector.detectForVideo(video, performance.now())
          );

          if (metrics) {
            expressionRef.current = metrics.expression;
            smileScoreRef.current = metrics.smileScore;
            setSmileScore(metrics.smileScore);
            setExpression(metrics.expression);
          }
        }

        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
      captureTimeoutRef.current = window.setTimeout(() => {
        try {
          const video = videoRef.current;
          const detector = landmarkerRef.current;
          if (!video || !detector || video.readyState < 2) {
            throw new Error("The camera did not provide a frame. Please try again.");
          }

          const metrics = getExpressionMetrics(
            detector.detectForVideo(video, performance.now())
          );
          const capturedExpression = metrics?.expression ?? expressionRef.current;
          const capturedSmileScore = metrics?.smileScore ?? smileScoreRef.current;
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const context = canvas.getContext("2d");
          if (!canvas.width || !canvas.height || !context) {
            throw new Error("Could not capture the camera image. Please try again.");
          }

          context.translate(canvas.width, 0);
          context.scale(-1, 1);
          context.drawImage(video, 0, 0, canvas.width, canvas.height);

          const capturedMoment = {
            image: canvas.toDataURL("image/jpeg", 0.9),
            expression: capturedExpression,
            smileScore: capturedSmileScore,
            time: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          };

          expressionRef.current = capturedExpression;
          smileScoreRef.current = capturedSmileScore;
          setExpression(capturedExpression);
          setSmileScore(capturedSmileScore);
          setMoment(capturedMoment);
          setCaptureCountdown(0);
          stopFaceDetection({
            video: videoRef.current,
            landmarkerRef,
            streamRef,
            rafRef,
            captureTimeoutRef,
            countdownIntervalRef,
          });
          setStatus("Captured");
          setIsSongsOpen(true);
        } catch (err) {
          stopFaceDetection({
            video: videoRef.current,
            landmarkerRef,
            streamRef,
            rafRef,
            captureTimeoutRef,
            countdownIntervalRef,
          });
          setCaptureCountdown(0);
          setStatus(err?.message || "Could not capture your moment");
        }
      }, 2000);
    } catch (err) {
      if (mountedRef.current) {
        stopFaceDetection({
          video: videoRef.current,
          landmarkerRef,
          streamRef,
          rafRef,
          captureTimeoutRef,
          countdownIntervalRef,
        });
        setStatus(err?.message || "Failed to initialize camera/model");
      }
    }
  }

  return (
    <main className="moodify">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Moodify home">
          <span className="brand-mark" aria-hidden="true">m</span>
          <span>moodify<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-actions">
          {moment && (
            <div className="profile-summary">
              <img src={moment.image} alt="Your captured moment" />
              <span>Your moment</span>
            </div>
          )}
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
            <span className="camera-icon" aria-hidden="true">◉</span>
          </div>
          <div className="video-frame">
            <video ref={videoRef} playsInline muted aria-label="Live camera preview" />
            {status !== "Capturing" && (
              <div className="camera-placeholder">
                <span className="placeholder-icon" aria-hidden="true">◉</span>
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
            <span className="mood-emoji" aria-hidden="true">{expressionEmojis[expression] ?? "♫"}</span>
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
            onClick={detectFace}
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
          <p className="privacy-note"><span aria-hidden="true">✦</span> Your camera stays right here on your device.</p>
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
            <h2>{expressionEmojis[moment.expression] ?? "♫"} {moment.expression}</h2>
            <p>
              Smile score: <strong>{Math.round(moment.smileScore * 100)}%</strong>
            </p>
            <button
              className="moment-songs-button"
              type="button"
              onClick={() => setIsSongsOpen(true)}
            >
              Open these songs
            </button>
          </div>
        </section>
      )}
      <footer className="page-footer"><span>MADE FOR THE FEELINGS BETWEEN THE NOTES</span><span>MOODIFY <span className="brand-period">✳</span> 2026</span></footer>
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
                <p className="card-kicker">A SOUNDTRACK FOR YOUR MOMENT</p>
                <h2 id="songs-modal-title">Songs for {moment.expression}</h2>
              </div>
              <button
                className="modal-close-button"
                type="button"
                aria-label="Close song recommendations"
                onClick={() => setIsSongsOpen(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-moment-summary">
              <img src={moment.image} alt="" />
              <span>
                Captured at {moment.time} · {Math.round(moment.smileScore * 100)}% smile
              </span>
            </div>
            <div className="song-list modal-song-list">
              {(songRecommendations[moment.expression] ?? songRecommendations.Neutral).map((song, index) => {
                const searchQuery = encodeURIComponent(`${song.title} ${song.artist}`);

                return (
                  <a
                    key={`${song.title}-${song.artist}`}
                    href={`https://www.youtube.com/results?search_query=${searchQuery}`}
                    target="_blank"
                    rel="noreferrer"
                    className="song-row"
                    aria-label={`Listen to ${song.title} by ${song.artist} on YouTube`}
                  >
                    <span className="song-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="song-info">
                      <strong>{song.title}</strong>
                      <span>{song.artist}</span>
                    </span>
                    <span className="play-button" aria-hidden="true">▶</span>
                  </a>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}