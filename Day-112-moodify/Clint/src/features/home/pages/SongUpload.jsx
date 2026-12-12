import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  RiAddLine,
  RiArrowLeftLine,
  RiArrowRightLine,
  RiImageLine,
  RiMusic2Line,
  RiSparkling2Line,
} from "@remixicon/react";
import { uploadSong } from "../services/song.api";
import { useSong } from "../hooks/useSong";
import UserMenu from "../../Auth/components/UserMenu";
import "./song-upload.css";

async function readAudioTags(file) {
  const { default: jsmediatags } = await import("jsmediatags/dist/jsmediatags.min.js");
  return new Promise((resolve, reject) => {
    jsmediatags.read(file, {
      onSuccess: ({ tags }) => resolve(tags),
      onError: reject,
    });
  });
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

function pictureToDataUrl(picture) {
  const image = new Blob([new Uint8Array(picture.data)], { type: picture.format || "image/jpeg" });
  return readAsDataUrl(image);
}

function SongUpload() {
  const navigate = useNavigate();
  const { selectSong } = useSong();
  const metadataReadId = useRef(0);
  const posterReadId = useRef(0);
  const [songFile, setSongFile] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [posterPreview, setPosterPreview] = useState("");
  const [embeddedPosterPreview, setEmbeddedPosterPreview] = useState("");
  const [metadataMessage, setMetadataMessage] = useState("");
  const [isReadingTags, setIsReadingTags] = useState(false);
  const [mood, setMood] = useState("neutral");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSongFileChange(event) {
    const file = event.target.files?.[0] ?? null;
    const requestId = ++metadataReadId.current;
    posterReadId.current += 1;
    setSongFile(file);
    setPosterFile(null);
    setPosterPreview("");
    setEmbeddedPosterPreview("");
    setTitle("");
    setArtist("");
    setMetadataMessage("");
    setError("");

    if (!file) {
      setIsReadingTags(false);
      return;
    }

    setIsReadingTags(true);
    const activePosterRequest = posterReadId.current;
    try {
      const tags = await readAudioTags(file);
      if (requestId !== metadataReadId.current) return;

      const extractedTitle = typeof tags.title === "string" ? tags.title.trim() : "";
      const extractedArtist = typeof tags.artist === "string" ? tags.artist.trim() : "";
      setTitle(extractedTitle);
      setArtist(extractedArtist);

      if (tags.picture?.data?.length) {
        const extractedPoster = await pictureToDataUrl(tags.picture);
        if (requestId !== metadataReadId.current) return;
        setEmbeddedPosterPreview(extractedPoster);
        if (activePosterRequest === posterReadId.current) setPosterPreview(extractedPoster);
      }

      const missingDetails = [];
      if (!extractedTitle) missingDetails.push("title");
      if (!extractedArtist) missingDetails.push("artist");
      if (!tags.picture?.data?.length) missingDetails.push("cover art");

      setMetadataMessage(
        missingDetails.length
          ? `No embedded ${missingDetails.join(", ")} found. Add the missing details below.`
          : "Title, artist, and cover art extracted from the audio.",
      );
    } catch {
      if (requestId === metadataReadId.current) {
        setMetadataMessage("Audio tags couldn't be read. Add the title, artist, and cover art below.");
      }
    } finally {
      if (requestId === metadataReadId.current) setIsReadingTags(false);
    }
  }

  async function handlePosterChange(event) {
    const file = event.target.files?.[0] ?? null;
    const requestId = ++posterReadId.current;
    setPosterFile(file);
    if (!file) {
      setPosterPreview(embeddedPosterPreview);
      return;
    }

    try {
      const preview = await readAsDataUrl(file);
      if (requestId === posterReadId.current) setPosterPreview(preview);
    } catch (previewError) {
      setError(previewError.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("song", songFile);
    if (posterFile) formData.append("poster", posterFile);
    formData.append("title", title);
    formData.append("artist", artist);
    formData.append("mood", mood);

    try {
      const { song } = await uploadSong(formData);
      selectSong(song);
      navigate("/");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Song upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="song-upload-page">
      <header className="song-upload-header">
        <Link className="upload-brand" to="/">
          <span className="upload-brand-mark" aria-hidden="true">m</span>
          <span>moodify<span className="upload-brand-period">.</span></span>
        </Link>
        <Link className="upload-back-link" to="/">
          <RiArrowLeftLine aria-hidden="true" /> Back to player
        </Link>
        <UserMenu />
      </header>

      <div className="song-upload-layout">
        <section className="song-upload-story">
          <p className="song-upload-eyebrow"><span /> YOUR PERSONAL MUSIC LIBRARY</p>
          <h1>Add a little more <em>feeling.</em></h1>
          <p className="song-upload-intro">
            Bring in a song and let Moodify find it when its mood matches yours.
            We’ll read audio tags automatically and let you fill in anything that’s missing.
          </p>

          <div className="song-upload-benefits">
            <div className="song-upload-benefit">
              <span className="benefit-number">01</span>
              <div><strong>Choose your track</strong><span>Audio files up to 8 MB</span></div>
            </div>
            <div className="song-upload-benefit">
              <span className="benefit-number">02</span>
              <div><strong>Add the missing details</strong><span>Title, artist, and artwork are optional when embedded</span></div>
            </div>
            <div className="song-upload-benefit">
              <span className="benefit-number">03</span>
              <div><strong>Give it a mood</strong><span>Your track joins the right mood mix</span></div>
            </div>
          </div>

          <div className="upload-art-card" aria-hidden="true">
            <div className="upload-art-orbit upload-art-orbit-one" />
            <div className="upload-art-orbit upload-art-orbit-two" />
            <span className="upload-art-note"><RiMusic2Line /></span>
            <div className="upload-art-caption">
              <span>THE MOODIFY LIBRARY</span>
              <strong>Soundtrack your moment.</strong>
            </div>
            <div className="upload-waveform"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
          </div>
        </section>

        <section className="song-upload-card" aria-labelledby="song-upload-title">
          <div className="song-upload-card-heading">
            <div>
              <p className="card-kicker">NEW LIBRARY ADDITION</p>
              <h2 id="song-upload-title">Song details</h2>
            </div>
            <span className="upload-card-icon"><RiAddLine aria-hidden="true" /></span>
          </div>
          <p className="song-upload-form-intro">Fields marked <span>*</span> are required.</p>

          <form className="song-upload-form" onSubmit={handleSubmit}>
            <label className="upload-field">
              <span className="upload-field-title">Audio file <span>*</span></span>
              <span className="upload-file-control">
                <span className="upload-file-icon"><RiMusic2Line aria-hidden="true" /></span>
                <span className="upload-file-copy">
                  <strong>{songFile?.name || "Choose an audio file"}</strong>
                  <small>MP3 or other audio · up to 8 MB</small>
                </span>
                <span className="upload-browse">Browse</span>
                <input
                  type="file"
                  accept=".mp3,audio/mpeg"
                  required
                  onChange={handleSongFileChange}
                />
              </span>
            </label>
            {isReadingTags && <p className="metadata-message" role="status">Reading audio details…</p>}
            {!isReadingTags && metadataMessage && <p className="metadata-message" role="status">{metadataMessage}</p>}

            <div className="song-upload-fields">
              <label className="upload-field">
                <span className="upload-field-title">Song title <span className="optional-label">Optional</span></span>
                <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Fill if not in audio tags" />
              </label>
              <label className="upload-field">
                <span className="upload-field-title">Artist / singer <span className="optional-label">Optional</span></span>
                <input value={artist} onChange={(event) => setArtist(event.target.value)} placeholder="Fill if not in audio tags" />
              </label>
            </div>

            <label className="upload-field">
              <span className="upload-field-title">Cover artwork <span className="optional-label">Optional if embedded</span></span>
              <span className="upload-file-control upload-poster-control">
                <span className="upload-file-icon"><RiImageLine aria-hidden="true" /></span>
                <span className="upload-file-copy">
                  <strong>{posterFile?.name || "Add cover artwork"}</strong>
                  <small>Choose an image if your audio has no cover</small>
                </span>
                <span className="upload-browse">Browse</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePosterChange}
                />
              </span>
            </label>
            {posterPreview && (
              <div className="poster-preview">
                <img src={posterPreview} alt="Selected cover artwork preview" />
                <span>{posterFile ? "Selected cover artwork" : "Artwork extracted from audio"}</span>
              </div>
            )}

            <label className="upload-field">
              <span className="upload-field-title">Mood</span>
              <select value={mood} onChange={(event) => setMood(event.target.value)}>
                <option value="neutral">Neutral</option>
                <option value="happy">Happy</option>
                <option value="sad">Sad</option>
                <option value="surprised">Surprised</option>
              </select>
            </label>

            {error && <p className="song-upload-error" role="alert">{error}</p>}
            <button type="submit" disabled={loading || isReadingTags || !songFile}>
              {loading || isReadingTags ? (
                <><span className="upload-spinner" />{isReadingTags ? "Reading song details…" : "Adding your song…"}</>
              ) : (
                <>Add song to library <RiArrowRightLine aria-hidden="true" /></>
              )}
            </button>
            <p className="upload-form-footnote"><RiSparkling2Line aria-hidden="true" /> Your music will be matched to this mood.</p>
          </form>
        </section>
      </div>
    </main>
  );
}

export default SongUpload;
