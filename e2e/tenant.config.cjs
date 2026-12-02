const {defineConfig,devices}=require('@playwright/test');
module.exports=defineConfig({testDir:'./tenant',workers:1,use:{...devices['Desktop Chrome'],trace:'retain-on-failure',screenshot:'only-on-failure'},webServer:{command:'npm --prefix .. run start -- --hostname 0.0.0.0 --port 3000',url:'http://localhost:3000',timeout:120000,reuseExistingServer:false}});
