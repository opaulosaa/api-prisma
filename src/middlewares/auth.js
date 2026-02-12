const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization']

    //token no formato bearer token
    const token = authHeader && authHeader.split(' ')[1]

    if(!token) return res.status(401).json({error: "Acesso negado. Token não enviado"})
    
    try {
    // Valida o token usando a chave secreta do seu .env
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified; // Adiciona os dados do usuário na requisição
    next(); // Vai para a rota
  } catch (error) {
    res.status(403).json({ error: "Token inválido ou expirado." });
  }
};

module.exports = verifyToken