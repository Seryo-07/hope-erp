const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');

router.post('/', async (req, res) => {
    const fullName = typeof req.body?.full_name === 'string' ? req.body.full_name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
        const emailRedirectTo =
            process.env.EMAIL_REDIRECT_URL || 'http://localhost:5173';

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { full_name: fullName },
                emailRedirectTo,
            },
        });

        if (error) {
            console.error('[register.js] supabase error:', error.message);
            return res.status(400).json({ error: error.message });
        }

        // Opsyonal: kung kailangan ng row sa app_users pagka-signup,
        // siguraduhing naka-configure nang tama ang RLS / service client o DB trigger.

        return res.status(200).json({
            message: 'Registration successful! Please check your email to confirm your account.',
            user: data.user,
        });
    } catch (err) {
        console.error('[register.js] unexpected error:', err);
        return res.status(500).json({ error: 'Server error during registration' });
    }
});

module.exports = router;