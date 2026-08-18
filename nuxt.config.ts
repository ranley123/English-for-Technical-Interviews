// https://nuxt.com/docs/api/configuration/nuxt-config
import { defineNuxtConfig } from 'nuxt/config'
import { createRequire } from 'module'

// 修复 Nuxt 3.7.4 开发模式无法渲染的问题:
// Nuxt 的 #vue-router 别名指向构建目录下的虚拟模板 .nuxt/vue-router.mjs(内容为
// `export * from 'vue-router'`),pages.mjs 模板也包含 `export { useRoute } from 'vue-router'`。
// @nuxt/vite-builder 的 virtual 插件在解析虚拟模块内部的裸 'vue-router' 导入时,
// 会把构建目录下的同名模板 vue-router.mjs 当作解析结果返回,形成循环引用,
// 导致 createMemoryHistory / useRoute 等命名导出全部丢失
// (报错: __vite_ssr_import_N__.createMemoryHistory / useRoute is not a function)。
// 这里用一个 enforce: 'pre' 的 resolveId 插件抢先解析到真实的 vue-router 包,绕过该缺陷。
const requireFromNuxt = createRequire(new URL('./node_modules/nuxt/package.json', import.meta.url))
const realVueRouter = requireFromNuxt.resolve('vue-router')

export default defineNuxtConfig({
  extends: '@nuxt-themes/docus',
  hooks: {
    'vite:extendConfig'(config: any) {
      config.plugins = config.plugins || []
      config.plugins.unshift({
        name: 'fix-nuxt-vue-router-virtual',
        enforce: 'pre',
        resolveId(id: string) {
          if (id === 'vue-router' || id === '#vue-router') {
            return realVueRouter
          }
          return null
        }
      })
    }
  }
})
