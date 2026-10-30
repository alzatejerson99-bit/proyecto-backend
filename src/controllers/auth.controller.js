const authService = require('../services/auth.service');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const token = await authService.loginUser(email, password);

        res.status(200).json({
            message: 'Inicio de sesión exitoso',
            token
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};