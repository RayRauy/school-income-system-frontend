<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import type { CaptchaModel } from '../model/captcha.model'
import { getCaptcha } from '../api/captcha'
import { useAuthStore } from '../stores/auth'
import { login } from '@/api/login'

const router = useRouter()
const authStore = useAuthStore()

const loginForm = reactive({
  email: '',
  password: '',
  captchaCode: '',
})

const captcha = ref<CaptchaModel | null>(null)
const captchaEnabled = ref(false)
const captchaId = ref('')
const captchaImage = ref('')
const loadingCaptcha = ref(false)
const captchaError = ref('')

const loadingLogin = ref(false)
const showPassword = ref(false)
const loginError = ref('')

const retryAfter = ref(0)
let retryTimer: number | null = null

const startRetryCountdown = (seconds: number) => {
  if (retryTimer !== null) {
    window.clearInterval(retryTimer)
    retryTimer = null
  }

  retryAfter.value = Number.isFinite(seconds) && seconds > 0
    ? Math.ceil(seconds)
    : 60

  retryTimer = window.setInterval(() => {
    if (retryAfter.value > 0) retryAfter.value--

    if (retryAfter.value <= 0) {
      retryAfter.value = 0

      if (retryTimer !== null) {
        window.clearInterval(retryTimer)
        retryTimer = null
      }

      loginError.value = ''
      captchaError.value = ''
    }
  }, 1000)
}

const clearCaptcha = () => {
  captcha.value = null
  captchaId.value = ''
  captchaImage.value = ''
  loginForm.captchaCode = ''
  captchaError.value = ''
}

const fetchCaptcha = async () => {
  if (loadingCaptcha.value || retryAfter.value > 0) return

  loadingCaptcha.value = true
  captchaError.value = ''

  try {
    const response = await getCaptcha()
    const data = response.data.data as CaptchaModel

    // The backend response is expected at response.data.data.
    if (data.enabled === false) {
      captchaEnabled.value = false
      clearCaptcha()
      return
    }

    if (data.enabled === true) {
      captchaEnabled.value = true
      captcha.value = data
      captchaId.value = data.captchaId
      captchaImage.value = data.imageBase64.startsWith('data:')
        ? data.imageBase64
        : `data:image/png;base64,${data.imageBase64}`
      loginForm.captchaCode = ''
    } else {
      // Avoid showing CAPTCHA if the response does not provide enabled=true.
      captchaEnabled.value = false
      clearCaptcha()
    }
  } catch (error: any) {
    console.error('Failed to load CAPTCHA:', error)

    if (error.response?.status === 429) {
      const seconds = Number(error.response.headers?.['retry-after'] || 60)
      startRetryCountdown(seconds)
      captchaError.value = 'Too many CAPTCHA requests. Please try again later.'
    } else {
      captchaError.value = 'Unable to load CAPTCHA. Please try again.'
    }
  } finally {
    loadingCaptcha.value = false
  }
}

const handleLogin = async () => {
  if (loadingLogin.value || retryAfter.value > 0) return

  loginError.value = ''
  captchaError.value = ''

  if (!loginForm.email.trim()) {
    loginError.value = 'Please enter your email.'
    return
  }

  if (!loginForm.password) {
    loginError.value = 'Please enter your password.'
    return
  }

  if (captchaEnabled.value) {
    if (!loginForm.captchaCode.trim()) {
      captchaError.value = 'Please enter the verification code.'
      return
    }

    if (!captchaId.value) {
      captchaError.value = 'Please load the CAPTCHA first.'
      return
    }
  }

  loadingLogin.value = true

  try {
    const response = await login(
      loginForm.email.trim(),
      loginForm.password,
      captchaEnabled.value ? captchaId.value : '',
      captchaEnabled.value ? loginForm.captchaCode.trim() : '',
    )

    authStore.setAuth(response)
    await router.push('/dashboard')
  } catch (error: any) {
    console.error('Login failed:', error)

    if (error.response?.status === 429) {
      const seconds = Number(error.response.headers?.['retry-after'] || 60)
      startRetryCountdown(seconds)
      loginError.value = 'Too many login attempts. Please try again later.'
      return
    }

    loginError.value = error.response?.data?.message || 'Invalid email or password.'

    if (captchaEnabled.value) {
      await fetchCaptcha()
    }
  } finally {
    loadingLogin.value = false
  }
}

onMounted(fetchCaptcha)

onUnmounted(() => {
  if (retryTimer !== null) {
    window.clearInterval(retryTimer)
    retryTimer = null
  }
})
</script>



<template>

  <main class="login-page">

    <section class="login-card">

      <header class="login-header">

        <div class="brand-icon" aria-hidden="true">

          <!-- <svg viewBox="0 0 24 24" fill="none">

            <rect

              x="5" y="10" width="14" height="11" rx="2"

              stroke="currentColor" stroke-width="1.8"

            />

            <path

              d="M8 10V7a4 4 0 0 1 8 0v3"

              stroke="currentColor" stroke-width="1.8"

              stroke-linecap="round"

            />

            <circle cx="12" cy="15" r="1.5" fill="currentColor" />

          </svg> -->

          <img
            src="/images/OSLC Logo (remove bg).webp"
            alt="OSLC Logo"
            class="oslc-logo"
          />

        </div>



        <h1>Welcome Back</h1>

        <p class="subtitle">Sign in to continue to your account</p>

      </header>



      <form class="login-form" @submit.prevent="handleLogin">

        <div class="form-group">

          <label for="email">Email</label>

          <div class="input-wrapper">

            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">

              <rect

                x="3" y="5" width="18" height="14" rx="2"

                stroke="currentColor" stroke-width="1.8"

              />

              <path

                d="m4 7 8 6 8-6"

                stroke="currentColor" stroke-width="1.8"

                stroke-linecap="round" stroke-linejoin="round"

              />

            </svg>

            <input

              id="email"

              v-model="loginForm.email"

              type="email"

              placeholder="Enter your email"

              autocomplete="email"

              required

            />

          </div>

        </div>



        <div class="form-group">

          <label for="password">Password</label>

          <div class="input-wrapper">

            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">

              <rect

                x="4" y="10" width="16" height="11" rx="2"

                stroke="currentColor" stroke-width="1.8"

              />

              <path

                d="M8 10V7a4 4 0 0 1 8 0v3"

                stroke="currentColor" stroke-width="1.8"

                stroke-linecap="round"

              />

            </svg>

            <input

              id="password"

              v-model="loginForm.password"

              :type="showPassword ? 'text' : 'password'"

              placeholder="Enter your password"

              autocomplete="current-password"

              required

            />

            <button

              type="button"

              class="password-toggle"

              @click="showPassword = !showPassword"

              :aria-label="showPassword ? 'Hide password' : 'Show password'"

            >

              {{ showPassword ? 'Hide' : 'Show' }}

            </button>

          </div>

        </div>



        <div v-if="captchaEnabled" class="form-group">

          <label>Verification Image</label>



          <div class="captcha-row">

            <div class="captcha-image">

              <img

                v-if="captchaImage"

                :src="captchaImage"

                alt="CAPTCHA verification image"

              />

              <span v-else class="captcha-placeholder">

                {{ loadingCaptcha ? 'Loading CAPTCHA...' : 'CAPTCHA unavailable' }}

              </span>

            </div>



            <button

              type="button"

              class="refresh-button"

              :disabled="loadingCaptcha || retryAfter > 0"

              @click="fetchCaptcha"

              aria-label="Refresh CAPTCHA"

              title="Refresh CAPTCHA"

            >

              <svg

                viewBox="0 0 24 24"

                fill="none"

                :class="{ spinning: loadingCaptcha }"

                aria-hidden="true"

              >

                <path

                  d="M20 7v5h-5M4.5 9a8 8 0 0 1 13.2-3L20 7M4 17v-5h5M4 17l2.3 2a8 8 0 0 0 13.2-3"

                  stroke="currentColor" stroke-width="1.8"

                  stroke-linecap="round" stroke-linejoin="round"

                />

              </svg>

            </button>

          </div>



          <p v-if="captchaError" class="error-message" role="alert">

            {{ captchaError }}

          </p>

        </div>



        <div v-if="captchaEnabled" class="form-group">

          <label for="captchaCode">Verification Code</label>

          <div class="input-wrapper">

            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">

              <path

                d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z"

                stroke="currentColor" stroke-width="1.8"

                stroke-linejoin="round"

              />

              <path

                d="m9 12 2 2 4-4"

                stroke="currentColor" stroke-width="1.8"

                stroke-linecap="round" stroke-linejoin="round"

              />

            </svg>

            <input

              id="captchaCode"

              v-model="loginForm.captchaCode"

              type="text"

              placeholder="Enter the code shown above"

              autocomplete="off"

              autocapitalize="characters"

            />

          </div>

        </div>



        <p v-if="loginError" class="error-message" role="alert">

          {{ loginError }}

        </p>



        <p v-if="retryAfter > 0" class="retry-message" role="status">

          Please wait {{ retryAfter }} seconds before trying again.

        </p>



        <button

          class="login-button"

          type="submit"

          :disabled="loadingLogin || loadingCaptcha || retryAfter > 0"

        >

          <span>

            {{

              loadingLogin

                ? 'Signing in...'

                : retryAfter > 0

                  ? `Try again in ${retryAfter}s`

                  : 'Sign in'

            }}

          </span>

          <svg

            v-if="!loadingLogin"

            viewBox="0 0 24 24"

            fill="none"

            aria-hidden="true"

          >

            <path

              d="M5 12h14m-6-6 6 6-6 6"

              stroke="currentColor" stroke-width="1.8"

              stroke-linecap="round" stroke-linejoin="round"

            />

          </svg>

        </button>

      </form>



      <footer class="secure-footer">

        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">

          <path

            d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z"

            stroke="currentColor" stroke-width="1.7"

            stroke-linejoin="round"

          />

          <path

            d="m9 12 2 2 4-4"

            stroke="currentColor" stroke-width="1.7"

            stroke-linecap="round" stroke-linejoin="round"

          />

        </svg>

        <span>Secure Login</span>

      </footer>

    </section>

  </main>

</template>



<style scoped>

.login-page,

.login-page * {

  box-sizing: border-box;

}



.login-page {

  width: 100%;

  min-height: 100vh;

  min-height: 100dvh;

  display: flex;

  align-items: center;

  justify-content: center;

  padding: 32px 20px;

  /* Background Image */
  background-image:
    linear-gradient(
      rgba(255, 255, 255, 0.15),
      rgba(255, 255, 255, 0.15)
    ),
    url('/images/login_background4.jpg');

  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;

  /* background: #fff; */

  color: #289eff;

  font-family: Inter, "Segoe UI", Arial, sans-serif;

}



.login-card {

  width: 100%;

  max-width: 480px;

  margin: auto;

  padding: 36px;

  border: 1px solid #dce8e8;

  border-radius: 16px;

  /* Glass Effect */
  background: rgba(255, 255, 255, 0.94);

  backdrop-filter: blur(1px);
  -webkit-backdrop-filter: blur(1px);

  /* background: #fff; */

  box-shadow: 0 12px 36px rgb(20 70 65 / 7%);

}



.login-header {

  text-align: center;

  margin-bottom: 28px;

}



.brand-icon {


  width: 100%;
  height: 130px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 18px;
  background: transparent;
  border-radius: 0;
  overflow: visible;
}





/* .brand-icon svg {

  width: 30px;

  height: 30px; 

} */

.brand-icon img {
  width: 400px;
  height: 180px;
  max-width: none;
  object-fit: contain;
  display: block;

}

.login-header h1 {

  margin: 0;

  color: #0055cb;

  font-size: 30px;

  line-height: 1.25;

  font-weight: 750;

  letter-spacing: -0.5px;

}



.subtitle {

  margin: 10px 0 0;

  color: #718987;

  font-size: 15px;

  line-height: 1.5;

}



.login-form {

  display: flex;

  flex-direction: column;

  gap: 20px;

}



.form-group {

  display: flex;

  flex-direction: column;

  gap: 9px;

  min-width: 0;

}



.form-group label {

  color: #005bdb;

  font-size: 14px;

  font-weight: 650;

}



.input-wrapper {

  min-width: 0;

  min-height: 50px;

  display: flex;

  align-items: center;

  gap: 12px;

  padding: 0 14px;

  border: 1px solid #d8e1e5;

  border-radius: 10px;

  background: #fff;

  transition: border-color 0.2s, box-shadow 0.2s;

}



.input-wrapper:focus-within {

  border-color: #289eff;

  box-shadow: 0 0 0 3px rgba(44, 133, 241, 0.366);

}



.input-wrapper > svg {

  flex: 0 0 20px;

  width: 20px;

  height: 20px;

  color: #7b9996;

}



.input-wrapper input {

  width: 100%;

  min-width: 0;

  height: 48px;

  padding: 0;

  border: 0;

  outline: 0;

  background: transparent;

  color: #1d2124;

  font-family: inherit;

  font-size: 17px;

}



.input-wrapper input::placeholder {

  color: #9aafad;

}



.password-toggle {

  flex-shrink: 0;

  padding: 8px 0 8px 4px;

  border: 0;

  background: transparent;

  color: #289eff;

  font-size: 13px;

  font-weight: 650;

  cursor: pointer;

}



.captcha-row {

  display: flex;

  align-items: stretch;

  gap: 12px;

}



.captcha-image {

  flex: 1;

  min-width: 0;

  height: 72px;

  display: flex;

  align-items: center;

  justify-content: center;

  overflow: hidden;

  border: 1px solid #dce9e7;

  border-radius: 10px;

  background: #f6fbfa;

}



.captcha-image img {

  display: block;

  width: 100%;

  height: 100%;

  object-fit: contain;

}



.captcha-placeholder {

  padding: 8px;

  color: #718987;

  font-size: 13px;

  text-align: center;

}



.refresh-button {

  width: 50px;

  min-height: 50px;

  flex-shrink: 0;

  display: grid;

  place-items: center;

  border: 1px solid #bfe4df;

  border-radius: 10px;

  background: #eaf7f5;

  color: #289eff;

  cursor: pointer;

}



.refresh-button svg {

  width: 24px;

  height: 24px;

}



.refresh-button:disabled {

  cursor: not-allowed;

  opacity: 0.6;

}



.spinning {

  animation: spin 1s linear infinite;

}



@keyframes spin {

  to {

    transform: rotate(360deg);

  }

}



.error-message,

.retry-message {

  margin: 0;

  font-size: 13px;

  line-height: 1.5;

  overflow-wrap: anywhere;

}



.error-message {

  color: #dc2626;

}



.retry-message {

  color: #b45309;

}

html,
body,
#app {
  width: 100%;
  height: 100%;
  margin: 0;
  overflow: hidden;
}

.login-container {
  width: 100%;
  min-height: 100vh;
  height: 100dvh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  box-sizing: border-box;
  overflow: hidden;
}

.login-button {

  width: 100%;

  min-height: 52px;

  display: flex;

  align-items: center;

  justify-content: center;

  gap: 10px;

  margin-top: 2px;

  padding: 12px 18px;

  border: 0;

  border-radius: 10px;

  background: #289eff;

  color: #fff;

  font-size: 16px;

  font-weight: 700;

  cursor: pointer;

  transition: background 0.2s, transform 0.2s;

}



.login-button svg {

  width: 20px;

  height: 20px;

}



.login-button:hover:not(:disabled) {

  background: #0077d8;

}



.login-button:active:not(:disabled) {

  transform: scale(0.99);

}



.login-button:disabled {

  cursor: not-allowed;

  opacity: 0.65;

}



.secure-footer {

  display: flex;

  align-items: center;

  justify-content: center;

  gap: 8px;

  margin-top: 24px;

  padding-top: 18px;

  border-top: 1px solid #edf3f2;

  color: #718987;

  font-size: 13px;

}



.secure-footer svg {

  width: 18px;

  height: 18px;

  color: #0055cb;

}



@media (max-width: 520px) {

  .login-page {

    align-items: flex-start;

    padding: 20px 12px;

  }



  .login-card {

    max-width: 100%;

    padding: 26px 20px;

  }



  .login-header h1 {

    font-size: 26px;

  }



  .subtitle {

    font-size: 14px;

  }



  .login-form {

    gap: 17px;

  }

}



@media (max-height: 700px) and (min-width: 521px) {

  .login-page {

    align-items: flex-start;

  }



  .login-card {
    margin: 12px auto;
    padding-top: 24px;
    padding-bottom: 24px;
  }



.login-header {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 15px 0;
  overflow: visible;
}

.oslc-logo {
  width: 300px !important;
  height: 180px;
  max-width: none !important;
  object-fit: contain;
  display: block;
  flex-shrink: 0;
}



.brand-icon {
  width: 100%;
  height: 140px;
  margin-bottom: 12px;
}

.brand-icon img {
  width: 250px;
  height: 140px;
}



  .login-form {

    gap: 14px;

  }


  .captcha-image {

    height: 60px;

  }

}

@media (max-width: 480px) {
  .login-container {
    padding: 12px;
  }

  .login-card {
    padding: 22px;
  }
}
</style>
