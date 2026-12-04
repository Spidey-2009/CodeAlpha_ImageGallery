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

        return currentCategory === "all" || image.category === currentCategory;

    });
    if (filteredImages.length === 0) {

        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = currentCategory === "uploads"
            ? "You have not uploaded any images yet. Use the upload box above to add some."
            : "No images found.";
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

function addImages(fileList) {

    const files = Array.from(fileList);
    const skipped = [];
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
            id: "upload-" + uploadCounter,
            title: file.name.replace(/\.[^.]+$/, "") || "Untitled",
            category: "uploads",
            description: "Uploaded from your device",
            src: url,
            original: url,
            type: file.type,
            isUpload: true,
            adjust: null
        });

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

    renderGallery();
}

uploadButton.addEventListener("click", function () {

    uploadInput.click();

});

uploadInput.addEventListener("change", function () {

    addImages(uploadInput.files);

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
    addImages(event.dataTransfer.files);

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

    function finish(newSrc) {

        if (image.src !== image.original) {

            URL.revokeObjectURL(image.src);

        }

        image.src = newSrc;

        renderGallery();

        const adjustButton = gallery.querySelector('[data-edit-id="' + image.id + '"]');

        if (adjustButton) {

            adjustButton.focus();

        }
    }

    // Rotate / flip is saved into the picture itself, the sliders are kept as filters
    if (adjust.rotation === 0 && !adjust.flipX && !adjust.flipY) {

        finish(image.original);

        return;
    }

    const canvas = document.createElement("canvas");
    const mimeType = image.type === "image/jpeg" ? "image/jpeg" : "image/png";

    drawImageOnCanvas(canvas, source, adjust, SAVE_SIZE);

    canvas.toBlob(function (blob) {

        finish(blob ? URL.createObjectURL(blob) : image.original);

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
// 17. INITIALIZE APPLICATION
// ============================================
renderGallery();