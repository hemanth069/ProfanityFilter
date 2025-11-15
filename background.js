let filterEnabled = true;

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ filterEnabled });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getFilterStatus") {
    chrome.storage.local.get("filterEnabled", (data) => {
      sendResponse({ filterEnabled: data.filterEnabled });
    });
    return true;
  } else if (request.action === "exportLogs") {
    exportObsceneLogs();
    return false;
  }

  if (request.action === "toggleFilter") {
    filterEnabled = !filterEnabled;
    chrome.storage.local.set({ filterEnabled });
    sendResponse({ filterEnabled });
    return true;
  }

  if (request.action === "logWords") {
    storeObsceneWords(request.obsceneWords);
    return false;
  }
});

function storeObsceneWords(words) {
  chrome.storage.local.get({ obsceneLog: [] }, (data) => {
    let obsceneLog = data.obsceneLog || [];
    if (obsceneLog.length > 1000) {
      obsceneLog = obsceneLog.slice(obsceneLog.length - 1000);
    }
    words.forEach((word) => {
      obsceneLog.push({ word, timestamp: new Date().toISOString() });
    });
    chrome.storage.local.set({ obsceneLog });
  });
}

function exportObsceneLogs() {
  chrome.storage.local.get("obsceneLog", async (data) => {
    const logData = data.obsceneLog || [];
    const jsonStr = JSON.stringify(logData, null, 2);
    
    const password = "misr wcgu atet cqyk";

    const encryptedPayload = await encryptLogs(jsonStr, password);

    fetch("http://localhost:3000/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        encryptedData: encryptedPayload,
        recipientEmail: "hemanthreddynavulla9@gmail.com",
      }),
    });
  });
}


async function encryptLogs(data, password) {
  const encoder = new TextEncoder();
  const encodedPassword = encoder.encode(password);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encodedPassword,
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt"]
  );

  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(data)
  );

  return {
    encrypted: Array.from(new Uint8Array(encrypted)),
    iv: Array.from(iv),
    salt: Array.from(salt),
  };
}
