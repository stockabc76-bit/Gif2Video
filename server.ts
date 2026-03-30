import express from "express";
import path from "path";
import multer from "multer";
import ffmpeg from "fluent-ffmpeg";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
const upload = multer({ dest: uploadDir });

async function startServer() {
  const app = express();
  const PORT = 3000;

  // FFmpeg.wasm을 위한 보안 헤더 설정 (모든 응답에 강제 적용)
  app.use((req, res, next) => {
    res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  });

  // 서버 사이드 변환 API (브라우저 로딩 문제 해결)
  app.post('/api/convert', upload.single('gif'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: '파일이 없습니다.' });
    }

    const inputPath = req.file.path;
    const outputPath = `${inputPath}.mp4`;

    ffmpeg(inputPath)
      .videoCodec('libx264')
      .outputOptions([
        '-movflags +faststart',
        '-pix_fmt yuv420p',
        '-vf scale=trunc(iw/2)*2:trunc(ih/2)*2',
        '-crf 23',
        '-preset medium',
        '-profile:v baseline',
        '-level 3.0'
      ])
      .toFormat('mp4')
      .on('end', () => {
        if (fs.existsSync(outputPath)) {
          res.download(outputPath, 'converted.mp4', (err) => {
            // 파일 삭제 (청소)
            try {
              if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
              if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
            } catch (cleanupErr) {
              console.error('Cleanup error:', cleanupErr);
            }
          });
        } else {
          console.error('Output file not found after conversion');
          res.status(500).json({ error: '변환된 파일을 찾을 수 없습니다.' });
          if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath);
        }
      })
      .on('error', (err) => {
        console.error('FFmpeg error:', err);
        res.status(500).json({ error: '변환 실패' });
        fs.unlinkSync(inputPath);
      })
      .save(outputPath);
  });

  // FFmpeg 엔진 파일을 우리 서버에서 직접 서빙 (CORS 문제 해결)
  const ffmpegCorePath = path.join(process.cwd(), 'node_modules', '@ffmpeg', 'core', 'dist', 'esm');
  app.use('/ffmpeg-core', express.static(ffmpegCorePath, {
    setHeaders: (res) => {
      res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1년 동안 캐시 (재접속 시 즉시 로딩)
    }
  }));

  // 개발 환경에서는 Vite 미들웨어 사용
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // 프로덕션 환경에서는 빌드된 정적 파일 서빙
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
