<script setup lang="ts">
import {onMounted, computed, ref, watch} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useRating } from "./useRating.ts";
import draggable from 'vuedraggable';
import Chip from "@/components/Chip.vue";
import IconSave from "@/components/icons/IconSave.vue";
import IconAdd from "@/components/icons/IconAdd.vue";
import IconRemove from "@/components/icons/IconRemove.vue";
import {useEdit} from "@/composables/useEdit.ts";
import {useAuth} from "@/composables/useAuth.ts";
import {useUser} from "@/modules/users/useUser.ts";

const route = useRoute();
const router = useRouter();

const isNewRatingSet = computed(() => route.params.id === 'new');

const {
  user,
  hasPrivilege
} = useAuth();

const {
  ratingSet,
  loadRatingSet,
  saveRatingSet,
  addRating,
  removeRating,
} = useRating();

const {
  users,
  loadUsers
} = useUser();

const colorOverride = ref("#777");
const textcolorOverride = ref("#fff");

onMounted(() => {
  loadRatingSet(route.params.id as string, isNewRatingSet.value);
  if (hasPrivilege.value('ratingSetEditAll')) {
    loadUsers();
  }
});

watch(colorOverride, (newColor: string) => {
  Object.keys(ratingSet.value.ratings).forEach(key => {
    ratingSet.value.ratings[key].color = newColor;
  })
});

watch(textcolorOverride, (newTextcolor: string) => {
  Object.keys(ratingSet.value.ratings).forEach(key => {
    ratingSet.value.ratings[key].textcolor = newTextcolor;
  })
});

async function save() {
  await saveRatingSet(isNewRatingSet.value);

  if (isNewRatingSet.value) {
    router.push('/ratings');
  }
  edited.value = false;
}

const { edited } = useEdit();
</script>

<style>
input[type="text"], input[type="password"], select, textarea {
  width: 100%;
}
</style>

<template>
  <form v-if="hasPrivilege('ratingSetEditAll') || ratingSet.user?.id == user.id" @submit.prevent="save" @input="edited = true">
    <section class="sticky">
      <div>
        <RouterLink :to="{ path: '/ratings'}">Rating Sets</RouterLink>
        <h1>Rating Set: {{ratingSet.title}}</h1>
      </div>
      <button type="button" @click="addRating"><IconAdd class="icon"/> Add Rating</button>
      <button :disabled="!edited"><IconSave class="icon"/> Save</button>
    </section>
    <label>
      Title
      <input type="text" v-model="ratingSet.title"/>
    </label>
    <label>
      Description
      <textarea v-model="ratingSet.description"/>
    </label>
    <div>
      <label>
        Type
        <select v-model="ratingSet.type">
          <option value="NEGATIVE">Negative</option>
          <option value="POSITIVE">Positive</option>
        </select>
      </label>
    </div>
    <div v-if="hasPrivilege('ratingSetEditAll')">
      <label>
        Owner (Can edit on its own, not shown to others)
        <select v-model="ratingSet.userId">
          <option :value="null">None (available for all)</option>
          <option v-for="u in users" :value="u.id">{{ u.firstname }} {{ u.lastname }}</option>
        </select>
      </label>
    </div>
    <div>
      <label>
        Override Background
        <input v-model="colorOverride" type="color"/>
      </label>
      <label>
        Override Text Colour
        <input v-model="textcolorOverride" type="color"/>
      </label>
    </div>
    <label>Ratings</label>
    <draggable v-model="ratingSet.ratings" item-key="id" handle=".drag-handle" ghost-class="ghost" @end="edited = true">
      <template #item="{ element }">
        <div class="list-row">
          <div class="drag-handle">⋮⋮</div>
          <div>
            <label>
              Title
              <input v-model="element.title"/>
            </label>
            <label>
              Value
              <input v-model="element.value" type="number"/>
            </label>
            <div>
            <label>
              Background
              <input v-model="element.color" type="color"/>
            </label>
            <label>
              Text Colour
              <input v-model="element.textcolor" type="color"/>
            </label>
            </div>
            <label>
              Description
              <textarea v-model="element.description"></textarea>
            </label>
            <label v-if="element.title">
              Preview<br/>
              <Chip :chip="element"/>
            </label>
          </div>
          <button type="button" @click="removeRating(element.id)"><IconRemove class="icon"/> Remove</button>
        </div>
      </template>
    </draggable>
    <button type="button" @click="addRating">Add Rating</button>
  </form>
  <template v-else>
    <section class="sticky">
      <div>
        <RouterLink :to="{ path: '/ratings'}">Rating Sets</RouterLink>
        <h1>Rating Set: {{ratingSet.title}}</h1>
      </div>
    </section>
    <p>
      <label>Title:</label>
      {{ ratingSet.title }}
    </p>
    <p>
      <label>Description:</label>
      {{ ratingSet.description }}
    </p>
    <p>
      <label>Amount of Rating Steps:</label>
      {{ ratingSet.ratings.length }}
    </p>
    <p v-if="ratingSet.user">
      <label>Owner:</label>
      {{ ratingSet.user.firstname }} {{ ratingSet.user.lastname }}
    </p>
    <table>
      <thead>
      <tr>
        <th>Title</th>
        <th>Description</th>
        <th>Value</th>
        <th>Preview</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="r in ratingSet.ratings">
        <td>{{ r.title }}</td>
        <td>{{ r.description }}</td>
        <td>{{ r.value }}</td>
        <td><Chip :chip="r"/></td>
      </tr>
      </tbody>
    </table>
  </template>
</template>


<style scoped>
.list-row {
  display: flex;
  justify-content: flex-start;
  align-items: center;

  &:nth-child(odd) {
    background-color: var(--color-background-mute);
  }

  >:nth-child(2) {
    flex-grow: 1;
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    margin-bottom: 1rem;
    gap: .5rem;

    label:first-child {
      flex-grow: 1;
    }

    label:last-child,
    label:nth-last-child(2) {
      flex-basis: 100%;
      margin-top: 0;
    }
  }

  label {
    font-size: 1rem;
  }

}

input:not([type="submit"]) {
  width: 100%;
}

.drag-handle {
  cursor: move;
  padding: 1rem;
}

.ghost, .ghost:nth-child(odd) {
  background-color: var(--app-primary);
  opacity: .3;
}
</style>
