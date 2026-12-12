// Link de contato da página inicial: abre o WhatsApp.
(function () {
  const numero = (window.AMIART_CONFIG?.WHATSAPP || '').replace(/\D/g, '');
  const link = document.getElementById('linkContato');
  if (link && numero) {
    link.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent('Olá! Quero saber mais sobre as peças da Amiart.');
  }
})();
