import { useCallback, useContext, useState } from "react";
import { SongContext } from "../song-context";
import { getSong } from "../services/song.api";

export const useSong = () => {
    const context = useContext(SongContext);
    if (!context) {
        throw new Error("useSong must be used within a SongContextProvider");
    }

    const {song, setSong, songs, setSongs, loading, setLoading, playRequest, setPlayRequest} = context;
    const [error, setError] = useState("");

    const handelGetsong = useCallback(async ({mood}) => {
        setLoading(true);
        setError("");
        try {
            const data = await getSong({mood});
            const matchingSongs = data.songs ?? (data.song ? [data.song] : []);
            setSongs(matchingSongs);
            if (!matchingSongs.length) setError("No songs found for this mood.");
            return matchingSongs;
        } catch (requestError) {
            setSongs([]);
            setError(requestError.response?.data?.message || "Could not load a song for this mood.");
            return [];
        } finally {
            setLoading(false);
        }
    }, [setLoading, setSongs]);

    const selectSong = useCallback((selectedSong) => {
        if (!selectedSong) return;
        setSong(selectedSong);
    }, [setSong]);

    const playSong = useCallback((selectedSong = song) => {
        if (!selectedSong) return;
        selectSong(selectedSong);
        setPlayRequest((request) => request + 1);
    }, [selectSong, setPlayRequest, song]);

    return {loading, song, songs, error, playRequest, handelGetsong, playSong, selectSong};
};