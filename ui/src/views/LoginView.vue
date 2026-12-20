<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import {useAuth} from "@/composables/useAuth.ts";
import PasswordInput from "@/components/PasswordInput.vue";

const router = useRouter();
const { login, isLoading, user } = useAuth();

const username = ref('');
const password = ref('');

async function handleLogin() {
  await login({ username: username.value, password: password.value });

  if (!user.value.role.projectHidePersonal) {
    router.push('/projects');
  } else {
    router.push('/users');
  }
}
</script>

<template>
  <h2>Login</h2>
  <form @submit.prevent="handleLogin">
    <div>
      <label>Username</label>
      <input type="text" v-model="username" required />
    </div>
    <div>
      <label>Password</label>
      <PasswordInput v-model="password" required />
    </div>
    <button type="submit" :disabled="isLoading">Login</button>
  </form>
</template>


<style scoped>
form {
  max-width: 540px;
}
</style>
