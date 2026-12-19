# Project Skills

## Skill 1: create-post-feature
Standard flow for creating a post:
1. Check if the user is logged in (JWT token required).
2. Allow text, image upload, image URL, or both (reject only if both are empty).
3. Sanitize text input on the backend before saving.
4. Save the post in the `posts` collection with `userId` and `username`.
5. Prepend the new post to the feed state in React so it shows up immediately.

## Skill 2: api-integration
Standard way to call backend APIs from the frontend:
1. Use the shared Axios instance (`frontend/src/api/axios.js`) which attaches the Bearer token automatically.
2. Manage `loading` and `error` states around every API call.
3. Show a clear error message from `err.response?.data?.message` if the request fails.
4. Reset `loading` inside a `finally` block.
