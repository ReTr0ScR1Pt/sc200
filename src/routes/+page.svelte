<script lang="ts">
  import { browser } from '$app/environment';
  import { onMount } from 'svelte';
  import questionsData from '$lib/data/questions.json';

  interface Question {
    id: number;
    question: string;
    options: { letter: string; text: string }[];
    answer: string;
    explanation: string;
    category: string;
    images?: string[];
  }

  // Auto-compute categories from questions
  const questions = questionsData.questions as Question[];
  const categoryMap = new Map<string, number>();
  for (const q of questions) {
    categoryMap.set(q.category, (categoryMap.get(q.category) || 0) + 1);
  }
  const categories = Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }));
  const totalQuestions = questions.length;

  let categoryProgress: Record<string, number> = {};

  onMount(() => {
    for (const category of categories) {
      const slug = encodeURIComponent(category.name);
      const saved = localStorage.getItem(`sc200-progress-${slug}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          categoryProgress[slug] = parsed.length;
        } catch {
          categoryProgress[slug] = 0;
        }
      } else {
        categoryProgress[slug] = 0;
      }
    }
    categoryProgress = categoryProgress;
  });

  $: totalCompleted = Object.values(categoryProgress).reduce((a, b) => a + b, 0);
  $: overallProgress = totalQuestions > 0 ? Math.round((totalCompleted / totalQuestions) * 100) : 0;
</script>

<svelte:head>
  <title>SC-200 Study Guide | Microsoft Security Operations Analyst</title>
</svelte:head>

<header>
  <h1>SC-200 <span>Study Guide</span></h1>
  <p>Microsoft Security Operations Analyst Exam Preparation</p>
</header>

<div class="stats">
  <div class="stat">
    <span class="stat-label">Total Questions: </span>
    <span class="stat-value">{totalQuestions}</span>
  </div>
  <div class="stat">
    <span class="stat-label">Categories: </span>
    <span class="stat-value">{categories.length}</span>
  </div>
  {#if browser && totalCompleted > 0}
    <div class="stat">
      <span class="stat-label">Overall Progress: </span>
      <span class="stat-value">{totalCompleted}/{totalQuestions} ({overallProgress}%)</span>
    </div>
  {/if}
</div>

{#if browser && totalCompleted > 0}
  <div class="progress-bar-container">
    <div class="progress-bar" style="width: {overallProgress}%"></div>
  </div>
{/if}

{#if categories.length === 0}
  <div class="question-card" style="text-align: center; padding: 3rem;">
    <p style="color: var(--text-secondary); margin-bottom: 1rem;">No questions added yet.</p>
    <p style="color: var(--text-dim); font-size: 0.85rem;">Add questions to <code>src/lib/data/questions.json</code> to get started.</p>
  </div>
{:else}
  <div class="topics-grid">
    {#each categories as category}
      {@const slug = encodeURIComponent(category.name)}
      {@const progress = categoryProgress[slug] || 0}
      {@const progressPercent = Math.round((progress / category.count) * 100)}
      <a href="/{slug}" class="topic-card" data-sveltekit-reload>
        <div class="topic-info">
          <h3>{category.name}</h3>
          <p>Practice questions for {category.name.toLowerCase()}</p>
          {#if browser && progress > 0}
            <div class="domain-progress">
              <div class="domain-progress-bar" style="width: {progressPercent}%"></div>
            </div>
            <span class="domain-progress-text">{progress}/{category.count} completed</span>
          {/if}
        </div>
        <div class="topic-count">{category.count} questions</div>
      </a>
    {/each}
  </div>
{/if}

<div class="exam-info">
  <h2>About the SC-200 Exam</h2>
  <div class="info-grid">
    <div class="info-card">
      <h4>Exam Code</h4>
      <p>SC-200</p>
    </div>
    <div class="info-card">
      <h4>Questions</h4>
      <p>40-60 questions</p>
    </div>
    <div class="info-card">
      <h4>Duration</h4>
      <p>120 minutes</p>
    </div>
    <div class="info-card">
      <h4>Passing Score</h4>
      <p>700 (on a scale of 1-1000)</p>
    </div>
  </div>
  <div class="domains-breakdown">
    <h3>Skills Measured</h3>
    <ul>
      <li><strong>Mitigate threats using Microsoft 365 Defender (25-30%)</strong> - Detect, investigate, respond, and remediate threats</li>
      <li><strong>Mitigate threats using Microsoft Defender for Cloud (20-25%)</strong> - Design and configure, plan and implement</li>
      <li><strong>Mitigate threats using Microsoft Sentinel (50-55%)</strong> - Design, deploy, configure, and manage workspaces</li>
    </ul>
  </div>
</div>

<style>
  .topics-grid a {
    text-decoration: none;
  }

  .topic-info h3 {
    color: var(--text-primary);
  }
</style>
