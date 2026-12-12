// Regras de segurança do cadastro (mesmas do 4SHO).
// O servidor (supabase/schema.sql) confere tudo de novo; aqui é só para orientar a pessoa.
(function (global) {
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const USERNAME = /^[a-z0-9_][a-z0-9_.]{1,28}[a-z0-9_]$/;

  const REGRAS_SENHA = {
    length: v => v.length >= 8 && v.length <= 72,
    upper: v => /[A-Z]/.test(v),
    lower: v => /[a-z]/.test(v),
    number: v => /[0-9]/.test(v),
    symbol: v => /[^A-Za-z0-9]/.test(v),
  };

  function senhaForte(v) {
    return Object.values(REGRAS_SENHA).every(test => test(v));
  }

  function emailValido(v) {
    return EMAIL.test(String(v || '').trim().toLowerCase());
  }

  // Normaliza o que a pessoa digita: minúsculas, sem acento, sem espaço.
  function limparUsername(v) {
    return String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/^@+/, '').replace(/[\s-]+/g, '_').replace(/[^a-z0-9_.]/g, '').slice(0, 30);
  }

  function problemaUsername(v) {
    if (v.length < 3) return 'Use pelo menos 3 caracteres.';
    if (v.startsWith('.') || v.endsWith('.')) return 'Não comece nem termine com ponto.';
    if (!USERNAME.test(v) || v.includes('..')) return 'Use só letras, números, ponto e _ (de 3 a 30).';
    return '';
  }

  // Mensagens genéricas: não revelam se um email já tem conta.
  function erroAuth(error) {
    const texto = String(error?.message || error || '');
    if (/rate limit|too many|security purposes|after \d+ seconds/i.test(texto))
      return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
    if (/password/i.test(texto) && /weak|least|should/i.test(texto))
      return 'A senha não atende às regras de segurança.';
    if (/invalid login|invalid credentials/i.test(texto))
      return 'Email ou senha incorretos.';
    return 'Não foi possível concluir agora. Tente de novo em instantes.';
  }

  global.Seguranca = {REGRAS_SENHA, senhaForte, emailValido, limparUsername, problemaUsername, erroAuth};
})(window);
