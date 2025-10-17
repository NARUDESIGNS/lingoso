import { defineStore } from "pinia";
import { ref } from "vue";

interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl: string;
}

export const useUserStore = defineStore("userStore", () => {
  const user = ref<User>();

  function updateUser(newUser: User) {
    user.value = newUser;
  }

  function getUser() {
    return user.value;
  }

  return { getUser, updateUser, user };
});
