document.querySelector('#note-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const sender = document.querySelector('#sender').value.trim();
  const message = document.querySelector('#message').value.trim();
  if (!sender || !message) return;
  const body = encodeURIComponent(`From: ${sender}\n\n${message}`);
  window.location.href = `mailto:rememberingcorban@gmail.com?subject=Remembering%20Corban%20gallery%20note&body=${body}`;
});
