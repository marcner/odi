import { error } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, request }) => {
	const response = await fetch('http://localhost:3000/me', {
		headers: request.headers // Forward cookies for identity
	});

	const user = await response.json();

	// If no user is returned, redirect to login or show error
	if (!user) {
		throw error(401, 'You must be logged in to view your profile');
	}

	return { user };
};

export const actions: Actions = {
	uploadAvatar: async ({ fetch, request }) => {
		const formData = await request.formData();
		const file = formData.get('avatar');

		if (!(file instanceof File)) return { success: false };

		// Create a new FormData to send to Elysia
		const elysiaFormData = new FormData();
		elysiaFormData.append('file', file);

		const response = await fetch('http://localhost:3000/upload-avatar', {
			method: 'POST',
			headers: {
				// Don't set Content-Type, fetch() sets it automatically with the boundary
				'Cookie': request.headers.get('cookie') || ''
			},
			body: elysiaFormData
		});

		return { success: response.ok };
	}
}
