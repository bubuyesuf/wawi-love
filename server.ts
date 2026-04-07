import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { CloudBuildClient } from "@google-cloud/cloudbuild";
import { Storage } from "@google-cloud/storage";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cloudBuildClient = new CloudBuildClient();
const storage = new Storage();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for JSON parsing
  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Build endpoint to trigger Google Cloud Build
  app.post("/api/build", async (req, res) => {
    const { appId, platform, name, url } = req.body;
    const projectId = process.env.GOOGLE_CLOUD_PROJECT;
    const bucketName = process.env.BUILD_BUCKET_NAME;

    if (!projectId || !bucketName) {
      console.error("Missing Google Cloud configuration");
      return res.status(500).json({ error: "Build server not configured" });
    }

    console.log(`Triggering Cloud Build for app ${appId} (${name}) on platform ${platform}`);

    try {
      const [operation] = await cloudBuildClient.createBuild({
        projectId,
        build: {
          substitutions: {
            '_APP_NAME': name,
            '_TARGET_URL': url,
            '_BUCKET_NAME': bucketName,
            '_APP_ID': appId
          },
          // Reference the cloudbuild.yaml in the repo
          // In a real setup, this would be triggered via a GitHub connection or by uploading source
          // For this example, we'll assume the trigger is already configured in GCP
          // and we are manually triggering a build from the source in the bucket or repo
          source: {
            repoSource: {
              projectId,
              repoName: process.env.REPO_NAME || 'web2apk-android-template',
              branchName: 'main'
            }
          }
        }
      });

      console.log(`Cloud Build operation started: ${operation.name}`);
      res.json({ 
        message: "Build triggered successfully", 
        jobId: operation.name,
        status: 'queued'
      });
    } catch (error) {
      console.error("Cloud Build Error:", error);
      res.status(500).json({ error: "Failed to trigger build" });
    }
  });

  // Polling endpoint to check if the APK is ready in GCS
  app.get("/api/build-status/:appId", async (req, res) => {
    const { appId } = req.params;
    const bucketName = process.env.BUILD_BUCKET_NAME;

    if (!bucketName) {
      return res.status(500).json({ error: "Storage bucket not configured" });
    }

    try {
      const bucket = storage.bucket(bucketName);
      // Look for any .apk file in the app's output directory
      const [files] = await bucket.getFiles({
        prefix: `outputs/${appId}/`,
      });

      const apkFile = files.find(f => f.name.endsWith('.apk'));

      if (apkFile) {
        // Generate a signed URL for the user to download the file (valid for 1 hour)
        const [url] = await apkFile.getSignedUrl({
          version: 'v4',
          action: 'read',
          expires: Date.now() + 60 * 60 * 1000, // 1 hour
        });

        return res.json({ 
          status: 'completed', 
          downloadUrl: url,
          fileName: path.basename(apkFile.name)
        });
      }

      res.json({ status: 'processing' });
    } catch (error) {
      console.error("GCS Polling Error:", error);
      res.status(500).json({ error: "Failed to check build status" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
