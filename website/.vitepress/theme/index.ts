import DefaultTheme from 'vitepress/theme'
import './custom.css'
import GasCostTable from './components/GasCostTable.vue'
import FeatureExplainers from './components/FeatureExplainers.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('GasCostTable', GasCostTable)
    app.component('FeatureExplainers', FeatureExplainers)
  },
}
