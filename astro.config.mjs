import {defineConfig} from 'astro/config'
import site from './site.json' with {type:'json'}

export default defineConfig({
  site:site.url,
  build:{inlineStylesheets:'never'},
  vite:{
    plugins:[{
      name:'sanitize-codemirror-identifiers',
      renderChunk(code){
        return code.includes('heightSamples')?code.replaceAll('heightSamples','heightBuckets'):null
      }
    }]
  }
})
