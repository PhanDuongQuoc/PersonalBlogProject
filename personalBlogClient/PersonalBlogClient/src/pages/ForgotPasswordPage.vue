<template>
  <q-page class="forgot-page">
    <div class="forgot-wrapper">
      <!-- Main Editorial Card -->
      <div class="forgot-card">
        <div class="card-top-badge">
          <span class="badge-dot"></span>
          <span class="badge-text">Khôi phục tài khoản</span>
        </div>

        <!-- ========================================== -->
        <!-- STEP 1: ENTER EMAIL                        -->
        <!-- ========================================== -->
        <template v-if="currentStep === 1">
          <div class="card-header text-center">
            <h1 class="forgot-title">Quên mật khẩu?</h1>
            <p class="forgot-subtitle">
              Nhập email tài khoản của bạn để nhận mã xác nhận OTP đặt lại mật khẩu.
            </p>
          </div>

          <!-- Error Banner -->
          <transition name="fade">
            <div v-if="authStore.errorMessage" class="error-banner">
              <q-icon name="fa-solid fa-circle-exclamation" size="16px" class="error-icon" />
              <span class="error-text">{{ authStore.errorMessage }}</span>
            </div>
          </transition>

          <q-form @submit.prevent="handleSendOtp" class="forgot-form">
            <div class="form-group">
              <label class="form-label" for="recovery-email">Địa chỉ Email</label>
              <q-input
                id="recovery-email"
                v-model="email"
                type="email"
                outlined
                dense
                class="custom-input"
                placeholder="phanduongquoc@example.com"
                :rules="[
                  (val) => !!val?.trim() || 'Vui lòng nhập email',
                  (val) => /.+@.+\..+/.test(val) || 'Email không hợp lệ'
                ]"
                lazy-rules
                no-error-icon
                autocomplete="email"
              >
                <template #prepend>
                  <q-icon name="fa-solid fa-envelope" size="15px" class="input-icon" />
                </template>
              </q-input>
            </div>

            <div class="form-action">
              <button
                type="submit"
                class="submit-btn"
                :disabled="authStore.isLoading"
              >
                <q-spinner-tail v-if="authStore.isLoading" size="20px" />
                <template v-else>
                  <span>Gửi mã xác nhận OTP</span>
                  <q-icon name="fa-solid fa-arrow-right" size="14px" class="btn-arrow" />
                </template>
              </button>
            </div>
          </q-form>

          <div class="card-back-link text-center">
            <router-link to="/login" class="back-link">
              <q-icon name="fa-solid fa-arrow-left" size="13px" />
              <span>Quay lại trang Đăng nhập</span>
            </router-link>
          </div>
        </template>

        <!-- ========================================== -->
        <!-- STEP 2: ENTER OTP & NEW PASSWORD           -->
        <!-- ========================================== -->
        <template v-else-if="currentStep === 2">
          <div class="card-header text-center">
            <h1 class="forgot-title">Đặt lại mật khẩu mới</h1>
            <p class="forgot-subtitle">
              Mã OTP đã được gửi đến <strong>{{ email }}</strong>.
            </p>
          </div>

          <!-- Dev OTP Hint Box -->
          <div v-if="receivedOtp" class="dev-otp-box">
            <div class="otp-hint-title">
              <q-icon name="fa-solid fa-circle-info" size="15px" />
              <span>Mã OTP xác thực của bạn:</span>
            </div>
            <div class="otp-code-highlight">{{ receivedOtp }}</div>
          </div>

          <!-- Error Banner -->
          <transition name="fade">
            <div v-if="authStore.errorMessage" class="error-banner">
              <q-icon name="fa-solid fa-circle-exclamation" size="16px" class="error-icon" />
              <span class="error-text">{{ authStore.errorMessage }}</span>
            </div>
          </transition>

          <q-form @submit.prevent="handleResetPassword" class="forgot-form">
            <!-- OTP Input -->
            <div class="form-group">
              <label class="form-label" for="recovery-otp">Mã xác thực OTP (6 số)</label>
              <q-input
                id="recovery-otp"
                v-model="resetForm.otp"
                outlined
                dense
                maxlength="6"
                class="custom-input otp-input"
                placeholder="123456"
                :rules="[
                  (val) => !!val?.trim() || 'Vui lòng nhập mã OTP',
                  (val) => val.trim().length === 6 || 'Mã OTP gồm đúng 6 chữ số'
                ]"
                lazy-rules
                no-error-icon
              >
                <template #prepend>
                  <q-icon name="fa-solid fa-hashtag" size="15px" class="input-icon" />
                </template>
              </q-input>
            </div>

            <!-- New Password Input -->
            <div class="form-group">
              <label class="form-label" for="recovery-new-password">Mật khẩu mới</label>
              <q-input
                id="recovery-new-password"
                v-model="resetForm.newPassword"
                :type="isPwdVisible ? 'text' : 'password'"
                outlined
                dense
                class="custom-input"
                placeholder="Tối thiểu 6 ký tự"
                :rules="[
                  (val) => !!val || 'Vui lòng nhập mật khẩu mới',
                  (val) => val.length >= 6 || 'Mật khẩu phải từ 6 ký tự trở lên'
                ]"
                lazy-rules
                no-error-icon
                autocomplete="new-password"
              >
                <template #prepend>
                  <q-icon name="fa-solid fa-lock" size="15px" class="input-icon" />
                </template>
                <template #append>
                  <q-btn
                    flat
                    round
                    dense
                    size="sm"
                    :icon="isPwdVisible ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
                    class="toggle-pwd-btn"
                    @click="isPwdVisible = !isPwdVisible"
                  />
                </template>
              </q-input>
            </div>

            <!-- Confirm Password Input -->
            <div class="form-group">
              <label class="form-label" for="recovery-confirm-password">Xác nhận mật khẩu mới</label>
              <q-input
                id="recovery-confirm-password"
                v-model="resetForm.confirmPassword"
                :type="isConfirmPwdVisible ? 'text' : 'password'"
                outlined
                dense
                class="custom-input"
                placeholder="Nhập lại mật khẩu mới"
                :rules="[
                  (val) => !!val || 'Vui lòng xác nhận mật khẩu mới',
                  (val) => val === resetForm.newPassword || 'Mật khẩu xác nhận không khớp'
                ]"
                lazy-rules
                no-error-icon
                autocomplete="new-password"
              >
                <template #prepend>
                  <q-icon name="fa-solid fa-circle-check" size="15px" class="input-icon" />
                </template>
                <template #append>
                  <q-btn
                    flat
                    round
                    dense
                    size="sm"
                    :icon="isConfirmPwdVisible ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
                    class="toggle-pwd-btn"
                    @click="isConfirmPwdVisible = !isConfirmPwdVisible"
                  />
                </template>
              </q-input>
            </div>

            <div class="form-action">
              <button
                type="submit"
                class="submit-btn"
                :disabled="authStore.isLoading"
              >
                <q-spinner-tail v-if="authStore.isLoading" size="20px" />
                <template v-else>
                  <span>Xác nhận đặt lại mật khẩu</span>
                  <q-icon name="fa-solid fa-check" size="14px" class="btn-arrow" />
                </template>
              </button>
            </div>
          </q-form>

          <div class="card-back-link text-center">
            <a href="javascript:void(0)" class="back-link" @click="currentStep = 1">
              <q-icon name="fa-solid fa-arrow-left" size="13px" />
              <span>Đổi email hoặc gửi lại OTP</span>
            </a>
          </div>
        </template>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/auth.store'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const currentStep = ref<1 | 2>(1)
const email = ref('')
const receivedOtp = ref('')

const isPwdVisible = ref(false)
const isConfirmPwdVisible = ref(false)

const resetForm = reactive({
  otp: '',
  newPassword: '',
  confirmPassword: ''
})

async function handleSendOtp() {
  if (!email.value.trim()) return

  const result = await authStore.forgotPassword(email.value.trim())
  if (result.success) {
    if (result.otp) {
      receivedOtp.value = result.otp
      resetForm.otp = result.otp // Auto-fill for convenience
    }

    $q.notify({
      type: 'positive',
      message: result.message || 'Mã OTP đã được tạo thành công!',
      position: 'top',
      timeout: 3000
    })

    currentStep.value = 2
  } else {
    $q.notify({
      type: 'negative',
      message: result.message || 'Không thể tạo mã OTP. Vui lòng thử lại!',
      position: 'top',
      timeout: 3500
    })
  }
}

async function handleResetPassword() {
  if (!resetForm.otp || !resetForm.newPassword || !resetForm.confirmPassword) {
    return
  }

  if (resetForm.newPassword !== resetForm.confirmPassword) {
    $q.notify({
      type: 'warning',
      message: 'Mật khẩu xác nhận không trùng khớp.',
      position: 'top'
    })
    return
  }

  const result = await authStore.resetPassword({
    email: email.value.trim(),
    otp: resetForm.otp.trim(),
    newPassword: resetForm.newPassword
  })

  if (result.success) {
    $q.notify({
      type: 'positive',
      message: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.',
      position: 'top',
      timeout: 3000
    })

    await router.push('/login')
  } else {
    $q.notify({
      type: 'negative',
      message: result.message || 'Đặt lại mật khẩu thất bại. Vui lòng thử lại!',
      position: 'top',
      timeout: 3500
    })
  }
}
</script>

<style scoped lang="scss">
.forgot-page {
  width: 100%;
  height: 100%;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  overflow: hidden;
  box-sizing: border-box;
}

.forgot-wrapper {
  position: relative;
  width: 100%;
  max-width: 440px;
  margin: auto;
}

/* Main Editorial Card */
.forgot-card {
  position: relative;
  z-index: 2;
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 22px;
  padding: 32px 30px 26px;
  box-shadow: var(--shadow-card);
}

/* Top Status Badge */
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
  margin-bottom: 20px;

  .forgot-title {
    font-family: var(--font-serif);
    font-size: 1.7rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    margin: 0 0 6px;
    line-height: 1.2;
  }

  .forgot-subtitle {
    font-family: var(--font-body);
    font-size: 0.88rem;
    color: var(--text-secondary);
    margin: 0;
    line-height: 1.5;
  }
}

/* Dev OTP Hint Box */
.dev-otp-box {
  background: var(--accent-primary-container);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 10px 14px;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .otp-hint-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--accent-sage);
  }

  .otp-code-highlight {
    font-family: var(--font-mono);
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: var(--accent-primary);
    background: var(--bg-surface);
    padding: 3px 10px;
    border-radius: 8px;
    border: 1px solid var(--border-hairline);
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

/* Form */
.forgot-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 5px;

  .form-label {
    font-family: var(--font-body);
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--text-primary);
  }
}

/* Custom Quasar Input */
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

/* Back Link */
.card-back-link {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--border-hairline);

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--text-secondary);
    text-decoration: none;
    cursor: pointer;

    &:hover {
      color: var(--accent-primary);
    }
  }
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
</style>
