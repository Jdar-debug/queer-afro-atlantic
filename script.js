// --- OVERLAY CODE (Only runs on the main page) ---
const overlay = document.getElementById('page-overlay');
const frame = document.getElementById('overlay-frame');
const closeBtn = document.getElementById('close-overlay');

if (overlay && frame && closeBtn) {
  function closeOverlay() {
    overlay.style.display = 'none';
    frame.src = '';
  }

  document.querySelectorAll('.popup-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      frame.src = link.href;
      overlay.style.display = 'block';
    });
  });

  closeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    closeOverlay();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.style.display === 'block') {
      closeOverlay();
    }
  });
}

// --- MULTIPLE GALLERIES CODE ---
const galleries = document.querySelectorAll(".gallery-box");

galleries.forEach((gallery) => {
  // Find the image and button specifically INSIDE this gallery container
  const galleryImg = gallery.querySelector(".gallery-img");
  const nextBtn = gallery.querySelector(".next-btn");

  if (galleryImg && nextBtn && galleryImg.dataset.images) {
    const images = galleryImg.dataset.images.split(",").map(item => item.trim());
    let currentIndex = 0;

    function showNextImage() {
      currentIndex = (currentIndex + 1) % images.length;
      galleryImg.src = images[currentIndex];
    }

    // Independent timer for this specific gallery
    let slideInterval = setInterval(showNextImage, 3000);

    // Independent click handler for this specific gallery
    nextBtn.addEventListener("click", () => {
      showNextImage();
      clearInterval(slideInterval);
      slideInterval = setInterval(showNextImage, 3000);
    });
  }
});

// --- WELCOME NOTICE POPUP (Only runs on the main page) ---
const welcomeNotice = document.getElementById('noticePopup');
const welcomeCloseBtn = document.getElementById('closePopup');

if (welcomeNotice && welcomeCloseBtn) {
  if (!sessionStorage.getItem('noticeShown')) {
    welcomeNotice.showModal();
    sessionStorage.setItem('noticeShown', 'true');
  }

  welcomeCloseBtn.addEventListener('click', () => {
    welcomeNotice.close();
  });

  welcomeNotice.addEventListener('click', (e) => {
    if (e.target === welcomeNotice) {
      welcomeNotice.close();
    }
  });
}

// ==========================================
// 2. CONTINUOUS SLIDE PAGE NAVIGATION
// ==========================================
const isInsideIframe = window.self !== window.top;
const prevPageUrl = !isInsideIframe ? document.body.dataset.prevPage : null;
const nextPageUrl = !isInsideIframe ? document.body.dataset.nextPage : null;

// 1. Check if we just slid backward into this page—if so, jump straight to the bottom!
if (!isInsideIframe && sessionStorage.getItem("scrollToBottom") === "true") {
  sessionStorage.removeItem("scrollToBottom");
  window.scrollTo(0, document.documentElement.scrollHeight);
  // Double-check after images finish loading so it stays pinned to the very bottom
  window.addEventListener("load", () => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
}

if (prevPageUrl || nextPageUrl) {
  let prevFrame = null;
  let nextFrame = null;
  let pullDistance = 0;
  let isTransitioning = false;
  let canNavigate = false;
  let resetTimer = null;

  setTimeout(() => {
    canNavigate = true;
  }, 800);

  // Preload previous page AND scroll the preview iframe to its bottom so the seam matches!
  if (prevPageUrl) {
    prevFrame = document.createElement("iframe");
    prevFrame.src = prevPageUrl;
    prevFrame.className = "page-slide-frame";
    prevFrame.style.top = "-100vh";
    prevFrame.addEventListener("load", () => {
      try {
        prevFrame.contentWindow.scrollTo(0, prevFrame.contentDocument.documentElement.scrollHeight);
      } catch (e) {}
    });
    document.body.appendChild(prevFrame);
  }

  // Preload next page at its top
  if (nextPageUrl) {
    nextFrame = document.createElement("iframe");
    nextFrame.src = nextPageUrl;
    nextFrame.className = "page-slide-frame";
    nextFrame.style.top = "100vh";
    document.body.appendChild(nextFrame);
  }

  function updateSlidePosition() {
    if (nextFrame && pullDistance > 0) {
      nextFrame.style.transition = "none";
      nextFrame.style.transform = `translateY(${-pullDistance}px)`;
    } else if (prevFrame && pullDistance < 0) {
      prevFrame.style.transition = "none";
      prevFrame.style.transform = `translateY(${-pullDistance}px)`;
    }
  }

  function snapBack() {
    if (isTransitioning) return;
    pullDistance = 0;
    if (nextFrame) {
      nextFrame.style.transition = "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)";
      nextFrame.style.transform = "translateY(0px)";
    }
    if (prevFrame) {
      prevFrame.style.transition = "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)";
      prevFrame.style.transform = "translateY(0px)";
    }
  }

  function commitSlide(direction) {
    if (isTransitioning) return;
    isTransitioning = true;

    if (direction === "next" && nextFrame) {
      sessionStorage.removeItem("scrollToBottom");
      nextFrame.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
      nextFrame.style.transform = "translateY(-100vh)";
      setTimeout(() => {
        window.location.href = nextPageUrl;
      }, 400);
    } else if (direction === "prev" && prevFrame) {
      // Flag the browser so the incoming previous page opens at its bottom
      sessionStorage.setItem("scrollToBottom", "true");
      prevFrame.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
      prevFrame.style.transform = "translateY(100vh)";
      setTimeout(() => {
        window.location.href = prevPageUrl;
      }, 400);
    }
  }

  // --- DESKTOP: MOUSE WHEEL & TRACKPAD ---
  window.addEventListener("wheel", (event) => {
    if (!canNavigate || isTransitioning) return;

    const atTop = window.scrollY <= 2;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
    const threshold = window.innerHeight * 0.25;

    if (nextFrame && atBottom && event.deltaY > 0) {
      pullDistance += event.deltaY * 0.8;
      updateSlidePosition();
      if (pullDistance >= threshold) commitSlide("next");
    } else if (prevFrame && atTop && event.deltaY < 0) {
      pullDistance += event.deltaY * 0.8;
      updateSlidePosition();
      if (Math.abs(pullDistance) >= threshold) commitSlide("prev");
    } else if (pullDistance !== 0) {
      pullDistance += event.deltaY * 0.8;
      if ((pullDistance < 0 && !prevFrame) || (pullDistance > 0 && !nextFrame)) {
        pullDistance = 0;
      }
      updateSlidePosition();
    }

    clearTimeout(resetTimer);
    resetTimer = setTimeout(snapBack, 250);
  });

  // --- MOBILE: TOUCH DRAG ---
  let touchStartY = 0;
  window.addEventListener("touchstart", (e) => {
    touchStartY = e.touches[0].clientY;
  });

  window.addEventListener("touchmove", (e) => {
    if (!canNavigate || isTransitioning) return;

    const currentY = e.touches[0].clientY;
    const deltaY = touchStartY - currentY;
    const atTop = window.scrollY <= 2;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;

    if ((nextFrame && atBottom && deltaY > 0) || (prevFrame && atTop && deltaY < 0)) {
      pullDistance = deltaY;
      updateSlidePosition();
    }
  });

  window.addEventListener("touchend", () => {
    if (!canNavigate || isTransitioning) return;
    const threshold = window.innerHeight * 0.2;

    if (pullDistance >= threshold && nextFrame) {
      commitSlide("next");
    } else if (pullDistance <= -threshold && prevFrame) {
      commitSlide("prev");
    } else if (pullDistance !== 0) {
      snapBack();
    }
  });
}