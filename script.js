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
// 2. 100% MANUAL SCROLL-DRIVEN PAGE SLIDE
// ==========================================
const isInsideIframe = window.self !== window.top;
const prevPageUrl = !isInsideIframe ? document.body.dataset.prevPage : null;
const nextPageUrl = !isInsideIframe ? document.body.dataset.nextPage : null;

// Open at the bottom if we just slid backward from the next page
if (!isInsideIframe && sessionStorage.getItem("scrollToBottom") === "true") {
  sessionStorage.removeItem("scrollToBottom");
  window.scrollTo(0, document.documentElement.scrollHeight);
  window.addEventListener("load", () => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
}

if (prevPageUrl || nextPageUrl) {
  let prevFrame = null;
  let nextFrame = null;
  let pullDistance = 0; // Positive = Next page sliding up; Negative = Prev page sliding down
  let isTransitioning = false;
  let canNavigate = false;

  // Brief cooldown on load so leftover trackpad momentum from the previous page doesn't keep scrolling
  setTimeout(() => {
    canNavigate = true;
  }, 400);

  if (prevPageUrl) {
    prevFrame = document.createElement("iframe");
    prevFrame.src = prevPageUrl;
    prevFrame.className = "page-slide-frame";
    prevFrame.style.top = "-100%";
    prevFrame.addEventListener("load", () => {
      try {
        prevFrame.contentWindow.scrollTo(0, prevFrame.contentDocument.documentElement.scrollHeight);
      } catch (e) {}
    });
    document.body.appendChild(prevFrame);
  }

  if (nextPageUrl) {
    nextFrame = document.createElement("iframe");
    nextFrame.src = nextPageUrl;
    nextFrame.className = "page-slide-frame";
    nextFrame.style.top = "100%";
    document.body.appendChild(nextFrame);
  }

  function updateSlidePosition() {
    // Moves the current page up/down in sync with the incoming page so they never overlap!
    document.body.style.transition = "none";
    document.body.style.transform = `translateY(${-pullDistance}px)`;

    if (nextFrame) {
      const nextY = pullDistance > 0 ? -pullDistance : 0;
      nextFrame.style.transition = "none";
      nextFrame.style.transform = `translateY(${nextY}px)`;
    }
    if (prevFrame) {
      const prevY = pullDistance < 0 ? -pullDistance : 0;
      prevFrame.style.transition = "none";
      prevFrame.style.transform = `translateY(${prevY}px)`;
    }
  }

  // Only triggers once you have manually scrolled the incoming page all the way to 100%
  function completeHandoff(direction) {
    if (isTransitioning) return;
    isTransitioning = true;

    if (direction === "next" && nextFrame) {
      sessionStorage.removeItem("scrollToBottom");
      window.location.href = nextPageUrl;
    } else if (direction === "prev" && prevFrame) {
      sessionStorage.setItem("scrollToBottom", "true");
      window.location.href = prevPageUrl;
    }
  }

  // --- DESKTOP: MOUSE WHEEL & TRACKPAD ---
  window.addEventListener("wheel", (event) => {
    if (!canNavigate || isTransitioning) return;

    const atTop = window.scrollY <= 2;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
    const fullScreen = window.innerHeight;
    const scrollSpeed = 0.7; // Adjust to 1.0 for exact 1:1 pixel speed, or 0.5 for slower

    // 1. Currently in-between pages: move freely up or down with the wheel
    if (pullDistance > 0 && nextFrame) {
      event.preventDefault();
      pullDistance = Math.min(fullScreen, Math.max(0, pullDistance + event.deltaY * scrollSpeed));
      updateSlidePosition();
      if (pullDistance >= fullScreen) completeHandoff("next");
    } 
    else if (pullDistance < 0 && prevFrame) {
      event.preventDefault();
      pullDistance = Math.max(-fullScreen, Math.min(0, pullDistance + event.deltaY * scrollSpeed));
      updateSlidePosition();
      if (Math.abs(pullDistance) >= fullScreen) completeHandoff("prev");
    }
    // 2. Starting to pull UP the next page from the bottom
    else if (nextFrame && atBottom && event.deltaY > 0) {
      event.preventDefault();
      pullDistance = Math.min(fullScreen, event.deltaY * scrollSpeed);
      updateSlidePosition();
    }
    // 3. Starting to pull DOWN the previous page from the top
    else if (prevFrame && atTop && event.deltaY < 0) {
      event.preventDefault();
      pullDistance = Math.max(-fullScreen, event.deltaY * scrollSpeed);
      updateSlidePosition();
    }
  }, { passive: false });

  // --- MOBILE: TOUCH DRAG ---
  let touchStartY = 0;
  let initialPull = 0;

  window.addEventListener("touchstart", (e) => {
    touchStartY = e.touches[0].clientY;
    initialPull = pullDistance;
  });

  window.addEventListener("touchmove", (e) => {
    if (!canNavigate || isTransitioning) return;

    const currentY = e.touches[0].clientY;
    const deltaY = touchStartY - currentY;
    const atTop = window.scrollY <= 2;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
    const fullScreen = window.innerHeight;

    if (initialPull > 0 || (nextFrame && atBottom && deltaY > 0)) {
      pullDistance = Math.min(fullScreen, Math.max(0, initialPull + deltaY));
      updateSlidePosition();
      if (pullDistance >= fullScreen) completeHandoff("next");
    } else if (initialPull < 0 || (prevFrame && atTop && deltaY < 0)) {
      pullDistance = Math.max(-fullScreen, Math.min(0, initialPull + deltaY));
      updateSlidePosition();
      if (Math.abs(pullDistance) >= fullScreen) completeHandoff("prev");
    }
  });
}