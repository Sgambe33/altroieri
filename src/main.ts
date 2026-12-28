import { createApp } from 'vue';

import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'material-design-icons-iconfont/dist/material-design-icons.css'
import { aliases, md } from 'vuetify/iconsets/md'

import '@/styles/main.css';
import App from '@/App.vue';
import { createMemoryHistory, createRouter } from 'vue-router'
import CompareView from './components/CompareView.vue';
import TimelineView from './components/TimelineView.vue';

const routes = [
  { path: '/', component: CompareView },
  { path: '/timeline', component: TimelineView },
]

export const router = createRouter({
  history: createMemoryHistory(),
  routes,
})

const vuetify = createVuetify({
  icons: {
    defaultSet: 'md',
    aliases,
    sets: {
      md,
    },
  },
  components,
  directives,
})

createApp(App).use(vuetify).use(router).mount('#app');
