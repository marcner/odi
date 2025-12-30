import { Elysia } from 'elysia'
import { getPayload } from 'payload'
import config from '../payload.config'

// 1. Initialize the Payload Brain (Local API)
// This is the direct line to the DB
const payload = await getPayload({ config })

const app = new Elysia()

  // Basic Health Check
  .get('/', () => ({ status: 'Elysia Engine is Running' }))

  // 2. High-Performance User Route
  .get('/users', async ({ headers, error }) => {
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
    	return error(401, "Unauthorized access to user list");
    }
    	
  })

  // 3. Example: Get a specific user by ID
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

  	// Extract the 'Set-Cookie' instruction from Payload's result
  	// Payload returns headers in the result of the logout operation
    set.headers['Set-Cookie'] = 'payload-token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax';
  	return { success : true};
  })

  .listen(3000)

console.log('🚀 Elysia Engine (API) running on http://localhost:3000')
console.log('📊 Admin Dashboard (Next.js) running on http://localhost:3001/admin')
