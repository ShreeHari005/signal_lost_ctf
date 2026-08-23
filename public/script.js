/**
 * Signal Lost — CTF Challenge Script
 * Handles flag submission, UI states, lightbox, and confetti.
 */

(function () {
  'use strict';

  // --- DOM Elements ---
  const flagInput = document.getElementById('flagInput');
  const submitBtn = document.getElementById('submitBtn');
  const resultMessage = document.getElementById('resultMessage');
  const resultIcon = document.getElementById('resultIcon');
  const resultText = document.getElementById('resultText');
  const flagForm = document.getElementById('flagForm');
  const flagPanel = document.getElementById('flagPanel');
  const solvedOverlay = document.getElementById('solvedOverlay');
  const solvedFlag = document.getElementById('solvedFlag');
  const imageContainer = document.getElementById('imageContainer');
  const lightbox = document.getElementById('lightbox');
  const lightboxClose = document.getElementById('lightboxClose');
  const confettiCanvas = document.getElementById('confetti-canvas');

  // --- State ---
  let isSubmitting = false;
  let isSolved = false;

  // --- Flag Submission ---
  async function submitFlag() {
    if (isSubmitting || isSolved) return;

    const flag = flagInput.value.trim();

    // Client-side validation (format hint only — NOT security)
    if (!flag) {
      showResult('warning', '⚠', 'Please enter a flag before submitting.');
      flagInput.focus();
      return;
    }

    // Begin submission
    isSubmitting = true;
    setLoadingState(true);
    hideResult();

    try {
      const response = await fetch('/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flag: flag }),
      });

      if (!response.ok) {
        throw new Error('Server returned ' + response.status);
      }

      const data = await response.json();

      if (data.correct) {
        handleSolved(flag);
      } else {
        showResult('error', '✕', data.message || 'Incorrect flag. Try again.');
        flagInput.select();
      }
    } catch (err) {
      showResult(
        'error',
        '⚠',
        'Could not reach the server. Please try again.'
      );
    } finally {
      isSubmitting = false;
      setLoadingState(false);
    }
  }

  function setLoadingState(loading) {
    submitBtn.disabled = loading;
    flagInput.disabled = loading;
    if (loading) {
      submitBtn.classList.add('loading');
    } else {
      submitBtn.classList.remove('loading');
    }
  }

  function showResult(type, icon, message) {
    resultMessage.className = 'result-message visible ' + type;
    resultIcon.textContent = icon;
    resultText.textContent = message;
  }

  function hideResult() {
    resultMessage.className = 'result-message';
    resultIcon.textContent = '';
    resultText.textContent = '';
  }

  function handleSolved(submittedFlag) {
    isSolved = true;

    // Hide the form, show solved overlay
    flagForm.style.display = 'none';
    document.querySelector('.flag-panel-title').style.display = 'none';
    document.querySelector('.flag-panel-subtitle').style.display = 'none';
    document.querySelector('.result-container').style.display = 'none';

    solvedFlag.textContent = submittedFlag;
    solvedOverlay.classList.add('visible');

    // Fire confetti
    launchConfetti();
  }

  // --- Event Listeners ---
  submitBtn.addEventListener('click', submitFlag);

  flagInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitFlag();
    }
  });

  // --- Lightbox ---
  imageContainer.addEventListener('click', openLightbox);
  imageContainer.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLightbox();
    }
  });

  lightboxClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
      closeLightbox();
    }
  });

  function openLightbox() {
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    imageContainer.focus();
  }

  // --- Confetti ---
  function launchConfetti() {
    const ctx = confettiCanvas.getContext('2d');
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const pieces = [];
    const colors = ['#00e676', '#00c853', '#69f0ae', '#b9f6ca', '#e8f5e9', '#ffffff'];
    const total = 80;

    for (let i = 0; i < total; i++) {
      pieces.push({
        x: Math.random() * confettiCanvas.width,
        y: Math.random() * confettiCanvas.height - confettiCanvas.height,
        w: Math.random() * 8 + 4,
        h: Math.random() * 4 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 2,
        vy: Math.random() * 3 + 2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        opacity: 1,
      });
    }

    let frame = 0;
    const maxFrames = 180;

    function animate() {
      frame++;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

      let allDone = true;

      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.vy += 0.04;

        if (frame > maxFrames * 0.6) {
          p.opacity -= 0.015;
        }

        if (p.opacity > 0 && p.y < confettiCanvas.height + 20) {
          allDone = false;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.opacity);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (!allDone && frame < maxFrames) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }

    requestAnimationFrame(animate);
  }
})();