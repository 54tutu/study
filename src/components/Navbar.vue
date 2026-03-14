<script setup>
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

const props = defineProps({
  title: {
    type: String,
    default: '智服暖万家系统平台'
  },
  showHomeBtn: {
    type: Boolean,
    default: false
  },
  showReportBtn: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['report'])

const goToHome = () => {
  router.push('/user/home')
}

const handleLogout = () => {
  store.dispatch('logout')
  router.push('/user/login')
}

const handleReport = () => {
  emit('report')
}
</script>

<template>
  <div class="navbar">
    <div class="navbar-left">
      <button v-if="showHomeBtn" class="home-btn" @click="goToHome">首页</button>
      <h1>{{ title }}</h1>
    </div>
    <div class="navbar-right">
      <span class="user-name">{{ store.getters.getUser.name }}</span>
      <button v-if="showReportBtn" class="report-btn" @click="handleReport">上报事件</button>
      <button class="logout-btn" @click="handleLogout">退出</button>
    </div>
  </div>
</template>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background-color: var(--background-light);
  color: var(--text-primary);
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  border: none;
  outline: none;
  border-bottom: 1px solid var(--border-color);
  box-shadow: var(--shadow-light);
}

.navbar-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 14px;
}

.home-btn {
  padding: 4px 10px;
  background-color: var(--background-light);
  color: var(--primary-color);
  border: 1px solid var(--primary-color);
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Inter', sans-serif;
  box-shadow: var(--shadow-light);
}

.home-btn:hover {
  background-color: var(--primary-color);
  color: white;
  box-shadow: var(--shadow-medium);
  transform: translateY(-1px);
}

.report-btn {
  padding: 6px 12px;
  background-color: var(--primary-color);
  color: white;
  border: 1px solid var(--primary-color);
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Inter', sans-serif;
  box-shadow: var(--shadow-light);
}

.report-btn:hover {
  background-color: var(--primary-hover);
  border-color: var(--primary-hover);
  box-shadow: var(--shadow-medium);
  transform: translateY(-1px);
}

.logout-btn {
  padding: 4px 10px;
  background-color: var(--background-light);
  color: var(--error-color);
  border: 1px solid var(--error-color);
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Inter', sans-serif;
  box-shadow: var(--shadow-light);
}

.logout-btn:hover {
  background-color: var(--error-color);
  color: white;
  box-shadow: var(--shadow-medium);
  transform: translateY(-1px);
}

.navbar h1 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: var(--primary-color);
  font-family: 'Inter', sans-serif;
  letter-spacing: -0.01em;
}

.user-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100px;
  color: var(--text-secondary);
}
</style>