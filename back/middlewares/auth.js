const jwt = require('jsonwebtoken');

// Firma el token que se entrega al iniciar sesión
const generarToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1d' });

// Valida el header Authorization: Bearer <token> y deja el usuario en req.user
const verificarToken = (req, res, next) => {
  const authorization = req.header('Authorization');

  if (!authorization) {
    return res.status(401).json({ message: 'Token no enviado' });
  }

  const [tipo, token] = authorization.split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Formato de token inválido' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, email: payload.email };
    next();
  } catch {
    res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

module.exports = { generarToken, verificarToken };
