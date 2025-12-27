import { config } from 'dotenv'
import path from 'path'

// This ensures the .env file in the backend folder is loaded
config({ path: path.resolve(process.cwd(), '.env') })
