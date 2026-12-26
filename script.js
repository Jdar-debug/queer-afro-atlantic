const overlay = document.getElementById('page-overlay');
const frame = document.getElementById('overlay-frame');
const closeBtn = document.getElementById('close-overlay');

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

const images = [
  "works/homes/screeningimage1.jpg",
  "works/homes/screeningimage2.jpg",
];

let currentIndex = 0;
const galleryImg = document.getElementById("gallery-img");
const nextBtn = document.getElementById("next-btn");

nextBtn.addEventListener("click", () => {
  currentIndex = (currentIndex + 1) % images.length;
  galleryImg.src = images[currentIndex];
});