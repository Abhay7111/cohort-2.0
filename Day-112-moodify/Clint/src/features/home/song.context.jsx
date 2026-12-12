import { useState } from "react";
import { SongContext } from "./song-context";

export const SongContextProvider = ({ children }) => {
  const [song, setSong] = useState(null);
  const [songs, setSongs] = useState([]);

  const [loading, setLoading] = useState(false)
  const [playRequest, setPlayRequest] = useState(0)

  return(
    <SongContext.Provider value={{song, setSong, songs, setSongs, loading, setLoading, playRequest, setPlayRequest}}>
        {children}
    </SongContext.Provider>
  )
};
