// const delay = ms => new Promise(res => setTimeout(res, ms));

async function waitUntilElementVisible(selector, item, timeout){
    // console.log("waitUntilElementVisible");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var eles = item.querySelector(selector);
        if(eles) {
            return eles;
        }
        await delay(10);
        duration += 10;
    }
    return null;
}

async function waitUntilElement(selector, timeout){
    // console.log("waitUntilElement");
    let duration = 0;
    const delay = ms => new Promise(res => setTimeout(res, ms));
    while(duration < timeout){
        var ele = document.querySelector(selector);
        if(ele) {
            return ele;
        }
        await delay(10);
        duration += 10;
    }
    return null;
}


async function waitUntilElementIndex(selector, item, timeout){
    // console.log("waitUntilElementIndex");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var eles = item.querySelector(selector);
        if(eles) {
            return eles;
        }
        await delay(10);
        duration += 10;
    }
    return null;
}

async function waitDispatchEvent(index, timeout){
    // console.log("waitDispatchEvent");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var eles = document.querySelectorAll("ytve-captions-marker[marker-type='captions-center']")[index].getAttribute("aria-labe");
        if(eles !== '') {
            break;
        }
        await delay(10);
        duration += 10;
    }
}

async function waitForElement(selector, timeout = 5000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        const element = document.querySelector(selector);
        if (element) return element;
        await new Promise(resolve => setTimeout(resolve, 100)); // chờ 100ms rồi thử lại
    }
    return null; // nếu không tìm thấy trong thời gian cho phép
}

async function waitButtonPublishEnable2(item, timeout){
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var btn = item.querySelector("ytcp-button.ytgn-language-dialog-update ytcp-button-shape button");
        var eles = btn?.getAttribute("aria-disabled");
        if(eles == 'false') {
            btn.click();
            console.log("publish button");
            return true;
        }
        await delay(10);
        duration += 10;
    }
    return false;
}

async function waitButtonPublishEnable(item, timeout){
    // console.log("waitButtonPublishEnable");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var eles = item.querySelector("ytcp-button#publish-button").getAttribute("aria-disabled");
        if(eles == 'false') {
            var btn = item.querySelector("ytcp-button#publish-button");
            btn.click();
            console.log("publish button");
            return true;
        }
        await delay(10);
        duration += 10;
    }
    return false;
}

async function ClickButtonAdd(item, timeout){
    // console.log("waitButtonPublishEnable");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        // var eles = item.querySelector('.metadata-hover-cell-container.remove-default-style.style-scope.ytgn-video-translation-cell-metadata ytgn-video-translation-hover-cell').querySelector('#hover-items-container ytcp-icon-button');
        var eles = item.querySelector('ytcp-icon-button#metadata-add');
        if(eles) {
            var btn = eles;
            btn.click();
            return true;
        }
        await delay(10);
        duration += 10;
    }
    return false;
}

const CheckVersion = async (timeout) =>{
    // console.log("waitButtonPublishEnable");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    console.log('Dang check version')
    while(duration < timeout){
        var eles = document.querySelector('ytcp-table-header .tablecell-modified');
        if(eles != null){
            return true;
        }
        await delay(10);
        duration += 10;
    }
    return false;
}

async function ClickButtonAddSubtilte(item, timeout){
    // console.log("waitButtonPublishEnable");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var eles = item.querySelectorAll('#hover-items-container ytcp-icon-button')[2];
        if(eles) {
            var btn = item.querySelectorAll('#hover-items-container ytcp-icon-button')[2];
            btn.click();
            break;
        }
        await delay(10);
        duration += 10;
    }
}

async function ClickButtonAddOnlySubtilte(item, timeout){
    // console.log("waitButtonPublishEnable");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        // var eles = item.querySelector('.captions-hover-cell-container.remove-default-style.style-scope.ytgn-video-translation-cell-captions ytgn-video-translation-hover-cell').querySelector('#hover-items-container ytcp-icon-button');
        var eles = item.querySelector('.captions-hover-cell-container').querySelector('ytcp-icon-button#captions-add');
        if(eles) {
            var btn = eles;
            btn.click();
            break;
        }
        await delay(10);
        duration += 10;
    }
}

async function ClickButtonEditTitle(item, timeout){
    // console.log("waitButtonPublishEnable");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        // var eles = item.querySelector('.captions-hover-cell-container.remove-default-style.style-scope.ytgn-video-translation-cell-captions ytgn-video-translation-hover-cell').querySelector('#hover-items-container ytcp-icon-button');
        var eles = item.querySelector('.metadata-hover-cell-container')?.querySelector('ytcp-icon-button#metadata-edit');
        if(eles) {
            var btn = eles;
            btn.click();
            return true;
        }
        await delay(10);
        duration += 10;
    }
    return false;
}




const getValuesFromGoogleSheet = async (inputDetail) => {
    try {
        var response = await sendRuntimeMessage({ action: "readGoogleSheet", input: inputDetail });
        return response.values || [];
    }catch(error){
      await reportError("sheet.read", error);
      throw new Error("Lấy dữ liệu trên google sheet không thành công: " + error.message);
    }
}

function sendRuntimeMessage(message) {
    return new Promise(function(resolve, reject) {
        chrome.runtime.sendMessage(message, function(response) {
            if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
                return;
            }
            if (!response || !response.ok) {
                reject(new Error(response?.error || "Extension background lỗi."));
                return;
            }
            resolve(response);
        });
    });
}

function getCachedSheetValues(sheet, sheetName, forceRefresh) {
    return new Promise(function(resolve) {
        if (forceRefresh || typeof chrome === "undefined" || !chrome.storage) {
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
        if (typeof chrome === "undefined" || !chrome.storage || !Array.isArray(values)) {
            resolve();
            return;
        }
        chrome.storage.local.set({
            cachedSheetValues: {
                key: buildSheetCacheKey(sheet, sheetName),
                savedAt: new Date().toISOString(),
                values: values
            }
        }, resolve);
    });
}

function buildSheetCacheKey(sheet, sheetName) {
    return sheet.spreadsheetId + "|" + (sheetName || sheet.gid || "");
}

function reportError(step, error) {
    return new Promise(function(resolve) {
        chrome.storage.local.get("errorLogs", function(result) {
            var logs = result.errorLogs || [];
            logs.push({
                at: new Date().toISOString(),
                step: step,
                message: error?.stack || error?.message || String(error || "")
            });
            chrome.storage.local.set({ errorLogs: logs.slice(-50) }, resolve);
        });
    });
}

function normalizeSheetName(sheetName) {
    return String(sheetName || "").trim();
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

async function getPublicSheetValues(sheet, sheetName) {
    var url = "https://docs.google.com/spreadsheets/d/" + sheet.spreadsheetId + "/gviz/tq?tqx=out:csv";
    if (sheet.gid) {
        url += "&gid=" + encodeURIComponent(sheet.gid);
    } else if (sheetName) {
        url += "&sheet=" + encodeURIComponent(sheetName);
    }

    await logSheetCurl(url);
    var response = await fetchFromExtension({ url: url });
    var text = response.text;
    if (!response.responseOk || /^\s*</.test(text)) {
        throw new Error("Google Sheet chưa public. Vào Share > General access > Anyone with the link > Viewer, rồi reload extension và thử lại.");
    }
    return parseCsv(text);
}

async function getPrivateSheetValues(sheet, sheetName, accessToken) {
    var resolvedSheetName = sheetName || await getSheetNameFromGid(sheet, accessToken);
    if (!resolvedSheetName) {
        throw new Error("Không xác định được tab Google Sheet. Hãy copy link có gid=... hoặc nhập Tên trang tính.");
    }

    var url = "https://sheets.googleapis.com/v4/spreadsheets/" + sheet.spreadsheetId + "/values/" + encodeURIComponent(resolvedSheetName);
    var headers = { "Authorization": "Bearer " + accessToken };
    await logSheetCurl(url, headers);
    var response = await fetchFromExtension({ url: url, headers: headers });
    var body = JSON.parse(response.text || "{}");
    if (!response.responseOk) {
        throw new Error(getPermissionError(body.error?.message || "Không đọc được Google Sheet bằng access token test."));
    }
    return body.values || [];
}

async function getSheetNameFromGid(sheet, accessToken) {
    var url = "https://sheets.googleapis.com/v4/spreadsheets/" + sheet.spreadsheetId + "?fields=sheets.properties";
    var headers = { "Authorization": "Bearer " + accessToken };
    await logSheetCurl(url, headers);
    var response = await fetchFromExtension({ url: url, headers: headers });
    var body = JSON.parse(response.text || "{}");
    if (!response.responseOk) {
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

function getPermissionError(message) {
    if (String(message || "").includes("permission")) {
        return "Token/account không có quyền đọc Google Sheet. Hãy share sheet cho email tạo refresh_token, hoặc nhập đúng Tên trang tính để khỏi cần đọc metadata theo gid.";
    }
    return message;
}

async function logSheetCurl(url, headers) {
    var parts = ["curl -L", quoteShell(url)];
    Object.keys(headers || {}).forEach(function(name) {
        var value = headers[name];
        if (name.toLowerCase() === "authorization") {
            value = "Bearer <access_token>";
        }
        parts.push("-H " + quoteShell(name + ": " + value));
    });
    await reportError("sheet.curl", parts.join(" "));
}

function fetchFromExtension(input) {
    return new Promise(function(resolve, reject) {
        chrome.runtime.sendMessage({ action: "extensionFetch", input: input }, function(response) {
            if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
                return;
            }
            if (!response || !response.ok) {
                reject(new Error(response?.error || "Extension background fetch lỗi."));
                return;
            }
            resolve(response);
        });
    });
}

function quoteShell(value) {
    return "'" + String(value).replace(/'/g, "'\\''") + "'";
}

async function getAccessTokenForPrivateSheet() {
    var config = await getStoredOAuthConfig();
    var chromeToken = await getChromeProfileAccessToken();
    if (chromeToken) {
        await saveTestAccessToken(chromeToken);
        return chromeToken;
    }
    if (hasFullOAuthConfig(config)) {
        try {
            var refreshedToken = await refreshAccessToken(config);
            await saveTestAccessToken(refreshedToken);
            return refreshedToken;
        } catch (error) {
            await reportError("oauth.refresh", error);
        }
    }
    if (config.testAccessToken) {
        await saveTestAccessToken(config.testAccessToken);
    }
    return config.testAccessToken || "";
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

function getChromeProfileAccessToken() {
    return new Promise(function(resolve) {
        chrome.runtime.sendMessage({ action: "getChromeAccessToken" }, function(response) {
            if (chrome.runtime.lastError || !response || !response.ok) {
                resolve("");
                return;
            }
            resolve(response.accessToken || "");
        });
    });
}

function hasFullOAuthConfig(config) {
    return Boolean(config.oauthClientId && config.oauthClientSecret && config.oauthRefreshToken);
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

const indexColumnSheet =  function(val){
    // console.log("indexColumnSheet");
    if(val){
        var base = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', i, j, result = 0;

        for (i = 0, j = val.length - 1; i < val.length; i += 1, j -= 1) {
            result += Math.pow(base.length, j) * (base.indexOf(val[i]) + 1);
        }
        return result;
    }else{
        alert("Không có dữ liệu column sheet!")
    }
}


const createTextInFileSubtitle = async (value)=>{
    var text ='';
    for(const [i,val] of value.entries()){
        if(i == 0){
            text = val;
        }else{
            text +=  '\r\n\r\n' + val;
        }
    }
    return text;
}


const checkAddTitleSuccess = async (languageText, timeout)=>{
    // console.log("checkAddTitleSuccess");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var text = document.querySelectorAll("ytgn-video-translation-row.style-scope.ytgn-video-translations-list div.language-text.style-scope.ytgn-video-translation-row")[0].textContent.trim();
        if(text == languageText){
            console.log('check success')
            break;
        }
        await delay(10);
        duration += 10;
    }
}

const checkItemVisible = async (languageText, timeout)=>{
    // console.log("checkAddTitleSuccess");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var  list = document.querySelectorAll('ytgn-video-translations-list ytgn-video-translation-row');
        for(const item of list){
            var text = item.querySelector('.language-text.style-scope.ytgn-video-translation-row').textContent.trim();
            if(text == languageText){
                return item;
            }
        }
        await delay(10);
        duration += 10;
    }
    return null;
}

const GetWrap = async (languageText, timeout)=>{
    // console.log("checkAddTitleSuccess");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var  list = document.querySelectorAll('#metadata-editor-wrapper');
        for(const item of list){
            var text = item.querySelector('#language-name-row .metadata-editor-translated .language-header').textContent.trim();
            console.log(text + "||||" + languageText)
            if(text == languageText){
                
                return item;
            }
        }
        await delay(10);
        duration += 10;
    }
    return null;
}



const checkAddSubtitle = async (timeout)=>{
    // console.log("checkAddSubtitle");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var text = document.querySelector("#save-container ytcp-button#publish-button").getAttribute('aria-disabled');    
        if(text == 'false'){
            var publishButton = document.querySelector("#save-container ytcp-button#publish-button");
            publishButton.click();
            break;
        }
        await delay(10);
        duration += 10;
    } 
}


const checkAddSubtitleSuccess = async (timeout)=>{
    // console.log("checkAddSubtitleSuccess");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var element = document.querySelector("tp-yt-iron-icon#dialog-title-icon");    
        if(element == null){
            await delay(100)
            break;
        }
        await delay(10);
        duration += 10;
    } 
}

const checkAddSubLoading = async (index, timeout) =>{
    console.log(index)
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var countSubtitle = document.querySelectorAll("div[class='tablecell-captions cell-body style-scope ytgn-video-translation-row style-scope ytgn-video-translation-row'] ytcp-button#add-translation").length;  
        console.log("cout",countSubtitle)
        if(countSubtitle >= index){
            await delay(10);
            duration += 10;
        }else{break;}
    } 
}

const checkOpenDialog = async (timeout)=>{
    // console.log("checkOpenDialog");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var element = document.querySelector("tp-yt-iron-icon#dialog-title-icon");    
        if(element != null){
            return true;
        }
        await delay(10);
        duration += 10;
    } 
    return false;
}

const CheckAdded = async (item, timeout)=>{
    // console.log("checkAddTitle");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var isEle = item.querySelector('.captions-hover-cell-container.remove-default-style.style-scope.ytgn-video-translation-cell-captions ytgn-video-translation-hover-cell').dispatchEvent(new Event('mouseover'));
        if(isEle){
            var textResult = item.querySelector('.captions-hover-cell-container').querySelector('ytcp-icon-button#captions-add');
        
            if(textResult){
              return false;
            }else{
                return true;
            }
        }
        await delay(10);
        duration += 10;
    } 
    return true;
}

const CheckAddedOldVersion = async (item, timeout)=>{
    // console.log("checkAddTitle");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        if(item.querySelector('ytgn-video-translation-cell-captions .translation-status') != null){
            return true;
        }
        await delay(10);
        duration += 10;
    } 
    return false;
}


const checkAddTitle = async (languageText, timeout)=>{
    // console.log("checkAddTitle");
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while(duration < timeout){
        var count = document.querySelectorAll("ytgn-video-translation-row.style-scope.ytgn-video-translations-list div.language-text.style-scope.ytgn-video-translation-row").length;
        var textContent = document.querySelectorAll("ytgn-video-translation-row.style-scope.ytgn-video-translations-list div.language-text.style-scope.ytgn-video-translation-row")[count-1].textContent;
        if(textContent.includes(languageText)){
            return true;
        }
        await delay(10);
        duration += 10;
    } 
    return false;
}

async function createDataSub(listSub){
    var source = Array.isArray(listSub) ? listSub.join('\n') : String(listSub || '');
    source = normalizeSubtitleSource(source);

    if (!source.trim()) {
        return [];
    }

    if (source.includes('|')) {
        return createDataSubFromPipe(source);
    }

    return createDataSubFromText(source);
}

function createDataSubFromPipe(source) {
    var arraySub = [];
    var segments = source.split(';');

    for (var i = 0; i < segments.length; i++) {
        var item = String(segments[i] || '').trim();
        if (!item) {
            continue;
        }

        var pipeIndex = item.indexOf('|');
        if (pipeIndex === -1) {
            continue;
        }

        var timeRange = normalizeSubtitleTimeRange(item.slice(0, pipeIndex), findNextPipeStart(segments, i + 1));
        var text = cleanSubtitleText(item.slice(pipeIndex + 1));
        if (timeRange && text) {
            arraySub.push(timeRange + '\r\n' + text);
        }
    }

    return arraySub;
}

function createDataSubFromText(source) {
    var matches = findSubtitleTimes(source);
    if (!matches.length) {
        return [formatSbvTime(0) + ',' + formatSbvTime(10) + '\r\n' + cleanSubtitleText(source)];
    }

    var arraySub = [];
    for (var i = 0; i < matches.length; i++) {
        var start = parseSubtitleTime(matches[i].time);
        var next = matches[i + 1];
        var rawText = source.slice(matches[i].end, next ? next.index : source.length);
        var text = cleanSubtitleText(rawText);
        if (!text) {
            continue;
        }

        var end = next ? parseSubtitleTime(next.time) : start + 10;
        if (end <= start) {
            end = start + 10;
        }

        arraySub.push(formatSbvTime(start) + ',' + formatSbvTime(end) + '\r\n' + text);
    }

    return arraySub;
}

function normalizeSubtitleSource(value) {
    return String(value || '')
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/(\d{1,2})\s*:\s*(?=\d{2}\b)/g, '$1:');
}

function findSubtitleTimes(source) {
    var matches = [];
    var regex = /(?:\b\d{1,2}:)?\b\d{1,2}:\d{2}(?:[.,]\d{1,3})?/g;
    var match;

    while ((match = regex.exec(source)) !== null) {
        matches.push({
            time: match[0],
            index: match.index,
            end: regex.lastIndex
        });
    }

    return matches;
}

function findNextPipeStart(segments, startIndex) {
    for (var i = startIndex; i < segments.length; i++) {
        var item = String(segments[i] || '').trim();
        var pipeIndex = item.indexOf('|');
        if (pipeIndex === -1) {
            continue;
        }

        return parseSubtitleTime(item.slice(0, pipeIndex));
    }

    return undefined;
}

function normalizeSubtitleTimeRange(value, fallbackEnd) {
    var raw = String(value || '').trim().replace(/\s+/g, '');
    var parts = raw.includes('-->') ? raw.split('-->') : raw.split(',');

    if (parts.length >= 2) {
        return formatSbvTime(parseSubtitleTime(parts[0])) + ',' + formatSbvTime(parseSubtitleTime(parts[1]));
    }

    var start = parseSubtitleTime(raw);
    var end = Number(fallbackEnd) > start ? fallbackEnd : start + 10;
    return formatSbvTime(start) + ',' + formatSbvTime(end);
}

function parseSubtitleTime(value) {
    var parts = String(value || '').trim().replace(',', '.').replace(/\s+/g, '').split(':');
    var seconds = 0;

    if (parts.length === 2) {
        seconds = parseInt(parts[0], 10) * 60 + parseFloat(parts[1]);
    } else if (parts.length === 3) {
        seconds = parseInt(parts[0], 10) * 3600 + parseInt(parts[1], 10) * 60 + parseFloat(parts[2]);
    }

    return Number.isFinite(seconds) ? seconds : 0;
}

function formatSbvTime(value) {
    var total = Math.max(0, Number(value) || 0);
    var hours = Math.floor(total / 3600);
    var minutes = Math.floor((total - hours * 3600) / 60);
    var seconds = Math.floor(total - hours * 3600 - minutes * 60);
    var millis = Math.round((total - Math.floor(total)) * 1000);

    if (millis === 1000) {
        seconds += 1;
        millis = 0;
    }

    if (seconds === 60) {
        minutes += 1;
        seconds = 0;
    }

    if (minutes === 60) {
        hours += 1;
        minutes = 0;
    }

    return hours + ':' + padSubtitleTime(minutes, 2) + ':' + padSubtitleTime(seconds, 2) + '.' + padSubtitleTime(millis, 3);
}

function padSubtitleTime(value, size) {
    var text = String(value);
    while (text.length < size) {
        text = '0' + text;
    }
    return text;
}

function cleanSubtitleText(value) {
    return String(value || '')
        .replace(/^[\s:：\-–—|]+/, '')
        .replace(/\s+/g, ' ')
        .trim();
}

async function randomTimeSubtitle(val){    
    var arrayTimeSub = []
    for(let i = 0; i< val.length; i++){
        if(i < val.length -1){
            var splitVal = val[i].toString().split('|');
            var splitVal1 = val[i+1].toString().split('|');
            var timeSt = splitVal[0].replace(' ', '');
            var timeEn = splitVal1[0].replace(' ', '');         
            var max  = convertTimeToNumber(timeEn) - convertTimeToNumber(timeSt);
            var timeEnd = (convertTimeToNumber(timeEn)-parseInt(getRandomArbitrary(10, max))).toString().toHHMMSS();
            var timeSub = timeSt + ',' + timeEnd + '\r\n' + splitVal[1];
            arrayTimeSub[arrayTimeSub.length] =  timeSub;
        }

        if(i == val.length -1){
            var splitVal = val[i].toString().split('|');
            var timeSt = splitVal[0].replace(' ', '');
            var timeEnd = (convertTimeToNumber(timeSt) + parseInt(getRandomArbitrary(10, 60))).toString().toHHMMSS();
            var timeSub = timeSt + ',' + timeEnd + '\r\n' + splitVal[1];
            arrayTimeSub[arrayTimeSub.length] =  timeSub;
        }  
    }
    return arrayTimeSub;
}

const convertTimeToNumber = (inputTime) =>{
    var splitTime = inputTime.split(':');
    var number = parseInt(splitTime[0],10)*60*60 + parseInt(splitTime[1],10)*60 + parseInt(splitTime[2]);
    return number;
}

function getRandomArbitrary(min, max) {
    return Math.random() * (max - min) + min;
  }

String.prototype.toHHMMSS = function () {
    var sec_num = parseInt(this, 10); // don't forget the second param
    var hours   = Math.floor(sec_num / 3600);
    var minutes = Math.floor((sec_num - (hours * 3600)) / 60);
    var seconds = sec_num - (hours * 3600) - (minutes * 60);

    if (hours   < 10) {hours   = "0"+hours;}
    if (minutes < 10) {minutes = "0"+minutes;}
    if (seconds < 10) {seconds = "0"+seconds;}
    return hours + ':' + minutes + ':' + seconds;
}
