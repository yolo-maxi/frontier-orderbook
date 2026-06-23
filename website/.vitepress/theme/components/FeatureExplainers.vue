<script setup lang="ts">
import { computed } from 'vue'
import {
  frontierExplainers,
  type ExplainerId,
  type FrontierExplainer,
} from '../../../../shared/frontierExplainers'

const props = defineProps<{
  focus?: ExplainerId | 'all'
}>()

const explainers = computed<FrontierExplainer[]>(() => {
  if (props.focus === 'all') return frontierExplainers
  // Default (no focus): the marketing trio. 'sweep' is opt-in only (e.g. focus="sweep").
  if (!props.focus) return frontierExplainers.filter((item) => item.id !== 'sweep')
  return frontierExplainers.filter((item) => item.id === props.focus)
})
</script>

<template>
  <div class="docs-explainers">
    <article
      v-for="explainer in explainers"
      :key="explainer.id"
      class="docs-explainer"
      :data-explainer="explainer.id"
    >
      <div class="docs-explainer-copy">
        <p class="docs-kicker">{{ explainer.eyebrow }}</p>
        <h3>{{ explainer.title }}</h3>
        <p>{{ explainer.summary }}</p>
        <ul>
          <li v-for="bullet in explainer.bullets" :key="bullet">{{ bullet }}</li>
        </ul>
      </div>
      <div class="docs-explainer-visual">
        <div v-html="explainer.svg" />
        <p>{{ explainer.caption }}</p>
      </div>
    </article>
  </div>
</template>
