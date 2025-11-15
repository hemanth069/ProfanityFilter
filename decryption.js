const fs = require("fs");
const crypto = require("crypto");

const password = "misr wcgu atet cqyk";
const encryptedFilePath = "./obscene_word_logs_encrypted.json";

function decryptLogs(encryptedData, password) {
  const salt = Buffer.from(encryptedData.salt);
  const iv = Buffer.from(encryptedData.iv);
  const encryptedBytes = Buffer.from(encryptedData.encrypted);

  const key = crypto.pbkdf2Sync(password, salt, 100000, 32, "sha256");

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(encryptedBytes.slice(-16));

  const encryptedText = encryptedBytes.slice(0, -16);

  const decrypted = Buffer.concat([
    decipher.update(encryptedText),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

function run() {
  const fileContent = fs.readFileSync(encryptedFilePath, "utf8");
  const encryptedData = JSON.parse(fileContent);

  encryptedData.iv = Uint8Array.from(encryptedData.iv);
  encryptedData.salt = Uint8Array.from(encryptedData.salt);
  encryptedData.encrypted = Uint8Array.from(encryptedData.encrypted);

  try {
    const decryptedText = decryptLogs(encryptedData, password);
    const parsed = JSON.parse(decryptedText);

    fs.writeFileSync("decrypted_logs.json", decryptedText, "utf8");
    console.log("✅ Decrypted logs saved to decrypted_logs.json");
  } catch (err) {
    console.error("❌ Decryption failed:", err.message);
  }
}


run();
