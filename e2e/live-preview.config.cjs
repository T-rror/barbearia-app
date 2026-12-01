const {defineConfig,devices}=require('@playwright/test');
if(process.env.TEST_VERCEL_PREVIEW!=='1')throw Error('Explicit isolated environment required');
module.exports=defineConfig({
 testDir:'./integration',workers:1,retries:0,timeout:90000,
 reporter:[['list'],['html',{outputFolder:'live-preview-report',open:'never'}]],
 use:{baseURL:'https://barbearia-app-preview.vercel.app',trace:'off',screenshot:'only-on-failure'},
 projects:[{name:'desktop-preview',use:{...devices['Desktop Chrome']}},{name:'mobile-preview',use:{...devices['Pixel 7']}}]
});
