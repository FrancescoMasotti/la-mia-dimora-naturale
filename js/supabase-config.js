const SUPABASE_URL = "https://ystspbsijfttlyzeobpo.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_PYRq0H0-Vsgkddczow5J_g_4k4P0BKT";

const { createClient } = window.supabase;

window.supabaseClient = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// Accesso tramite username e password
async function loginWithUsername(username, password) {
    const response = await fetch(
        `${SUPABASE_URL}/functions/v1/login-username`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "apikey": SUPABASE_PUBLISHABLE_KEY
            },
            body: JSON.stringify({
                username,
                password
            })
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Credenziali non valide.");
    }

    const { error } = await window.supabaseClient.auth.setSession({
        access_token: result.session.access_token,
        refresh_token: result.session.refresh_token
    });

    if (error) {
        throw error;
    }

    return result.user;
}
