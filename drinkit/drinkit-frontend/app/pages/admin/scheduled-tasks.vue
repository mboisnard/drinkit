<template>
  <UContainer
    as="main"
    class="grid max-w-2xl gap-4 pb-8"
  >
    <UPageHeader :title="t('scheduledTasks.title')" />
    <UCard
      v-for="task in tasks"
      :key="task.name"
      as="article"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="font-semibold text-highlighted">
            {{ task.name }}
          </h2>
          <UBadge
            v-if="task.consecutiveFailures > 0"
            color="error"
            variant="subtle"
            :label="t('scheduledTasks.failures', { count: task.consecutiveFailures })"
          />
        </div>
        <p class="text-sm text-muted">
          {{ task.description }}
        </p>
      </template>

      <ul class="grid gap-1 text-sm">
        <li>{{ t('scheduledTasks.schedule', { schedule: task.schedule }) }}</li>
        <li v-if="task.runningOn">
          {{ t('scheduledTasks.runningOn', { instance: task.runningOn }) }}
        </li>
        <li v-if="task.nextRunAt">
          {{ t('scheduledTasks.nextRun', { date: utc(task.nextRunAt) }) }}
        </li>
      </ul>

      <h3 class="mt-4 text-sm font-medium text-highlighted">
        {{ t(task.runs.length > 0 ? 'scheduledTasks.runs' : 'scheduledTasks.noRuns') }}
      </h3>
      <ul class="grid gap-2 text-sm">
        <li
          v-for="run in task.runs"
          :key="run.startedAt"
        >
          <UBadge
            :color="run.succeeded ? 'success' : 'error'"
            variant="subtle"
            :label="t(run.succeeded ? 'scheduledTasks.run.succeeded' : 'scheduledTasks.run.failed')"
          />
          {{ t('scheduledTasks.run.summary', { date: utc(run.startedAt), instance: run.instance }) }}
          <p
            v-if="run.error"
            class="break-words text-error"
          >
            {{ run.error }}
          </p>
        </li>
      </ul>
    </UCard>
  </UContainer>
</template>

<script setup lang="ts">
  import { useAsyncData, useSeoMeta } from '#app';
  import { UBadge, UCard, UContainer, UPageHeader } from '#components';
  import { definePageMeta } from '#imports';
  import { useApi } from '@drinkit/api-client-starter/use-api';
  import { useTranslate } from '@drinkit/i18n-starter/translate';
  import { listScheduledTasks } from '#api';

  definePageMeta({ auth: 'ROLE_ADMIN', layout: 'signed-in' });

  const { t, d } = useTranslate();
  useSeoMeta({ title: () => t('scheduledTasks.title') });

  // A fixed zone, so that the server render and the browser agree
  function utc(date: string): string {
    return d(new Date(date), 'dateTime', 'UTC');
  }

  const api = useApi();
  const { data: tasks, error } = await useAsyncData('scheduled-tasks', async () => (await listScheduledTasks(api)).data);
  if (error.value) {
    throw error.value;
  }
</script>
