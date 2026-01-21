<script lang="ts">
  import questionsData from '$lib/data/questions.json';

  const { totalQuestions, categories } = questionsData;
</script>

<svelte:head>
  <title>SC-200 Study Guide</title>
</svelte:head>

<section class="hero">
  <h1>SC-200 Study Guide</h1>
  <p>Microsoft Security Operations Analyst</p>

  <div class="stats">
    <div class="stat">
      <div class="stat-value">{totalQuestions}</div>
      <div class="stat-label">Questions</div>
    </div>
    <div class="stat">
      <div class="stat-value">{categories.length}</div>
      <div class="stat-label">Categories</div>
    </div>
  </div>
</section>

<section class="categories">
  <h2>Topics</h2>

  <ul class="category-list">
    {#each categories as category, i}
      <li class="category-item">
        <a href="/{encodeURIComponent(category.name)}" class="category-link">
          <span class="category-number">{i + 1}</span>
          <span class="category-name">{category.name}</span>
          <span class="category-count">{category.count} questions</span>
        </a>
      </li>
    {/each}
  </ul>
</section>
