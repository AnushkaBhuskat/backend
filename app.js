/* ==========================================================================
   Modern Interactive Slide Deck - JavaScript Controller
   Features: Slide Engine, Keyboard Nav, Speaker Notes, Theme Toggle, Live API Simulator
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // State variables
  let currentSlideIndex = 0;
  const slides = document.querySelectorAll('.slide');
  const totalSlides = slides.length;
  const slidesWrapper = document.getElementById('slidesWrapper');
  const progressBar = document.getElementById('progressBar');
  const currentSlideNum = document.getElementById('currentSlideNum');
  const totalSlidesNum = document.getElementById('totalSlidesNum');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const notesPanel = document.getElementById('notesPanel');
  const notesContent = document.getElementById('notesContent');
  const btnNotes = document.getElementById('btnNotes');
  const btnTheme = document.getElementById('btnTheme');
  const themeBtnText = document.getElementById('themeBtnText');
  const overviewModal = document.getElementById('overviewModal');
  const modalGrid = document.getElementById('modalGrid');

  // Theme / Brightness Toggle Controller
  if (btnTheme) {
    btnTheme.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      const isLight = document.body.classList.contains('light-mode');
      if (themeBtnText) {
        themeBtnText.textContent = isLight ? 'Dark Mode' : 'Brightness';
      }
      btnTheme.innerHTML = isLight ? '🌙 <span>Dark Mode</span>' : '☀️ <span>Brightness</span>';
    });
  }

  // Initialize Slide Stats
  if (totalSlidesNum) totalSlidesNum.textContent = totalSlides;

  // Update Slide Display
  function goToSlide(index) {
    if (index < 0) index = 0;
    if (index >= totalSlides) index = totalSlides - 1;

    currentSlideIndex = index;

    // Slide horizontal offset transition
    slidesWrapper.style.transform = `translateX(-${currentSlideIndex * 100}vw)`;

    // Update active classes
    slides.forEach((slide, i) => {
      if (i === currentSlideIndex) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });

    // Update Bottom Bar Info
    if (currentSlideNum) currentSlideNum.textContent = currentSlideIndex + 1;
    const progressPercent = ((currentSlideIndex + 1) / totalSlides) * 100;
    if (progressBar) progressBar.style.width = `${progressPercent}%`;

    // Disable/Enable Nav Buttons
    if (prevBtn) prevBtn.disabled = currentSlideIndex === 0;
    if (nextBtn) nextBtn.disabled = currentSlideIndex === totalSlides - 1;

    // Update Speaker Notes for Active Slide
    updateSpeakerNotes();
  }

  // Update Presenter Notes Panel
  function updateSpeakerNotes() {
    const activeSlide = slides[currentSlideIndex];
    const noteData = activeSlide.querySelector('.speaker-note-data');
    if (noteData && notesContent) {
      notesContent.innerHTML = noteData.innerHTML;
    } else if (notesContent) {
      notesContent.innerHTML = '<em>No speaker notes provided for this slide.</em>';
    }
  }

  // Next / Prev Functions
  function nextSlide() {
    if (currentSlideIndex < totalSlides - 1) {
      goToSlide(currentSlideIndex + 1);
    }
  }

  function prevSlide() {
    if (currentSlideIndex > 0) {
      goToSlide(currentSlideIndex - 1);
    }
  }

  // Button Listeners
  if (prevBtn) prevBtn.addEventListener('click', prevSlide);
  if (nextBtn) nextBtn.addEventListener('click', nextSlide);

  // Toggle Speaker Notes Panel
  function toggleNotes() {
    if (notesPanel) {
      notesPanel.classList.toggle('visible');
      if (btnNotes) btnNotes.classList.toggle('active');
    }
  }
  if (btnNotes) btnNotes.addEventListener('click', toggleNotes);

  // Toggle Overview Grid Modal
  window.toggleOverviewModal = function() {
    if (overviewModal) {
      const isActive = overviewModal.classList.contains('active');
      if (!isActive) {
        renderOverviewGrid();
        overviewModal.classList.add('active');
      } else {
        overviewModal.classList.remove('active');
      }
    }
  };
  const btnOverview = document.getElementById('btnOverview');
  if (btnOverview) btnOverview.addEventListener('click', window.toggleOverviewModal);

  // Render Grid Overview Thumbnails
  function renderOverviewGrid() {
    if (!modalGrid) return;
    modalGrid.innerHTML = '';
    slides.forEach((slide, index) => {
      const titleElem = slide.querySelector('.slide-title');
      const titleText = titleElem ? titleElem.innerText.replace('\n', ' ') : `Slide ${index + 1}`;
      
      const thumb = document.createElement('div');
      thumb.className = `slide-thumb ${index === currentSlideIndex ? 'active' : ''}`;
      thumb.style.border = index === currentSlideIndex ? '2px solid var(--primary-cyan)' : '1px solid var(--glass-border)';
      thumb.innerHTML = `
        <div class="slide-thumb-num">SLIDE ${index + 1}</div>
        <div class="slide-thumb-title">${titleText}</div>
      `;
      thumb.addEventListener('click', () => {
        goToSlide(index);
        window.toggleOverviewModal();
      });
      modalGrid.appendChild(thumb);
    });
  }

  // Toggle Fullscreen
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Fullscreen error: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  }
  const btnFullscreen = document.getElementById('btnFullscreen');
  if (btnFullscreen) btnFullscreen.addEventListener('click', toggleFullscreen);

  // Keyboard Navigation Handlers
  document.addEventListener('keydown', (e) => {
    // Avoid triggering navigation when typing in inputs/textareas
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      return;
    }

    switch (e.key) {
      case 'ArrowRight':
      case 'Space':
      case 'PageDown':
        e.preventDefault();
        nextSlide();
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        prevSlide();
        break;
      case 'n':
      case 'N':
        toggleNotes();
        break;
      case 'g':
      case 'G':
        window.toggleOverviewModal();
        break;
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
      case 'Escape':
        if (overviewModal && overviewModal.classList.contains('active')) {
          window.toggleOverviewModal();
        }
        break;
    }
  });

  // Touch Swipe Support for Tablets/Mobile
  let touchStartX = 0;
  let touchEndX = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, false);

  document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, false);

  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) {
      nextSlide();
    }
    if (touchEndX > touchStartX + swipeThreshold) {
      prevSlide();
    }
  }

  // Code Copy Helper
  window.copyCode = function(button) {
    const pre = button.parentElement.parentElement.querySelector('pre');
    if (!pre) return;
    const codeText = pre.innerText;
    navigator.clipboard.writeText(codeText).then(() => {
      const originalText = button.textContent;
      button.textContent = 'Copied! ✓';
      button.style.color = 'var(--primary-cyan)';
      setTimeout(() => {
        button.textContent = originalText;
        button.style.color = '';
      }, 2000);
    });
  };

  // Helper to load invalid payload sample for intern debugging
  window.loadInvalidSample = function() {
    const jsonInput = document.getElementById('jsonInput');
    if (jsonInput) {
      jsonInput.value = JSON.stringify({
        "title": "Broken task submission",
        "assignee": "Junior Intern",
        "priority": 99  // Priority breaks the rule (must be between 1 and 5)
      }, null, 2);
      window.runApiSimulation();
    }
  };

  // Live Interactive FastAPI API Simulator (Slide 9)
  window.runApiSimulation = function() {
    const jsonInput = document.getElementById('jsonInput');
    const jsonOutput = document.getElementById('jsonOutput');
    const responseStatus = document.getElementById('responseStatus');

    if (!jsonInput || !jsonOutput || !responseStatus) return;

    const rawText = jsonInput.value.trim();

    try {
      const parsedData = JSON.parse(rawText);

      // Validate Pydantic schema rule simulation
      const errors = [];
      if (!parsedData.title || typeof parsedData.title !== 'string') {
        errors.push({
          type: "string_type",
          loc: ["body", "title"],
          msg: "Input should be a valid string",
          input: parsedData.title
        });
      }
      if (!parsedData.assignee || typeof parsedData.assignee !== 'string') {
        errors.push({
          type: "string_type",
          loc: ["body", "assignee"],
          msg: "Input should be a valid string",
          input: parsedData.assignee
        });
      }
      if (parsedData.priority === undefined || typeof parsedData.priority !== 'number' || parsedData.priority < 1 || parsedData.priority > 5) {
        errors.push({
          type: "less_than_equal",
          loc: ["body", "priority"],
          msg: "Input priority must be an integer between 1 and 5",
          input: parsedData.priority
        });
      }

      if (errors.length > 0) {
        // FastAPI Pydantic HTTP 422 Error
        responseStatus.className = 'badge-pill';
        responseStatus.style.background = 'rgba(244, 63, 94, 0.2)';
        responseStatus.style.color = 'var(--accent-rose)';
        responseStatus.style.border = '1px solid rgba(244, 63, 94, 0.4)';
        responseStatus.textContent = 'HTTP 422 Unprocessable Entity';

        jsonOutput.style.color = 'var(--accent-rose)';
        jsonOutput.textContent = JSON.stringify({ detail: errors }, null, 2);
      } else {
        // FastAPI HTTP 201 Created Response
        responseStatus.className = 'badge-pill badge-fastapi';
        responseStatus.style.background = '';
        responseStatus.style.color = '';
        responseStatus.style.border = '';
        responseStatus.textContent = 'HTTP 201 Created';

        jsonOutput.style.color = 'var(--accent-emerald)';
        const successResponse = {
          status: "success",
          message: `Task '${parsedData.title}' assigned to ${parsedData.assignee} successfully!`,
          task_id: Math.floor(100 + Math.random() * 900),
          created_at: new Date().toISOString(),
          data: parsedData
        };
        jsonOutput.textContent = JSON.stringify(successResponse, null, 2);
      }

    } catch (err) {
      // Invalid JSON syntax error
      responseStatus.className = 'badge-pill';
      responseStatus.style.background = 'rgba(244, 63, 94, 0.2)';
      responseStatus.style.color = 'var(--accent-rose)';
      responseStatus.style.border = '1px solid rgba(244, 63, 94, 0.4)';
      responseStatus.textContent = 'HTTP 400 Bad Request';

      jsonOutput.style.color = 'var(--accent-rose)';
      jsonOutput.textContent = JSON.stringify({
        detail: "Malformed JSON syntax in request body",
        error: err.message
      }, null, 2);
    }
  };

  // Initial Load Call
  goToSlide(0);
});
