if (chrome.sidePanel) {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(function(error) {
    reportError("sidePanel.setPanelBehavior", error);
  });
}

chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request && request.action === "getChromeAccessToken") {
    getChromeAccessToken(sendResponse);
    return true;
  }
  if (request && request.action === "testGoogleSheet") {
    testGoogleSheet(request.input, sendResponse);
    return true;
  }
  if (request && request.action === "readGoogleSheet") {
    readGoogleSheetValues(request.input).then(function(values) {
      sendResponse({ ok: true, values: values });
    }).catch(function(error) {
      reportError("background.readGoogleSheet", error);
      sendResponse({ ok: false, error: error.message });
    });
    return true;
  }
  if (request && request.action === "extensionFetch") {
    extensionFetch(request.input, sendResponse);
    return true;
  }

  handleCommand(request, sendResponse);
  return true;
});

function reportError(step, error) {
  var message = error?.stack || error?.message || String(error || "");
  console.error(step, error);
  chrome.storage.local.get("errorLogs", function(result) {
    var logs = result.errorLogs || [];
    logs.push({ at: new Date().toISOString(), step: step, message: message });
    chrome.storage.local.set({ errorLogs: logs.slice(-50) });
  });
}

async function handleCommand(request, sendResponse) {
  try {
    var tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    var tab = tabs[0];
    if (!tab || !tab.id || !tab.url || !tab.url.startsWith("https://studio.youtube.com/")) {
      var tabError = "Hãy mở tab YouTube Studio trước khi chạy extension.";
      reportError("background.activeTab", tabError);
      sendResponse({ ok: false, error: tabError });
      return;
    }

    var result = await sendSubtitleCommand(tab.id, request);
    if (result && !result.ok) {
      reportError(result.step || "content.run", result.error);
    }
    sendResponse(result || { ok: true });
  } catch (error) {
    reportError("background.sendMessage", error);
    sendResponse({
      ok: false,
      error: error.message + ". Hãy reload tab YouTube Studio rồi thử lại."
    });
  }
}

async function sendSubtitleCommand(tabId, request) {
  var message = {
    ...request,
    __subtitleYoutubeCommand: true
  };
  try {
    return await chrome.tabs.sendMessage(tabId, message);
  } catch (error) {
    if (!isMissingReceiver(error)) {
      throw error;
    }
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      files: ["injectScript.js", "content_script.js"]
    });
    await delay(100);
    return chrome.tabs.sendMessage(tabId, message);
  }
}

function isMissingReceiver(error) {
  return String(error?.message || error).includes("Receiving end does not exist");
}

function delay(ms) {
  return new Promise(function(resolve) {
    setTimeout(resolve, ms);
  });
}

function getChromeAccessToken(sendResponse) {
  chrome.identity.getAuthToken({ interactive: true }, function(accessToken) {
    if (chrome.runtime.lastError || !accessToken) {
      sendResponse({
        ok: false,
        error: chrome.runtime.lastError?.message || "Không lấy được token từ Chrome profile."
      });
      return;
    }
    sendResponse({ ok: true, accessToken: accessToken });
  });
}

async function testGoogleSheet(input, sendResponse) {
  try {
    var tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    var tab = tabs[0];
    if (!tab || !tab.id || !tab.url || !tab.url.startsWith("https://docs.google.com/spreadsheets/")) {
      sendResponse({ ok: false, error: "Hãy mở tab Google Sheet cần test trước." });
      return;
    }
    var sheetInput = { ...input, linkGGSheet: tab.url };
    var data = await readGoogleSheetValues({ ...sheetInput, forceRefresh: true });
    sendResponse({ ok: true, rowCount: data.length, sheetUrl: tab.url });
  } catch (error) {
    reportError("background.testGoogleSheet", error);
    sendResponse({ ok: false, error: error.message });
  }
}

async function readGoogleSheetValues(inputDetail) {
  try {
    var sheet = parseGoogleSheetLink(inputDetail.linkGGSheet);
    var sheetName = normalizeSheetName(inputDetail.sheetName);
    var cachedValues = await getCachedSheetValues(sheet, sheetName, inputDetail.forceRefresh);
    if (cachedValues) {
      reportError("sheet.cache", "hit " + buildSheetCacheKey(sheet, sheetName));
      return cachedValues;
    }

    var values;
    var privateError = null;
    try {
      var accessToken = await getAccessTokenForPrivateSheet();
      if (accessToken) {
        values = await getPrivateSheetValues(sheet, sheetName, accessToken);
      } else {
        privateError = new Error("Không lấy được access token Google Sheet từ Chrome profile/OAuth.");
      }
    } catch (error) {
      privateError = error;
      reportError("sheet.private", error);
    }
    if (!values) {
      try {
        values = await getPublicSheetValues(sheet, sheetName);
      } catch (publicError) {
        if (privateError) {
          throw privateError;
        }
        throw publicError;
      }
    }
    await saveCachedSheetValues(sheet, sheetName, values);
    return values;
  } catch (error) {
    reportError("sheet.read", error);
    throw new Error("Lấy dữ liệu trên google sheet không thành công: " + error.message);
  }
}

function parseGoogleSheetLink(link) {
  var match = String(link || '').match(/\/spreadsheets\/d\/([^/]+)/);
  if (!match) {
    throw new Error("Link Google Sheet không đúng định dạng.");
  }
  var gidMatch = String(link).match(/[?#&]gid=(\d+)/);
  return {
    spreadsheetId: match[1],
    gid: gidMatch ? gidMatch[1] : ''
  };
}

function normalizeSheetName(sheetName) {
  return String(sheetName || "").trim();
}

function buildSheetCacheKey(sheet, sheetName) {
  return sheet.spreadsheetId + "|" + (sheetName || sheet.gid || "");
}

function getCachedSheetValues(sheet, sheetName, forceRefresh) {
  return new Promise(function(resolve) {
    if (forceRefresh) {
      resolve(null);
      return;
    }
    chrome.storage.local.get("cachedSheetValues", function(result) {
      var cache = result.cachedSheetValues;
      if (!cache || cache.key !== buildSheetCacheKey(sheet, sheetName) || !Array.isArray(cache.values)) {
        resolve(null);
        return;
      }
      resolve(cache.values);
    });
  });
}

function saveCachedSheetValues(sheet, sheetName, values) {
  return new Promise(function(resolve) {
    chrome.storage.local.set({
      cachedSheetValues: {
        key: buildSheetCacheKey(sheet, sheetName),
        savedAt: new Date().toISOString(),
        values: values
      }
    }, resolve);
  });
}

async function getPublicSheetValues(sheet, sheetName) {
  var url = buildCsvUrl(sheet, sheetName);

  logSheetCurl(url);
  var response = await fetch(url, { credentials: "include", redirect: "follow" });
  var text = await response.text();
  if (!response.ok || /^\s*</.test(text)) {
    throw new Error("Google Sheet chưa public hoặc cần đăng nhập.");
  }
  return parseCsv(text);
}

function buildCsvUrl(sheet, sheetName) {
  var url = "https://docs.google.com/spreadsheets/d/" + sheet.spreadsheetId + "/gviz/tq?tqx=out:csv";
  if (sheet.gid) {
    url += "&gid=" + encodeURIComponent(sheet.gid);
  } else if (sheetName) {
    url += "&sheet=" + encodeURIComponent(sheetName);
  }
  return url;
}


async function getPrivateSheetValues(sheet, sheetName, accessToken) {
  var resolvedSheetName = sheetName || await getSheetNameFromGid(sheet, accessToken);
  if (!resolvedSheetName) {
    throw new Error("Không xác định được tab Google Sheet. Hãy copy link có gid=... hoặc nhập Tên trang tính.");
  }

  var url = "https://sheets.googleapis.com/v4/spreadsheets/" + sheet.spreadsheetId + "/values/" + encodeURIComponent(resolvedSheetName);
  var headers = { "Authorization": "Bearer " + accessToken };
  logSheetCurl(url, headers);
  var response = await fetch(url, { headers: headers });
  var body = await response.json();
  if (!response.ok) {
    throw new Error(getPermissionError(body.error?.message || "Không đọc được Google Sheet bằng access token."));
  }
  return body.values || [];
}

async function getSheetNameFromGid(sheet, accessToken) {
  var url = "https://sheets.googleapis.com/v4/spreadsheets/" + sheet.spreadsheetId + "?fields=sheets.properties";
  var headers = { "Authorization": "Bearer " + accessToken };
  logSheetCurl(url, headers);
  var response = await fetch(url, { headers: headers });
  var body = await response.json();
  if (!response.ok) {
    throw new Error(getPermissionError(body.error?.message || "Không lấy được danh sách tab trong Google Sheet."));
  }
  if (sheet.gid) {
    var found = body.sheets?.find(function(item) {
      return String(item.properties.sheetId) === String(sheet.gid);
    });
    return found?.properties?.title || '';
  }
  return body.sheets?.[0]?.properties?.title || '';
}

async function getAccessTokenForPrivateSheet() {
  var chromeToken = await getChromeProfileAccessTokenPromise();
  if (chromeToken) {
    await saveTestAccessToken(chromeToken);
    return chromeToken;
  }
  var config = await getStoredOAuthConfig();
  if (hasFullOAuthConfig(config)) {
    try {
      var refreshedToken = await refreshAccessToken(config);
      await saveTestAccessToken(refreshedToken);
      return refreshedToken;
    } catch (error) {
      reportError("oauth.refresh", error);
    }
  }
  return config.testAccessToken || "";
}

function getChromeProfileAccessTokenPromise() {
  return new Promise(function(resolve) {
    chrome.identity.getAuthToken({ interactive: true }, function(accessToken) {
      if (chrome.runtime.lastError || !accessToken) {
        resolve("");
        return;
      }
      resolve(accessToken);
    });
  });
}

function saveTestAccessToken(accessToken) {
  return new Promise(function(resolve) {
    if (!accessToken) {
      resolve();
      return;
    }
    chrome.storage.local.set({ testAccessToken: accessToken }, resolve);
  });
}

function getStoredOAuthConfig() {
  return new Promise(function(resolve) {
    chrome.storage.local.get(["testAccessToken", "oauthClientId", "oauthClientSecret", "oauthRefreshToken"], function(result) {
      resolve({
        testAccessToken: result.testAccessToken || "",
        oauthClientId: result.oauthClientId || "",
        oauthClientSecret: result.oauthClientSecret || "",
        oauthRefreshToken: result.oauthRefreshToken || ""
      });
    });
  });
}

function hasFullOAuthConfig(config) {
  return Boolean(config.oauthClientId && config.oauthClientSecret && config.oauthRefreshToken);
}

async function refreshAccessToken(config) {
  var formBody = new URLSearchParams({
    client_id: config.oauthClientId,
    client_secret: config.oauthClientSecret,
    refresh_token: config.oauthRefreshToken,
    grant_type: "refresh_token"
  });
  var response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formBody.toString()
  });
  var body = await response.json();
  if (!response.ok) {
    throw new Error(body.error_description || body.error || "Không refresh được access token.");
  }
  return body.access_token;
}

function parseCsv(text) {
  var rows = [];
  var row = [];
  var cell = '';
  var quoted = false;

  for (var i = 0; i < text.length; i++) {
    var char = text[i];
    var next = text[i + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') {
        i++;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function getPermissionError(message) {
  if (String(message || "").includes("permission")) {
    return "Token/account không có quyền đọc Google Sheet. Hãy share sheet cho email đang đăng nhập Chrome/OAuth, hoặc nhập đúng Tên trang tính.";
  }
  return message;
}

function logSheetCurl(url, headers) {
  var parts = ["curl -L", quoteShell(url)];
  Object.keys(headers || {}).forEach(function(name) {
    var value = headers[name];
    if (name.toLowerCase() === "authorization") {
      value = "Bearer <access_token>";
    }
    parts.push("-H " + quoteShell(name + ": " + value));
  });
  reportError("sheet.curl", parts.join(" "));
}

function quoteShell(value) {
  return "'" + String(value).replace(/'/g, "'\\''") + "'";
}

async function extensionFetch(input, sendResponse) {
  try {
    var response = await fetch(input.url, {
      method: input.method || "GET",
      headers: input.headers || {},
      body: input.body || undefined,
      credentials: "omit",
      redirect: "follow"
    });
    sendResponse({
      ok: true,
      status: response.status,
      responseOk: response.ok,
      text: await response.text()
    });
  } catch (error) {
    reportError("background.extensionFetch", error);
    sendResponse({ ok: false, error: error.message });
  }
}
