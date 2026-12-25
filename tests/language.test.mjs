import assert from 'node:assert/strict'
import test from 'node:test'
import { resolveLanguage } from '../lib/language.ts'

test('a saved language takes priority over geo headers and browser preferences', () => {
  const headers = new Headers({ 'cf-ipcountry': 'US', 'accept-language': 'en' })
  assert.equal(resolveLanguage('zh', headers), 'zh')
  headers.set('x-country-code', 'cn')
  assert.equal(resolveLanguage('en', headers), 'en')
  assert.equal(resolveLanguage('invalid', headers), 'zh')
})

test('geo headers take priority over the browser, with English as fallback', () => {
  const headers = new Headers({ 'accept-language': 'zh-CN,zh;q=0.9' })
  assert.equal(resolveLanguage(undefined, headers), 'zh')
  headers.set('x-vercel-ip-country', 'FR')
  assert.equal(resolveLanguage(undefined, headers), 'en')
  assert.equal(resolveLanguage(undefined, new Headers()), 'en')
})
