# 🎬 HLS Streaming com Firebase Storage (Guia Completo)

## 🚀 Visão Geral

Este projeto implementa um sistema de streaming de vídeo utilizando:

* Firebase Storage (armazenamento)
* Firestore (metadados)
* React + HLS.js (player)

O ponto principal é permitir upload via frontend e reprodução de vídeos HLS (.m3u8 + .ts) sem backend.

---

## ❌ Problema Inicial

Arquivos `.m3u8` normalmente usam caminhos relativos:

```m3u8
segment_000.ts
segment_001.ts
```

Isso NÃO funciona no Firebase Storage porque:

* Os arquivos `.ts` exigem URLs com token
* O Storage não resolve caminhos relativos

---

## ✅ Solução Implementada

Reescrever o arquivo `.m3u8` automaticamente após o upload.

---

## 🔥 Fluxo Completo

1. Upload dos arquivos via frontend
2. Upload dos segmentos `.ts`
3. Obter URL de cada segmento (`getDownloadURL`)
4. Ler conteúdo do `.m3u8`
5. Substituir nomes dos segmentos pelas URLs completas
6. Fazer upload do `.m3u8` atualizado
7. Salvar URL final no Firestore
8. Player consome o `.m3u8`

---

## 🧠 Regra de Ouro

> HLS precisa de caminhos acessíveis publicamente

✔ Use URLs completas
❌ Nunca use caminhos relativos com Firebase Storage

---

## 🛠️ Implementação

### 1. Upload dos arquivos

* Separar `.m3u8` dos `.ts`
* Fazer upload apenas dos `.ts` inicialmente

---

### 2. Obter URLs dos segmentos

```ts
const url = await getDownloadURL(storageRef);
```

---

### 3. Ler o `.m3u8`

```ts
const content = await file.text();
```

---

### 4. Reescrever o `.m3u8`

```ts
let updated = content;

Object.keys(segmentUrls).forEach((fileName) => {
  updated = updated.replaceAll(fileName, segmentUrls[fileName]);
});
```

---

### 5. Upload do `.m3u8` corrigido

```ts
await uploadBytesResumable(ref, new Blob([updated]));
```

---

### 6. Salvar no Firestore

```ts
await addDoc(collection(db, "videos"), {
  title,
  description,
  url: finalUrl,
  createdAt: new Date(),
});
```

---

## 🎬 Player (HLS.js)

```ts
const hls = new Hls();
hls.loadSource(src);
hls.attachMedia(video);
```

---

## ⚠️ Tratamento de Erros (Importante)

```ts
hls.on(Hls.Events.ERROR, (event, data) => {
  if (data.fatal) {
    switch (data.type) {
      case Hls.ErrorTypes.NETWORK_ERROR:
        hls.startLoad();
        break;
      case Hls.ErrorTypes.MEDIA_ERROR:
        hls.recoverMediaError();
        break;
      default:
        hls.destroy();
        break;
    }
  }
});
```

---

## 📦 Estrutura dos Arquivos

```
videos/
  filme1/
    index.m3u8
    segment_000.ts
    segment_001.ts
```

---

## ✅ Resultado Final

✔ Upload via frontend
✔ Streaming funcionando
✔ Sem backend
✔ Sem Firebase Hosting
✔ Totalmente automático

---

## 🚀 Possíveis Evoluções

* Streaming adaptativo (multi-bitrate)
* Autenticação de vídeos
* UI estilo Netflix
* Processamento automático com FFmpeg

---

## 🏁 Conclusão

A chave para fazer HLS funcionar no Firebase Storage é:

> Reescrever o `.m3u8` com URLs completas dos segmentos

Sem isso, o streaming não funciona.

---

## 👨‍💻 Autor

Implementação guiada passo a passo com foco em solução prática e produção-ready.
