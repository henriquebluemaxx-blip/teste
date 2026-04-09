import { useEffect, useRef } from "react";
import Hls from "hls.js";

type Props = {
  src: string;
};

export default function VideoPlayer({ src }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !src) return;

    console.log("🎬 URL recebida:", src);

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
    } else if (Hls.isSupported()) {
      const hls = new Hls();

      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log("✅ Manifest carregado");
        video.play().catch(() => {});
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
  console.error("❌ Erro HLS:", data);

  if (data.fatal) {
    switch (data.type) {
      case Hls.ErrorTypes.NETWORK_ERROR:
        console.log("🔄 Tentando recuperar rede...");
        hls.startLoad();
        break;

      case Hls.ErrorTypes.MEDIA_ERROR:
        console.log("🔄 Tentando recuperar mídia...");
        hls.recoverMediaError();
        break;

      default:
        hls.destroy();
        break;
    }
  }
});

      hls.on(Hls.Events.FRAG_LOADED, () => {
        console.log("📦 Segmento carregado (.ts)");
      });

      return () => {
        hls.destroy();
      };
    } else {
      console.error("❌ HLS não suportado");
    }
  }, [src]);

  return (
    <video
      ref={videoRef}
      controls
      style={{ width: "100%", maxWidth: 900, background: "#000" }}
    />
  );
}