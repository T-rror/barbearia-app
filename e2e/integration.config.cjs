const {defineConfig,devices}=require('@playwright/test');
module.exports=defineConfig({
 testDir:process.env.REAL_API_SUITE==='booking'||process.env.REAL_API_SUITE==='catalog'?'./real-api':'./integration',
 testMatch:process.env.REAL_API_SUITE==='booking'?'booking.spec.cjs':process.env.REAL_API_SUITE==='catalog'?'catalog.spec.cjs':'**/*.spec.cjs',workers:1,retries:0,timeout:90000,
 reporter:[['list'],['html',{outputFolder:'integration-report',open:'never'}]],
 use:{baseURL:'http://127.0.0.1:3000',trace:'retain-on-failure',screenshot:'only-on-failure',video:'retain-on-failure'},
 projects:[{name:'chromium-real-api',use:{...devices['Desktop Chrome']}},{name:'mobile-real-api',use:{...devices['Pixel 7']}}],
 webServer:{command:'npm --prefix .. run start -- --hostname 127.0.0.1 --port 3000',url:'http://127.0.0.1:3000',timeout:120000,reuseExistingServer:false}
});
