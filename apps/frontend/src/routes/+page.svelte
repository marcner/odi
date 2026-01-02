<script lang="ts">
    let { data } = $props(); // Using Svelte 5 runes
</script>

<h1>Welcome to SvelteKit</h1>
<p>Visit <a href="https://svelte.dev/docs/kit">svelte.dev/docs/kit</a> to read the documentation</p>

<h1>User List</h1>

<ul>
    {#each data.users as user}
        <li>
            <strong>{user.email}</strong>
            (ID: {user.id})
        </li>
    {:else}
        <p>No users found.</p>
    {/each}
</ul>

<p>View my <a href="/profile">profile</a></p>

{#if !data.users.length}
    <form method="POST" action="?/login">
        <input name="email" type="email" placeholder="Admin Email" required />
        <input name="password" type="password" placeholder="Password" required />
        <button type="submit">Login as Admin</button>
    </form>
{:else}
    <p>Logged in as: {data.users[0].email}</p>
    <form method="POST" action="?/logout">
        <button type="submit">Log Out</button>
    </form>
{/if}
