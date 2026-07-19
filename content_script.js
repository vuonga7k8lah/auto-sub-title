const addOnlySubtitle = async (value) => {
    return AddOnlySubtitleNewVersion(value);
}

function reportError(step, error) {
    var message = error?.stack || error?.message || String(error || "");
    console.error(step, error);
    return new Promise(function(resolve) {
        chrome.storage.local.get("errorLogs", function(result) {
            var logs = result.errorLogs || [];
            logs.push({ at: new Date().toISOString(), step: step, message: message });
            chrome.storage.local.set({ errorLogs: logs.slice(-50) }, resolve);
        });
    });
}

function clickYtcpButton(element) {
    if (!element) return false;
    var button = element && element.querySelector && element.querySelector("button");
    (button || element)?.click();
    return true;
}

async function getAddTranslationsButton(timeout) {
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while (duration < timeout) {
        var button = document.querySelector("ytcp-button#add-translations-button") ||
            Array.from(document.querySelectorAll("ytcp-button, button")).find(function(el) {
                var text = (el.getAttribute("aria-label") || el.textContent || "").trim();
                return text === "Thêm ngôn ngữ";
            });
        if (button) {
            return button;
        }
        window.scrollTo(0, document.body.scrollHeight);
        document.querySelector("ytgn-video-translations-section")?.scrollIntoView(false);
        await delay(150);
        duration += 150;
    }
    return null;
}

function hoverElement(element) {
    if (!element) return;
    element.setAttribute("is-hovered", "");
    element.isHovered = true;
    element.hovered = true;
    element.scrollIntoView({ block: "center", inline: "nearest" });
    element.focus?.();
    ["mouseenter", "mouseover", "mousemove"].forEach(function(type) {
        element.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window }));
    });
    if (typeof PointerEvent !== "undefined") {
        ["pointerenter", "pointerover", "pointermove"].forEach(function(type) {
            element.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, view: window }));
        });
    }
}

function hoverCell(item, selector) {
    var cell = item.querySelector(selector);
    [item, item.querySelector("#row-container"), cell, cell?.querySelector("ytgn-video-translation-hover-cell"), cell?.querySelector("#cell-container")].forEach(hoverElement);
}

function getTranslationRows() {
    return Array.from(document.querySelectorAll('#table-list ytgn-video-translation-row, ytgn-video-translations-list ytgn-video-translation-row, ytgn-video-translation-row'));
}

function getRowLanguage(item) {
    return (item.querySelector('div.language-text.style-scope.ytgn-video-translation-row, .language-text')?.textContent || "").trim();
}

function isTitleAdded(item) {
    var status = item.querySelector(".metadata-hover-cell-container #status-info, .metadata-hover-cell-container #status-container, ytgn-video-translation-cell-metadata #status-container");
    var date = item.querySelector(".metadata-hover-cell-container #date-with-source-info");
    var text = ((status?.textContent || "") + " " + (date?.textContent || "")).replace(/\s+/g, " ").trim();
    if (!text || text === "-" || text === "–") return false;
    return /đã xuất bản|published|publicado|publicados|\d{1,2}\s+thg|\d{4}/i.test(text) || !/^[-–]$/.test(text);
}

const addAll = async (values) => {
    // var IsVersionOld = await CheckVersion(1000);
    // if (IsVersionOld) {
    //     AddAllOldVersion(values);
    // } else {
    //     AddAllNewVersion(values);
    // }

    return AddAllNewVersion(values);
}
const addOnlySubtitleWithLang = async (values) => {
    // var IsVersionOld = await CheckVersion(1000);
    // if (IsVersionOld) {
    //     AddOnlySubtitleWithLangOldVersion(values);
    // } else {
    //     AddOnlySubtitleWithLangNewVersion(values);
    // }

    return AddOnlySubtitleWithLangNewVersion(values);
}
const addTitle = async (values) => {
    // var IsVersionOld = await CheckVersion(1000);
    // if (IsVersionOld) {
    //     AddTitleOldVersion(values);
    // } else {
    //     AddTitleNewVersion(values);
    // }

    return AddTitleNewVersion(values);
}

const updateTitle = async (values) => {
    console.log(values, "Update title")
    
    // var IsVersionOld = await CheckVersion(1000);
    // if (IsVersionOld) {
    //     AddTitleOldVersion(values);
    // } else {
    //     AddTitleNewVersion(values);
    // }

    return UpdateTitleNewVersion(values);
}

//Old Version

const AddOnlySubtitleOldVersion = async () => {

}
const AddAllOldVersion = async (values) => {
    console.log("Add All Old Version");
    // const delay = ms => new Promise(res => setTimeout(res, ms));
    if (!values.data) {
        alert("Không có dữ liệu Google sheet")
        return false;
    }
    for (const val of values.data) {
        try {
            var addTrans = await getAddTranslationsButton(5000);
            if (!addTrans) {
                result.failed++;
                await reportError("content.addAll", new Error("Không thấy nút thêm ngôn ngữ."));
                continue;
            }
            clickYtcpButton(addTrans);

            if (!val[values.colLangID - 1]) {
                continue;
            }

            var langID = val[values.colLangID - 1];
            var elementLanguage = 'tp-yt-paper-item[test-id=' + langID + ']'
            await waitUntilElement(elementLanguage, 3000)
            var chooseLanguage = document.querySelector(elementLanguage);
            if (!chooseLanguage || chooseLanguage.getAttribute("aria-disabled") === 'true') {
                continue;
            }
            var languageLabel = document.querySelector(elementLanguage + " yt-formatted-string");
            if (!languageLabel) {
                continue;
            }
            var languageText = languageLabel.textContent;

            chooseLanguage.click();
            //button thêm
            var item = await checkItemVisible(languageText, 5000);
            // var isAddTitle = await checkAddTitle(languageText, 5000);

            if (!item) {
                continue;
            }

            var addBtn = item.querySelector("div[class='tablecell-metadata cell-body style-scope ytgn-video-translation-row style-scope ytgn-video-translation-row'] ytcp-button#add-translation");
            addBtn.click();

            await AddOldVersion(val[values.colTitle - 1], val[values.colDescription - 1], languageText);

            if (!val[values.colTimeSubtitle - 1]) {
                continue;
            }

            var subtitle = val[values.colTimeSubtitle - 1];
            var splitTimeSub = subtitle.split(';');

            var dataSub = await createDataSub(splitTimeSub);

            var stringTextFileSub = await createTextInFileSubtitle(dataSub);

            // await waitUntilElementIndex("div[class='tablecell-captions cell-body style-scope ytgn-video-translation-row style-scope ytgn-video-translation-row'] ytcp-button#add-translation", 0, 3000);
            // document.querySelectorAll("div[class='tablecell-captions cell-body style-scope ytgn-video-translation-row style-scope ytgn-video-translation-row'] ytcp-button#add-translation")[0].click();
            var item1 = await checkItemVisible(languageText, 5000);

            await AddSubtitleInAddAllOldVersion(stringTextFileSub, item1);

        } catch (error) {
            await reportError("content", error)
        }
    }

    alert("Thêm tiêu đề xong.")
}
const AddOnlySubtitleWithLangOldVersion = async (value) => {
    if (!value) {
        alert("Không có dữ liệu phụ đề")
        return false;
    }

    var listValue = await getLanguage(value);


    var listItem = document.querySelectorAll('#table-list ytgn-video-translation-row');
    for (const item of listItem) {
        var language = item.querySelector('div.language-text.style-scope.ytgn-video-translation-row').textContent.trim();

        var isAdded = await CheckAddedOldVersion(item, 500);

        if (isAdded) {
            continue;
        }

        for (const value of listValue) {
            if (!value[1]) {
                continue;
            }

            var subtitle = value[1];
            var splitTimeSub = subtitle.split(';');

            var dataSub = await createDataSub(splitTimeSub);

            var stringTextFileSub = await createTextInFileSubtitle(dataSub);

            var languageText = value[0];

            if (language == languageText) {

                item.querySelector("div[class='tablecell-captions cell-body style-scope ytgn-video-translation-row style-scope ytgn-video-translation-row'] ytcp-button#add-translation").click();
                await checkOpenDialog(10000);

                await checkOpenDialog(10000);
                //ytcp-ve #choose-upload-file
                await AddFileSubtitleOldVersion(stringTextFileSub);

                await checkAddSubtitle(5000);

                await checkAddSubtitleSuccess(10000);

                await checkAddTitleSuccess(languageText, 5000);

                break;
            }
        }

    }

    alert("Thêm phụ đề xong.")
}
const AddTitleOldVersion = async (values) => {
    console.log("Add Title");
    // const delay = ms => new Promise(res => setTimeout(res, ms));
    if (!values.data) {
        alert("Không có dữ liệu Google sheet")
        return false;
    }
    for (const val of values.data) {
        try {

            if (!val[values.colLangID - 1]) {
                continue;
            }

            var addTrans = await getAddTranslationsButton(5000);
            if (!addTrans) {
                result.failed++;
                await reportError("content.addAll", new Error("Không thấy nút thêm ngôn ngữ."));
                continue;
            }
            clickYtcpButton(addTrans);

            var langID = val[values.colLangID - 1];
            var elementLanguage = 'tp-yt-paper-item[test-id=' + langID + ']'
            await waitUntilElement(elementLanguage, 3000)
            var chooseLanguage = document.querySelector(elementLanguage);
            if (!chooseLanguage || chooseLanguage.getAttribute("aria-disabled") === 'true') {
                continue;
            }
            var languageLabel = document.querySelector(elementLanguage + " yt-formatted-string");
            if (!languageLabel) {
                continue;
            }
            var languageText = languageLabel.textContent;

            chooseLanguage.click();
            //button thêm
            var item = await checkItemVisible(languageText, 5000);
            // var isAddTitle = await checkAddTitle(languageText, 5000);

            if (!item) {
                continue;
            }

            var addBtn = item.querySelector("div[class='tablecell-metadata cell-body style-scope ytgn-video-translation-row style-scope ytgn-video-translation-row'] ytcp-button#add-translation");
            addBtn.click();

            await AddOldVersion(val[values.colTitle - 1], val[values.colDescription - 1], languageText);


        } catch (error) {
            await reportError("content", error)
        }
    }

    alert("Thêm tiêu đề xong.")
}

const AddOldVersion = async (title, description, languageText) => {
    // nhập tiêu đề vào input
    var item = await GetWrap(languageText, 10000);
    await waitUntilElementVisible("#translated-title > div > textarea", item, 5000);
    var inputTitle = item.querySelector("#translated-title > div > textarea");
    inputTitle.value = title;
    inputTitle.dispatchEvent(new Event('input'));
    // //nhập description
    if (description) {
        await waitUntilElementVisible("#translated-description > div > textarea", item, 5000);
        var inputDescription = item.querySelector("#translated-description > div > textarea");
        inputDescription.value = description;
        inputDescription.dispatchEvent(new Event('input'));
    }

    // //xuất bản
    await waitButtonPublishEnable(item, 10000);
    await checkAddTitleSuccess(languageText, 3000);
}

const AddSubtitleInAddAllOldVersion = async (stringTextFileSub, item) => {
    await waitUntilElementIndex("div[class='tablecell-captions cell-body style-scope ytgn-video-translation-row style-scope ytgn-video-translation-row'] ytcp-button#add-translation", item, 5000);
    item.querySelector("div[class='tablecell-captions cell-body style-scope ytgn-video-translation-row style-scope ytgn-video-translation-row'] ytcp-button#add-translation").click();
    await checkOpenDialog(10000);

    //ytcp-ve #choose-upload-file
    await AddFileSubtitleOldVersion(stringTextFileSub);

    await checkAddSubtitle(5000);

    await checkAddSubtitleSuccess(10000);

}


const AddFileSubtitleOldVersion = async (stringTextFileSub) => {
    var uploadButton = await requireElement("ytcp-ve #choose-upload-file", 10000, "Không thấy nút upload file phụ đề.");
    uploadButton.click();

    var timingRadio = await requireElement("tp-yt-paper-radio-button[name='with-timing']", 5000, "Không thấy lựa chọn phụ đề có timing.");
    var checkRadio = timingRadio.getAttribute('aria-checked');

    if (checkRadio == 'false') {
        timingRadio.click();
    }

    const fileInput = await requireElement("ytve-captions-editor-upload-dialog #captions-file-loader", 5000, "Không thấy input file phụ đề.");
    const myFile = new File([stringTextFileSub], 'myFile.SBV', {
        type: 'text/plain',
        lastModified: new Date(),
    });

    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(myFile);
    fileInput.files = dataTransfer.files;
    fileInput.dispatchEvent(new Event('change'));
}

//New Version
const AddOnlySubtitleNewVersion = async (value) => {
    console.log("Add Only Subtitle");
    if (!value || !value.data || !value.data.length) {
        alert("Không có dữ liệu phụ đề")
        return false;
    }

    var subtitle = null;
    for (const row of value.data) {
        if (row[value.columnSubtitle - 1]) {
            subtitle = row[value.columnSubtitle - 1];
            break;
        }
    }
    if (!subtitle) {
        alert("Không tìm thấy nội dung phụ đề trong Google Sheet")
        return false;
    }
    var dataSub = await createDataSub(subtitle);
    if (!dataSub.length) {
        throw new Error("Không tạo được file phụ đề từ cột đã chọn. Hãy kiểm tra cột có nội dung hoặc timestamp như 00:00: Nội dung.");
    }
    var stringTextFileSub = await createTextInFileSubtitle(dataSub);
    var listItem = document.querySelectorAll('#table-list ytgn-video-translation-row');
    var countSuccess = 0;

    for (const item of listItem) {
        try {
            if (!item || await CheckAdded(item, 500)) {
                continue;
            }
            hoverCell(item, ".captions-hover-cell-container");
            await AddSubtitleInAddAllNewVersion(stringTextFileSub, item);
            countSuccess++;
        } catch (error) {
            await reportError("content", error)
        }
    }

    alert("Thêm phụ đề xong. Số ngôn ngữ đã xử lý: " + countSuccess)
}
const AddAllNewVersion = async (values) => {
    console.log("Add All");
    if (!values.data) {
        alert("Không có dữ liệu Google sheet")
        return false;
    }
    var result = { titleAdded: 0, titleExisting: 0, subtitleAdded: 0, subtitleExisting: 0, skipped: 0, failed: 0 };
    var hasSubtitleColumn = Boolean(values.colTimeSubtitle);
    for (const val of values.data) {
        try {

            if (!val[values.colLangID - 1]) {
                result.skipped++;
                continue;
            }

            var addTrans = await getAddTranslationsButton(5000);
            if (!addTrans) {
                result.failed++;
                await reportError("content.addAll", new Error("Không thấy nút thêm ngôn ngữ."));
                continue;
            }
            clickYtcpButton(addTrans);
            console.log("chooseLanguage")
            var langID = val[values.colLangID - 1];
            var elementLanguage = 'tp-yt-paper-item[test-id=' + langID + ']'
            await waitUntilElement(elementLanguage, 3000);
            console.log("chooseLanguage")
            var chooseLanguage = document.querySelector(elementLanguage);
            console.log(chooseLanguage)
            var languageLabel = document.querySelector(elementLanguage + " yt-formatted-string");
            if (!chooseLanguage || !languageLabel) {
                await closeLanguageDialog();
                result.skipped++;
                continue;
            }
            var languageText = languageLabel.textContent.trim();
            console.log(languageText)
            var item = null;
            if (chooseLanguage.getAttribute("aria-disabled") === 'true') {
                await closeLanguageDialog();
                item = await checkItemVisible(languageText, 3000);
            } else {
                chooseLanguage.click();
                //button thêm
                item = await checkItemVisible(languageText, 5000);
            }

            if (item == null) {
                result.skipped++;
                continue;
            }

            if (val[values.colTitle - 1]) {
                if (isTitleAdded(item)) {
                    result.titleExisting++;
                } else {
                    hoverCell(item, ".metadata-hover-cell-container");
                    if (!await ClickButtonAdd(item, 5000)) {
                        result.failed++;
                        await reportError("content.title.add", new Error("Không thấy nút thêm tiêu đề: " + languageText));
                        continue;
                    }
                    if (!await AddNewVersion(val[values.colTitle - 1], val[values.colDescription - 1], languageText)) {
                        result.failed++;
                        await reportError("content.title.add", new Error("Không publish được tiêu đề: " + languageText));
                        continue;
                    }
                    result.titleAdded++;
                    await delayMs(1000);
                }
            } else {
                result.skipped++;
                await reportError("content.title.skip", "Không có tiêu đề trong sheet: " + languageText);
            }

            if (!hasSubtitleColumn) {
                continue;
            }
            if (!val[values.colTimeSubtitle - 1]) {
                result.skipped++;
                continue;
            }
            if (await CheckAdded(item, 500)) {
                result.subtitleExisting++;
                continue;
            }

            var subtitle = val[values.colTimeSubtitle - 1];
            var splitTimeSub = subtitle.split(';');

            var dataSub = await createDataSub(splitTimeSub);

            var stringTextFileSub = await createTextInFileSubtitle(dataSub);

            await AddSubtitleInAddAllNewVersion(stringTextFileSub, item);
            result.subtitleAdded++;

        } catch (error) {
            result.failed++;
            await reportError("content", error)
        }
    }

    if (!values.silent) {
        alert("Hoàn tất thêm mới. Tiêu đề tạo mới: " + result.titleAdded + ", tiêu đề đã có: " + result.titleExisting + (hasSubtitleColumn ? ", phụ đề tạo mới: " + result.subtitleAdded + ", phụ đề đã có: " + result.subtitleExisting : ", không cấu hình cột phụ đề") + ", bỏ qua: " + result.skipped + ", lỗi: " + result.failed)
    }
    return result;
}
const AddOnlySubtitleWithLangNewVersion = async (value) => {
    console.log("Add Subtitle With Lang");
    if (!value) {
        alert("Không có dữ liệu phụ đề")
        return false;
    }

    var listValue = await getLanguage(value);
    var result = { success: 0, skipped: 0, failed: 0 };

    var listItem = document.querySelectorAll('#table-list ytgn-video-translation-row');
    for (const item of listItem) {
        try {
            if (!item) {
                continue;
            }
            var language = item.querySelector('div.language-text.style-scope.ytgn-video-translation-row').textContent.trim();

            var itemLang = listValue.find(x => x[0] === language);
            if (!itemLang) {
                result.skipped++;
                continue;
            }

            var isAdded = await CheckAdded(item, 500);

            if (isAdded) {
                if (!value.replaceExisting) {
                    result.skipped++;
                    continue;
                }
                var deleted = await DeleteSubtitleNewVersion(item, language);
                if (!deleted) {
                    result.failed++;
                    await reportError("content.subtitle.delete", new Error("Không xóa được phụ đề cũ: " + language));
                    continue;
                }
            }

            hoverCell(item, ".captions-hover-cell-container");
            await ClickButtonAddOnlySubtilte(item, 5000);

            var subtitle = itemLang[1];
            var splitTimeSub = subtitle.split(';');

            var dataSub = await createDataSub(splitTimeSub);

            var stringTextFileSub = await createTextInFileSubtitle(dataSub);

            if(!await checkOpenDialog(5000)){
                result.failed++;
                continue;
            }
            //ytcp-ve #choose-upload-file
            await AddFileSubtitleNewVersion(stringTextFileSub);

            await checkAddSubtitle(5000);

            await checkAddSubtitleSuccess(5000);

            await checkAddTitleSuccess(language, 5000);
            result.success++;
        } catch (error) {
            result.failed++;
            await reportError("content.subtitle.update", error);
        }
    }


    if (!value.silent) {
        alert("Thêm subtitle Youtube xong. Thành công: " + result.success + ", lỗi: " + result.failed + ", bỏ qua: " + result.skipped)
    }
    return result;
}

const DeleteSubtitleNewVersion = async (item, language) => {
    hoverCell(item, ".captions-hover-cell-container");

    var deleteButton = await findDeleteSubtitleButton(item, 1500);
    if (!deleteButton) {
        return false;
    }

    clickYtcpButton(deleteButton);
    await delayMs(2000);
    await clickConfirmDelete(5000);
    return await waitSubtitleRemoved(item, 5000);
}

const DeleteTitleNewVersion = async (item, language) => {
    hoverCell(item, ".metadata-hover-cell-container");

    var deleteButton = await findDeleteTitleButton(item, 1500);
    if (!deleteButton) {
        if (!await clickTitleMenuDelete(item, 3000)) {
            return false;
        }
    } else {
        clickYtcpButton(deleteButton);
    }

    await delayMs(2000);
    await clickConfirmDelete(5000);
    return await waitTitleRemoved(item, 5000);
}

async function clickTitleMenuDelete(item, timeout) {
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while (duration < timeout) {
        hoverCell(item, ".metadata-hover-cell-container");
        var buttons = Array.from(item.querySelectorAll('.metadata-hover-cell-container ytcp-icon-button, ytgn-video-translation-cell-metadata ytcp-icon-button'));
        var menuButton = buttons.find(function(button) {
            var text = (button.id + " " + (button.getAttribute("aria-label") || "") + " " + (button.getAttribute("tooltip-label") || "") + " " + (button.getAttribute("icon") || "")).toLowerCase();
            return /more|menu|overflow|option|action|más|mas|acciones/.test(text);
        }) || buttons.find(function(button) {
            return !/metadata-add|metadata-edit|metadata-delete|captions/i.test(button.id || "");
        });
        if (menuButton) {
            clickYtcpButton(menuButton);
            if (await clickTextMenuItem(["eliminar", "delete", "remove", "xóa", "xoá"], 1500)) {
                return true;
            }
        }
        await delay(150);
        duration += 150;
    }
    return false;
}

async function clickTextMenuItem(labels, timeout) {
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while (duration < timeout) {
        var items = Array.from(document.querySelectorAll('ytcp-text-menu tp-yt-paper-item, tp-yt-paper-listbox tp-yt-paper-item, tp-yt-paper-item'));
        var item = items.find(function(element) {
            var text = (element.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
            return labels.includes(text);
        });
        if (item) {
            item.click();
            return true;
        }
        await delay(100);
        duration += 100;
    }
    return false;
}

async function findDeleteTitleButton(item, timeout) {
    const delay = ms => new Promise(res => setTimeout(res, ms));
    var selectors = [
        '.metadata-hover-cell-container ytcp-icon-button#metadata-delete',
        '.metadata-hover-cell-container ytcp-icon-button#metadata-remove',
        '.metadata-hover-cell-container ytcp-icon-button[aria-label*="Delete"]',
        '.metadata-hover-cell-container ytcp-icon-button[aria-label*="Remove"]',
        '.metadata-hover-cell-container ytcp-icon-button[aria-label*="Xóa"]',
        '.metadata-hover-cell-container ytcp-icon-button[aria-label*="Xoá"]',
        '.metadata-hover-cell-container ytcp-icon-button[tooltip-label*="Xóa"]',
        '.metadata-hover-cell-container ytcp-icon-button[tooltip-label*="Xoá"]',
        '.metadata-hover-cell-container ytcp-icon-button[icon*="delete"]',
        '.metadata-hover-cell-container ytcp-icon-button[icon*="trash"]',
        '.metadata-hover-cell-container ytcp-icon-button[icon*="remove"]',
        'ytgn-video-translation-cell-metadata ytcp-icon-button[aria-label*="Xóa"]',
        'ytgn-video-translation-cell-metadata ytcp-icon-button[tooltip-label*="Xóa"]',
        'ytgn-video-translation-cell-metadata ytcp-icon-button[icon*="delete"]',
        'ytgn-video-translation-cell-metadata ytcp-icon-button[icon*="trash"]',
        'ytgn-video-translation-cell-metadata ytcp-icon-button[icon*="remove"]'
    ];

    let duration = 0;
    while (duration <= (timeout || 0)) {
        hoverCell(item, ".metadata-hover-cell-container");
        for (var i = 0; i < selectors.length; i++) {
            var button = item.querySelector(selectors[i]);
            if (button) {
                return button;
            }
        }
        await delay(100);
        duration += 100;
    }

    return null;
}

async function findDeleteSubtitleButton(item, timeout) {
    const delay = ms => new Promise(res => setTimeout(res, ms));
    var selectors = [
        '.captions-hover-cell-container ytcp-icon-button#captions-delete',
        '.captions-hover-cell-container ytcp-icon-button#captions-remove',
        '.captions-hover-cell-container ytcp-icon-button[aria-label*="Delete"]',
        '.captions-hover-cell-container ytcp-icon-button[aria-label*="Remove"]',
        '.captions-hover-cell-container ytcp-icon-button[aria-label*="Xóa"]',
        '.captions-hover-cell-container ytcp-icon-button[aria-label*="Xoá"]',
        '.captions-hover-cell-container ytcp-icon-button[tooltip-label*="Xóa"]',
        '.captions-hover-cell-container ytcp-icon-button[tooltip-label*="Xoá"]',
        '.captions-hover-cell-container ytcp-icon-button[icon*="delete"]',
        '.captions-hover-cell-container ytcp-icon-button[icon*="trash"]',
        '.captions-hover-cell-container ytcp-icon-button[icon*="remove"]',
        'ytgn-video-translation-cell-captions ytcp-icon-button[aria-label*="Xóa"]',
        'ytgn-video-translation-cell-captions ytcp-icon-button[tooltip-label*="Xóa"]',
        'ytgn-video-translation-cell-captions ytcp-icon-button[icon*="delete"]',
        'ytgn-video-translation-cell-captions ytcp-icon-button[icon*="trash"]',
        'ytgn-video-translation-cell-captions ytcp-icon-button[icon*="remove"]'
    ];

    let duration = 0;
    while (duration <= (timeout || 0)) {
        hoverCell(item, ".captions-hover-cell-container");
        for (var i = 0; i < selectors.length; i++) {
            var button = item.querySelector(selectors[i]);
            if (button) {
                return button;
            }
        }
        await delay(100);
        duration += 100;
    }

    return null;
}

function delayMs(ms) {
    return new Promise(res => setTimeout(res, ms));
}

const clickConfirmDelete = async (timeout) => {
    let duration = 0;
    while (duration < timeout) {
        var buttons = document.querySelectorAll('ytcp-dialog button, ytcp-dialog ytcp-button, tp-yt-paper-dialog button, tp-yt-paper-dialog ytcp-button, button');
        for (const button of buttons) {
            var text = (button.getAttribute('aria-label') || button.textContent || '').trim().toLowerCase();
            if (text === 'delete' || text === 'remove' || text === 'eliminar' || text === 'borrar' || text === 'xóa' || text === 'xoá') {
                clickYtcpButton(button);
                return true;
            }
        }
        await delayMs(100);
        duration += 100;
    }
    return false;
}

const waitSubtitleRemoved = async (item, timeout) => {
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while (duration < timeout) {
        if (!await findDeleteSubtitleButton(item, 0)) {
            return true;
        }
        await delay(200);
        duration += 200;
    }
    return false;
}

const waitTitleRemoved = async (item, timeout) => {
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while (duration < timeout) {
        hoverCell(item, ".metadata-hover-cell-container");
        if (item.querySelector('ytcp-icon-button#metadata-add') || !isTitleAdded(item)) {
            return true;
        }
        await delay(200);
        duration += 200;
    }
    return false;
}

const DeleteAllExistingTranslationsNewVersion = async () => {
    var result = { title: 0, subtitle: 0, skipped: 0, failed: 0 };
    await deleteAllByButton("subtitle", result);
    if (!result.failed) {
        await deleteAllByButton("title", result);
    }
    return result;
}

async function deleteAllByButton(kind, result) {
    const delay = ms => new Promise(res => setTimeout(res, ms));
    var resultKey = kind === "subtitle" ? "subtitle" : "title";
    var step = kind === "subtitle" ? "content.deleteAll.subtitle" : "content.deleteAll.title";
    var guard = 0;

    while (guard < 200) {
        guard++;
        var rows = Array.from(document.querySelectorAll('#table-list ytgn-video-translation-row'));
        var deletedOne = false;

        for (const item of rows) {
            var label = item.querySelector('div.language-text.style-scope.ytgn-video-translation-row');
            var language = (label?.textContent || "").trim();
            var button = kind === "subtitle"
                ? await findDeleteSubtitleButton(item, 120)
                : await findDeleteTitleButton(item, 120);

            if (!button) {
                continue;
            }

            var ok = kind === "subtitle"
                ? await DeleteSubtitleNewVersion(item, language)
                : await DeleteTitleNewVersion(item, language);

            if (ok) {
                result[resultKey]++;
                deletedOne = true;
                await delay(500);
                break;
            }

            result.failed++;
            await reportError(step, new Error("Không xóa được " + (kind === "subtitle" ? "phụ đề" : "tiêu đề") + " cũ: " + language));
            return;
        }

        if (!deletedOne) {
            result.skipped += rows.length ? 0 : 1;
            return;
        }
    }

    result.failed++;
    await reportError("content.deleteAll", new Error("Quá nhiều vòng xóa, dừng để tránh loop."));
}

const ReplaceTitleAndSubtitleNewVersion = async (value) => {
    var listValue = await getLanguageAll(value);
    var result = { title: 0, subtitle: 0, skipped: 0, failed: 0 };
    var listItem = document.querySelectorAll('#table-list ytgn-video-translation-row');

    for (const itemLang of listValue) {
        try {
            var language = itemLang[0];
            var item = Array.from(listItem).find(function(row) {
                var label = row.querySelector('div.language-text.style-scope.ytgn-video-translation-row');
                return label && label.textContent.trim() === language;
            });
            if (!item) {
                result.skipped++;
                await reportError("content.update.skip", "Không thấy ngôn ngữ trên YouTube: " + language);
                continue;
            }

            if (await findDeleteTitleButton(item, 500)) {
                var titleDeleted = await DeleteTitleNewVersion(item, language);
                if (!titleDeleted) {
                    result.failed++;
                    await reportError("content.title.delete", new Error("Không xóa được tiêu đề cũ: " + language));
                    continue;
                }
            } else if (isTitleAdded(item)) {
                result.failed++;
                await reportError("content.title.delete", new Error("Không thấy nút xóa tiêu đề cũ: " + language));
                continue;
            }

            hoverCell(item, ".metadata-hover-cell-container");
            await ClickButtonAdd(item, 5000);
            await AddNewVersion(itemLang[1], itemLang[2], language);
            result.title++;

            if (await CheckAdded(item, 500)) {
                var subtitleDeleted = await DeleteSubtitleNewVersion(item, language);
                if (!subtitleDeleted) {
                    result.failed++;
                    await reportError("content.subtitle.delete", new Error("Không xóa được phụ đề cũ: " + language));
                    continue;
                }
            }

            var dataSub = await createDataSub(itemLang[3].split(';'));
            var stringTextFileSub = await createTextInFileSubtitle(dataSub);
            await AddSubtitleInAddAllNewVersion(stringTextFileSub, item);
            result.subtitle++;
        } catch (error) {
            result.failed++;
            await reportError("content.update.replace", error);
        }
    }

    return result;
}

const UpdateTitleNewVersion = async (value) => {
    console.log("Update title");
    
    if (!value) {
        alert("Không có dữ liệu phụ đề")
        return false;
    }

    var listValue = await getLanguageTitle(value);

    var result = { success: 0, skipped: 0, failed: 0 };
    var listItem = getTranslationRows();
    if (!listItem.length) {
        await reportError("content.title.update", "Không thấy row ngôn ngữ trên YouTube Studio.");
    }
    for (const item of listItem) {
        try {
            if (!item) {
                result.skipped++;
                continue;
            }
            var language = getRowLanguage(item);
            if (!language) {
                result.skipped++;
                continue;
            }

            var itemLang = listValue.find(x => x[0] === language);
            if (!itemLang) {
                result.skipped++;
                continue;
            }

            hoverCell(item, ".metadata-hover-cell-container");
            var titleOpened = isTitleAdded(item)
                ? clickYtcpButton(item.querySelector(".metadata-hover-cell-container #cell-container")) !== false
                : await ClickButtonAdd(item, 5000);
            if (!titleOpened) {
                result.failed++;
                await reportError("content.title.update", new Error("Không mở được tiêu đề: " + language));
                continue;
            }

            if (await AddNewVersion2(itemLang[1], itemLang[2], itemLang[0]) || await AddNewVersion(itemLang[1], itemLang[2], itemLang[0])) {
                result.success++;
            } else {
                result.failed++;
                await reportError("content.title.update", new Error("Không lưu được tiêu đề: " + language));
            }
        } catch (error) {
            result.failed++;
            await reportError("content.title.update", error)
        }

    }


    if (!value.silent) {
        alert("Cập nhật tiêu đề xong. Thành công: " + result.success + ", lỗi: " + result.failed + ", bỏ qua: " + result.skipped)
    }
    return result;
}
const AddTitleNewVersion = async (values) => {
    console.log("Add Title");
    if (!values.data) {
        alert("Không có dữ liệu Google sheet")
        return false;
    }
    var result = { success: 0, skipped: 0, failed: 0 };
    for (const val of values.data) {
        try {

            if (!val[values.colLangID - 1] || !val[values.colTitle - 1]) {
                result.skipped++;
                continue;
            }

            var addTrans = await getAddTranslationsButton(5000);
            if (!addTrans) {
                throw new Error("Không thấy nút thêm ngôn ngữ.");
            }
            clickYtcpButton(addTrans);

            var langID = val[values.colLangID - 1];
            var elementLanguage = 'tp-yt-paper-item[test-id=' + langID + ']'
            await waitUntilElement(elementLanguage, 3000)
            var chooseLanguage = document.querySelector(elementLanguage);
            // console.log(chooseLanguage)
            if (!chooseLanguage || chooseLanguage.getAttribute("aria-disabled") == 'true') {
                await closeLanguageDialog();
                result.skipped++;
                continue;
            }
            var languageLabel = document.querySelector(elementLanguage + " yt-formatted-string");
            if (!languageLabel) {
                await closeLanguageDialog();
                result.skipped++;
                continue;
            }
            var languageText = languageLabel.textContent.trim();
            // console.log(languageText)
            chooseLanguage.click();

            const languageDialog = await waitForElement('ytcp-dialog#language-dialog, ytgn-language-dialog', 3000);
            if(languageDialog){
              if (await AddNewVersion2(val[values.colTitle - 1], val[values.colDescription - 1], languageText)) {
                  result.success++;
              } else {
                  result.failed++;
              }
            }else{
                var item = await checkItemVisible(languageText, 5000);
                if (item != null) {
                    // console.log(item.querySelector('.metadata-hover-cell-container.remove-default-style.style-scope.ytgn-video-translation-cell-metadata ytgn-video-translation-hover-cell'));
                    // item.querySelector('.metadata-hover-cell-container.remove-default-style.style-scope.ytgn-video-translation-cell-metadata ytgn-video-translation-hover-cell').setAttribute("is-hovered", "");
                    hoverCell(item, ".metadata-hover-cell-container");
                    if (await ClickButtonAdd(item, 5000) && await AddNewVersion(val[values.colTitle - 1], val[values.colDescription - 1], languageText)) {
                        result.success++;
                    } else {
                        result.failed++;
                    }
    
                } else {
                    result.skipped++;
                }
            }

        } catch (error) {
            result.failed++;
            await reportError("content", error)
        }
    }

    alert("Thêm tiêu đề + mô tả xong. Thành công: " + result.success + ", bỏ qua: " + result.skipped + ", lỗi: " + result.failed)
}

const UpdateNewVersion = async (title, description, languageText) => {
    var item = await GetWrap(languageText, 10000);
    if (!item) return false;
    var inputTitle = await waitUntilElementVisible("#translated-title > div > textarea", item, 5000);
    if (!inputTitle) return false;
    inputTitle.value = title;
    inputTitle.dispatchEvent(new Event('input'));
    // //nhập description
    if (description) {
        var inputDescription = await waitUntilElementVisible("#translated-description > div > textarea", item, 5000);
        if (!inputDescription) return false;
        inputDescription.value = description;
        inputDescription.dispatchEvent(new Event('input'));
    }
    // //xuất bản
    if (!await waitButtonPublishEnable(item, 10000)) return false;
    await checkAddTitleSuccess(languageText, 3000);
    return true;
}

const AddNewVersion = async (title, description, languageText) => {
    var item = await GetWrap(languageText, 10000);
    if (!item) return false;
    var inputTitle = await waitUntilElementVisible("#translated-title > div > textarea", item, 5000);
    if (!inputTitle) return false;
    inputTitle.value = title;
    inputTitle.dispatchEvent(new Event('input'));
    // //nhập description
    if (description) {
        var inputDescription = await waitUntilElementVisible("#translated-description > div > textarea", item, 5000);
        if (!inputDescription) return false;
        inputDescription.value = description;
        inputDescription.dispatchEvent(new Event('input'));
    }
    // //xuất bản
    if (!await waitButtonPublishEnable(item, 10000)) return false;
    return await waitTitleSaved(languageText, 8000);
}

const waitTitleSaved = async (languageText, timeout) => {
    const delay = ms => new Promise(res => setTimeout(res, ms));
    let duration = 0;
    while (duration < timeout) {
        var item = await checkItemVisible(languageText, 300);
        if (item && isTitleAdded(item)) {
            return true;
        }
        await delay(200);
        duration += 500;
    }
    return false;
}

const AddNewVersion2 = async (title, description, languageText) => {
     let inputTitle = await waitForElement("#metadata-title-container #textbox", 5000);
     if (!inputTitle) return false;
     setEditableText(inputTitle, title);
     // //nhập description
     if (description) {
        var inputDescription = await waitForElement("#metadata-description-container #textbox", 5000);
        if (!inputDescription) return false;
        setEditableText(inputDescription, description);
    }

    // //xuất bản
    if (!await waitButtonPublishEnable2(document, 10000)) return false;
    await checkAddTitleSuccess(languageText, 3000);
    return true;
}

function setEditableText(element, text) {
    element.focus();
    element.textContent = text || "";
    element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: text || "" }));
}

const simulatePaste = async (element, text, delay = 100) => {
    await new Promise(resolve => setTimeout(resolve, delay)); // Đợi trước khi paste

    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', text);

    const pasteEvent = new ClipboardEvent('paste', {
        clipboardData,
        bubbles: true,
        cancelable: true,
    });

    element.focus();
    element.dispatchEvent(pasteEvent);
};

const AddSubtitleInAddAllNewVersion = async (stringTextFileSub, item) => {
    if (item != null) {
        hoverCell(item, ".captions-hover-cell-container");
        // item.querySelectorAll('ytgn-video-translation-hover-cell')[2].setAttribute("is-hovered", "");
        await ClickButtonAddOnlySubtilte(item, 5000);
    }

    await checkOpenDialog(10000);

    //ytcp-ve #choose-upload-file
    await AddFileSubtitleNewVersion(stringTextFileSub);

    await checkAddSubtitle(5000);

    await checkAddSubtitleSuccess(10000);
}

const AddFileSubtitleNewVersion = async (stringTextFileSub) => {
    var uploadButton = await requireElement("ytcp-ve #choose-upload-file", 10000, "Không thấy nút upload file phụ đề.");
    uploadButton.click();

    var timingRadio = await requireElement("tp-yt-paper-radio-button[name='with-timing']", 5000, "Không thấy lựa chọn phụ đề có timing.");
    var checkRadio = timingRadio.getAttribute('aria-checked');

    if (checkRadio == 'false') {
        timingRadio.click();
    }

    const fileInput = await requireElement("ytve-captions-editor-upload-dialog #captions-file-loader", 5000, "Không thấy input file phụ đề.");
    const myFile = new File([stringTextFileSub], 'myFile.SBV', {
        type: 'text/plain',
        lastModified: new Date(),
    });

    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(myFile);
    fileInput.files = dataTransfer.files;
    fileInput.dispatchEvent(new Event('change'));
}

async function requireElement(selector, timeout, message) {
    var element = await waitUntilElement(selector, timeout);
    if (!element) {
        throw new Error(message + " Selector: " + selector);
    }
    return element;
}

async function closeLanguageDialog() {
    var backdrop = document.querySelector('tp-yt-iron-overlay-backdrop.opened');
    if (backdrop) {
        backdrop.click();
        await new Promise(resolve => setTimeout(resolve, 100));
        return;
    }
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await new Promise(resolve => setTimeout(resolve, 100));
}

//get language
const getLanguage = async (value) => {
    var addTrans = await getAddTranslationsButton(5000);
    if (!addTrans) {
        throw new Error("Không thấy nút thêm ngôn ngữ.");
    }
    clickYtcpButton(addTrans);

    var listValue = []

    for (const val of value?.data) {

        try {
            if (!val[value.colLangID - 1]) {
                continue;
            }

            if (!val[value.columnSubtitle - 1]) {
                continue;
            }

            var langID = val[value.colLangID - 1];
            var elementLanguage = 'tp-yt-paper-item[test-id=' + langID + ']'
            var languageItem = await waitUntilElement(elementLanguage, 3000)
            var label = languageItem && languageItem.querySelector("yt-formatted-string");
            if (!label) {
                continue;
            }
            var languageText = label.textContent.trim();
            var arrayLang = [languageText, val[value.columnSubtitle - 1]]
            listValue[listValue.length] = arrayLang
        } catch (error) { await reportError("content", error) }
    }

    await closeLanguageDialog();

    return listValue;
}

const getLanguageTitle = async (value) => {
    var addTrans = await getAddTranslationsButton(5000);
    if (!addTrans) {
        throw new Error("Không thấy nút thêm ngôn ngữ.");
    }
    clickYtcpButton(addTrans);
    var listValue = []

    for (const val of value?.data) {

        try {
            if (!val[value.colLangID - 1]) {
                continue;
            }

            if (!val[value.colTitle - 1]) {
                continue;
            }

            var langID = val[value.colLangID -1];
            var elementLanguage = 'tp-yt-paper-item[test-id=' + langID + ']'
            var languageItem = await waitUntilElement(elementLanguage, 3000)
            var label = languageItem && languageItem.querySelector("yt-formatted-string");
            if (!label) {
                continue;
            }
            var languageText = label.textContent.trim();
            var arrayLang = [languageText, val[value.colTitle - 1], val[value.colDescription - 1]]
            listValue[listValue.length] = arrayLang
        } catch (error) { await reportError("content", error) }
    }

    await closeLanguageDialog();

    return listValue;
}

const getLanguageAll = async (value) => {
    var addTrans = await getAddTranslationsButton(5000);
    if (!addTrans) {
        throw new Error("Không thấy nút thêm ngôn ngữ.");
    }
    clickYtcpButton(addTrans);
    var listValue = [];

    for (const val of value?.data) {
        try {
            if (!val[value.colLangID - 1] || !val[value.colTitle - 1] || !val[value.columnSubtitle - 1]) {
                continue;
            }

            var langID = val[value.colLangID - 1];
            var elementLanguage = 'tp-yt-paper-item[test-id=' + langID + ']'
            var languageItem = await waitUntilElement(elementLanguage, 3000)
            var label = languageItem && languageItem.querySelector("yt-formatted-string");
            if (!label) {
                continue;
            }
            var languageText = label.textContent.trim();
            listValue.push([languageText, val[value.colTitle - 1], val[value.colDescription - 1], val[value.columnSubtitle - 1]]);
        } catch (error) { await reportError("content", error) }
    }

    await closeLanguageDialog();

    return listValue;
}

chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (!request || !request.__subtitleYoutubeCommand) {
        return;
    }
    runSubtitleCommand(request)
        .then(sendResponse)
        .catch(async function(error) {
            await reportError("content.run", error);
            alert(error.message);
            sendResponse({ ok: false, step: "content.run", error: error.stack || error.message });
        });
    return true;
});

async function runSubtitleCommand(val) {
    try {
        val.forceRefresh = true;
        var data = await getValuesFromGoogleSheet(val);
        if (!data || !data.length) {
            throw new Error("Không có dữ liệu Google sheet");
        }
        console.log(data);
        var sheetColumns = detectSheetColumns(data);
        if (sheetColumns.hasHeader) {
            data = data.slice(1);
        }
        await reportError("sheet.columns", "lang=" + (val.columnLangID || val.colLangID || sheetColumns.language || "") + ", title=" + (val.columnTitle || sheetColumns.title || "") + ", desc=" + (val.columnDescription || sheetColumns.description || "") + ", sub=" + (val.columnSubtitle || val.colTimeSubtitle || sheetColumns.subtitle || "") + ", rows=" + data.length + ", first=" + JSON.stringify((data[0] || []).slice(0, 8)));

        if (val.type == 1) {
            var colTitle = getColumnIndex(val.columnTitle, sheetColumns.title);
            var colDescription = getColumnIndex(val.columnDescription, sheetColumns.description);
            var colLangID = getColumnIndex(val.columnLangID, sheetColumns.language);
            requireColumns({ "Cột mã ngôn ngữ": colLangID, "Cột tiêu đề": colTitle });
            await addTitle({
                colTitle: colTitle,
                colDescription: colDescription,
                colLangID: colLangID,
                data: data
            });
        }

        if (val.type == 5) {
            var colTitleUpdate = getColumnIndex(val.columnTitle, sheetColumns.title);
            var colDescriptionUpdate = getColumnIndex(val.columnDescription, sheetColumns.description);
            var colLangIDUpdate = getColumnIndex(val.columnLangID, sheetColumns.language);
            requireColumns({ "Cột mã ngôn ngữ": colLangIDUpdate, "Cột tiêu đề": colTitleUpdate });
            await updateTitle({
                colTitle: colTitleUpdate,
                colDescription: colDescriptionUpdate,
                colLangID: colLangIDUpdate,
                data: data
            });
        }

        if (val.type == 2) {
            var colTitleAll = getColumnIndexPreferHeader(val.columnTitle, sheetColumns.title);
            var colDescriptionAll = getColumnIndexPreferHeader(val.columnDescription, sheetColumns.description);
            var colLangIDAll = getColumnIndexPreferHeader(val.columnLangID, sheetColumns.language);
            var colTimeSubtitle = getColumnIndexPreferHeader(val.colTimeSubtitle, sheetColumns.subtitle);
            requireColumns({ "Cột mã ngôn ngữ": colLangIDAll, "Cột tiêu đề": colTitleAll });
            await reportError("sheet.columns.resolved", "type=addAll lang=" + colLangIDAll + ", title=" + colTitleAll + ", desc=" + colDescriptionAll + ", sub=" + colTimeSubtitle);
            await addAll({
                colTitle: colTitleAll,
                colDescription: colDescriptionAll,
                colLangID: colLangIDAll,
                colTimeSubtitle: colTimeSubtitle,
                data: data
            });
        }

        if (val.type == 3) {
            var columnSubtitleOnly = getColumnIndex(
                val.columnSubtitle,
                sheetColumns.subtitle || sheetColumns.description || (data[0]?.length === 1 ? 1 : undefined)
            );
            requireColumns({ "Cột phụ đề": columnSubtitleOnly });
            await addOnlySubtitle({
                columnSubtitle: columnSubtitleOnly,
                data: data
            });
        }

        if (val.type == 4) {
            var columnSubtitle = getColumnIndex(val.columnSubtitle, sheetColumns.subtitle);
            var colLangID = getColumnIndex(val.colLangID, sheetColumns.language);
            requireColumns({ "Cột mã ngôn ngữ": colLangID, "Cột phụ đề": columnSubtitle });
            await addOnlySubtitleWithLang({
                columnSubtitle: columnSubtitle,
                colLangID: colLangID,
                data: data
            });
        }

        if (val.type == 6) {
            var colTitleUpdateAll = getColumnIndexPreferHeader(val.columnTitle, sheetColumns.title);
            var colDescriptionUpdateAll = getColumnIndexPreferHeader(val.columnDescription, sheetColumns.description);
            var colLangIDUpdateAll = getColumnIndexPreferHeader(val.columnLangID, sheetColumns.language);
            var columnSubtitleUpdateAll = getColumnIndexPreferHeader(val.columnSubtitle, sheetColumns.subtitle);
            requireColumns({
                "Cột mã ngôn ngữ": colLangIDUpdateAll,
                "Cột tiêu đề": colTitleUpdateAll
            });
            await reportError("sheet.columns.resolved", "type=update lang=" + colLangIDUpdateAll + ", title=" + colTitleUpdateAll + ", desc=" + colDescriptionUpdateAll + ", sub=" + columnSubtitleUpdateAll);
            if (!confirmUpdateSheetPreview(data, {
                lang: colLangIDUpdateAll,
                title: colTitleUpdateAll,
                description: colDescriptionUpdateAll,
                subtitle: columnSubtitleUpdateAll
            })) {
                alert("Đã hủy cập nhật.");
                return { ok: true, cancelled: true };
            }
            var deleteResult = await DeleteAllExistingTranslationsNewVersion();
            if (deleteResult.failed) {
                throw new Error("Chưa xóa hết dữ liệu cũ. Đã xóa tiêu đề: " + deleteResult.title + ", phụ đề: " + deleteResult.subtitle + ", lỗi: " + deleteResult.failed + ". Xem log lỗi để biết ngôn ngữ chưa xóa được.");
            }
            var addResult = await AddAllNewVersion({
                colTitle: colTitleUpdateAll,
                colDescription: colDescriptionUpdateAll,
                colLangID: colLangIDUpdateAll,
                colTimeSubtitle: columnSubtitleUpdateAll,
                data: data,
                silent: true
            });
            alert("Hoàn tất cập nhật. Đã xóa tiêu đề: " + deleteResult.title + ", phụ đề: " + deleteResult.subtitle + ". Tiêu đề tạo mới: " + addResult.titleAdded + ", tiêu đề đã có: " + addResult.titleExisting + (columnSubtitleUpdateAll ? ", phụ đề tạo mới: " + addResult.subtitleAdded + ", phụ đề đã có: " + addResult.subtitleExisting : ", không cấu hình cột phụ đề") + ", lỗi: " + (deleteResult.failed + addResult.failed) + ", bỏ qua: " + (deleteResult.skipped + addResult.skipped));
        }

        return { ok: true };
    } catch (error) {
        await reportError("content.run", error);
        alert(error.message);
        return { ok: false, step: "content.run", error: error.stack || error.message };
    }
}

function getColumnIndex(input, fallback) {
    var value = String(input || "").trim().toUpperCase();
    if (!value) return fallback;
    return /^[A-Z]{1,3}$/.test(value) ? indexColumnSheet(value) : fallback;
}

function getColumnIndexPreferHeader(input, fallback) {
    return fallback || getColumnIndex(input, fallback);
}

function confirmUpdateSheetPreview(rows, columns) {
    var preview = rows.slice(0, 10).map(function(row, index) {
        return [
            (index + 1) + ". lang: " + previewCell(row[columns.lang - 1]),
            "title: " + previewCell(row[columns.title - 1]),
            "desc: " + previewCell(row[columns.description - 1]),
            "sub: " + (columns.subtitle ? previewCell(row[columns.subtitle - 1]) : "(không dùng)")
        ].join("\n");
    }).join("\n\n");

    return confirm(
        "Kiểm tra dữ liệu Google Sheet trước khi cập nhật.\n" +
        "Cột: lang=" + columns.lang + ", title=" + columns.title + ", desc=" + columns.description + ", sub=" + (columns.subtitle || "(không dùng)") + "\n\n" +
        preview +
        "\n\nOK = xóa dữ liệu cũ và insert mới. Cancel = dừng."
    );
}

function previewCell(value) {
    var text = String(value || "").replace(/\s+/g, " ").trim();
    return text.length > 160 ? text.slice(0, 160) + "..." : text;
}

function requireColumns(columns) {
    var missing = Object.keys(columns).filter(function(name) {
        return !columns[name];
    });
    if (missing.length) {
        throw new Error("Không tự nhận diện được " + missing.join(", ") + ". Hãy nhập chữ cột thủ công, ví dụ D cho file này, hoặc đặt header hàng đầu là: language, title, description, subtitle.");
    }
}

function detectSheetColumns(rows) {
    var header = rows[0] || [];
    var result = {
        language: findColumn(header, ["language", "language id", "lang", "lang id", "locale", "ma ng", "ma ngon", "ma ngon ngu", "ngon ngu"]),
        title: findColumn(header, ["title", "tieu de"]),
        description: findColumn(header, ["description", "desc", "mo ta"]),
        subtitle: findColumn(header, ["subtitle", "sub", "caption", "captions", "phu de", "time subtitle", "thoi gian phu de"])
    };
    result.hasHeader = Boolean(result.language || result.title || result.description || result.subtitle);
    return result;
}

function findColumn(header, names) {
    for (var i = 0; i < header.length; i++) {
        var current = normalizeHeader(header[i]);
        if (names.includes(current)) {
            return i + 1;
        }
    }
    return undefined;
}

function normalizeHeader(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ");
}
