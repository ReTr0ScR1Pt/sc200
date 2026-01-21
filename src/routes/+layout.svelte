<script lang="ts">
  import '../app.css';
  import { page } from '$app/stores';

  let { children } = $props();

  // Get current path for breadcrumb
  let currentPath = $derived($page.url.pathname);
  let categoryName = $derived(
    currentPath !== '/' ? decodeURIComponent(currentPath.slice(1)) : ''
  );
</script>

<header>
  <a href="/" class="logo">SC</a>
  <nav>
    <a href="/">SC-200</a>
    {#if categoryName}
      <span>/</span>
      <span>{categoryName}</span>
    {/if}
  </nav>
</header>

<main class="container">
  {@render children()}
</main>
