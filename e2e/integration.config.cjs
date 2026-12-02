const {defineConfig,devices}=require('@playwright/test');
// Legacy booking API explicitly permits localhost, not 127.0.0.1.
const host=process.env.REAL_API_SUITE==='booking'?'localhost':'127.0.0.1';
const baseURL='http://'+host+':3000';
module.exports=defineConfig({
 testDir:process.env.REAL_API_SUITE==='booking'||process.env.REAL_API_SUITE==='catalog'?'./real-api':'./integration',
 testMatch:process.env.REAL_API_SUITE==='booking'?'booking.spec.cjs':process.env.REAL_API_SUITE==='catalog'?'catalog.spec.cjs':'**/*.spec.cjs',workers:1,retries:0,timeout:90000,
 reporter:[['list'],['html',{outputFolder:'integration-report',open:'never'}]],
 use:{baseURL,trace:'retain-on-failure',screenshot:'only-on-failure',video:'retain-on-failure'},
 projects:[{name:'chromium-real-api',use:{...devices['Desktop Chrome']}},{name:'mobile-real-api',use:{...devices['Pixel 7']}}],
 webServer:{command:'npm --prefix .. run start -- --hostname '+host+' --port 3000',url:baseURL,timeout:120000,reuseExistingServer:false}
});
