import { useState } from "react";
import { storage, db } from "../firebase";
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from "firebase/storage";
import { collection, addDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

type FileProgress = {
  name: string;
  progress: number;
};

export default function UploadVideo() {
  const [files, setFiles] = useState<FileList | null>(null);
  const [progressList, setProgressList] = useState<FileProgress[]>([]);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const navigate = useNavigate();

  const handleUpload = async () => {
    if (!files) return;

    setUploading(true);
    setStatus("🚀 Iniciando upload...");

    const folderName = "filme1";

    let m3u8Content = "";
    let m3u8FileName = "";

    const segmentUrls: Record<string, string> = {};
    const uploads: Promise<void>[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const storageRef = ref(storage, `videos/${folderName}/${file.name}`);

      // 🔥 se for m3u8, só lê (NÃO faz upload ainda)
      if (file.name.endsWith(".m3u8")) {
        m3u8Content = await file.text();
        m3u8FileName = file.name;
        continue;
      }

      const uploadTask = uploadBytesResumable(storageRef, file);

      setProgressList((prev) => [
        ...prev,
        { name: file.name, progress: 0 },
      ]);

      const promise = new Promise<void>((resolve, reject) => {
        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;

            setProgressList((prev) =>
              prev.map((item) =>
                item.name === file.name
                  ? { ...item, progress }
                  : item
              )
            );
          },
          (error) => {
            console.error(error);
            setStatus("❌ Erro no upload");
            reject(error);
          },
          async () => {
            const url = await getDownloadURL(storageRef);

            // 🔥 salva URL do segmento
            segmentUrls[file.name] = url;

            resolve();
          }
        );
      });

      uploads.push(promise);
    }

    try {
      await Promise.all(uploads);

      if (!m3u8Content) {
        setStatus("❌ Arquivo .m3u8 não encontrado");
        return;
      }

      setStatus("⚙️ Processando M3U8...");

      // 🔥 substitui nomes pelos URLs reais
      let updatedM3u8 = m3u8Content;

      Object.keys(segmentUrls).forEach((fileName) => {
        updatedM3u8 = updatedM3u8.replaceAll(
          fileName,
          segmentUrls[fileName]
        );
      });

      // 🔥 sobe o M3U8 já corrigido
      const finalRef = ref(storage, `videos/${folderName}/index.m3u8`);

      await uploadBytesResumable(
        finalRef,
        new Blob([updatedM3u8], {
          type: "application/vnd.apple.mpegurl",
        })
      );

      const finalUrl = await getDownloadURL(finalRef);

      setStatus("💾 Salvando no Firestore...");

      await addDoc(collection(db, "videos"), {
        title,
        description,
        url: finalUrl,
        createdAt: new Date(),
      });

      setStatus("✅ Vídeo pronto e funcionando!");
    } catch (err) {
      console.error(err);
      setStatus("❌ Erro geral");
    }

    setUploading(false);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Upload de Vídeo 🎬</h2>

      <input
        type="text"
        placeholder="Título"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <br /><br />

      <textarea
        placeholder="Descrição"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <br /><br />

      <input
        type="file"
        multiple
        onChange={(e) => setFiles(e.target.files)}
      />

      <br /><br />

      <button onClick={handleUpload} disabled={uploading}>
        {uploading ? "Enviando..." : "Enviar"}
      </button>

      <br /><br />

      <button onClick={() => navigate("/player")}>
        🎬 Ir para Player
      </button>

      <p>{status}</p>

      <div style={{ marginTop: 20 }}>
        {progressList.map((file) => (
          <div key={file.name}>
            <p>{file.name}</p>

            <div style={{ width: 300, height: 10, background: "#ccc" }}>
              <div
                style={{
                  width: `${file.progress}%`,
                  height: "100%",
                  background: "green",
                }}
              />
            </div>

            <small>{file.progress.toFixed(0)}%</small>
          </div>
        ))}
      </div>
    </div>
  );
}