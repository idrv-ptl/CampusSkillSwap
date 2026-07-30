/* =====================================================
   WELCOME SPLASH — shown once, remembered in localStorage
===================================================== */
(function () {
  const STORAGE_KEY = "skillswap-welcomed";

  // If they've already seen it, skip straight to the homepage.
  if (localStorage.getItem(STORAGE_KEY)) {
    window.location.replace("index.html");
    return;
  }

  document.addEventListener("DOMContentLoaded", function () {
    const enterBtn = document.getElementById("enterCampusBtn");
    const screen = document.getElementById("welcomeScreen");
    if (!enterBtn || !screen) return;

    // A low-cost cursor glow adds depth without affecting the welcome flow.
    screen.addEventListener("pointermove", function (event) {
      const bounds = screen.getBoundingClientRect();
      screen.style.setProperty("--mouse-x", event.clientX - bounds.left + "px");
      screen.style.setProperty("--mouse-y", event.clientY - bounds.top + "px");
    });

    enterBtn.addEventListener("click", function () {
      localStorage.setItem(STORAGE_KEY, "true");
      screen.classList.add("leaving");
      setTimeout(function () {
        window.location.href = "index.html";
      }, 380);
    });
  });
})();
