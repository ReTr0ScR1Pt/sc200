<script lang="ts">
  import { browser } from '$app/environment';
  import { onMount } from 'svelte';
  import questionsData from '$lib/data/questions.json';
  import type { PageData } from './$types';

  export let data: PageData;

  interface Option {
    letter: string;
    text: string;
  }

  interface Question {
    id: number;
    question: string;
    options: Option[];
    answer: string;
    explanation: string;
    category: string;
    images?: string[];
  }

  // Get category from load function data
  $: categoryName = data.category;
  $: categorySlug = encodeURIComponent(categoryName);

  // Filter questions by category
  $: questions = (questionsData.questions as Question[]).filter(
    (q) => q.category === categoryName
  );

  // State
  let showAnswers: Record<number, boolean> = {};
  let selectedOptions: Record<number, string> = {};
  let showAllAnswers = false;
  let completedQuestions: Set<number> = new Set();
  let mounted = false;

  onMount(() => {
    const saved = localStorage.getItem(`sc200-progress-${categorySlug}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        completedQuestions = new Set(parsed);
      } catch {}
    }
    mounted = true;
  });

  function saveProgress() {
    if (browser) {
      localStorage.setItem(
        `sc200-progress-${categorySlug}`,
        JSON.stringify([...completedQuestions])
      );
    }
  }

  function toggleAnswer(questionId: number) {
    const newValue = !showAnswers[questionId];
    showAnswers = { ...showAnswers, [questionId]: newValue };
    if (newValue) {
      completedQuestions = new Set([...completedQuestions, questionId]);
      saveProgress();
    }
  }

  function toggleAllAnswers() {
    showAllAnswers = !showAllAnswers;
    const newShowAnswers: Record<number, boolean> = {};
    const newCompleted = new Set(completedQuestions);
    for (const q of questions) {
      newShowAnswers[q.id] = showAllAnswers;
      if (showAllAnswers) {
        newCompleted.add(q.id);
      }
    }
    showAnswers = newShowAnswers;
    completedQuestions = newCompleted;
    if (showAllAnswers) saveProgress();
  }

  function selectOption(questionId: number, letter: string) {
    selectedOptions = { ...selectedOptions, [questionId]: letter };
  }

  function resetProgress() {
    completedQuestions = new Set();
    selectedOptions = {};
    showAnswers = {};
    showAllAnswers = false;
    if (browser) {
      localStorage.removeItem(`sc200-progress-${categorySlug}`);
    }
  }

  $: progress = questions.length > 0
    ? Math.round((completedQuestions.size / questions.length) * 100)
    : 0;

  $: correctCount = questions.filter((q) => {
    const selected = selectedOptions[q.id];
    return selected && q.answer.includes(selected);
  }).length;

  $: answeredCount = Object.keys(selectedOptions).length;
</script>

<svelte:head>
  <title>{categoryName} | SC-200 Study Guide</title>
</svelte:head>

<a href="/" class="back-link" data-sveltekit-reload>
  ← Back to Topics
</a>

<header style="text-align: left; padding-left: 0;">
  <h1 style="font-size: 1.75rem;">{categoryName}</h1>
  <p>{questions.length} practice questions</p>
</header>

<div class="stats">
  <div class="stat">
    <span class="stat-label">Questions: </span>
    <span class="stat-value">{questions.length}</span>
  </div>
  <div class="stat">
    <span class="stat-label">Progress: </span>
    <span class="stat-value">{completedQuestions.size}/{questions.length} ({progress}%)</span>
  </div>
  {#if answeredCount > 0}
    <div class="stat">
      <span class="stat-label">Score: </span>
      <span class="stat-value">{correctCount}/{answeredCount}</span>
    </div>
  {/if}
</div>

<div class="progress-bar-container">
  <div class="progress-bar" style="width: {progress}%"></div>
</div>

<div class="controls">
  <button class="control-btn" on:click={toggleAllAnswers}>
    {showAllAnswers ? 'Hide All Answers' : 'Show All Answers'}
  </button>
  <button class="control-btn secondary" on:click={resetProgress}>
    Reset Progress
  </button>
</div>

<div class="questions-list">
  {#each questions as question, i (question.id)}
    {@const questionSelected = selectedOptions[question.id]}
    {@const answerShown = showAnswers[question.id]}
    {@const isCompleted = completedQuestions.has(question.id)}

    <div class="question-card" class:completed={isCompleted}>
      <div class="question-header">
        <span class="question-number">Question {i + 1}</span>
        {#if isCompleted}
          <span class="completed-badge">✓</span>
        {/if}
      </div>

      <p class="question-text">{question.question}</p>

      {#if question.images && question.images.length > 0}
        <div class="question-images">
          {#each question.images as img}
            <img src={img} alt="Exhibit for Question {i + 1}" class="exhibit-image" loading="lazy" />
          {/each}
        </div>
      {/if}

      {#if question.options.length > 0}
        <div class="options">
          {#each question.options as option (option.letter)}
            {@const isThisSelected = questionSelected === option.letter}
            {@const isThisCorrect = question.answer.includes(option.letter)}
            {@const isThisIncorrect = isThisSelected && !isThisCorrect}

            <button
              class="option"
              class:selected={isThisSelected}
              class:correct={answerShown && isThisCorrect}
              class:incorrect={answerShown && isThisIncorrect}
              on:click={() => selectOption(question.id, option.letter)}
            >
              <span class="option-letter">{option.letter}.</span>
              <span class="option-text">{option.text}</span>
            </button>
          {/each}
        </div>
      {/if}

      <div class="answer-section">
        <button class="show-answer-btn" on:click={() => toggleAnswer(question.id)}>
          {answerShown ? 'Hide Answer' : 'Show Answer'}
        </button>

        {#if answerShown}
          <div class="answer-reveal">
            <p class="correct-answer">Correct Answer: {question.answer}</p>
            {#if question.explanation}
              <p class="explanation" style="margin-top: 0.75rem;">{question.explanation}</p>
            {/if}
          </div>
        {/if}
      </div>
    </div>
  {/each}
</div>

<style>
  .option {
    width: 100%;
    text-align: left;
    font-family: inherit;
  }
</style>
