require('dotenv').config()
const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://boo-juice-app.onrender.com/',
    setupNodeEvents(on, config) {
      return config
    },
  },
  env: {
    TEST_EMAIL: process.env.CYPRESS_TEST_EMAIL,
    TEST_PASSWORD: process.env.CYPRESS_TEST_PASSWORD,
  },
})