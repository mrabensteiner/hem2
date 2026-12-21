<script setup lang="ts">
import {nextTick, onMounted} from 'vue';
import {useRoute, useRouter} from "vue-router";
import {useProjects} from "@/modules/projects/useProjects.ts";
import IconSave from "@/components/icons/IconSave.vue";
import ChipSearch from "@/components/ChipSearch.vue";
import {useEdit} from "@/composables/useEdit.ts";
import IconCancel from "@/components/icons/IconCancel.vue";
import {apiUrl} from "@/api/url.ts";

const route = useRoute();
const router = useRouter();

const {
  project,
  managers,
  members,
  newLogo,
  statuses,
  heuristicSets,
  ratingSets,
  users,
  loadProject,
  saveProject,
  uploadImage
} = useProjects();

onMounted(() => {
  loadProject(route.params.id as string);
});

async function save() {
  await saveProject();
  edited.value = false;
  router.push({ name: 'ProjectDetails', params: {id: route.params.id} });
}

const uploadImageHandler = async (event: Event) => {
  const target = (event.target as HTMLInputElement);
  const file = target ? (target.files ? target.files[0] : null) : null;

  if (!file) return;
  newLogo.value = file;
  await nextTick();

  const reader = new FileReader();
  reader.onload = (e) => {
    const image = (target.previousElementSibling as HTMLImageElement);
    image.src = (e.target?.result as string);
  }
  reader.readAsDataURL(file);
};

const { edited } = useEdit();
</script>


<template>
  <form @submit.prevent="save" @input="edited = true">
    <section class="sticky">
      <h1>Edit Project</h1>
      <RouterLink class="button" :to="{ name: 'ProjectDetails', params: {pid: route.params.pid, id: route.params.id} }"><IconCancel class="icon"/> Cancel</RouterLink>
      <button :disabled="!edited"><IconSave class="icon"/> Save</button>
    </section>

    <div>
      <label>Title</label>
      <input type="text" placeholder="Title" v-model="project.title" />
    </div>

    <div>
      <label>Description</label>
      <textarea type="text" placeholder="Description" v-model="project.description"></textarea>
    </div>

    <div>
      <label for="status">Status</label>
      <select id="status" v-model="project.statusId" required>
        <option v-for="status in statuses" :key="status.id" :value="status.id">
          {{ status.title }}
        </option>
      </select>
    </div>

    <div>
      <label>Logo</label>
      <div>
        <img class="inline-logo" v-if="project.logo || newLogo" :alt="project.logo?.title ?? ''" :src="(apiUrl + '/' + project.logo?.path) ?? ''"/>
        <input type="file" @change="uploadImageHandler" accept="image/png, image/jpeg, image/gif, image/svg+xml">
      </div>
    </div>

    <div>
      <label for="heuristic">Heuristic Set</label>
      <select id="heuristic" v-model="project.heuristicsetId" required>
        <option v-for="h in heuristicSets" :key="h.id" :value="h.id">
          {{ h.title }}
        </option>
      </select>
    </div>

    <div>
      <label for="rating">Negative Rating Set</label>
      <select id="rating" v-model="project.ratingsetId" required>
        <option v-for="s in ratingSets.filter((fs: any) => fs.type === 'NEGATIVE')" :key="s.id" :value="s.id">
          {{ s.title }}
        </option>
      </select>
    </div>

    <div>
      <label for="positiveFindings">Positive Findings</label>
      <select id="positiveFindings" v-model="project.positiveFindings" required>
        <option value="DISABLED">No</option>
        <option value="FLAG">Flag only</option>
        <option value="RATING">Rating set (set below)</option>
      </select>
    </div>

    <div>
      <label for="positiverating">Positive Rating Set</label>
      <select id="positiverating" v-model="project.positiveratingsetId" required :disabled="project.positiveFindings !== 'RATING'">
        <option v-for="s in ratingSets.filter((fs: any) => fs.type === 'POSITIVE')" :key="s.id" :value="s.id">
          {{ s.title }}
        </option>
      </select>
    </div>

    <div>
      <label>Managers</label>
      <ChipSearch prefix="managers" v-model="managers" :users="users" />
    </div>

    <div>
      <label>Reviewers</label>
      <ChipSearch prefix="members" v-model="members" :users="users" />
    </div>
  </form>
</template>


<style scoped>
.inline-logo {
  height: 2em;
  vertical-align: center;
  margin-right: .5em;
}
</style>
