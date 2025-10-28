<script setup lang="ts">
import {
  personalizationMap,
  sampleProfile,
  type GoalDetails,
  type QuizAnswers,
  type UserProfileLog,
} from '@/data/profile'
import { EventName, logger } from '@/utils/logger'
import { fetchVariant } from '@/utils/variant'
import { computed, ref, type ComputedRef } from 'vue'

const step = ref(0)
const profile = ref({ ...sampleProfile })
const answers = ref<QuizAnswers>({})
const variant = fetchVariant(profile.value.id)

function next(): void {
  // record start of flow when moving off the welcome screen (step 0)
  if (step.value === 0) {
    logger(EventName.STARTING_WELCOME_BACK_FLOW, step.value, {
      variant,
      start_location: 'welcome_screen',
      user_id: profile.value.id,
    })
  }

  // generic action event for clicks on the "Next" (action) button
  logger(EventName.ACTION, step.value, {
    variant,
    action: 'next',
    current_step: step.value,
    profile: mergeProfile(),
  })

  step.value++
  logger(EventName.SCREEN_VIEW, step.value, {
    variant,
    profile: mergeProfile(),
  })
}

function prev(): void {
  // Log a generic action for the Back button (helps measure backward navigation)
  logger(EventName.ACTION, step.value, {
    variant,
    action: 'back',
    current_step: step.value,
    profile: mergeProfile(),
  })

  if (step.value > 0) {
    step.value--
    // Log the screen_view for the destination step after navigating back
    logger(EventName.SCREEN_VIEW, step.value, {
      variant,
      profile: mergeProfile(),
    })
  }
}

function mergeProfile(): UserProfileLog {
  const p: UserProfileLog = { id: profile.value.id, goal: profile.value.goal }
  return { ...p, ...answers.value }
}

function onCtaClick(): void {
  // completed flow event (records variant and user_id)
  logger(EventName.COMPLETED_WELCOME_BACK_FLOW, 'FinalStep', {
    variant,
    user_id: profile.value.id,
  })

  // existing CTA click event (keeps previous payload)
  logger(EventName.CTA_CLICK, 'FinalStep', {
    variant,
    profile: mergeProfile(),
  })
  alert('Congratulations! You are now a Pro user! 🎉')
}

const personalized: ComputedRef<GoalDetails> = computed(() => {
  const p = personalizationMap[profile.value.goal]
  if (!p) {
    return { headline: 'Discover personalized insights', bullets: [] }
  }
  return p
})

const personalizedSubText: ComputedRef<Array<string>> = computed(() => {
  const result = [...personalized.value.bullets]
  if (answers.value.activity) result.push(answers.value.activity + ' intervals workouts')
  if (answers.value.preference) result.push(answers.value.preference + ' based plans')
  return result
})

// initial screen view
logger(EventName.SCREEN_VIEW, step.value, {
  variant,
  id: profile.value.id,
  preselected_goal: profile.value.goal,
})
</script>

<template>
  <div class="welcome-flow">
    <h1>Welcome back, {{ profile.name }} 👋</h1>

    <div class="step" v-if="step === 0">
      <p>Continue where you left off?</p>
    </div>

    <div class="step" v-else-if="step === 1">
      <h3>Confirm your goal</h3>
      <label>
        Goal
        <div class="step-options">
          <label>
            <input type="radio" value="Lose weight" v-model="profile.goal" />
            Lose weight
          </label>
          <label>
            <input type="radio" value="Build muscle" v-model="profile.goal" />
            Build muscle
          </label>
          <label>
            <input type="radio" value="Maintain" v-model="profile.goal" />
            Maintain
          </label>
        </div>
      </label>
    </div>

    <div class="step" v-else-if="step === 2">
      <h3>Two quick questions (Optional)</h3>
      <label>
        Activity level
        <div class="step-options">
          <label>
            <input type="radio" value="Low" v-model="answers.activity" />
            Low
          </label>
          <label>
            <input type="radio" value="Medium" v-model="answers.activity" />
            Medium
          </label>
          <label>
            <input type="radio" value="High" v-model="answers.activity" />
            High
          </label>
        </div>
      </label>
    </div>

    <div class="step" v-else-if="step === 3">
      <h3>Two quick questions (Optional)</h3>
      <label>
        Workout Preferences
        <div class="step-options">
          <label>
            <input type="radio" value="GYM" v-model="answers.preference" />
            GYM
          </label>
          <label>
            <input type="radio" value="HIT" v-model="answers.preference" />
            HIT
          </label>
          <label>
            <input type="radio" value="CARDIO" v-model="answers.preference" />
            CARDIO
          </label>
        </div>
      </label>
    </div>

    <div class="step" v-else>
      <h3 v-if="variant === 'A'">Unlock benefits with Yazio</h3>
      <div v-else>
        <h3>{{ personalized.headline }}</h3>
        <ul class="step-options">
          <li v-for="b in personalizedSubText" :key="b">{{ b }}</li>
        </ul>
      </div>
    </div>

    <div class="buttons">
      <button v-if="step >= 1" @click="prev">Back</button>
      <button v-if="step <= 3" @click="next">Next</button>
      <button v-else class="submit-btn" @click="onCtaClick">Get Pro</button>
    </div>
  </div>
</template>

<style scoped>
.welcome-flow {
  display: flex;
  justify-self: center;
  flex-direction: column;
  gap: 0.5rem;
}
.step {
  min-height: 12rem;
}
.step-options {
  display: flex;
  flex-direction: column;
  margin-top: 0.75rem;
  gap: 0.5rem;
  > label {
    cursor: pointer;
  }
}
.buttons {
  display: flex;
  justify-content: end;
}
button {
  margin: 0.75rem;
  padding: 0.5rem;
  cursor: pointer;
  border-radius: 5px;
}
button:last-child {
  margin-left: auto;
}
.submit-btn {
  background-color: #4caf50;
  color: white;
  border: none;
}
</style>
