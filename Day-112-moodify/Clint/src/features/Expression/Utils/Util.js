import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

export async function detectFace({status, setStatus, setCaptureCountdown, mountedRef, landmarkerRef, videoRef, streamRef, countdownIntervalRef, lastVideoTimeRef, getExpressionMetrics, expressionRef, smileScoreRef, setSmileScore, setExpression, rafRef, captureTimeoutRef, setMoment, stopFaceDetection, setIsSongsOpen}) {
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
          return capturedExpression;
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

export const songRecommendations = {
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