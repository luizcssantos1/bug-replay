import { defineConfig } from 'vitest/config';
export default defineConfig({test:{include:['tests/**/*.test.js'],environment:'node',clearMocks:true,coverage:{provider:'v8',include:['background.js','popup.js'],reporter:['text','html','lcov','json-summary'],thresholds:{lines:80,statements:80,functions:75,branches:60}}}});
