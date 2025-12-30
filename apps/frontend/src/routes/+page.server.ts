import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, request }) => {
    // This will print to your terminal (the server console)
    console.log("Current Runtime:", process.versions.bun ? "Bun 🚀" : "Node.js 🐢");

    // Fetch from the Elysia Engine
	console.log("Fetching users from Elysia Engine...", request.headers.get('cookie'));

    const response = await fetch('http://localhost:3000/users', {
        headers: request.headers // Passes login cookie to Elysia Engine
    });

    if (!response.ok) {
    	// Handle unauthorized or server errors without crashing the page
    	return { users: [] };
    }

    const data = await response.json();

    // Pass the 'docs' array to the frontend
    return { users: data.docs || [] };
};

export const actions: Actions = {
    login: async ({ fetch, request, cookies}) => {
    	const formData = await request.formData();
    	const email = formData.get('email');
    	const password = formData.get('password');

    	const response = await fetch('http://localhost:3000/login', {
    		method: 'POST',
    		headers: { 'Content-Type': 'application/json' },
    		body: JSON.stringify({ email, password })
    	});

    	if (!response.ok) return { error: "Login Failed"};

		// Manually extract the cookie from the Elysia response
		const setCookieHeader = response.headers.get('set-cookie');
		if (setCookieHeader) {
			// Set the cookie in the SvelteKit response
			const token = setCookieHeader.split('payload-token=')[1].split(';')[0];
			cookies.set('payload-token', token, {
				path: '/',
				httpOnly: true,
				sameSite: 'lax',
				maxAge: 60 * 60 * 2 // 1 day
			});
		}

    	throw redirect(303, '/');
},

	logout: async ({ fetch, request, cookies }) => {

		// Call Elysia logout route
		const response = await fetch('http://localhost:3000/logout', {
			method: 'POST',
			headers: request.headers // Pass current headers so Elysia knows WHO to logout
		});

		// SvelteKit's fetch() won't automatically apply cookies from Elysia to the browser.
		// Manually clear the SvelteKit cookie store to ensure the browser drops it.
		cookies.delete('payload-token', {path: '/'});

		// After logging out, send them back to the login page or home
		throw redirect(303, '/');
	}
}
