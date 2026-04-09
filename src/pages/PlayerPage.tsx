import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit,
} from "firebase/firestore";
import { db } from "../firebase";
import VideoPlayer from "../components/VideoPlayer";
import { useNavigate } from "react-router-dom";

type VideoType = {
  title: string;
  description: string;
  url: string;
};

export default function PlayerPage() {
  const [video, setVideo] = useState<VideoType | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchVideo = async () => {
      try {
        const q = query(
          collection(db, "videos"),
          orderBy("createdAt", "desc"),
          limit(1)
        );

        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
          const data = snapshot.docs[0].data() as VideoType;

          console.log("📀 Dados completos:", data);

          setVideo(data);
        } else {
          console.log("⚠️ Nenhum vídeo encontrado");
        }
      } catch (err) {
        console.error("❌ Erro ao buscar vídeo:", err);
      }
    };

    fetchVideo();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>Player 🎬</h1>

      <button onClick={() => navigate("/")}>
        ⬅ Voltar
      </button>

      <br /><br />

      {video ? (
        <>
          <h2>{video.title}</h2>
          <p>{video.description}</p>

          <VideoPlayer src={video.url} />
        </>
      ) : (
        <p>Carregando vídeo...</p>
      )}
    </div>
  );
}