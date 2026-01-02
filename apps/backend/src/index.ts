import { Elysia } from 'elysia'
import { getPayload } from 'payload'
import config from '../payload.config'
import { staticPlugin } from '@elysiajs/static'

// Initialize the Payload Brain (Local API)
// This is the direct line to the DB
const payload = await getPayload({ config })

const app = new Elysia()
  .use(staticPlugin({
  	assets: 'media',
  	prefix: '/media' // Matches media collection 'staticURL'
  }))

  // Basic Health Check
  .get('/', () => ({ status: 'Elysia Engine is Running' }))

  // Profile page
  .get('/me', async ({ headers }) => {
  	const standardHeaders = new Headers(headers as Record<string, string>);

  	// Identify who is asking
  	const { user } = await payload.auth({ headers: standardHeaders });

    // Fetch the full user object including any hidden or specialized fields
    // Payload's Local API is much faster than fetching over the network
  	if (!user) return null;

	return await payload.findByID({
		collection: 'users',
		id: user.id,
		depth: 1,
	});
  })

  // High-Performance User Route
  .get('/users', async ({ headers, set }) => {
    // Convert the plain object into a proper Headers object
    const standardHeaders = new Headers(headers as Record<string, string>);

    // Get user from the request headers/cookies
    const { user } = await payload.auth({ headers: standardHeaders });

    // If no user is found, don't even try the query (which would throw)
    // Return, an empty array or a clear message instead
    if (!user) {
    	return { docs: [], totalDocs: 0, message: "Logged out" };
    }
    // This bypasses HTTP overhead and speaks directly to Postgres
    try {
	    const users = await payload.find({
	      collection: 'users',
	      user,                   // The Local API now know WHO is asking
	      overrideAccess: false,  // This forces Payload to run the Access Control logic
	    });

    	return users;

    } catch (e) {
        set.status = 401; // use 'set' to define the error state
    	return { message: "Unauthorized access to user list" };
    }

  })

  // Example: Get a specific user by ID
  .get('/users/:id', async ({ params: { id } }) => {
    return await payload.findByID({
      collection: 'users',
      id,
    })
  })

  .post('/login', async ({ body, set }) => {
  	try {

  	    console.log("body details...", body)
  		const result = await payload.login({
  			collection: 'users',
  			data: body as any, // Expecting { email, password }
  		});

  		// If login is successful, Payload generates a token.
  		// Manually set this cookie so the browser stores it.
  		if (result.token) {
  			set.headers['Set-Cookie'] = `payload-token=${result.token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=7200`;
  		}

  		return { success: true, user: result.user };
  	} catch (e) {
  		set.status = 401;
  		return { success: false, message: "Invalid Credentials" };
  	}
  })

  .post('/logout', async ({ headers, set }) => {
  	const standardHeaders = new Headers( headers as Record<string, string>);
  	const { user } = await payload.auth({ headers: standardHeaders });

  	// This function clears the 'payload-token' cookie
  	// and invalidates the session in the database
    try {
      await (payload as any).logout({
        collection: 'users',
        headers: standardHeaders,
        allSessions: true
      });

    } catch (error) {
    }

    if (user) {

    	await payload.update({
    		collection: 'users',
    		id: user.id,
    		data: { sessions: [] }
    	});
    }

  	// Extract the 'Set-Cookie' instruction from Payload's result
  	// Payload returns headers in the result of the logout operation
    set.headers['Set-Cookie'] = 'payload-token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax';
  	return { success : true};
  })

  .post('/upload-avatar', async ({ body, headers, set }) => {
  	const standardHeaders = new Headers(headers as Record<string, string>);
  	const { user } = await payload.auth({ headers: standardHeaders});

  	if (!user) {
		set.status =  401;
		return { message: 'Unauthorized' };
	}

  	const { file } = body as  { file: File };

	// Create the Media record
	const media = await payload.create({
		collection: 'media',
		data: {
			alt: file.name,
		},
		draft: false, // Add this to satisfy the required property error
		file: {
			data: Buffer.from(await file.arrayBuffer()),
			name: file.name,
			mimetype: file.type,
			size: file.size,
		},
	}) as any; // Casting to 'any' here bypasses the deep nested type mismatch for the result

	return await payload.update({
  		collection:'users',
  		id: user.id,
  		data: {
  			avatar: media.id,
  		}
  	})
  })

  .listen(3000)

console.log('🚀 Elysia Engine (API) running on http://localhost:3000')
console.log('📊 Admin Dashboard (Next.js) running on http://localhost:3001/admin')
