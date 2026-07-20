// ==========================================================
// AMERICAN DREAM
// COMPLETE REPLACEMENT SCRIPT.JS
// ==========================================================

const pagesTrack = document.getElementById("pages");
const pageElements = Array.from(document.querySelectorAll(".page"));
const pageNumber = document.getElementById("page-number");
const nextButton = document.getElementById("nextButton");

const TOTAL_PAGES = pageElements.length;
const QUESTION_PAGE_INDEX = 3;
const PROJECT_URL = "project.html";
const TRANSITION_DURATION = 1300;

let currentPage = 0;
let isTransitioning = false;
let wheelDelta = 0;
let wheelResetTimer = null;
let touchStartX = 0;
let touchStartY = 0;

/* ==========================================================
   EDITORIAL CONTENT
========================================================== */

function getPageContent(page) {
    return page.querySelector(
        ".title, .editorial, .question-wrapper"
    );
}

function prepareEditorialContent() {
    pageElements.forEach((page, index) => {
        const content = getPageContent(page);

        if (!content) {
            return;
        }

        content.style.transition =
            "opacity 700ms ease, transform 850ms cubic-bezier(0.22, 1, 0.36, 1)";

        if (index === currentPage) {
            content.style.opacity = "1";
            content.style.transform = "translate3d(0, 0, 0)";
        } else {
            content.style.opacity = "0";
            content.style.transform = "translate3d(0, 18px, 0)";
        }
    });
}

function revealCurrentContent() {
    pageElements.forEach((page, index) => {
        const content = getPageContent(page);

        if (!content) {
            return;
        }

        if (index === currentPage) {
            window.setTimeout(() => {
                content.style.opacity = "1";
                content.style.transform = "translate3d(0, 0, 0)";
            }, 180);
        } else {
            content.style.opacity = "0";
            content.style.transform = "translate3d(0, 18px, 0)";
        }
    });
}

/* ==========================================================
   PAGE POSITION
========================================================== */

function updateTrackPosition(animate = true) {
    if (!animate) {
        pagesTrack.style.transition = "none";
    }

    const offset = currentPage * window.innerWidth;

    pagesTrack.style.transform =
        `translate3d(-${offset}px, 0, 0)`;

    if (!animate) {
        requestAnimationFrame(() => {
            pagesTrack.style.transition = "";
        });
    }
}

/* ==========================================================
   NAVIGATION APPEARANCE
========================================================== */

function updateNavigation() {
    pageNumber.textContent =
        `${String(currentPage + 1).padStart(2, "0")} / ${String(TOTAL_PAGES).padStart(2, "0")}`;

    const isQuestion =
        currentPage === QUESTION_PAGE_INDEX;

    const isFinal =
        currentPage === TOTAL_PAGES - 1;

    document.body.classList.toggle(
        "final-page-active",
        isFinal
    );

    nextButton.textContent = "Next →";

    const navigationColor =
        isQuestion ? "#121212" : "#ffffff";

    pageNumber.style.color = navigationColor;
    nextButton.style.color = navigationColor;

    pageNumber.style.opacity =
        isQuestion ? "0.52" : "0.56";

    pageElements.forEach((page, index) => {
        page.setAttribute(
            "aria-hidden",
            index === currentPage ? "false" : "true"
        );
    });
}

/* ==========================================================
   PAGE CHANGE
========================================================== */

function goToPage(index) {
    if (isTransitioning) {
        return;
    }

    if (index < 0 || index >= TOTAL_PAGES) {
        return;
    }

    if (index === currentPage) {
        return;
    }

    isTransitioning = true;
    currentPage = index;

    revealCurrentContent();
    updateTrackPosition();
    updateNavigation();

    window.setTimeout(() => {
        isTransitioning = false;
    }, TRANSITION_DURATION);
}

function nextPage() {
    if (isTransitioning) {
        return;
    }

    if (currentPage === TOTAL_PAGES - 1) {
        window.location.href = PROJECT_URL;
        return;
    }

    goToPage(currentPage + 1);
}

function previousPage() {
    goToPage(currentPage - 1);
}

/* ==========================================================
   BUTTON
========================================================== */

nextButton.addEventListener("click", nextPage);

/* ==========================================================
   KEYBOARD
========================================================== */

document.addEventListener("keydown", (event) => {
    const key = event.key;

    if (
        key === "ArrowRight" ||
        key === "PageDown" ||
        key === "Enter"
    ) {
        event.preventDefault();
        nextPage();
    }

    if (
        key === "ArrowLeft" ||
        key === "PageUp"
    ) {
        event.preventDefault();
        previousPage();
    }

    if (key === " " || key === "Spacebar") {
        event.preventDefault();

        if (event.shiftKey) {
            previousPage();
        } else {
            nextPage();
        }
    }

    if (key === "Home") {
        event.preventDefault();
        goToPage(0);
    }

    if (key === "End") {
        event.preventDefault();
        goToPage(TOTAL_PAGES - 1);
    }
});

/* ==========================================================
   MOUSE WHEEL AND TRACKPAD
========================================================== */

window.addEventListener(
    "wheel",
    (event) => {
        event.preventDefault();

        if (isTransitioning) {
            return;
        }

        const dominantDelta =
            Math.abs(event.deltaX) > Math.abs(event.deltaY)
                ? event.deltaX
                : event.deltaY;

        wheelDelta += dominantDelta;

        window.clearTimeout(wheelResetTimer);

        wheelResetTimer = window.setTimeout(() => {
            wheelDelta = 0;
        }, 180);

        if (Math.abs(wheelDelta) < 45) {
            return;
        }

        if (wheelDelta > 0) {
            nextPage();
        } else {
            previousPage();
        }

        wheelDelta = 0;
    },
    { passive: false }
);

/* ==========================================================
   TOUCH AND SWIPE
========================================================== */

window.addEventListener(
    "touchstart",
    (event) => {
        const touch = event.touches[0];

        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
    },
    { passive: true }
);

window.addEventListener(
    "touchend",
    (event) => {
        const touch = event.changedTouches[0];

        const distanceX =
            touchStartX - touch.clientX;

        const distanceY =
            touchStartY - touch.clientY;

        const isHorizontalSwipe =
            Math.abs(distanceX) > Math.abs(distanceY);

        if (!isHorizontalSwipe) {
            return;
        }

        if (Math.abs(distanceX) < 55) {
            return;
        }

        if (distanceX > 0) {
            nextPage();
        } else {
            previousPage();
        }
    },
    { passive: true }
);

/* ==========================================================
   WINDOW RESIZE
========================================================== */

let resizeTimer = null;

window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);

    resizeTimer = window.setTimeout(() => {
        updateTrackPosition(false);
    }, 100);
});

/* ==========================================================
   INITIALIZE
========================================================== */

prepareEditorialContent();
updateTrackPosition(false);
updateNavigation();