var ADMIN_EMAILS = [
    "vuongdttn1998@gmail.com",
    "vuongdttn1998@gmal.com",
    "vuongkma.dev@gmail.com"
];
var IS_ADMIN = false;
var adminToolsInitialized = false;
var SAVED_SHEET_URL = "";
var updateTitleCommandType = 6;
var FORM_CONFIG_KEY = "savedFormConfig";
var SHARED_CONFIG_KEY = "sharedConfig";
var FORM_CONFIG_IDS = [
    "sheetNameTitle",
    "sheetNameTitleUpdate",
    "sheetNameSubtitle",
    "sheetNameSubtitleWithLang",
    "sheetNameAll",
    "columnLangIDTitle",
    "columnLangIDTitleUpdate",
    "columnLangSubtitleWithLang",
    "columnLangIDAll",
    "columnTitleTitle",
    "columnTitleTitleUpdate",
    "columnTitleAll",
    "columnDescriptionTitle",
    "columnDescriptionTitleUpdate",
    "columnDescriptionAll",
    "columnSubtitle",
    "colTimeSubtitleWithLang",
    "colTimeSubtitleAll",
    "colTimeSubtitleTitleUpdate"
];
var DEFAULT_FORM = {
    sheetName: "1",
    langColumn: "B",
    titleColumn: "C",
    descriptionColumn: "D",
    subtitleColumn: ""
};
var FIELD_GROUPS = {
    sheetName: ["sheetNameTitle", "sheetNameTitleUpdate", "sheetNameSubtitle", "sheetNameSubtitleWithLang", "sheetNameAll"],
    langColumn: ["columnLangIDTitle", "columnLangIDTitleUpdate", "columnLangSubtitleWithLang", "columnLangIDAll"],
    titleColumn: ["columnTitleTitle", "columnTitleTitleUpdate", "columnTitleAll"],
    descriptionColumn: ["columnDescriptionTitle", "columnDescriptionTitleUpdate", "columnDescriptionAll"],
    subtitleColumn: ["columnSubtitle", "colTimeSubtitleWithLang", "colTimeSubtitleAll", "colTimeSubtitleTitleUpdate"]
};
var ACTIVE_FORM_FIELDS = {
    All: {
        sheetName: "sheetNameAll",
        langColumn: "columnLangIDAll",
        titleColumn: "columnTitleAll",
        descriptionColumn: "columnDescriptionAll",
        subtitleColumn: "colTimeSubtitleAll"
    },
    TitleUpdate: {
        sheetName: "sheetNameTitleUpdate",
        langColumn: "columnLangIDTitleUpdate",
        titleColumn: "columnTitleTitleUpdate",
        descriptionColumn: "columnDescriptionTitleUpdate",
        subtitleColumn: "colTimeSubtitleTitleUpdate"
    },
    Title: {
        sheetName: "sheetNameTitle",
        langColumn: "columnLangIDTitle",
        titleColumn: "columnTitleTitle",
        descriptionColumn: "columnDescriptionTitle"
    },
    Subtitle: {
        sheetName: "sheetNameSubtitle",
        subtitleColumn: "columnSubtitle"
    },
    SubtitleWithLang: {
        sheetName: "sheetNameSubtitleWithLang",
        langColumn: "columnLangSubtitleWithLang",
        subtitleColumn: "colTimeSubtitleWithLang"
    }
};

initDefaultUi();
loadSavedFormConfig();
initAdminFromProfile();
initAdminTools();
document.getElementById("save_config_btn").addEventListener("click", saveFormConfig);
document.getElementById("test_sheet_btn").addEventListener("click", testGoogleSheet);

function initAdminFromProfile() {
    if (!chrome.identity || !chrome.identity.getProfileUserInfo) {
        return;
    }

    chrome.identity.getProfileUserInfo(function(profile) {
        var email = (profile.email || "").toLowerCase();
        IS_ADMIN = ADMIN_EMAILS.includes(email);
        initDefaultUi();
        initAdminTools();
    });
}

function initDefaultUi() {
    var title = document.getElementById("appTitle");
    if (title) {
        title.textContent = "Add Subtitle Youtube";
        document.title = title.textContent;
    }
    var version = document.getElementById("appVersion");
    if (version) {
        version.textContent = "version: " + chrome.runtime.getManifest().version;
    }

    var adminPanel = document.getElementById("adminPanel");
    if (adminPanel) {
        adminPanel.style.display = IS_ADMIN ? "block" : "none";
    }
    document.querySelectorAll(".hidden-admin-action").forEach(function(item) {
        item.style.display = IS_ADMIN ? "block" : "none";
    });

    [
        "sheetNameTitle",
        "sheetNameTitleUpdate",
        "sheetNameSubtitle",
        "sheetNameSubtitleWithLang",
        "sheetNameAll"
    ].forEach(function(id) {
        setDefaultInput(id, DEFAULT_FORM.sheetName);
    });

    [
        "columnLangIDTitle",
        "columnLangIDTitleUpdate",
        "columnLangSubtitleWithLang",
        "columnLangIDAll"
    ].forEach(function(id) {
        setDefaultInput(id, DEFAULT_FORM.langColumn);
    });

    [
        "columnTitleTitle",
        "columnTitleTitleUpdate",
        "columnTitleAll"
    ].forEach(function(id) {
        setDefaultInput(id, DEFAULT_FORM.titleColumn);
    });

    [
        "columnDescriptionTitle",
        "columnDescriptionTitleUpdate",
        "columnDescriptionAll"
    ].forEach(function(id) {
        setDefaultInput(id, DEFAULT_FORM.descriptionColumn);
    });

    [
        "columnSubtitle",
        "colTimeSubtitleWithLang",
        "colTimeSubtitleAll",
        "colTimeSubtitleTitleUpdate"
    ].forEach(function(id) {
        setDefaultInput(id, DEFAULT_FORM.subtitleColumn);
    });

}

function setDefaultInput(id, value) {
    var input = document.getElementById(id);
    if (input && !input.value) {
        input.value = value;
    }
}

function setConfigInputsLocked(locked) {
    FORM_CONFIG_IDS.forEach(function(id) {
        var input = document.getElementById(id);
        if (input) {
            input.disabled = locked;
        }
    });
}

function loadSavedFormConfig() {
    chrome.storage.local.get([FORM_CONFIG_KEY, SHARED_CONFIG_KEY, "testAccessToken", "oauthClientId", "oauthClientSecret", "oauthRefreshToken"], function(result) {
        var config = result[FORM_CONFIG_KEY] || {};
        FORM_CONFIG_IDS.forEach(function(id) {
            var input = document.getElementById(id);
            if (input && config[id] !== undefined) {
                input.value = config[id];
            }
        });
        applySharedConfig(result[SHARED_CONFIG_KEY] || {});
        setInputValue("testAccessToken", result.testAccessToken);
        setInputValue("oauthClientId", result.oauthClientId);
        setInputValue("oauthClientSecret", result.oauthClientSecret);
        setInputValue("oauthRefreshToken", result.oauthRefreshToken);
    });
}

function normalizeSavedColumns() {
    setGroupValue("langColumn", "B");
    setGroupValue("titleColumn", "C");
    setGroupValue("descriptionColumn", "D");
    FIELD_GROUPS.subtitleColumn.forEach(function(id) {
        var input = document.getElementById(id);
        if (input) {
            input.value = "";
        }
    });
}

function saveFormConfig() {
    saveSharedConfig(getSharedConfigFromInputs(), function() {
        alert("Đã lưu dữ liệu dùng chung trên máy này.");
    });
}

function saveSharedConfig(sharedConfig, callback) {
    applySharedConfig(sharedConfig);
    var config = {};
    FORM_CONFIG_IDS.forEach(function(id) {
        var input = document.getElementById(id);
        if (input) {
            config[id] = input.value.trim();
        }
    });
    chrome.storage.local.set({
        [SHARED_CONFIG_KEY]: sharedConfig,
        [FORM_CONFIG_KEY]: config,
        testAccessToken: sharedConfig.testAccessToken || "",
        oauthClientId: sharedConfig.oauthClientId || "",
        oauthClientSecret: sharedConfig.oauthClientSecret || "",
        oauthRefreshToken: sharedConfig.oauthRefreshToken || ""
    }, callback);
}

function testGoogleSheet() {
    var sharedConfig = getSharedConfigFromInputs();
    var data = {
        linkGGSheet: sharedConfig.sheetUrl,
        sheetName: sharedConfig.sheetName
    };
    sendAction({ action: "testGoogleSheet", input: data }, "Đang test Google Sheet...", function(response) {
        chrome.storage.local.get("testAccessToken", function(result) {
            if (response.sheetUrl) {
                sharedConfig.sheetUrl = response.sheetUrl;
                SAVED_SHEET_URL = response.sheetUrl;
            }
            sharedConfig.testAccessToken = result.testAccessToken || sharedConfig.testAccessToken || "";
            saveSharedConfig(sharedConfig, function() {
                setInputValue("testAccessToken", sharedConfig.testAccessToken);
                alert("Kết nối Google Sheet OK. Lấy được " + response.rowCount + " dòng. Đã lưu config dùng chung.");
            });
        });
    });
}

function getSharedConfigFromInputs() {
    return {
        sheetUrl: SAVED_SHEET_URL,
        sheetName: getSharedFieldValue("sheetName"),
        langColumn: getSharedFieldValue("langColumn"),
        titleColumn: getSharedFieldValue("titleColumn"),
        descriptionColumn: getSharedFieldValue("descriptionColumn"),
        subtitleColumn: getSharedFieldValue("subtitleColumn"),
        testAccessToken: getInputValue("testAccessToken"),
        oauthClientId: getInputValue("oauthClientId"),
        oauthClientSecret: getInputValue("oauthClientSecret"),
        oauthRefreshToken: getInputValue("oauthRefreshToken")
    };
}

function getSharedFieldValue(fieldName) {
    var activeFields = ACTIVE_FORM_FIELDS[getActiveFormName()] || ACTIVE_FORM_FIELDS.All;
    return getInputValue(activeFields[fieldName]) || getFirstValue(FIELD_GROUPS[fieldName]);
}

function getActiveFormName() {
    if (isVisible("form_update_title")) return "TitleUpdate";
    if (isVisible("form_add_title")) return "Title";
    if (isVisible("form_add_subtitle")) return "Subtitle";
    if (isVisible("form_add_subtitle_with_lang")) return "SubtitleWithLang";
    return "All";
}

function isVisible(id) {
    return document.getElementById(id).style.display === "block";
}

function applySharedConfig(config) {
    if (config.sheetUrl) {
        SAVED_SHEET_URL = config.sheetUrl;
    }
    setGroupValue("sheetName", config.sheetName);
    setGroupValue("langColumn", config.langColumn);
    setGroupValue("titleColumn", config.titleColumn);
    setGroupValue("descriptionColumn", config.descriptionColumn);
    setGroupValue("subtitleColumn", config.subtitleColumn);
}

function getFirstValue(ids) {
    for (var i = 0; i < ids.length; i++) {
        var value = getInputValue(ids[i]);
        if (value) {
            return value;
        }
    }
    return "";
}

function setGroupValue(groupName, value) {
    if (value === undefined || value === "") {
        return;
    }
    FIELD_GROUPS[groupName].forEach(function(id) {
        setInputValue(id, value);
    });
}

function getInputValue(id) {
    var input = document.getElementById(id);
    return input ? input.value.trim() : "";
}

function setInputValue(id, value) {
    var input = document.getElementById(id);
    if (input && value !== undefined && value !== "") {
        input.value = value;
    }
}

function handleRuntimeResponse(response) {
    setLoading(false);
    if (chrome.runtime.lastError) {
        savePopupLog("runtime", chrome.runtime.lastError.message);
        alert(chrome.runtime.lastError.message);
        return;
    }
    if (!response || !response.ok) {
        var message = response?.error || "Extension chạy không thành công.";
        savePopupLog("response", message);
        alert(message);
        return;
    }
    console.log(response);
}

function sendCommand(data, message) {
    setLoading(true, message);
    chrome.runtime.sendMessage(data, handleRuntimeResponse);
}

function sendSheetCommand(data, message) {
    chrome.storage.local.get(SHARED_CONFIG_KEY, function(result) {
        var sharedConfig = result[SHARED_CONFIG_KEY] || {};
        data.linkGGSheet = sharedConfig.sheetUrl || SAVED_SHEET_URL;
        if (!data.linkGGSheet) {
            alert("Chưa có Google Sheet. Mở tab Google Sheet rồi bấm Test connect Google Sheet trước.");
            return;
        }
        sendCommand(data, message);
    });
}

function sendAction(data, message, onSuccess) {
    setLoading(true, message);
    chrome.runtime.sendMessage(data, function(response) {
        setLoading(false);
        if (chrome.runtime.lastError) {
            savePopupLog("runtime", chrome.runtime.lastError.message);
            alert(chrome.runtime.lastError.message);
            return;
        }
        if (!response || !response.ok) {
            var error = response?.error || "Extension chạy không thành công.";
            savePopupLog("response", error);
            alert(error);
            return;
        }
        onSuccess(response);
    });
}

function setLoading(isLoading, message) {
    var loadingBox = document.getElementById("loadingBox");
    var loadingText = document.getElementById("loadingText");
    document.body.classList.toggle("is-loading", Boolean(isLoading));
    if (loadingBox) {
        loadingBox.style.display = isLoading ? "flex" : "none";
    }
    if (loadingText && message) {
        loadingText.textContent = message;
    }
}

function savePopupLog(step, message) {
    chrome.storage.local.get("errorLogs", function(result) {
        var logs = result.errorLogs || [];
        logs.push({
            at: new Date().toISOString(),
            step: step,
            message: String(message || "")
        });
        chrome.storage.local.set({ errorLogs: logs.slice(-50) });
    });
}

function renderLogs() {
    chrome.storage.local.get("errorLogs", function(result) {
        var logs = result.errorLogs || [];
        errorLogs.value = logs.map(function(log) {
            return "[" + log.at + "] " + log.step + ": " + log.message;
        }).join("\n");
        errorLogs.style.display = "block";
    });
}

function initAdminTools() {
    if (!IS_ADMIN || adminToolsInitialized) {
        return;
    }
    adminToolsInitialized = true;

    show_logs_btn.addEventListener("click", renderLogs);

    clear_logs_btn.addEventListener("click", function() {
        chrome.storage.local.remove("errorLogs", function() {
            errorLogs.value = "";
            errorLogs.style.display = "none";
            alert("Đã xóa log lỗi.");
        });
    });

    chrome.storage.local.get(["testAccessToken", "oauthClientId", "oauthClientSecret", "oauthRefreshToken"], function(result) {
        if (result.testAccessToken) {
            testAccessToken.value = result.testAccessToken;
        }
        if (result.oauthClientId) {
            oauthClientId.value = result.oauthClientId;
        }
        if (result.oauthClientSecret) {
            oauthClientSecret.value = result.oauthClientSecret;
        }
        if (result.oauthRefreshToken) {
            oauthRefreshToken.value = result.oauthRefreshToken;
        }
    });

    save_test_token_btn.addEventListener("click", function() {
        var config = {
            testAccessToken: testAccessToken.value.trim(),
            oauthClientId: oauthClientId.value.trim(),
            oauthClientSecret: oauthClientSecret.value.trim(),
            oauthRefreshToken: oauthRefreshToken.value.trim()
        };
        if (!config.testAccessToken && (!config.oauthClientId || !config.oauthClientSecret || !config.oauthRefreshToken)) {
            alert("Nhập access token hoặc đủ client_id/client_secret/refresh_token.");
            return;
        }
        chrome.storage.local.get(SHARED_CONFIG_KEY, function(result) {
            var sharedConfig = result[SHARED_CONFIG_KEY] || getSharedConfigFromInputs();
            sharedConfig.testAccessToken = config.testAccessToken;
            sharedConfig.oauthClientId = config.oauthClientId;
            sharedConfig.oauthClientSecret = config.oauthClientSecret;
            sharedConfig.oauthRefreshToken = config.oauthRefreshToken;
            chrome.storage.local.set({ ...config, [SHARED_CONFIG_KEY]: sharedConfig }, function() {
                alert("Đã lưu token/OAuth test trên máy này.");
            });
        });
    });

    clear_test_token_btn.addEventListener("click", function() {
        chrome.storage.local.get(SHARED_CONFIG_KEY, function(result) {
            var sharedConfig = result[SHARED_CONFIG_KEY] || {};
            sharedConfig.testAccessToken = "";
            sharedConfig.oauthClientId = "";
            sharedConfig.oauthClientSecret = "";
            sharedConfig.oauthRefreshToken = "";
            testAccessToken.value = "";
            oauthClientId.value = "";
            oauthClientSecret.value = "";
            oauthRefreshToken.value = "";
            chrome.storage.local.set({
                [SHARED_CONFIG_KEY]: sharedConfig,
                testAccessToken: "",
                oauthClientId: "",
                oauthClientSecret: "",
                oauthRefreshToken: ""
            }, function() {
                alert("Đã xóa token/OAuth test.");
            });
        });
    });
}

add_title_btn.addEventListener("click", async () => {
    var sheetName = document.querySelector('input#sheetNameTitle').value;
    var columnTitle = document.querySelector('input#columnTitleTitle').value.toUpperCase();
    var columnDescription = document.querySelector('input#columnDescriptionTitle').value.toUpperCase();
    var columnLangID = document.querySelector('input#columnLangIDTitle').value.toUpperCase();
    var data = {
        type:1,
        columnDescription:columnDescription,
        columnLangID:columnLangID,
        columnTitle:columnTitle,
        sheetName:sheetName
    }
    sendSheetCommand(data, "Đang thêm tiêu đề...")
});

update_title_btn.addEventListener("click", async () => {
    var sheetName = document.querySelector('input#sheetNameTitleUpdate').value;
    var columnTitle = document.querySelector('input#columnTitleTitleUpdate').value.toUpperCase();
    var columnDescription = document.querySelector('input#columnDescriptionTitleUpdate').value.toUpperCase();
    var columnLangID = document.querySelector('input#columnLangIDTitleUpdate').value.toUpperCase();
    var columnSubtitle = document.querySelector('input#colTimeSubtitleTitleUpdate').value.toUpperCase();
    var data = {
        type:updateTitleCommandType,
        columnDescription:columnDescription,
        columnLangID:columnLangID,
        columnTitle:columnTitle,
        columnSubtitle:columnSubtitle,
        sheetName:sheetName
    }
    sendSheetCommand(data, updateTitleCommandType === 5 ? "Đang cập nhật tiêu đề và mô tả..." : "Đang cập nhật tiêu đề và phụ đề...")
});

add_all_btn.addEventListener("click", async () => {
    var sheetName = document.querySelector('input#sheetNameAll').value;
    var columnTitle = document.querySelector('input#columnTitleAll').value.toUpperCase();
    var columnDescription = document.querySelector('input#columnDescriptionAll').value.toUpperCase();
    var columnLangID = document.querySelector('input#columnLangIDAll').value.toUpperCase();
    var colTimeSubtitle = document.querySelector('input#colTimeSubtitleAll').value.toUpperCase();
    var data = {
        type:2,
        columnDescription:columnDescription,
        columnLangID:columnLangID,
        columnTitle:columnTitle,
        sheetName:sheetName,
        colTimeSubtitle:colTimeSubtitle
    }
    // var data = ''
    sendSheetCommand(data, "Đang thêm tiêu đề và phụ đề...")
})

add_subtitle_btn.addEventListener("click", async () => {
    // chrome.devtools.network.getHAR(function(result) {
    //     var entries = result.entries; 
    //     Console.warn("entries : " + entries.length);          
    //   });
    var sheetName = document.querySelector('input#sheetNameSubtitle').value;
    var columnSubtitle = document.querySelector('input#columnSubtitle').value.trim().toUpperCase();

    var data = {
        type:3,
        columnSubtitle:columnSubtitle,
        sheetName:sheetName
    }
    // var data = ''
    sendSheetCommand(data, "Đang thêm phụ đề...")
})

add_subtitle_with_lang_btn.addEventListener("click", async () => {
    var sheetName = document.querySelector('input#sheetNameSubtitleWithLang').value;
    var colLangID = document.querySelector('input#columnLangSubtitleWithLang').value.toUpperCase();
    var columnSubtitle = document.querySelector('input#colTimeSubtitleWithLang').value.toUpperCase();
    // var columnSubtitle = document.querySelector('input#columnSubtitle').value.toUpperCase();
    var data = {
        type:4,
        colLangID:colLangID,
        columnSubtitle:columnSubtitle,
        sheetName:sheetName
    }
    // var data = ''
    sendSheetCommand(data, "Đang thêm phụ đề theo ngôn ngữ...")
})


add_Title.addEventListener("click", openAddTitleForm);
add_Title_New_Ytb.addEventListener("click", openAddTitleForm);
add_Subtitle.addEventListener("click", openAddSubtitleForm);
add_Subtitle_With_Lang.addEventListener("click", openAddSubtitleWithLangForm);
add_All.addEventListener("click", openAddAllForm);
update_Title.addEventListener("click", function() { openUpdateTitleForm(6); });
update_Title_New_Ytb.addEventListener("click", function() { openUpdateTitleForm(5); });

function openAddTitleForm() {
    document.getElementById("form_add_title").style.display = "block";

    document.getElementById("form_add_subtitle").style.display = "none";
    document.getElementById("form_add_subtitle_with_lang").style.display = "none";
    document.getElementById("form_add_all").style.display = "none";
    document.getElementById("form_option").style.display = "none";
    document.getElementById("form_update_title").style.display = "none";
}

function openUpdateTitleForm(commandType) {
    updateTitleCommandType = commandType || 6;
    update_title_btn.textContent = updateTitleCommandType === 5 ? "Cập nhật tiêu đề + mô tả" : "Cập nhật";
    document.getElementById("form_add_title").style.display = "none";

    document.getElementById("form_add_subtitle").style.display = "none";
    document.getElementById("form_add_subtitle_with_lang").style.display = "none";
    document.getElementById("form_add_all").style.display = "none";
    document.getElementById("form_option").style.display = "none";
    document.getElementById("form_update_title").style.display = "block";
}
function openAddSubtitleForm() {

    document.getElementById("form_add_subtitle").style.display = "block";
    document.getElementById("form_add_subtitle_with_lang").style.display = "none";
    document.getElementById("form_add_all").style.display = "none";
    document.getElementById("form_add_title").style.display = "none";
    document.getElementById("form_option").style.display = "none";
    document.getElementById("form_update_title").style.display = "none";
}

function openAddSubtitleWithLangForm() {

    document.getElementById("form_add_subtitle").style.display = "none";
    document.getElementById("form_add_subtitle_with_lang").style.display = "block";
    document.getElementById("form_add_all").style.display = "none";
    document.getElementById("form_add_title").style.display = "none";
    document.getElementById("form_option").style.display = "none";
    document.getElementById("form_update_title").style.display = "none";
}

function openAddAllForm() {

    document.getElementById("form_add_all").style.display = "block";
    document.getElementById("form_add_title").style.display = "none";

    document.getElementById("form_add_subtitle").style.display = "none";
    document.getElementById("form_add_subtitle_with_lang").style.display = "none";
    document.getElementById("form_option").style.display = "none";
    document.getElementById("form_update_title").style.display = "none";
}

back_title_btn.addEventListener("click", closeForm);
back_update_title_btn.addEventListener("click", closeForm);
back_subtitle_btn.addEventListener("click", closeForm);
back_subtitle_with_lang_btn.addEventListener("click", closeForm);
back_all_btn.addEventListener("click", closeForm);

function closeForm() {
    document.getElementById("form_add_title").style.display = "none";
    document.getElementById("form_add_subtitle").style.display = "none";
    document.getElementById("form_add_subtitle_with_lang").style.display = "none";
    document.getElementById("form_add_all").style.display = "none";
    document.getElementById("form_option").style.display = "block";
    document.getElementById("form_update_title").style.display = "none";
}

