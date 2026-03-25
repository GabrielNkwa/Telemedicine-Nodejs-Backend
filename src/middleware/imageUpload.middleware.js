// middleware/imageUpload.middleware.js
import fs from "fs";
import path from "path";
import { pipeline } from "stream/promises";

export default async function parseImageUpload(request) {
  console.log("🔹 Starting multipart parsing...");

  const parts = request.parts();
  const body = {};
  let fileInfo;

  for await (const part of parts) {
    if (part.type === "file") {
      // consume the file stream immediately
      const uploadDir = "nodejs-image-uploads";
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir);
        console.log("📁 Upload directory created:", uploadDir);
      }

      const filename = `${part.fieldname}-${Date.now()}${path.extname(part.filename)}`;
      const filepath = path.join(uploadDir, filename);

      console.log("📂 File part received:", {
        fieldname: part.fieldname,
        filename: part.filename,
        mimetype: part.mimetype,
        savePath: filepath
      });

      // validate mimetype or extension
      const allowedExts = [".jpg", ".jpeg", ".png", ".gif", ".webp"];
      const ext = path.extname(part.filename).toLowerCase();
      const allowedMimetypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];

      if (!allowedMimetypes.includes(part.mimetype) || !allowedExts.includes(ext)) {
        throw new Error("File is not an image, please upload an image file.");
      }


      // validate size (Fastify sets truncated if over limit)
      if (part.file.truncated) {
        throw new Error("File too large. Max size is 5MB.");
      }

      // write file to disk
      await pipeline(part.file, fs.createWriteStream(filepath));
      console.log("✅ File successfully written:", filepath);

      fileInfo = {
        fieldname: part.fieldname,
        filename: part.filename,
        mimetype: part.mimetype,
        path: filepath
      };
    } else {
      console.log("📝 Field part received:", {
        fieldname: part.fieldname,
        value: part.value
      });
      body[part.fieldname] = part.value;
    }

    console.log("✅ Finished processing part:", part.fieldname);
  }

  console.log("🔹 All parts parsed.");
  request.body = body;
  request.file = fileInfo;

  console.log("📦 Request body constructed:", request.body);
  console.log("📦 Request.file attached:", request.file);

  console.log("🔹 parseImageUpload finished successfully.");
  return request;
}
