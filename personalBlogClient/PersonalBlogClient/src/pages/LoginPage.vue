<template>
  <q-page class="login-page">
    <div class="login-wrapper">
      <!-- Main Editorial Login Card -->
      <div class="login-card">
        <div class="card-top-badge">
          <span class="badge-dot"></span>
          <span class="badge-text">Cổng quản trị</span>
        </div>

        <!-- Header -->
        <div class="card-header">
          <h1 class="login-title">Đăng nhập Quản trị</h1>
          <p class="login-subtitle">
            Nhập tài khoản để truy cập bảng điều khiển và quản lý nội dung Blog.
          </p>
        </div>

        <!-- Error Banner -->
        <transition name="fade">
          <div v-if="authStore.errorMessage" class="error-banner">
            <q-icon name="fa-solid fa-circle-exclamation" size="16px" class="error-icon" />
            <span class="error-text">{{ authStore.errorMessage }}</span>
          </div>
        </transition>

        <!-- Login Form -->
        <q-form @submit.prevent="handleLogin" class="login-form">
          <!-- Username / Email Input -->
          <div class="form-group">
            <label class="form-label" for="login-identifier">Tên đăng nhập hoặc Email</label>
            <q-input id="login-identifier" v-model="form.usernameOrEmail" outlined dense class="custom-input"
              placeholder="admin hoặc admin@example.com"
              :rules="[(val) => !!val?.trim() || 'Vui lòng nhập tên đăng nhập hoặc email']" lazy-rules no-error-icon
              autocomplete="username">
              <template #prepend>
                <q-icon name="fa-solid fa-user" size="16px" class="input-icon" />
              </template>
            </q-input>
          </div>

          <!-- Password Input -->
          <div class="form-group">
            <div class="form-label-row">
              <label class="form-label" for="login-password">Mật khẩu</label>
            </div>
            <q-input id="login-password" v-model="form.password" :type="isPasswordVisible ? 'text' : 'password'"
              outlined dense class="custom-input" placeholder="••••••••"
              :rules="[(val) => !!val || 'Vui lòng nhập mật khẩu']" lazy-rules no-error-icon
              autocomplete="current-password">
              <template #prepend>
                <q-icon name="fa-solid fa-lock" size="16px" class="input-icon" />
              </template>
              <template #append>
                <q-btn flat round dense size="sm" :icon="isPasswordVisible ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
                  class="toggle-pwd-btn" @click="isPasswordVisible = !isPasswordVisible"
                  :aria-label="isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'" />
              </template>
            </q-input>
          </div>

          <!-- Remember Me & Forgot Password -->
          <div class="form-options">
            <q-checkbox v-model="form.rememberMe" dense label="Ghi nhớ đăng nhập" class="remember-checkbox" />
            <router-link to="/forgot-password" class="forgot-link">
              Quên mật khẩu?
            </router-link>
          </div>

          <!-- Submit Button -->
          <div class="form-action">
            <button type="submit" class="submit-btn" :disabled="authStore.isLoading">
              <q-spinner-tail v-if="authStore.isLoading" size="20px" />
              <template v-else>
                <span>Đăng nhập vào Dashboard</span>
                <q-icon name="fa-solid fa-arrow-right" size="14px" class="btn-arrow" />
              </template>
            </button>
          </div>
        </q-form>

        <!-- Security Footer Notice -->
        <div class="card-footer-notice">
          <q-icon name="fa-solid fa-shield-halved" size="13px" />
          <span>Khu vực bảo mật dành riêng cho Quản trị viên & Tác giả</span>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth.store'

const $q = useQuasar()
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const isPasswordVisible = ref(false)

const form = reactive({
  usernameOrEmail: '',
  password: '',
  rememberMe: true
})

async function handleLogin() {
  if (!form.usernameOrEmail.trim() || !form.password) {
    $q.notify({
      type: 'warning',
      message: 'Vui lòng điền đầy đủ tài khoản và mật khẩu.',
      position: 'top'
    })
    return
  }

  const result = await authStore.login({
    usernameOrEmail: form.usernameOrEmail.trim(),
    password: form.password,
    rememberMe: form.rememberMe
  })

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: `Đăng nhập thành công! Chào mừng ${authStore.userDisplayName}.`,
      position: 'top',
      timeout: 2500
    })

    const redirectPath = (route.query.redirect as string) || '/admin'
    await router.push(redirectPath)
  } else {
    $q.notify({
      type: 'negative',
      message: result.message || 'Đăng nhập thất bại. Vui lòng thử lại!',
      position: 'top',
      timeout: 3500
    })
  }
}
</script>

<style scoped lang="scss">
.login-page {
  width: 100%;
  min-height: calc(100vh - 130px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
}

.login-wrapper {
  position: relative;
  width: 100%;
  max-width: 430px;
  margin: auto;
}

/* Main Editorial Login Card */
.login-card {
  position: relative;
  z-index: 2;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 22px;
  padding: 32px 30px 26px;
  box-shadow: var(--shadow-card);
}

/* Soft Sage Eyebrow Pill */
.card-top-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 12px;
  border-radius: var(--radius-pill);
  background: var(--accent-primary-container);
  margin-bottom: 14px;

  .badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent-sage);
  }

  .badge-text {
    font-family: var(--font-body);
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--accent-sage);
  }
}

/* Card Header */
.card-header {
  margin-bottom: 22px;

  .login-title {
    font-family: var(--font-serif);
    font-size: 1.75rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    margin: 0 0 6px;
    line-height: 1.2;
  }

  .login-subtitle {
    font-family: var(--font-body);
    font-size: 0.88rem;
    color: var(--text-secondary);
    margin: 0;
    line-height: 1.55;
  }
}

/* Error Banner */
.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(197, 59, 59, 0.1);
  border: 1px solid rgba(197, 59, 59, 0.28);
  color: #b91c1c;
  font-size: 0.82rem;
  font-weight: 500;
  margin-bottom: 16px;

  .error-icon {
    color: #c53b3b;
    flex-shrink: 0;
  }
}

/* Form Styles */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;

  .form-label-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .form-label {
    font-family: var(--font-body);
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text-primary);
  }
}

/* Custom Quasar Input Styling */
:deep(.custom-input) {
  .q-field__control {
    background: var(--bg-canvas) !important;
    border-radius: 12px !important;
    border: 1px solid var(--border-subtle) !important;
    height: 44px !important;
    min-height: 44px !important;
    transition: border-color 0.18s ease, background-color 0.18s ease;
  }

  .q-field__control:before,
  .q-field__control:after {
    display: none !important;
  }

  &.q-field--focused .q-field__control {
    border-color: var(--accent-primary) !important;
    box-shadow: 0 0 0 3px var(--accent-primary-container) !important;
    background: var(--bg-surface) !important;
  }

  .q-field__native,
  input {
    color: var(--text-primary) !important;
    font-size: 0.9rem !important;
    font-family: var(--font-body);
    font-weight: 500;

    &::placeholder {
      color: var(--text-muted) !important;
    }
  }

  .input-icon {
    color: var(--text-muted);
    font-size: 16px;
    transition: color 0.18s ease;
  }

  &.q-field--focused .input-icon {
    color: var(--accent-sage);
  }

  .q-field__bottom {
    padding: 3px 2px 0 !important;
    font-size: 11.5px !important;
    color: #c53b3b !important;
    font-weight: 500;
  }
}

.toggle-pwd-btn {
  color: var(--text-muted);

  &:hover {
    color: var(--text-primary);
  }
}

/* Form Options */
.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: -2px;

  :deep(.remember-checkbox) {
    .q-checkbox__label {
      font-size: 0.82rem;
      color: var(--text-secondary);
      font-weight: 500;
    }

    .q-checkbox__inner--truthy {
      color: var(--accent-primary) !important;
    }

    .q-checkbox__bg {
      border-color: var(--border-subtle);
    }
  }

  .forgot-link {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--accent-sage);
    text-decoration: none;

    &:hover {
      color: var(--accent-primary);
      text-decoration: underline;
    }
  }
}

/* Submit Button */
.form-action {
  margin-top: 6px;

  .submit-btn {
    width: 100%;
    height: 44px;
    border-radius: var(--radius-pill);
    background: var(--accent-primary);
    color: var(--accent-on-primary);
    font-family: var(--font-body);
    font-size: 0.92rem;
    font-weight: 600;
    border: none;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: background-color 0.18s ease;

    &:hover:not(:disabled) {
      background: var(--accent-primary-hover);
    }

    &:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
  }
}

/* Card Footer Notice */
.card-footer-notice {
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px solid var(--border-hairline);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--text-muted);
  font-size: 0.78rem;
  text-align: center;
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 480px) {
  .login-card {
    padding: 24px 20px 20px 20px;
  }

  .card-header .login-title {
    font-size: 21px;
  }
}
</style>
