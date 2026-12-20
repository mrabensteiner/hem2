<script setup lang="ts">
import {ref} from "vue";
import {RouterLink, useRoute} from "vue-router";
import {useAuth} from "@/composables/useAuth.ts";
import {useProjects} from "@/modules/projects/useProjects.ts";
import IconSidebar from "@/components/icons/IconSidebar.vue";
import IconAdd from "@/components/icons/IconAdd.vue";
import IconEdit from "@/components/icons/IconEdit.vue";
import IconRate from "@/components/icons/IconRate.vue";
import IconTable from "@/components/icons/IconTable.vue";
import IconMerge from "@/components/icons/IconMerge.vue";
import IconProject from "@/components/icons/IconProject.vue";
import IconSettings from "@/components/icons/IconSettings.vue";
import IconLogout from "@/components/icons/IconLogout.vue";
import IconUser from "@/components/icons/IconUser.vue";
import Chip from "@/components/Chip.vue";
import IconOpen from "@/components/icons/IconOpen.vue";
import {apiUrl} from "@/api/url.ts";

const WIDTH_INIT = 300;
const WIDTH_MIN = 200;
const WIDTH_MAX = 500;
const WIDTH_COLLAPSE = 100;

const route = useRoute();
const active = ref<boolean>(true);
const changingWidth = ref<boolean>(false);
const width = ref<number>(WIDTH_INIT);
let collapseArmed = false;

const { user, isAuthenticated, hasPrivilege, logout } = useAuth();
const { project, prevStatus, nextStatus } = useProjects();


function startResize(e: PointerEvent) {
  collapseArmed = active.value;
  active.value = true;
  changingWidth.value = true;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
}

function onResize(e: PointerEvent) {
  if (!changingWidth.value) return;

  if (e.clientX >= WIDTH_COLLAPSE) {
    collapseArmed = true;
    active.value = true;
    width.value = Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, e.clientX));
  } else if (collapseArmed) {
    active.value = false;
  }
}

function stopResize() {
  changingWidth.value = false;
}
</script>


<template>
  <aside class="sidebar" :class="{hidden: !active, changingWidth: changingWidth && width > WIDTH_MIN}" :style="'--sidebar-width:' + width + 'px'">
    <label class="sidebar-toggle" title="Toggle Sidebar" v-if="isAuthenticated">
      <IconSidebar/>
      <input type="checkbox" v-model="active"/>
    </label>
    <label class="sidebar-handle" title="Change Sidebar Width" v-if="isAuthenticated" @pointerdown.prevent="startResize" @pointermove="onResize" @pointerup="stopResize" @pointercancel="stopResize">
      <IconSidebar/>
    </label>
    <nav>
      <details v-if="route.meta.context == 'project' && project.id" class="project" open>
        <summary>
          Project:<br/>
          {{project.title}}
        </summary>
        <section>
          <img v-if="project.logo" :alt="project.logo.title" :src="apiUrl + '/' + project.logo.path"/>
          <ul>
            <li>
              <RouterLink :to="'/project/' + project.id">
                <IconProject class="icon"/>
                Project Overview
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('manager', project)">
              <RouterLink :to="'/project/' + project.id + '/edit'">
                <IconEdit class="icon"/>
                Edit Project
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('findingsAdd', project)">
              <RouterLink :to="'/project/' + project.id + '/findings/new'">
                <IconAdd class="icon"/>
                New Finding
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('ratingEdit', project)">
              <RouterLink :to="'/project/' + project.id + '/findings/rate'">
                <IconRate class="icon"/>
                Rate Findings
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('manager', project)">
              <RouterLink :to="'/project/' + project.id + '/ratings'">
                <IconTable class="icon"/>
                Rating Overview
              </RouterLink>
            </li>
            <template v-if="hasPrivilege('manager', project)">
              <li>
                <RouterLink :to="'/project/' + project.id + '/findings/merge'">
                  <IconMerge class="icon"/>
                  Merge Findings
                </RouterLink>
              </li>
            </template>
            <template v-if="hasPrivilege('manager', project)">
              <li>
                <RouterLink :to="'/project/' + project.id + '/export'">
                  <IconOpen class="icon"/>
                  Export and Integrations
                </RouterLink>
              </li>
            </template>
            <li>
              Status: <Chip :chip="project.status"/>
            </li>
            <li  v-if="hasPrivilege('manager', project)">
              <button @click="prevStatus()" :disabled="!project.status.prev">
                <<
              </button>
              <button @click="nextStatus()" :disabled="!project.status.next">
                Next Project Status &nbsp; >>
              </button>
            </li>
          </ul>
        </section>
      </details>
      <details>
        <summary>Settings</summary>
        <section>
          <ul>
            <li v-if="hasPrivilege('projectViewAll') || hasPrivilege('projectEditAll')">
              <RouterLink to="/projects">
                <IconSettings class="icon"/>
                Projects
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('projectAdd') && !hasPrivilege('projectViewAll') && !hasPrivilege('projectEditAll')">
              <RouterLink to="/project/new">
                <IconAdd class="icon"/>
                Add Project
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('userAdd') || hasPrivilege('userEditAll')">
              <RouterLink to="/users">
                <IconSettings class="icon"/>
                Users
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('roleEdit')">
              <RouterLink to="/roles">
                <IconSettings class="icon"/>
                Roles
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('statusEdit')">
              <RouterLink to="/statuses">
                <IconSettings class="icon"/>
                Statuses
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('heuristicSetEditOwn') || hasPrivilege('heuristicSetEditAll')">
              <RouterLink to="/heuristics">
                <IconSettings class="icon"/>
                Heuristics
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('ratingSetEditOwn') || hasPrivilege('ratingSetEditAll')">
              <RouterLink to="/ratings">
                <IconSettings class="icon"/>
                Ratings
              </RouterLink>
            </li>
            <li v-if="hasPrivilege('systemSettingsEdit')">
              <RouterLink to="/settings">
                <IconSettings class="icon"/>
                System-Wide Settings
              </RouterLink>
            </li>
          </ul>
        </section>
      </details>
      <details v-if="isAuthenticated && user" :open="route.meta.context == undefined">
        <summary>
          <img v-if="user.image" :alt="user.image.title" :src="apiUrl + '/' + user.image.path"/>
          {{ user.firstname }} {{ user.lastname }}
        </summary>
        <section>
          <ul>
            <li>
              <RouterLink :to="'/users/' + user.id">
                <IconUser class="icon"/>
                My Account
              </RouterLink>
            </li>
            <li v-if="!hasPrivilege('projectHidePersonal')">
              <RouterLink to="/projects">
                <IconProject class="icon"/>
                My Projects
              </RouterLink>
            </li>
            <li>
              <a @click="logout">
                <IconLogout class="icon" />
                Logout
              </a>
            </li>
          </ul>
        </section>
      </details>
    </nav>
  </aside>
</template>


<style>
body:has(aside.changingWidth) {
  cursor: col-resize;
  user-select: none;

  aside,
  aside label.sidebar-toggle,
  aside label.sidebar-handle {
    transition: none;
  }
}
</style>

<style scoped>
label.sidebar-toggle {
  height: 2rem;
  width: 2rem;
  padding: .5rem;
  border-radius: 1rem 0 0 1rem;

  background-color: var(--color-background-mute);
  font-size: .5rem;
  border: 1px solid var(--color-border);

  position: absolute;
  top: 2rem;
  left: calc(var(--sidebar-width) - .25rem);
  z-index: 1;
  transform: rotate(-180deg);

  transition: .2s all ease;

  &:hover {
    cursor: pointer;
    color: var(--color-text);
    background-color: var(--color-background);
  }

  &:has(input:checked) {
    left: calc(var(--sidebar-width) - 1rem);
    border-radius: 1rem 1rem;
    transform: rotate(0deg);
  }

  input {
    display: none;
  }
}

label.sidebar-handle {
  height: 2rem;
  width: .25rem;
  padding: .25rem;

  position: absolute;
  top: 45svh;
  left: calc(var(--sidebar-width) - .35rem);
  z-index: 1;

  background-color: var(--color-background-mute);
  border: 1px solid var(--color-border);
  border-radius: 1rem 1rem;

  touch-action: none;

  &:hover {
    cursor: col-resize;
    background-color: var(--color-background);
  }
}

aside {
  nav {
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: .5rem;
    overflow: auto;
  }

  img {
    display: flex;
    max-height: 4rem;
    margin: 0 auto 1rem;
  }
}

aside ul {
  list-style-type: none;
  padding: 0;

  li {
    margin-bottom: .25rem;

    &:has(.chip) {
      margin-top: .75rem;
    }
  }

  a, button {
    color: var(--color-text);
    border: 1px solid var(--app-primary);
    border-radius: .25rem;
    width: 100%;
    display: block;
    padding: .5rem;

    &.router-link-active {
      background-color: rgba(var(--app-primary-rgb), 0.1);
    }
    .icon {
      color: var(--app-primary);
    }
  }

  li:has(button) {
    display: flex;
    gap: .5rem;
    margin-top: 1rem;

    button {
      width: auto;
      font-size: .75rem;
      font-weight: normal;
      margin: 0;
      padding: .5rem;
    }

    button:last-child {
      flex: 1 1 100%;
    }
  }
}

details {
  background-color: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  padding: 1rem;
  transition: all .3s ease;

  &:not(:has(li)) {
    display: none;
  }

  summary {
    background-color: var(--color-background-mute);
    margin: -1rem;
    padding: 1rem;
    border-radius: 1rem;
    outline: 1px solid var(--color-border);
    cursor: pointer;

    img {
      display: inline-block;
      height: 2rem;
      width: 2rem;
      margin-bottom: -.5rem;
      border-radius: 50%;
      border: 2px solid currentColor;
    }
  }

  &:open summary {
    margin-bottom: 1rem;
  }
}
</style>
