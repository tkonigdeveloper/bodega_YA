const validarLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña obligatorios' });
  }
  next();
};

const validarRegistro = (req, res, next) => {
  const { name, email, password, phone } = req.body || {};
  if (!name || !email || !password || !phone) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios' });
  }
  next();
};

module.exports = { validarLogin, validarRegistro };
