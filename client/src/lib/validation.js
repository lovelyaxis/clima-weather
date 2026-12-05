const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(value.trim())
}

export function validateLogin({ email, password }) {
  const errors = {}

  if (!email.trim()) {
    errors.email = 'Informe seu e-mail.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Informe um e-mail válido.'
  }

  if (!password) {
    errors.password = 'Informe sua senha.'
  }

  return errors
}

export function validateRegister({ name, email, password, confirmPassword }) {
  const errors = {}

  if (name.trim().length < 2) {
    errors.name = 'O nome deve ter pelo menos 2 caracteres.'
  }

  if (!email.trim()) {
    errors.email = 'Informe seu e-mail.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Informe um e-mail válido.'
  }

  if (password.length < 6) {
    errors.password = 'A senha deve ter pelo menos 6 caracteres.'
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = 'As senhas não coincidem.'
  }

  return errors
}
