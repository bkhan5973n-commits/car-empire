function buildMessage() {
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const car = document.getElementById("car").value.trim();
  const message = document.getElementById("message").value.trim();

  return [
    "Hi Car Empire Valsad,",
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Car: ${car || "-"}`,
    "",
    "Message:",
    `${message || "-"}`
  ].join("\n");
}

document.getElementById("enquiryForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const waNumber = "918160612554"; // India: 91 + 8160612554
  const text = encodeURIComponent(buildMessage());

  // Try WhatsApp app first (mobile)
  const appUrl = `whatsapp://send?phone=${waNumber}&text=${text}`;

  // Fallback (still opens WhatsApp on mobile)
  const webUrl = `https://wa.me/${waNumber}?text=${text}`;

  window.location.href = appUrl;
  setTimeout(() => {
    window.location.href = webUrl;
  }, 700);
});
