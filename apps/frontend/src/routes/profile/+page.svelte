<script lang="ts">
    let { data } = $props(); // Using Svelte 5 runes
</script>

<div class="profile-container">
    <h1>User Profile</h1>
    
    <div class="card">
        <p><strong>Email:</strong> {data.user.email}</p>
        <p><strong>User ID:</strong> {data.user.id}</p>
        
        {#if data.user.roles}
            <p><strong>Roles:</strong> {data.user.roles.join(', ')}</p>
        {/if}

        <p><strong>Last Updated:</strong> {new Date(data.user.updatedAt).toLocaleDateString()}</p>
    </div>

    <hr />
    <a href="/">Back to Dashboard</a>
</div>

<h1>Profile</h1>

{#if data.user.avatar}
    <img 
        src="http://localhost:3000/media/{data.user.avatar.filename}" 
        alt={data.user.avatar.alt}
        style="width: 100px; height: 100px; border-radius: 50%;" 
    />
{:else}
    <div class="placeholder">No avatar uploade</div>
{/if}

<form method="POST" action="?/uploadAvatar" enctype="multipart/form-data">
    <label for="avatar">Change Avatar:</label>
    <input type="file" name="avatar" id="avatar" accept="image/*" required />
    <button type="submit">Upload</button>
</form>

<style>
    .card { border: 1px solid #ccc; padding: 1rem; border-radius: 8px; }
</style>
