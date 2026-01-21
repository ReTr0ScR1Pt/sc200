<script lang="ts">
  import { page } from '$app/stores';
  import questionsData from '$lib/data/questions.json';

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
  }

  // Get category from URL
  let categoryName = $derived(decodeURIComponent($page.params.category));

  // Filter questions by category
  let questions: Question[] = $derived(
    (questionsData.questions as Question[]).filter(
      (q) => q.category === categoryName
    )
  );

  // Track which answers are revealed
  let revealedAnswers = $state<Set<number>>(new Set());

  function toggleAnswer(id: number) {
    if (revealedAnswers.has(id)) {
      revealedAnswers = new Set([...revealedAnswers].filter((x) => x !== id));
    } else {
      revealedAnswers = new Set([...revealedAnswers, id]);
    }
  }

  function revealAll() {
    revealedAnswers = new Set(questions.map((q) => q.id));
  }

  function hideAll() {
    revealedAnswers = new Set();
  }
</script>

<svelte:head>
  <title>{categoryName} - SC-200 Study Guide</title>
</svelte:head>

<a href="/" class="back-link">
  <span>&larr;</span> Back to Topics
</a>

<h1 class="page-title">{categoryName}</h1>
<p class="page-subtitle">
  {questions.length} questions
  <span style="margin-left: 1rem;">
    <button class="answer-toggle" onclick={revealAll}>Show All</button>
    <button class="answer-toggle" onclick={hideAll}>Hide All</button>
  </span>
</p>

<div class="question-list">
  {#each questions as question, i}
    <article class="question-item">
      <div class="question-header">
        <span class="question-number">{i + 1}.{question.id}</span>
      </div>

      <div class="question-text">{question.question}</div>

      {#if question.options.length > 0}
        <div class="options">
          {#each question.options as option}
            <div class="option">
              <span class="option-letter">{option.letter}.</span>
              <span>{option.text}</span>
            </div>
          {/each}
        </div>
      {/if}

      {#if !revealedAnswers.has(question.id)}
        <button class="answer-toggle" onclick={() => toggleAnswer(question.id)}>
          Show Answer
        </button>
      {:else}
        <div class="answer-section">
          <div class="answer-label">Answer</div>
          <div class="answer-value">{question.answer}</div>

          {#if question.explanation}
            <div class="answer-label" style="margin-top: 1rem;">Explanation</div>
            <div class="explanation">{question.explanation}</div>
          {/if}

          <button
            class="answer-toggle"
            style="margin-top: 1rem;"
            onclick={() => toggleAnswer(question.id)}
          >
            Hide Answer
          </button>
        </div>
      {/if}
    </article>
  {/each}
</div>
