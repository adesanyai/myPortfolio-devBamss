document.querySelector('.copy').addEventListener('click', async () => {
  const status = document.querySelector('.copied');
  try {
    await navigator.clipboard.writeText('devbamss.tech@gmail.com');
    status.textContent = 'Email address copied.';
  } catch (error) {
    status.textContent = 'Copying failed. Please email devbamss.tech@gmail.com.';
  }
});