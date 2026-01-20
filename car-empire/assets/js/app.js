// Highlight active menu + set footer year
(function () {
  // Active menu
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".link").forEach(link => {
    if (link.getAttribute("href") === current) {
      link.classList.add("active");
    }
  });

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
