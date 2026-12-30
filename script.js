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
// 2. SMOOTH IN-BETWEEN SLIDE NAVIGATION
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
  let pullDistance = 0; // Positive = Page 2 sliding up; Negative = Page 1 sliding down
  let isTransitioning = false;
  let canNavigate = false;

  // Brief cooldown on load so leftover trackpad inertia doesn't overshoot
  setTimeout(() => {
    canNavigate = true;
  }, 500);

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

  if (nextPageUrl) {
    nextFrame = document.createElement("iframe");
    nextFrame.src = nextPageUrl;
    nextFrame.className = "page-slide-frame";
    nextFrame.style.top = "100vh";
    document.body.appendChild(nextFrame);
  }

  // Updates iframe positions smoothly without snapping back when you pause
  function updateSlidePosition() {
    if (nextFrame) {
      const nextY = pullDistance > 0 ? -pullDistance : 0;
      nextFrame.style.transition = "transform 0.12s ease-out";
      nextFrame.style.transform = `translateY(${nextY}px)`;
    }
    if (prevFrame) {
      const prevY = pullDistance < 0 ? -pullDistance : 0;
      prevFrame.style.transition = "transform 0.12s ease-out";
      prevFrame.style.transform = `translateY(${prevY}px)`;
    }
  }

  // Finishes the remaining 15% glide once you pull a page almost all the way in
  function commitSlide(direction) {
    if (isTransitioning) return;
    isTransitioning = true;

    if (direction === "next" && nextFrame) {
      sessionStorage.removeItem("scrollToBottom");
      nextFrame.style.transition = "transform 0.35s ease-out";
      nextFrame.style.transform = "translateY(-100vh)";
      setTimeout(() => {
        window.location.href = nextPageUrl;
      }, 350);
    } else if (direction === "prev" && prevFrame) {
      sessionStorage.setItem("scrollToBottom", "true");
      prevFrame.style.transition = "transform 0.35s ease-out";
      prevFrame.style.transform = "translateY(100vh)";
      setTimeout(() => {
        window.location.href = prevPageUrl;
      }, 350);
    }
  }

  // --- DESKTOP: MOUSE WHEEL & TRACKPAD ---
  window.addEventListener("wheel", (event) => {
    if (!canNavigate || isTransitioning) return;

    const atTop = window.scrollY <= 2;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
    const commitThreshold = window.innerHeight * 0.85; // Must pull 85% across the screen to switch pages
    const scrollSpeed = 0.35; // Slower, gentler 0.5x pace (increase to 0.7 if you want it slightly faster)

    // 1. If we are currently partway between pages, let the user scroll freely up OR down!
    if (pullDistance > 0 && nextFrame) {
      event.preventDefault(); // Locks the underlying page in place while sliding between pages
      pullDistance = Math.max(0, pullDistance + event.deltaY * scrollSpeed);
      updateSlidePosition();
      if (pullDistance >= commitThreshold) commitSlide("next");
    } 
    else if (pullDistance < 0 && prevFrame) {
      event.preventDefault();
      pullDistance = Math.min(0, pullDistance + event.deltaY * scrollSpeed);
      updateSlidePosition();
      if (Math.abs(pullDistance) >= commitThreshold) commitSlide("prev");
    }
    // 2. Starting to pull UP the next page from the bottom
    else if (nextFrame && atBottom && event.deltaY > 0) {
      event.preventDefault();
      pullDistance = event.deltaY * scrollSpeed;
      updateSlidePosition();
    }
    // 3. Starting to pull DOWN the previous page from the top
    else if (prevFrame && atTop && event.deltaY < 0) {
      event.preventDefault();
      pullDistance = event.deltaY * scrollSpeed;
      updateSlidePosition();
    }
  }, { passive: false }); // Required so event.preventDefault() holds the base page steady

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
    const deltaY = (touchStartY - currentY) * 0.75; // Gentle touch drag pace
    const atTop = window.scrollY <= 2;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;

    if (initialPull > 0 || (nextFrame && atBottom && deltaY > 0)) {
      pullDistance = Math.max(0, initialPull + deltaY);
      updateSlidePosition();
    } else if (initialPull < 0 || (prevFrame && atTop && deltaY < 0)) {
      pullDistance = Math.min(0, initialPull + deltaY);
      updateSlidePosition();
    }
  });

  window.addEventListener("touchend", () => {
    if (!canNavigate || isTransitioning) return;
    const commitThreshold = window.innerHeight * 0.85;

    if (pullDistance >= commitThreshold && nextFrame) {
      commitSlide("next");
    } else if (pullDistance <= -commitThreshold && prevFrame) {
      commitSlide("prev");
    }
    // Notice there is NO snapBack() here—it stays right where you left it!
  });
}