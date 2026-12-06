"use strict";
// ============================================
// 1. IMAGE DATA
// ============================================
const images = [

    {
        id: 1,
        title: "Mountain Landscape",
        category: "nature",
        description: "Beautiful mountain scenery",

        src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85"
    },

    {
        id: 2,
        title: "Green Forest",
        category: "nature",
        description: "Peaceful forest landscape",

        src: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1000&q=85"
    },

    {
        id: 3,
        title: "Waterfall",
        category: "nature",
        description: "Natural waterfall scenery",

        src: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1000&q=85"
    },

    {
        id: 4,
        title: "Modern Architecture",
        category: "architecture",
        description: "Contemporary building design",

        src: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1000&q=85"
    },

    {
        id: 5,
        title: "Urban Building",
        category: "architecture",
        description: "Modern city architecture",

        src: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85"
    },

    {
        id: 6,
        title: "Architectural Design",
        category: "architecture",
        description: "Creative architectural structure",

        src: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1000&q=85"
    },

    {
        id: 7,
        title: "Computer Technology",
        category: "technology",
        description: "Modern computer technology",

        src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=85"
    },

    {
        id: 8,
        title: "Programming Workspace",
        category: "technology",
        description: "Software development workspace",

        src: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=85"
    },

    {
        id: 9,
        title: "Digital Technology",
        category: "technology",
        description: "Technology and electronics",

        src: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85"
    }
];
// ============================================
// 2. DOM ELEMENTS
// ============================================
const gallery = document.getElementById("image-gallery");
const filterButtons = document.querySelectorAll(".filter-btn");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxCategory = document.getElementById("lightbox-category");
const imageCounter = document.getElementById("image-counter");
const closeButton = document.getElementById("lightbox-close");
const previousButton = document.getElementById("prev-btn");
const nextButton = document.getElementById("next-btn");
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");
const currentYear = document.getElementById("current-year");
const uploadPanel = document.getElementById("upload-panel");
const uploadInput = document.getElementById("image-upload");
const uploadButton = document.getElementById("upload-btn");
const uploadStatus = document.getElementById("upload-status");
const editor = document.getElementById("editor");
const editorCanvas = document.getElementById("editor-canvas");
const editorTitle = document.getElementById("editor-title");
const editorClose = document.getElementById("editor-close");
const adjustSliders = document.querySelectorAll("[data-adjust]");
const rotateLeftButton = document.getElementById("rotate-left-btn");
const rotateRightButton = document.getElementById("rotate-right-btn");
const flipHorizontalButton = document.getElementById("flip-h-btn");
const flipVerticalButton = document.getElementById("flip-v-btn");
const resetButton = document.getElementById("reset-btn");
const cancelButton = document.getElementById("cancel-btn");
const saveButton = document.getElementById("save-btn");
// ============================================
// 3. APPLICATION STATE
// ============================================
let currentCategory = "all";
let filteredImages = [];
let currentIndex = 0;
let previousFocusedElement = null;
let uploadCounter = 0;
let editing = null;
// Upload and editor settings
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/bmp"];
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const PREVIEW_SIZE = 900;
const SAVE_SIZE = 3000;
const DEFAULT_ADJUST = {
    brightness: 100,
    contrast: 100,
    saturation: 100,
    grayscale: 0,
    blur: 0,
    rotation: 0,
    flipX: false,
    flipY: false
};
// ============================================
// 4. RENDER IMAGE GALLERY
// ============================================
function renderGallery() {

    gallery.replaceChildren();
    filteredImages = images.filter(function (image) {

        return matchesFilters(image);

    });
    if (filteredImages.length === 0) {

        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = currentCategory === "uploads"
            ? "You have not uploaded any images yet. Use the upload box above to add some."
            : (currentCategory === "favorites" ? "No favorites yet. Tap the heart on any image." : "No images found.");
        gallery.appendChild(message);

        return;
    }

    filteredImages.forEach(function (image, index) {
        // The wrapper keeps the Adjust / Remove buttons outside the clickable card
        const cell = document.createElement("div");
        cell.className = "gallery-cell";
        const card = document.createElement("article");
        card.className = "gallery-item";
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-label","View " + image.title);
        const img = document.createElement("img");
        img.src = image.src;
        img.alt = image.title;
        img.loading = "lazy";
        img.addEventListener("load", function () { img.classList.add("loaded"); });
        img.addEventListener("error", function () {
            if (img.src !== PLACEHOLDER) { img.src = PLACEHOLDER; }
            img.classList.add("broken", "loaded");
        });
        if (img.complete && img.naturalWidth) { img.classList.add("loaded"); }
        if (image.adjust) {

            img.style.setProperty("--adjust-filter", buildFilter(image.adjust));

        }
        const overlay = document.createElement("div");
        overlay.className = "image-overlay";
        const title = document.createElement("h3");
        title.textContent = image.title;
        const description = document.createElement("p");
        description.textContent = image.description;
        overlay.appendChild(title);
        overlay.appendChild(description);
        card.appendChild(img);
        card.appendChild(overlay);
        // Open lightbox
        card.addEventListener("click", function () {

            openLightbox(index, card);

        });
        // Keyboard accessibility
        card.addEventListener("keydown", function (event) {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();

                openLightbox(index, card);

            }
        });
        cell.appendChild(card);
        cell.appendChild(createHeart(image));
        // Uploaded images can be adjusted or removed
        if (image.isUpload) {

            cell.appendChild(createCardActions(image));

        }
        // Add cell to gallery
        gallery.appendChild(cell);

    });

}
// ============================================
// 5. CATEGORY FILTERING
// ============================================

function setCategory(category) {

    currentCategory = category;
    // Update active button
    filterButtons.forEach(function (item) {

        const isActive = item.dataset.category === category;

        item.classList.toggle("active", isActive);
        item.setAttribute("aria-pressed", String(isActive));

    });
    // Render filtered images
    renderGallery();
}

filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        setCategory(button.dataset.category);

    });

});
// ============================================
// 6. OPEN LIGHTBOX
// ============================================
function openLightbox(index, triggerElement) {

    if (index < 0 || index >= filteredImages.length) {
        return;
    }
    currentIndex = index;
    previousFocusedElement = triggerElement || document.activeElement;
    updateLightbox();
    lightbox.hidden = false;
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeButton.focus();
}
// ============================================
// 7. UPDATE LIGHTBOX CONTENT
// ============================================

function updateLightbox() {
    const image = filteredImages[currentIndex];
    if (!image) {
        return;
    }
    lightboxImage.src = image.src;
    lightboxImage.alt = image.title;
    lightboxImage.style.filter = image.adjust ? buildFilter(image.adjust) : "";
    lightboxTitle.textContent = image.title;
    setLightboxNote("");
    lightboxCategory.textContent = "Category: " + image.category;
    imageCounter.textContent =(currentIndex + 1) +" / " +filteredImages.length;
}
// ============================================
// 8. CLOSE LIGHTBOX
// ============================================
function closeLightbox() {

    if (lightbox.hidden) {
        return;
    }
    lightbox.hidden = true;
    stopSlideshow();
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if ( previousFocusedElement && document.contains(previousFocusedElement)) {

        previousFocusedElement.focus();
    }

}
// ============================================
// 9. NEXT IMAGE
// ============================================
function showNextImage() {

    if (filteredImages.length === 0) {
        return;
    }
    currentIndex = (currentIndex + 1) % filteredImages.length;
    updateLightbox();
}
// ============================================
// 10. PREVIOUS IMAGE
// ============================================
function showPreviousImage() {
    if (filteredImages.length === 0) {
        return;
    }
    currentIndex = (currentIndex - 1 + filteredImages.length) % filteredImages.length;
    updateLightbox();
}
// ============================================
// 11. LIGHTBOX BUTTON EVENTS
// ============================================
closeButton.addEventListener("click", closeLightbox);
nextButton.addEventListener("click", showNextImage);
previousButton.addEventListener("click", showPreviousImage);
// Close when clicking the background
lightbox.addEventListener("click", function (event) {

    if (event.target === lightbox) {

        closeLightbox();

    }
});
// ============================================
// 12. KEYBOARD CONTROLS
// ============================================

document.addEventListener("keydown", function (event) {

    if (!editor.hidden && event.key === "Escape") {

        closeEditor(true);

    }

    if (!lightbox.hidden) {

        if (event.key === "Escape") {

            closeLightbox();

        }

        else if (event.key === "ArrowRight") {

            showNextImage();

        }

        else if (event.key === "ArrowLeft") {

            showPreviousImage();

        }
    }
});
// ============================================
// 13. MOBILE NAVIGATION
// ============================================

function closeMenu() {

    navMenu.classList.remove("active");

    menuToggle.setAttribute("aria-expanded", "false");

}

menuToggle.addEventListener("click", function () {

    const isOpen = navMenu.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded",String(isOpen));

});
document.querySelectorAll(".nav-link").forEach(function (link) {

    link.addEventListener("click", closeMenu);

});

document.addEventListener("click", function (event) {
    if (!navMenu.contains(event.target) && !menuToggle.contains(event.target)) {

        closeMenu();

    }
});
window.addEventListener("resize", function () {
    if (window.innerWidth > 768) {

        closeMenu();

    }
});
// ============================================
// 14. DYNAMIC COPYRIGHT YEAR
// ============================================
currentYear.textContent = new Date().getFullYear();
// ============================================
// 15. UPLOAD LOCAL IMAGES
// ============================================

// Builds a CSS filter string from the adjustment values
function buildFilter(adjust) {

    return "brightness(" + adjust.brightness + "%) " +
           "contrast(" + adjust.contrast + "%) " +
           "saturate(" + adjust.saturation + "%) " +
           "grayscale(" + adjust.grayscale + "%) " +
           "blur(" + adjust.blur + "px)";
}

function showUploadStatus(text, isError) {

    uploadStatus.textContent = text;
    uploadStatus.classList.toggle("error", isError);
}

function addImagesNow(fileList, extraSkipped) {

    const files = Array.from(fileList);
    const skipped = (extraSkipped || []).slice();
    let added = 0;

    if (files.length === 0) {
        return;
    }

    files.forEach(function (file) {

        if (!ALLOWED_TYPES.includes(file.type)) {

            skipped.push(file.name + " (unsupported file type)");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {

            skipped.push(file.name + " (larger than 20 MB)");
            return;
        }

        const url = URL.createObjectURL(file);

        uploadCounter++;

        images.push({
            id: "upload-" + Date.now() + "-" + uploadCounter,
            title: file.name.replace(/\.[^.]+$/, "") || "Untitled",
            category: "uploads",
            description: "Uploaded from your device",
            src: url,
            original: url,
            type: file.type,
            isUpload: true,
            adjust: null
        });
        saveUpload(images[images.length - 1], file, null);

        added++;

    });

    let message = "";

    if (added > 0) {

        message = added + (added === 1 ? " image added." : " images added.");

    }

    if (skipped.length > 0) {

        message += (message ? " " : "") + "Skipped: " + skipped.join(", ") + ".";

    }

    showUploadStatus(message, added === 0);

    if (added > 0) {

        // Show the new images straight away
        setCategory("uploads");

    }
}

function createCardActions(image) {

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const adjustButton = document.createElement("button");
    adjustButton.type = "button";
    adjustButton.className = "card-btn";
    adjustButton.textContent = "Adjust";
    adjustButton.dataset.editId = image.id;
    adjustButton.setAttribute("aria-label", "Adjust " + image.title);
    adjustButton.addEventListener("click", function () {

        openEditor(image, adjustButton);

    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "card-btn remove-btn";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", "Remove " + image.title);
    removeButton.addEventListener("click", function () {

        removeImage(image);

    });

    actions.appendChild(adjustButton);
    actions.appendChild(removeButton);

    return actions;
}

function removeImage(image) {

    // Free the memory used by the uploaded file
    if (image.src !== image.original) {

        URL.revokeObjectURL(image.src);

    }

    URL.revokeObjectURL(image.original);

    images.splice(images.indexOf(image), 1);
    dbDelete(image.id);
    favorites.delete(String(image.id));
    saveFavorites();

    renderGallery();
}

uploadButton.addEventListener("click", function () {

    uploadInput.click();

});

uploadInput.addEventListener("change", function () {

    queueImages(uploadInput.files);

    // Allows choosing the same file again later
    uploadInput.value = "";

});

// Drag and drop
uploadPanel.addEventListener("dragover", function (event) {

    event.preventDefault();
    uploadPanel.classList.add("dragging");

});

uploadPanel.addEventListener("dragleave", function (event) {

    if (!uploadPanel.contains(event.relatedTarget)) {

        uploadPanel.classList.remove("dragging");

    }
});

uploadPanel.addEventListener("drop", function (event) {

    event.preventDefault();
    uploadPanel.classList.remove("dragging");
    queueImages(event.dataTransfer.files);

});

// Stops the browser opening a file that is dropped outside the upload box
window.addEventListener("dragover", function (event) {

    event.preventDefault();

});

window.addEventListener("drop", function (event) {

    event.preventDefault();

});
// ============================================
// 16. ADJUST UPLOADED IMAGES
// ============================================

// Draws the image rotated / flipped onto a canvas (filters are applied with CSS)
function drawImageOnCanvas(canvas, source, adjust, maxSize) {

    const scale = Math.min(1, maxSize / Math.max(source.naturalWidth, source.naturalHeight));
    const width = Math.round(source.naturalWidth * scale);
    const height = Math.round(source.naturalHeight * scale);
    const sideways = adjust.rotation % 180 !== 0;

    // Setting the size also resets the canvas, so transforms never pile up
    canvas.width = sideways ? height : width;
    canvas.height = sideways ? width : height;

    const context = canvas.getContext("2d");

    context.translate(canvas.width / 2, canvas.height / 2);
    context.scale(adjust.flipX ? -1 : 1, adjust.flipY ? -1 : 1);
    context.rotate(adjust.rotation * Math.PI / 180);
    context.drawImage(source, -width / 2, -height / 2, width, height);
}

function updateSliderOutput(slider) {

    slider.parentElement.querySelector("output").textContent = slider.value + slider.dataset.unit;
}

function refreshEditorPreview() {

    drawImageOnCanvas(editorCanvas, editing.source, editing.adjust, PREVIEW_SIZE);
    editorCanvas.style.filter = buildFilter(editing.adjust);
}

function syncEditorControls() {

    adjustSliders.forEach(function (slider) {

        slider.value = editing.adjust[slider.dataset.adjust];
        updateSliderOutput(slider);

    });
}

function openEditor(image, triggerElement) {

    if (editing) {
        return;
    }

    const source = new Image();

    source.onload = function () {

        editing = {
            image: image,
            source: source,
            adjust: Object.assign({}, DEFAULT_ADJUST, image.adjust),
            trigger: triggerElement
        };

        editorTitle.value = image.title;
        syncEditorControls();
        refreshEditorPreview();

        editor.hidden = false;
        editor.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        editorTitle.focus();
    };

    source.onerror = function () {

        showUploadStatus("This image could not be opened for adjusting.", true);

    };

    source.src = image.original;
}

function closeEditor(restoreFocus) {

    if (!editing) {
        return;
    }

    const trigger = editing.trigger;

    editing = null;
    editor.hidden = true;
    editor.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    if (restoreFocus && document.contains(trigger)) {

        trigger.focus();

    }
}

function rotateImage(direction) {

    if (!editing) {
        return;
    }

    // When the image is mirrored, a turn has to go the other way to look right
    const mirrored = editing.adjust.flipX !== editing.adjust.flipY;
    const step = mirrored ? -direction : direction;

    editing.adjust.rotation = (editing.adjust.rotation + step * 90 + 360) % 360;
    refreshEditorPreview();
}

function flipImage(axis) {

    if (!editing) {
        return;
    }

    editing.adjust[axis] = !editing.adjust[axis];
    refreshEditorPreview();
}

function resetEditor() {

    if (!editing) {
        return;
    }

    editing.adjust = Object.assign({}, DEFAULT_ADJUST);
    syncEditorControls();
    refreshEditorPreview();
}

function saveEditor() {

    if (!editing) {
        return;
    }

    const image = editing.image;
    const source = editing.source;
    const adjust = Object.assign({}, editing.adjust);
    const title = editorTitle.value.trim();

    closeEditor(false);

    if (title) {

        image.title = title;

    }

    image.adjust = adjust;

    function finish(newSrc, editedBlob) {

        if (image.src !== image.original) {

            URL.revokeObjectURL(image.src);

        }

        image.src = newSrc;
        saveUpload(image, image.originalBlob, editedBlob);

        renderGallery();

        const adjustButton = gallery.querySelector('[data-edit-id="' + image.id + '"]');

        if (adjustButton) {

            adjustButton.focus();

        }
    }

    // Rotate / flip is saved into the picture itself, the sliders are kept as filters
    if (adjust.rotation === 0 && !adjust.flipX && !adjust.flipY) {

        finish(image.original, null);

        return;
    }

    const canvas = document.createElement("canvas");
    const mimeType = image.type === "image/jpeg" ? "image/jpeg" : "image/png";

    drawImageOnCanvas(canvas, source, adjust, SAVE_SIZE);

    canvas.toBlob(function (blob) {

        finish(blob ? URL.createObjectURL(blob) : image.original, blob || null);

    }, mimeType, 0.92);
}

adjustSliders.forEach(function (slider) {

    slider.addEventListener("input", function () {

        if (!editing) {
            return;
        }

        editing.adjust[slider.dataset.adjust] = Number(slider.value);
        updateSliderOutput(slider);
        editorCanvas.style.filter = buildFilter(editing.adjust);

    });

});

rotateLeftButton.addEventListener("click", function () {

    rotateImage(-1);

});

rotateRightButton.addEventListener("click", function () {

    rotateImage(1);

});

flipHorizontalButton.addEventListener("click", function () {

    flipImage("flipX");

});

flipVerticalButton.addEventListener("click", function () {

    flipImage("flipY");

});

resetButton.addEventListener("click", resetEditor);

saveButton.addEventListener("click", saveEditor);

cancelButton.addEventListener("click", function () {

    closeEditor(true);

});

editorClose.addEventListener("click", function () {

    closeEditor(true);

});

// Close when clicking the background
editor.addEventListener("click", function (event) {

    if (event.target === editor) {

        closeEditor(true);

    }
});

// Pressing Enter in the title box saves
editorTitle.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        event.preventDefault();

        saveEditor();

    }
});
// ============================================
// 16B. EXTRAS: SEARCH, FAVORITES, SAVED UPLOADS, DOWNLOAD, SLIDESHOW, THEME
// ============================================
const PLACEHOLDER = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#1D2940"/>' +
    '<text x="200" y="155" fill="#94A3B8" font-family="Arial" font-size="18" text-anchor="middle">Image unavailable</text></svg>');
const SLIDE_MS = 3500;
let searchQuery = "";
let favorites = new Set();
let slideTimer = null;

try { favorites = new Set(JSON.parse(localStorage.getItem("vs-favorites") || "[]")); } catch (e) { favorites = new Set(); }

function saveFavorites() {
    try { localStorage.setItem("vs-favorites", JSON.stringify(Array.from(favorites))); } catch (e) { /* storage blocked */ }
}

function matchesFilters(image) {
    const inCategory = currentCategory === "all" ||
        (currentCategory === "favorites" ? favorites.has(String(image.id)) : image.category === currentCategory);
    if (!inCategory) { return false; }
    const q = searchQuery.trim().toLowerCase();
    return !q || (image.title + " " + image.description).toLowerCase().includes(q);
}

document.getElementById("search-input").addEventListener("input", function (event) {
    searchQuery = event.target.value;
    renderGallery();
});

function createHeart(image) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "heart-btn";
    function sync() {
        const on = favorites.has(String(image.id));
        button.classList.toggle("on", on);
        button.textContent = on ? "\u2665" : "\u2661";
        button.setAttribute("aria-pressed", String(on));
        button.setAttribute("aria-label", (on ? "Remove from favorites: " : "Add to favorites: ") + image.title);
    }
    sync();
    button.addEventListener("click", function () {
        const key = String(image.id);
        if (favorites.has(key)) { favorites.delete(key); } else { favorites.add(key); }
        saveFavorites();
        if (currentCategory === "favorites") { renderGallery(); } else { sync(); }
    });
    return button;
}

// ---- Saved uploads (IndexedDB) ----
let dbPromise = null;
function openDB() {
    if (!dbPromise) {
        dbPromise = new Promise(function (resolve, reject) {
            const request = indexedDB.open("visualspace", 1);
            request.onupgradeneeded = function () { request.result.createObjectStore("uploads", { keyPath: "id" }); };
            request.onsuccess = function () {
                const db = request.result;
                db.onversionchange = function () { db.close(); dbPromise = null; };
                db.onclose = function () { dbPromise = null; };
                resolve(db);
            };
            request.onerror = function () { dbPromise = null; reject(request.error); };
            request.onblocked = function () { dbPromise = null; reject(new Error("database blocked")); };
        });
    }
    return dbPromise;
}

function dbRun(mode, work) {
    return openDB().then(function (db) {
        return new Promise(function (resolve, reject) {
            const tx = db.transaction("uploads", mode);
            const req = work(tx.objectStore("uploads"));
            tx.oncomplete = function () { resolve(req ? req.result : undefined); };
            tx.onerror = function () { reject(tx.error); };
            tx.onabort = function () { reject(tx.error || new Error("transaction aborted")); };
        });
    });
}

function saveUpload(image, originalBlob, editedBlob) {
    image.originalBlob = originalBlob;
    image.editedBlob = editedBlob;
    image.created = image.created || Date.now();
    return dbRun("readwrite", function (store) {
        return store.put({
            id: image.id, title: image.title, description: image.description, type: image.type,
            adjust: image.adjust, original: originalBlob, edited: editedBlob, created: image.created
        });
    }).catch(function () {
        const note = "\"" + image.title + "\" could not be saved for your next visit (browser storage is full or blocked). It stays until you close the page.";
        if (!uploadStatus.textContent.includes(note)) {
            showUploadStatus((uploadStatus.textContent ? uploadStatus.textContent + " " : "") + note, true);
        }
    });
}

function dbDelete(id) {
    return dbRun("readwrite", function (store) { return store.delete(id); }).catch(function () {});
}

function restoreUploads() {
    return dbRun("readonly", function (store) { return store.getAll(); }).then(function (records) {
        if (!records || records.length === 0) { return; }
        records.sort(function (a, b) { return a.created - b.created; });
        records.forEach(function (rec) {
            const original = URL.createObjectURL(rec.original);
            images.push({
                id: rec.id, title: rec.title, category: "uploads", description: rec.description,
                src: rec.edited ? URL.createObjectURL(rec.edited) : original, original: original,
                type: rec.type, isUpload: true, adjust: rec.adjust,
                originalBlob: rec.original, editedBlob: rec.edited, created: rec.created
            });
        });
        renderGallery();
    }).catch(function () {});
}

// ---- Upload validation: real decode, size limits ----
const MAX_TOTAL_BYTES = 300 * 1024 * 1024;
const MAX_PIXELS = 100 * 1000 * 1000;

function uploadedBytes() {
    return images.reduce(function (sum, item) {
        return sum + (item.isUpload ? ((item.originalBlob && item.originalBlob.size) || 0) + ((item.editedBlob && item.editedBlob.size) || 0) : 0);
    }, 0);
}

async function checkDecodable(file) {
    if (window.createImageBitmap) {
        try {
            const bitmap = await createImageBitmap(file);
            const pixels = bitmap.width * bitmap.height;
            if (bitmap.close) { bitmap.close(); }
            return pixels > MAX_PIXELS ? "huge" : "ok";
        } catch (e) { /* fall back to an image element below */ }
    }
    return new Promise(function (resolve) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = function () { URL.revokeObjectURL(url); resolve(img.naturalWidth * img.naturalHeight > MAX_PIXELS ? "huge" : "ok"); };
        img.onerror = function () { URL.revokeObjectURL(url); resolve("bad"); };
        img.src = url;
    });
}

let uploadQueue = Promise.resolve();
let uploadsRestorePromise = Promise.resolve();

function queueImages(fileList) {
    const files = Array.from(fileList);
    uploadQueue = uploadQueue.then(function () {
        return addImages(files);
    }).catch(function (error) {
        showUploadStatus("Upload could not be completed. Try again.", true);
        console.error("Image upload queue failed:", error);
    });
    return uploadQueue;
}

async function addImages(fileList) {
    const files = Array.from(fileList); // copy first: the input is cleared right after this call
    await uploadsRestorePromise.catch(function () {});
    if (files.length === 0) { return; }
    const good = [], skipped = [];
    let total = uploadedBytes();
    showUploadStatus("Checking images...", false);
    for (const file of files) {
        if (!ALLOWED_TYPES.includes(file.type)) { skipped.push(file.name + " (unsupported file type)"); continue; }
        if (file.size > MAX_FILE_SIZE) { skipped.push(file.name + " (larger than 20 MB)"); continue; }
        if (total + file.size > MAX_TOTAL_BYTES) { skipped.push(file.name + " (300 MB upload limit reached)"); continue; }
        const result = await checkDecodable(file);
        if (result === "bad") { skipped.push(file.name + " (not a valid image)"); continue; }
        if (result === "huge") { skipped.push(file.name + " (dimensions too large)"); continue; }
        total += file.size;
        good.push(file);
    }
    if (good.length > 0) { addImagesNow(good, skipped); }
    else { showUploadStatus("Skipped: " + skipped.join(", ") + ".", true); }
}

// ---- Dialog focus trap (lightbox and editor) ----
document.addEventListener("keydown", function (event) {
    if (event.key !== "Tab") { return; }
    const dialog = !editor.hidden ? editor : (!lightbox.hidden ? lightbox : null);
    if (!dialog) { return; }
    const items = Array.from(dialog.querySelectorAll('button, input, select, textarea, [href], [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) { return !el.disabled && el.getClientRects().length > 0; });
    if (items.length === 0) { event.preventDefault(); return; }
    const first = items[0], last = items[items.length - 1], active = document.activeElement;
    if (!dialog.contains(active)) { event.preventDefault(); first.focus(); }
    else if (event.shiftKey && active === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
});

// ---- Pause the slideshow while the tab is hidden ----
let resumeSlideshow = false;
document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
        if (slideTimer) { resumeSlideshow = true; stopSlideshow(); }
    } else if (resumeSlideshow) {
        resumeSlideshow = false;
        if (!lightbox.hidden) { startSlideshow(); }
    }
});

function setLightboxNote(text) {
    const note = document.getElementById("lightbox-note");
    if (note) { note.textContent = text; }
}

// ---- Lightbox: fallback, download, slideshow, swipe ----
lightboxImage.addEventListener("error", function () {
    if (lightboxImage.src !== PLACEHOLDER) { lightboxImage.src = PLACEHOLDER; }
});

function loadImage(src) {
    return new Promise(function (resolve, reject) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = function () { resolve(img); };
        img.onerror = reject;
        img.src = src;
    });
}

async function downloadImage(image) {
    setLightboxNote("");
    try {
        const adjusted = image.adjust && buildFilter(image.adjust) !== buildFilter(DEFAULT_ADJUST);
        let blob;
        if (adjusted && "filter" in CanvasRenderingContext2D.prototype) {
            const img = await loadImage(image.src);
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const context = canvas.getContext("2d");
            context.filter = buildFilter(image.adjust);
            context.drawImage(img, 0, 0);
            blob = await new Promise(function (resolve) { canvas.toBlob(resolve, "image/jpeg", 0.92); });
        } else {
            blob = await (await fetch(image.src)).blob();
        }
        const ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = (image.title.replace(/[^\w\-]+/g, "_") || "image") + "." + ext;
        link.click();
        setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    } catch (error) {
        window.open(image.src, "_blank", "noopener");
        setLightboxNote("Direct download is not available for this image, so it opened in a new tab (allow pop-ups if nothing appeared). Save it from there.");
    }
}

const downloadButton = document.getElementById("download-btn");
const slideshowButton = document.getElementById("slideshow-btn");
const slideProgress = document.getElementById("slide-progress");

downloadButton.addEventListener("click", function () {
    if (filteredImages[currentIndex]) { downloadImage(filteredImages[currentIndex]); }
});

function restartProgress() {
    slideProgress.classList.remove("running");
    void slideProgress.offsetWidth;
    slideProgress.classList.add("running");
}

function stopSlideshow() {
    clearInterval(slideTimer);
    slideTimer = null;
    slideshowButton.innerHTML = "&#9654; Slideshow";
    slideProgress.classList.remove("running");
}

function startSlideshow() {
    slideshowButton.innerHTML = "&#10074;&#10074; Pause";
    restartProgress();
    slideTimer = setInterval(function () { showNextImage(); restartProgress(); }, SLIDE_MS);
}

slideshowButton.addEventListener("click", function () {
    if (slideTimer) { stopSlideshow(); } else { startSlideshow(); }
});

[nextButton, previousButton].forEach(function (button) {
    button.addEventListener("click", function () {
        if (slideTimer) { stopSlideshow(); startSlideshow(); }
    });
});

let touchStartX = null;
lightbox.addEventListener("touchstart", function (event) { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
lightbox.addEventListener("touchend", function (event) {
    if (touchStartX === null) { return; }
    const dx = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 50) { if (dx < 0) { showNextImage(); } else { showPreviousImage(); } }
});

// ---- Theme toggle and back-to-top ----
const themeToggle = document.getElementById("theme-toggle");
function syncThemeIcon() {
    const light = document.documentElement.dataset.theme === "light";
    themeToggle.innerHTML = light ? "&#9790;" : "&#9728;";
}
themeToggle.addEventListener("click", function () {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("vs-theme", next); } catch (e) {}
    syncThemeIcon();
});
syncThemeIcon();

const backTop = document.getElementById("back-top");
window.addEventListener("scroll", function () { backTop.hidden = window.scrollY < 600; }, { passive: true });
backTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

// ============================================
// 17. INITIALIZE APPLICATION
// ============================================
renderGallery();
uploadsRestorePromise = restoreUploads();
